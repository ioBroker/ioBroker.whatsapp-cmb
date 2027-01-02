// GENERATED FILE - do not edit.
// Source: src-blockly/blockly.ts - rebuild with `npm run build:blockly`.
"use strict";
(() => {
  // src-blockly/helpers.ts
  var Blockly = window.Blockly;
  function registerGenerator(type, generator) {
    if (Blockly.JavaScript.forBlock) {
      Blockly.JavaScript.forBlock[type] = generator;
    } else {
      Blockly.JavaScript[type] = generator;
    }
  }

  // src-blockly/blocks/whatsappCmb.ts
  var Blockly2 = window.Blockly;
  function instanceOptions() {
    const options = [[Blockly2.Translate("whatsapp-cmb_anyInstance"), ""]];
    const instances = window.main?.instances;
    if (instances) {
      for (let i = 0; i < instances.length; i++) {
        const m = instances[i].match(/^system\.adapter\.whatsapp-cmb\.(\d+)$/);
        if (m) {
          const n = parseInt(m[1], 10);
          options.push([`whatsapp-cmb.${n}`, `.${n}`]);
        }
      }
    }
    if (options.length === 1) {
      for (let n = 0; n <= 4; n++) {
        options.push([`whatsapp-cmb.${n}`, `.${n}`]);
      }
    }
    return options;
  }
  function installWhatsappCmb() {
    Blockly2.Sendto.blocks["whatsapp-cmb"] = `<block type="whatsapp-cmb">
  <value name="INSTANCE">
  </value>
  <value name="MESSAGE">
    <shadow type="text">
      <field name="TEXT">text</field>
    </shadow>
  </value>
  <value name="PHONE">
  </value>
  <value name="LOG">
  </value>
</block>`;
    Blockly2.Blocks["whatsapp-cmb"] = {
      init: function() {
        this.appendDummyInput("INSTANCE").appendField(Blockly2.Translate("whatsapp-cmb")).appendField(new Blockly2.FieldDropdown(instanceOptions()), "INSTANCE");
        this.appendValueInput("MESSAGE").appendField(Blockly2.Translate("whatsapp-cmb_message"));
        const input = this.appendValueInput("PHONE").setCheck("String").appendField(Blockly2.Translate("whatsapp-cmb_phone"));
        this.appendDummyInput("LOG").appendField(Blockly2.Translate("whatsapp-cmb_log")).appendField(
          new Blockly2.FieldDropdown([
            [Blockly2.Translate("whatsapp-cmb_log_none"), ""],
            [Blockly2.Translate("whatsapp-cmb_log_info"), "log"],
            [Blockly2.Translate("whatsapp-cmb_log_debug"), "debug"],
            [Blockly2.Translate("whatsapp-cmb_log_warn"), "warn"],
            [Blockly2.Translate("whatsapp-cmb_log_error"), "error"]
          ]),
          "LOG"
        );
        if (input.connection) {
          input.connection._optional = true;
        }
        this.setInputsInline(false);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(Blockly2.Sendto.HUE);
        this.setTooltip(Blockly2.Translate("whatsapp-cmb_tooltip"));
        this.setHelpUrl(Blockly2.Translate("whatsapp-cmb_help"));
      }
    };
    registerGenerator("whatsapp-cmb", (block) => {
      const instance = block.getFieldValue("INSTANCE");
      const logLevel = block.getFieldValue("LOG");
      const message = Blockly2.JavaScript.valueToCode(block, "MESSAGE", Blockly2.JavaScript.ORDER_ATOMIC);
      const phone = Blockly2.JavaScript.valueToCode(block, "PHONE", Blockly2.JavaScript.ORDER_ATOMIC);
      let logText = "";
      if (logLevel) {
        const withPhone = phone ? `[" + ${phone} + "]` : "";
        logText = `console.${logLevel}("whatsapp-cmb${withPhone}: "${message ? ` + ${message}` : ""});
`;
      }
      const props = [];
      if (message) {
        props.push(`    text: ${message}`);
      }
      if (phone) {
        props.push(`    phone: ${phone}`);
      }
      return `sendTo("whatsapp-cmb${instance}", "send", {
${props.join(",\n")}
});
${logText}`;
    });
  }

  // src-blockly/i18n/de.json
  var de_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "Nachricht",
    "whatsapp-cmb_phone": "Empfänger (Telefonnummer, optional)",
    "whatsapp-cmb_anyInstance": "Alle Instanzen",
    "whatsapp-cmb_tooltip": "WhatsApp-Nachricht über CallMeBot senden",
    "whatsapp-cmb_log": "Log-Stufe",
    "whatsapp-cmb_log_none": "keins",
    "whatsapp-cmb_log_info": "Info",
    "whatsapp-cmb_log_debug": "Debug",
    "whatsapp-cmb_log_warn": "Warnung",
    "whatsapp-cmb_log_error": "Fehler"
  };

  // src-blockly/i18n/en.json
  var en_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "message",
    "whatsapp-cmb_phone": "Recipient (phone number, optional)",
    "whatsapp-cmb_anyInstance": "All instances",
    "whatsapp-cmb_tooltip": "Send a WhatsApp message via CallMeBot",
    "whatsapp-cmb_log": "log level",
    "whatsapp-cmb_log_none": "none",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "warning",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/es.json
  var es_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "mensaje",
    "whatsapp-cmb_phone": "Destinatario (número de teléfono, opcional)",
    "whatsapp-cmb_anyInstance": "Todas las instancias",
    "whatsapp-cmb_tooltip": "Enviar un mensaje de WhatsApp a través de CallMeBot",
    "whatsapp-cmb_log": "nivel de registro",
    "whatsapp-cmb_log_none": "ninguno",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "advertencia",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/fr.json
  var fr_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "message",
    "whatsapp-cmb_phone": "Destinataire (numéro de téléphone, facultatif)",
    "whatsapp-cmb_anyInstance": "Toutes les instances",
    "whatsapp-cmb_tooltip": "Envoyer un message WhatsApp via CallMeBot",
    "whatsapp-cmb_log": "niveau de journalisation",
    "whatsapp-cmb_log_none": "aucun",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "avertissement",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/it.json
  var it_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "messaggio",
    "whatsapp-cmb_phone": "Destinatario (numero di telefono, facoltativo)",
    "whatsapp-cmb_anyInstance": "Tutte le istanze",
    "whatsapp-cmb_tooltip": "Invia un messaggio WhatsApp tramite CallMeBot",
    "whatsapp-cmb_log": "livello di log",
    "whatsapp-cmb_log_none": "nessuno",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "avviso",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/nl.json
  var nl_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "bericht",
    "whatsapp-cmb_phone": "Ontvanger (telefoonnummer, optioneel)",
    "whatsapp-cmb_anyInstance": "Alle instanties",
    "whatsapp-cmb_tooltip": "WhatsApp-bericht via CallMeBot verzenden",
    "whatsapp-cmb_log": "logniveau",
    "whatsapp-cmb_log_none": "geen",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "waarschuwing",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/pl.json
  var pl_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "wiadomość",
    "whatsapp-cmb_phone": "Odbiorca (numer telefonu, opcjonalnie)",
    "whatsapp-cmb_anyInstance": "Wszystkie instancje",
    "whatsapp-cmb_tooltip": "Wysyła wiadomość WhatsApp przez CallMeBot",
    "whatsapp-cmb_log": "poziom logowania",
    "whatsapp-cmb_log_none": "brak",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "ostrzeżenie",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/pt.json
  var pt_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "mensagem",
    "whatsapp-cmb_phone": "Destinatário (número de telefone, opcional)",
    "whatsapp-cmb_anyInstance": "Todas as instâncias",
    "whatsapp-cmb_tooltip": "Enviar uma mensagem de WhatsApp pelo CallMeBot",
    "whatsapp-cmb_log": "nível de log",
    "whatsapp-cmb_log_none": "nenhum",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "aviso",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/ru.json
  var ru_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "сообщение",
    "whatsapp-cmb_phone": "Получатель (номер телефона, необязательно)",
    "whatsapp-cmb_anyInstance": "Все экземпляры",
    "whatsapp-cmb_tooltip": "Отправляет сообщение WhatsApp через CallMeBot",
    "whatsapp-cmb_log": "уровень журнала",
    "whatsapp-cmb_log_none": "нет",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "warning",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/uk.json
  var uk_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "повідомлення",
    "whatsapp-cmb_phone": "Одержувач (номер телефону, необов’язково)",
    "whatsapp-cmb_anyInstance": "Усі екземпляри",
    "whatsapp-cmb_tooltip": "Надсилає повідомлення WhatsApp через CallMeBot",
    "whatsapp-cmb_log": "рівень журналу",
    "whatsapp-cmb_log_none": "немає",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "попередження",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/i18n/zh-cn.json
  var zh_cn_default = {
    "whatsapp-cmb": "WhatsApp CMB",
    "whatsapp-cmb_message": "消息",
    "whatsapp-cmb_phone": "收件人（电话号码，可选）",
    "whatsapp-cmb_anyInstance": "所有实例",
    "whatsapp-cmb_tooltip": "通过 CallMeBot 发送 WhatsApp 消息",
    "whatsapp-cmb_log": "日志级别",
    "whatsapp-cmb_log_none": "无",
    "whatsapp-cmb_log_info": "info",
    "whatsapp-cmb_log_debug": "debug",
    "whatsapp-cmb_log_warn": "warning",
    "whatsapp-cmb_log_error": "error"
  };

  // src-blockly/words.ts
  var Blockly3 = window.Blockly;
  var LANGUAGES = {
    de: de_default,
    en: en_default,
    es: es_default,
    fr: fr_default,
    it: it_default,
    nl: nl_default,
    pl: pl_default,
    pt: pt_default,
    ru: ru_default,
    uk: uk_default,
    "zh-cn": zh_cn_default
  };
  var README = "https://github.com/ioBroker/ioBroker.whatsapp-cmb/blob/master/README.md";
  function installWords() {
    Blockly3.Translate || (Blockly3.Translate = function(word, lang) {
      lang || (lang = window.systemLang);
      const entry = Blockly3.Words?.[word];
      return entry ? entry[lang || "en"] || entry.en : word;
    });
    const words = {};
    for (const [lang, texts] of Object.entries(LANGUAGES)) {
      for (const [word, text] of Object.entries(texts)) {
        if (text) {
          (words[word] || (words[word] = {}))[lang] = text;
        }
      }
    }
    Object.assign(Blockly3.Words, words);
    Blockly3.Words["whatsapp-cmb_help"] = { en: README };
  }

  // src-blockly/blockly.ts
  installWords();
  installWhatsappCmb();
})();
