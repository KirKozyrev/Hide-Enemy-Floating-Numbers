# Hide Enemy Floating Numbers

A Foundry VTT module that hides or masks floating damage and healing numbers for players to prevent meta-gaming and improve immersion.

## Features

- Control **who can see real damage/healing numbers**
- Replace numbers with immersive text (e.g. *"Hit"*, *"Wound"*, *"Heavy wound"*)
- Fully configurable visibility rules
- Advanced masking based on **% of target HP**
- Separate thresholds for **damage** and **healing**
- Optional colored text (damage / healing / critical)
- Works with Foundry VTT **v13** and **dnd5e 5.2.5**

---

## Settings

### Real Number Visibility Mode

Controls which tokens show real numbers to players:

- **None** — no real numbers anywhere
- **Own tokens only** — only tokens owned by the player
- **Allies only** — own + friendly tokens
- **Team only** — own + friendly + neutral tokens
- **All** — all tokens show real numbers

---

### Display Mode

What happens to hidden numbers:

- **Hide completely** — nothing is shown
- **Mask: simple**
  - Damage → *Hit*
  - Healing → *Heal*
  - Critical → *Critical!*
- **Mask: advanced**
  - Damage scaled by % of max HP:
    - Light wound
    - Wound
    - Heavy wound
    - Crushing blow
  - Healing scaled similarly:
    - Recovered a little
    - Recovered
    - Recovered significantly

---

### Advanced Mask Thresholds

You can configure thresholds for advanced mode:

#### Damage thresholds (% of max HP)
- Wound
- Heavy wound
- Crushing blow

#### Healing thresholds (% of max HP)
- Recovered
- Recovered significantly

The module automatically ensures thresholds stay in valid order.

---

### Colorize Masked Text

- Damage → red
- Healing → green
- Critical → gold

---

## Why use this module?

By default, players can see exact damage numbers, which:
- reveals resistances and vulnerabilities
- exposes enemy HP indirectly
- encourages meta-gaming

This module restores uncertainty and immersion:
- players react to outcomes, not numbers
- enemies feel less predictable
- combat becomes more narrative-driven

---

## Compatibility

- Foundry VTT **v13**
- dnd5e **5.2.5**

⚠️ Note:
If another module renders damage numbers separately (e.g. visual FX modules), this module may not affect them.

---

## Installation

### Manifest URL

1. Open Foundry Setup
2. Go to **Add-on Modules**
3. Click **Install Module**
4. Paste the manifest URL

## License

MIT License
