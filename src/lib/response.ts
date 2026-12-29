const ECHO_LABEL = 'Text to send:';

/**
 * Returns the part of the body that CallMeBot wrote itself, without the repeated text of the message
 *
 * @param body response body (HTML)
 * @param text text of the message
 */
function withoutEcho(body: string, text: string): string {
    const label = body.indexOf(ECHO_LABEL);
    if (label === -1) {
        return body;
    }
    const rest = body.slice(label + ECHO_LABEL.length).trimStart();
    // CallMeBot shows line breaks of the text as %0A
    const echo = [text, text.replace(/\n/g, '%0A')].map(t => t.trim()).find(t => rest.startsWith(t));
    return echo === undefined ? rest : rest.slice(echo.length);
}

/**
 * Checks the answer of CallMeBot.
 *
 * With an exhausted quota CallMeBot answers with HTTP 200 and "Message not sent", so the status alone is not enough.
 * The body repeats the text of the message. It is ignored, otherwise a message that contains the word "ERROR" would
 * be reported as failed.
 *
 * @param status HTTP status
 * @param body response body (HTML)
 * @param text text of the message
 * @returns the reason why the message was not sent, or null if CallMeBot accepted it
 */
export function getSendError(status: number, body: string | undefined, text: string): string | number | null {
    if (status !== 200) {
        return body || status;
    }
    if (!body) {
        return null;
    }
    const answer = withoutEcho(body, text);
    if (answer.includes('ERROR')) {
        return body;
    }
    if (/message not sent/i.test(answer)) {
        // readable text for the log and the answer of `send`
        return answer
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .replace(/ \./g, '.')
            .trim();
    }
    return null;
}
