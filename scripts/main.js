const MODULE_ID = "hide-enemy-floating-numbers";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "mode", {
    name: `${MODULE_ID}.Settings.Mode.Name`,
    hint: `${MODULE_ID}.Settings.Mode.Hint`,
    scope: "world",
    config: true,
    type: String,
    default: "ownTokens",
    choices: {
      none: `${MODULE_ID}.Settings.Mode.Choices.none`,
      ownTokens: `${MODULE_ID}.Settings.Mode.Choices.ownTokens`,
      alliesOnly: `${MODULE_ID}.Settings.Mode.Choices.alliesOnly`,
      teamOnly: `${MODULE_ID}.Settings.Mode.Choices.teamOnly`,
      all: `${MODULE_ID}.Settings.Mode.Choices.all`
    }
  });

  game.settings.register(MODULE_ID, "displayMode", {
    name: `${MODULE_ID}.Settings.DisplayMode.Name`,
    hint: `${MODULE_ID}.Settings.DisplayMode.Hint`,
    scope: "world",
    config: true,
    type: String,
    default: "maskSimple",
    choices: {
      hide: `${MODULE_ID}.Settings.DisplayMode.Choices.hide`,
      maskSimple: `${MODULE_ID}.Settings.DisplayMode.Choices.maskSimple`,
      maskAdvanced: `${MODULE_ID}.Settings.DisplayMode.Choices.maskAdvanced`
    }
  });

  game.settings.register(MODULE_ID, "colorizeMaskedText", {
    name: `${MODULE_ID}.Settings.Colorize.Name`,
    hint: `${MODULE_ID}.Settings.Colorize.Hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  // Advanced mask thresholds: damage
  game.settings.register(MODULE_ID, "damageThresholdMedium", {
    name: `${MODULE_ID}.Settings.Advanced.DamageMedium.Name`,
    hint: `${MODULE_ID}.Settings.Advanced.DamageMedium.Hint`,
    scope: "world",
    config: true,
    type: Number,
    default: 10,
    range: { min: 1, max: 100, step: 1 },
    onChange: () => validateThresholdOrder()
  });

  game.settings.register(MODULE_ID, "damageThresholdHeavy", {
    name: `${MODULE_ID}.Settings.Advanced.DamageHeavy.Name`,
    hint: `${MODULE_ID}.Settings.Advanced.DamageHeavy.Hint`,
    scope: "world",
    config: true,
    type: Number,
    default: 25,
    range: { min: 1, max: 100, step: 1 },
    onChange: () => validateThresholdOrder()
  });

  game.settings.register(MODULE_ID, "damageThresholdMassive", {
    name: `${MODULE_ID}.Settings.Advanced.DamageMassive.Name`,
    hint: `${MODULE_ID}.Settings.Advanced.DamageMassive.Hint`,
    scope: "world",
    config: true,
    type: Number,
    default: 50,
    range: { min: 1, max: 100, step: 1 },
    onChange: () => validateThresholdOrder()
  });

  // Advanced mask thresholds: healing
  game.settings.register(MODULE_ID, "healThresholdMedium", {
    name: `${MODULE_ID}.Settings.Advanced.HealMedium.Name`,
    hint: `${MODULE_ID}.Settings.Advanced.HealMedium.Hint`,
    scope: "world",
    config: true,
    type: Number,
    default: 15,
    range: { min: 1, max: 100, step: 1 },
    onChange: () => validateThresholdOrder()
  });

  game.settings.register(MODULE_ID, "healThresholdMajor", {
    name: `${MODULE_ID}.Settings.Advanced.HealMajor.Name`,
    hint: `${MODULE_ID}.Settings.Advanced.HealMajor.Hint`,
    scope: "world",
    config: true,
    type: Number,
    default: 30,
    range: { min: 1, max: 100, step: 1 },
    onChange: () => validateThresholdOrder()
  });

  game.settings.register(MODULE_ID, "debug", {
    name: `${MODULE_ID}.Settings.Debug.Name`,
    hint: `${MODULE_ID}.Settings.Debug.Hint`,
    scope: "client",
    config: true,
    type: Boolean,
    default: false
  });

  function validateThresholdOrder() {
    try {
      const dmgMedium = Number(game.settings.get(MODULE_ID, "damageThresholdMedium"));
      const dmgHeavy = Number(game.settings.get(MODULE_ID, "damageThresholdHeavy"));
      const dmgMassive = Number(game.settings.get(MODULE_ID, "damageThresholdMassive"));
      const healMedium = Number(game.settings.get(MODULE_ID, "healThresholdMedium"));
      const healMajor = Number(game.settings.get(MODULE_ID, "healThresholdMajor"));

      let changed = false;

      let fixedDmgMedium = dmgMedium;
      let fixedDmgHeavy = dmgHeavy;
      let fixedDmgMassive = dmgMassive;
      let fixedHealMedium = healMedium;
      let fixedHealMajor = healMajor;

      if (fixedDmgHeavy < fixedDmgMedium) {
        fixedDmgHeavy = fixedDmgMedium;
        changed = true;
      }
      if (fixedDmgMassive < fixedDmgHeavy) {
        fixedDmgMassive = fixedDmgHeavy;
        changed = true;
      }
      if (fixedHealMajor < fixedHealMedium) {
        fixedHealMajor = fixedHealMedium;
        changed = true;
      }

      if (changed) {
        game.settings.set(MODULE_ID, "damageThresholdMedium", fixedDmgMedium);
        game.settings.set(MODULE_ID, "damageThresholdHeavy", fixedDmgHeavy);
        game.settings.set(MODULE_ID, "damageThresholdMassive", fixedDmgMassive);
        game.settings.set(MODULE_ID, "healThresholdMedium", fixedHealMedium);
        game.settings.set(MODULE_ID, "healThresholdMajor", fixedHealMajor);

        ui.notifications?.warn(game.i18n.localize(`${MODULE_ID}.Notifications.ThresholdsAdjusted`));
      }
    } catch (err) {
      console.error(`${MODULE_ID} | Failed to validate threshold order`, err);
    }
  }
});

Hooks.once("ready", () => {
  if (!canvas?.interface?.createScrollingText) return;

  const original = canvas.interface.createScrollingText.bind(canvas.interface);

  const getSetting = (key) => game.settings.get(MODULE_ID, key);

  const debugLog = (...args) => {
    if (getSetting("debug")) console.log(`${MODULE_ID} |`, ...args);
  };

  function getTokenAtPosition(position) {
    return canvas.tokens.placeables.find((t) => {
      const dx = Math.abs(t.center.x - position.x);
      const dy = Math.abs(t.center.y - position.y);
      return dx < 2 && dy < 2;
    });
  }

  function parseHpEvent(content, options) {
    if (typeof content !== "string") return null;
  
    const trimmed = content.trim();
    if (!trimmed) return null;
  
    const normalized = trimmed.replace("−", "-").replace(",", ".");
    const numericMatch = normalized.match(/[+\-]?\d+(?:\.\d+)?/);
    if (!numericMatch) return null;
  
    const amount = Number(numericMatch[0]);
    if (Number.isNaN(amount)) return null;
  
    const cssClasses = Array.isArray(options?.cssClasses) ? options.cssClasses : [];
    const cssString = cssClasses.join(" ").toLowerCase();
    const fill = String(options?.textStyle?.fill ?? "").toLowerCase();
  
    const isCritical =
      cssString.includes("critical") ||
      cssString.includes("crit") ||
      fill.includes("gold");
  
    let kind = amount < 0 ? "damage" : amount > 0 ? "healing" : null;
    if (!kind) {
      if (fill.includes("green")) kind = "healing";
      else if (fill.includes("red")) kind = "damage";
    }
  
    if (!kind) return null;
  
    return {
      kind,
      amount: Math.abs(amount),
      isCritical
    };
  }

  function colorizeText(options = {}, kind) {
    if (!getSetting("colorizeMaskedText")) return options;

    const next = foundry.utils.deepClone(options);
    next.textStyle = next.textStyle ?? {};

    if (kind === "damage") next.textStyle.fill = "#cc3333";
    if (kind === "healing") next.textStyle.fill = "#33aa55";
    if (kind === "critical") next.textStyle.fill = "#d4af37";

    return next;
  }

  function getAdvancedMask(token, content, options = {}) {
    const parsed = parseHpEvent(content, options);
  
    if (parsed?.isCritical) {
      return {
        content: game.i18n.localize(`${MODULE_ID}.Mask.Critical`),
        options: colorizeText(options, "critical")
      };
    }
  
    if (!parsed) {
      return {
        content: game.i18n.localize(`${MODULE_ID}.Mask.Hit`),
        options: colorizeText(options, "damage")
      };
    }
  
    const maxHp = Number(token?.actor?.system?.attributes?.hp?.max ?? 0);
  
    if (parsed.kind === "healing") {
      if (!maxHp) {
        return {
          content: game.i18n.localize(`${MODULE_ID}.Mask.Heal`),
          options: colorizeText(options, "healing")
        };
      }
  
      const ratio = (parsed.amount / maxHp) * 100;
      const healMedium = Number(getSetting("healThresholdMedium"));
      const healMajor = Number(getSetting("healThresholdMajor"));
  
      let key = "Mask.HealMinor";
      if (ratio >= healMajor) key = "Mask.HealMajor";
      else if (ratio >= healMedium) key = "Mask.HealMedium";
  
      return {
        content: game.i18n.localize(`${MODULE_ID}.${key}`),
        options: colorizeText(options, "healing")
      };
    }
  
    if (!maxHp) {
      return {
        content: game.i18n.localize(`${MODULE_ID}.Mask.Hit`),
        options: colorizeText(options, "damage")
      };
    }
  
    const ratio = (parsed.amount / maxHp) * 100;
    const dmgMedium = Number(getSetting("damageThresholdMedium"));
    const dmgHeavy = Number(getSetting("damageThresholdHeavy"));
    const dmgMassive = Number(getSetting("damageThresholdMassive"));
  
    let key = "Mask.DamageMinor";
    if (ratio >= dmgMassive) key = "Mask.DamageMassive";
    else if (ratio >= dmgHeavy) key = "Mask.DamageHeavy";
    else if (ratio >= dmgMedium) key = "Mask.DamageMedium";
  
    return {
      content: game.i18n.localize(`${MODULE_ID}.${key}`),
      options: colorizeText(options, "damage")
    };
  }

  function getSimpleMask(content, options = {}) {
    const parsed = parseHpEvent(content, options);
  
    if (parsed?.isCritical) {
      return {
        content: game.i18n.localize(`${MODULE_ID}.Mask.Critical`),
        options: colorizeText(options, "critical")
      };
    }
  
    if (parsed?.kind === "healing") {
      return {
        content: game.i18n.localize(`${MODULE_ID}.Mask.Heal`),
        options: colorizeText(options, "healing")
      };
    }
  
    return {
      content: game.i18n.localize(`${MODULE_ID}.Mask.Hit`),
      options: colorizeText(options, "damage")
    };
  }

  function shouldAffectToken(token) {
    const mode = getSetting("mode");
    const disposition = token.document.disposition;
    const isOwnToken = token.document.isOwner;
    const isFriendly = disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY;
    const isNeutral = disposition === CONST.TOKEN_DISPOSITIONS.NEUTRAL;

    let canSeeRealNumbers = false;

    switch (mode) {
      case "none":
        canSeeRealNumbers = false;
        break;
      case "ownTokens":
        canSeeRealNumbers = isOwnToken;
        break;
      case "alliesOnly":
        canSeeRealNumbers = isOwnToken || isFriendly;
        break;
      case "teamOnly":
        canSeeRealNumbers = isOwnToken || isFriendly || isNeutral;
        break;
      case "all":
        canSeeRealNumbers = true;
        break;
      default:
        canSeeRealNumbers = false;
        break;
    }

    return !canSeeRealNumbers;
  }

  canvas.interface.createScrollingText = function (position, content, options = {}) {
    try {
      if (game.user.isGM) {
        return original(position, content, options);
      }

      const token = getTokenAtPosition(position);
      if (!token) {
        debugLog("Token not found for position", position, content);
        return original(position, content, options);
      }

      if (!shouldAffectToken(token)) {
        return original(position, content, options);
      }

      const displayMode = getSetting("displayMode");
      debugLog("Affecting text", {
        token: token.name,
        content,
        displayMode,
        mode: getSetting("mode")
      });

      if (displayMode === "hide") return Promise.resolve();

      if (displayMode === "maskAdvanced") {
        const masked = getAdvancedMask(token, content, options);
        return original(position, masked.content, masked.options);
      }

      const masked = getSimpleMask(content, options);
      return original(position, masked.content, masked.options);
    } catch (err) {
      console.error(`${MODULE_ID} | Error while filtering scrolling text`, err);
      return original(position, content, options);
    }
  };
});
