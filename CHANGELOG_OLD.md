# Older changes
## 1.1.0 (2026-11-19)
- (bluefox) Added the message `help`: a description of all messages for AI agents (e.g. pi-agent), and `common.supportedMessages.help`

## 1.0.0 (2026-10-13)
- (ioBroker-Bot) Adapter requires js-controller >= 6.0.11 now.
- (bluefox) The adapter was refactored to TypeScript and JsonConfig
- (bluefox) Breaking: Node.js >= 22.19, js-controller >= 6.0.11 and admin >= 7.0.0 are required now
- (bluefox) Replaced the deprecated `request` package with `axios`
- (bluefox) The Blockly block was migrated to TypeScript and works again with the current Blockly editor
- (bluefox) Blockly: an empty message no longer breaks the script, the log shows the phone number value

## 0.3.0 (2024-05-25)
* Important: Node.js 18 and js-controller 5.0.19 is required at least
* (Sneak-L8) Treats all response codes other than 200 as errors

## 0.2.3 (2022-08-29)
* (Apollon77) Refer to website for current phone number

## 0.2.2 (2022-03-27)
* (Apollon77) Fix message encoding

## 0.2.1 (2022-03-25)
* (Apollon77) Add Emoticons support
* (Apollon77) Add Sentry for crash reporting

## 0.1.6 (2020-08-31)
* (Apollon77) Fixed the error with the phone number

## 0.1.3 (2020-08-29)
* (bluefox) The documentation and translations were added.

## 0.0.1 (2020-08-27)
* (bluefox) initial release
