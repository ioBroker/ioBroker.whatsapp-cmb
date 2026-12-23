import * as utils from '@iobroker/adapter-core';
import axios from 'axios';

import { COMMANDS, HELP } from './lib/help';
import { getSendError } from './lib/response';

/** CallMeBot answers within a few seconds. Without a timeout a hanging request would never be answered */
const REQUEST_TIMEOUT = 30_000;

/** Start of a value that js-controller encrypted with a current system secret (48 hex digits) */
const ENCRYPTED_PREFIX = '$/aes-192-cbc:';

/** Payload of the `send` command. A plain string is accepted as well and treated as `text` */
interface SendMessagePayload {
    text?: string;
    phone?: string;
    /** `recipient` of message.send (the shared catalog): the same as phone */
    recipient?: string | number;
}

class WhatsappCmbAdapter extends utils.Adapter {
    public constructor(options: Partial<utils.AdapterOptions> = {}) {
        super({ ...options, name: 'whatsapp-cmb' });

        this.on('ready', () => void this.onReady());
        this.on('stateChange', (id, state) => this.onStateChange(id, state));
        this.on('message', obj => this.onMessage(obj));
    }

    private async onReady(): Promise<void> {
        try {
            await this.migrateApiKey();
        } catch (e) {
            this.log.warn(`Cannot store the API key encrypted: ${(e as Error).message}`);
        }

        if (!this.config.apikey) {
            this.log.warn('APIKEY is not provided. No messages will be sent');
            return;
        }

        void this.subscribeStatesAsync('sendMessage');
    }

    /**
     * Up to 1.2.1 the API key was stored in plain text. Since it is listed in `encryptedNative`, js-controller
     * decrypts it at start, and a plain value becomes garbage. Such a value is taken as it is and stored encrypted;
     * js-controller restarts the instance then, with the encrypted key.
     */
    private async migrateApiKey(): Promise<void> {
        const obj = await this.getForeignObjectAsync(`system.adapter.${this.namespace}`);
        const stored: unknown = obj?.native?.apikey;
        if (!obj || typeof stored !== 'string' || !stored || stored.startsWith(ENCRYPTED_PREFIX)) {
            return;
        }
        // A CallMeBot key consists of digits, its legacy (XOR) encryption never does: a value that decrypts to
        // digits is encrypted already, a value of digits is plain text
        const isKey = (value: string): boolean => /^\d+$/.test(value.trim());
        if (isKey(this.config.apikey)) {
            return;
        }
        // With a current system secret admin and js-controller encrypt with AES, so a value without its prefix is plain
        if (!isKey(stored) && !this.encrypt('-').startsWith(ENCRYPTED_PREFIX)) {
            return;
        }
        this.config.apikey = stored;
        this.log.info('The API key is stored encrypted from now on');
        await this.extendForeignObjectAsync(obj._id, { native: { apikey: this.encrypt(stored) } });
    }

    private onStateChange(_id: string, state: ioBroker.State | null | undefined): void {
        if (state && !state.ack && state.val && this.config.apikey) {
            if (this.config.defaultPhone) {
                this.log.debug(`Sending message "${state.val}" to default number "${this.config.defaultPhone}"`);
                this.sendMessageToWhatsApp(String(state.val))
                    .then(() => this.log.debug(`Successfully sent`))
                    .catch(err => this.log.error(`Cannot send message: ${err}`));
            } else {
                this.log.error('Please set the default phone number.');
            }
        }
    }

