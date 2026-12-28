<div align="center">

# Discord Orb Void
</div>

   <p align="center"><img src="rawmearzu.png" alt="Preview" width="500"></p>

---

A single-file userscript that adds an **Orb Void** button to Discord in the browser. The panel shows The Void badge levels, your progress and Orb balance, and lets you throw Orbs.

> [!WARNING]
> Running scripts on your account is against Discord's Terms of Service and could get it flagged.
> Thrown Orbs are gone for good. Read the code before you run it.

## Availability

This only works for accounts whose ID is included in Discord's rollout. Running the script does not add your account to it.

Rollout info, Variant 1 (25.25% of positions, out of 10,000):

```
50 - 100 / 600 - 1000 / 1475 - 2000 / 3500 - 5050
```

These ranges are rollout positions worked out from your ID, not the ID itself. Discord can change them at any time.

## Install

**Userscript manager:** install Tampermonkey or Violentmonkey, add `discord-orb-void.user.js`, then reload Discord.

**Console:** open Discord (stable, PTB or Canary) in a browser, press F12, paste the whole file into the Console and press Enter.

## Use

1. Click **Orb Void** at the bottom right.
2. Pick a level, or type an amount.
3. Click **Throw Orbs**, then click again to confirm.

## Notes

- It relies on undocumented Discord endpoints, which can change at any time.
- It sends requests only through Discord's own client.
- Not affiliated with or endorsed by Discord Inc.

## License

MIT. See [LICENSE](LICENSE).
