'use strict';

const path = require('node:path');
const assert = require('node:assert');
const crypto = require('node:crypto');
const { tests } = require('@iobroker/testing');

const INSTANCE = 'system.adapter.whatsapp-cmb.0';
const KEY = '123456';

/** Decrypts a value like js-controller does with a current system secret (48 hex digits) */
function decryptAes(secret, value) {
    const [, iv, encrypted] = value.split(':', 3);
    const decipher = crypto.createDecipheriv('aes-192-cbc', Buffer.from(secret, 'hex'), Buffer.from(iv, 'hex'));
    return Buffer.concat([decipher.update(Buffer.from(encrypted, 'hex')), decipher.final()]).toString();
}

async function waitFor(check, timeout) {
    for (const end = Date.now() + timeout; Date.now() < end;) {
        const result = await check();
        if (result) {
            return result;
        }
        await new Promise(resolve => setTimeout(resolve, 500));
    }
    return null;
}

// Run integration tests - See https://github.com/ioBroker/testing for a detailed explanation and further options.
tests.integration(path.join(__dirname, '..'), {
    defineAdditionalTests({ suite }) {
        /** Sends "send" without a phone number: answered without calling CallMeBot, but only with an API key */
        const sendWithoutPhone = harness =>
            new Promise(resolve => harness.sendTo('whatsapp-cmb.0', 'send', { text: 'test' }, resolve));

        suite('API key stored in plain text by version 1.2.1 or older', getHarness => {
            let harness;

            before(async function () {
                this.timeout(60000);
                harness = getHarness();
                // directly into the object: changeAdapterConfig() would encrypt it
                const obj = await harness.objects.getObjectAsync(INSTANCE);
                obj.native.apikey = KEY;
                obj.native.defaultPhone = '';
                await harness.objects.setObjectAsync(INSTANCE, obj);
                await harness.startAdapterAndWait();
            });

            it('stores the key encrypted and keeps using it', async () => {
                const encrypted = await waitFor(async () => {
                    const key = (await harness.objects.getObjectAsync(INSTANCE))?.native?.apikey;
                    return typeof key === 'string' && key.startsWith('$/aes-192-cbc:') ? key : null;
                }, 20000);
                assert.ok(encrypted, 'the key is stored encrypted');
                assert.strictEqual(decryptAes(await harness.getSystemSecret(), encrypted), KEY);

                // the adapter works with the key it found in plain text
                const answer = await sendWithoutPhone(harness);
                assert.deepStrictEqual(answer, { result: 'Message sent', ok: true, sent: 0 });
                assert.ok(!harness.getLogs().some(log => log.message.includes(KEY)), 'the key is not logged');
            }).timeout(30000);

            it('creates lastMessageTime and leaves it empty while nothing was sent', async () => {
                const obj = await harness.objects.getObjectAsync('whatsapp-cmb.0.lastMessageTime');
                assert.strictEqual(obj?.common.role, 'value.time');
                assert.strictEqual(obj.common.write, false);
                assert.ok(!(await harness.states.getStateAsync('whatsapp-cmb.0.lastMessageTime'))?.val);
            });
        });

        suite('API key stored encrypted', getHarness => {
            let harness;
            let stored;

            before(async function () {
                this.timeout(60000);
                harness = getHarness();
                // changeAdapterConfig() encrypts the fields of encryptedNative (the legacy way)
                await harness.changeAdapterConfig('whatsapp-cmb', { native: { apikey: KEY, defaultPhone: '' } });
                stored = (await harness.objects.getObjectAsync(INSTANCE)).native.apikey;
                assert.notStrictEqual(stored, KEY);
                await harness.startAdapterAndWait();
            });

            it('uses the key and leaves it as it is', async () => {
                const answer = await sendWithoutPhone(harness);
                assert.deepStrictEqual(answer, { result: 'Message sent', ok: true, sent: 0 });
                assert.strictEqual((await harness.objects.getObjectAsync(INSTANCE)).native.apikey, stored);
                assert.ok(!harness.hasLog('stored encrypted'), 'nothing is migrated');
            }).timeout(30000);
        });
    },
});