    private onMessage(obj: ioBroker.Message): void {
        if (obj?.command === 'help') {
            // A description of all commands for AI agents and scripts; works also without the API key
            if (obj.callback) {
                this.sendTo(obj.from, obj.command, { help: HELP, commands: COMMANDS }, obj.callback);
            }
        } else if (obj?.command === 'getRecipients') {
            // message.getRecipients of the shared catalog: the phone number of the settings, nothing is sent
            if (obj.callback) {
                const phone = this.config.defaultPhone;
                const recipients = phone ? [{ id: phone, name: phone, kind: 'user', default: true }] : [];
                this.sendTo(obj.from, obj.command, { recipients }, obj.callback);
            }
        } else if (typeof obj === 'object' && obj.message && this.config.apikey && obj.command === 'send') {
            const message: SendMessagePayload =
                typeof obj.message !== 'object' ? { text: obj.message } : (obj.message as SendMessagePayload);
            message.phone ||= (message.recipient ? String(message.recipient) : '') || this.config.defaultPhone;

            if (!message.phone) {
                this.log.warn('Default phone number is not provided!');
                // Legacy: reports success although nothing was sent. Kept to not break existing scripts;
                // sent: 0 (message.send of the shared catalog) tells that nothing went out.
                if (obj.callback) {
                    this.sendTo(obj.from, obj.command, { result: 'Message sent', ok: true, sent: 0 }, obj.callback);
                }
                return;
            }

            this.log.info(`Send ${message.text} to ${message.phone}`);

            this.sendMessageToWhatsApp(message.text, message.phone)
                .then(() => {
                    if (obj.callback) {
                        // result as before; ok and sent of message.send (a message without text is not sent)
                        const answer = { result: 'Message sent', ok: true, sent: message.text ? 1 : 0 };
                        this.sendTo(obj.from, obj.command, answer, obj.callback);
                    }
                })
                .catch(err => {
                    this.log.error(`Cannot send message: ${err}`);
                    if (obj.callback) {
                        // As text: an Error object arrives as {} (or, from axios, with the URL and the API key)
                        const error = err instanceof Error ? err.message : String(err);
                        this.sendTo(obj.from, obj.command, { error }, obj.callback);
                    }
                });
        } else if (obj?.callback) {
            let answer = { error: `Unknown command "${obj.command}"`, reason: 'NOT_SUPPORTED' };
            if (obj.command === 'send') {
                answer = this.config.apikey
                    ? { error: 'The text is missing', reason: 'BAD_REQUEST' }
                    : { error: 'No API key in the settings', reason: 'NOT_CONFIGURED' };
            }
            this.sendTo(obj.from, obj.command, answer, obj.callback);
        }
    }

    /**
     * Sends the message via the CallMeBot API.
     * Rejects with the transport error or the reason why CallMeBot did not send the message (see `getSendError`).
     */
    private async sendMessageToWhatsApp(message: string | undefined, phoneNumber?: string): Promise<void> {
        if (!message) {
            return;
        }
        phoneNumber ||= this.config.defaultPhone;

        const text = message;
        message = encodeURIComponent(message);
        // Detect Emojies after encoding, and reverse encoding for them again.
        // This only matches emojis that were written already URL-encoded (e.g. `%F0%9F%98%80`) into the text.
        // Details https://www.callmebot.com/uncategorized/list-of-urlencoded-unicode-emoticons-emojis/
        const emojies = message.match(/%25F0%259F%25[0-9A-Fa-f]{2}%25[0-9A-Fa-f]{2}/g);
        emojies?.forEach(em => (message = message!.replace(em, decodeURIComponent(em))));

        const url = `https://api.callmebot.com/whatsapp.php?phone=${phoneNumber}&text=${message}&apikey=${this.config.apikey}&source=iobroker`;
        // without the API key: it is a secret
        this.log.debug(`Call ${url.replace(/([?&]apikey=)[^&]*/, '$1***')}`);

        // Like `request` before: every status is delivered and evaluated here; the body stays a raw string
        const response = await axios.get<string>(url, {
            responseType: 'text',
            timeout: REQUEST_TIMEOUT,
            validateStatus: () => true,
        });
        const body = response.data;
        this.log.debug(body);
        // 201 - wrong parameters
        // 202 - your number is banned
        // 203 - APikey is incorrect
        // 209 - phone number is permanent banned
        // 204 - Too many messages sent (API overflow for the phone number)
        // 205 - Unknown error.
        // 207 - Service is down
        // 208 - Your number is in Pause.
        // 209 - Quota exceeded
        // 210 - Messaged queued to be sent later
        const error = getSendError(response.status, body, text);
        if (error !== null) {
            // eslint-disable-next-line @typescript-eslint/only-throw-error
            throw error;
        }
    }
}

if (require.main !== module) {
    // Export the constructor in compact mode
    module.exports = (options: Partial<utils.AdapterOptions> | undefined) => new WhatsappCmbAdapter(options);
} else {
    // otherwise start the instance directly
    (() => new WhatsappCmbAdapter())();
}
