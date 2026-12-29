'use strict';

const assert = require('node:assert');
const { getSendError } = require('../src/lib/response.ts');

const echo = text => `<p>Message to: +491234567890<p>Text to send: ${text}`;
const QUEUED = '<p><b>Message queued.</b> You will receive it in a few seconds.';
// Answer to an exhausted quota, sent with HTTP 200
const NO_QUOTA =
    '<p style="color:red">You have <b>0</b> messages left.</p><p style="color:red"><b>I need your support.</b> ' +
    'Please, subscribe <a href="https://callmebot.com/491234567890">here</a> to continue using CallMeBot.' +
    '<p style="color:red"><b>Message not sent</b>';

describe('Answer of CallMeBot', () => {
    it('accepts a queued message', () => {
        assert.strictEqual(getSendError(200, echo('Hello') + QUEUED, 'Hello'), null);
    });

    it('detects an exhausted quota and returns readable text', () => {
        assert.strictEqual(
            getSendError(200, echo('Hello') + NO_QUOTA, 'Hello'),
            'You have 0 messages left. I need your support. Please, subscribe here to continue using CallMeBot. Message not sent',
        );
    });

    it('ignores the text of the message', () => {
        for (const text of ['ERROR: heating', 'Message not sent', 'a $& b ERROR']) {
            assert.strictEqual(getSendError(200, echo(text) + QUEUED, text), null, text);
            assert.ok(getSendError(200, echo(text) + NO_QUOTA, text), text);
        }
        assert.strictEqual(getSendError(200, echo('Pump%0AERROR 5') + QUEUED, 'Pump\nERROR 5'), null);
    });

    it('returns other errors as before', () => {
        const body = `${echo('Hello')}<p>ERROR: APIKey is invalid`;
        assert.strictEqual(getSendError(200, body, 'Hello'), body);
        assert.strictEqual(getSendError(203, 'APIKey is invalid', 'Hello'), 'APIKey is invalid');
        assert.strictEqual(getSendError(500, '', 'Hello'), 500);
    });
});
