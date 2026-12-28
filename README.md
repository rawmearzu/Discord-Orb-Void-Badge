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

**Userscript manager:** Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/), add `discord-orb-void.user.js`, then reload Discord.

**Console:** Open Discord (Stable, PTB or Canary) in a browser, press F12, paste the whole file into the Console and press Enter.

## Use

1. Click **Orb Void** at the bottom right.
2. Pick a badge level or enter a custom amount.
3. Click **Throw Orbs**.
4. Review the amount and click **Confirm: spend [Number]**.
5. Wait for the request to complete.

## Understanding the Panel

| Display / Message | Meaning |
|---|---|
| Balance | Your available Orbs. |
| Thrown | Total Orbs already thrown into The Void. |
| Orbs to [Level] | Orbs needed to reach the next level. |
| Reached | This badge level is already unlocked. |
| [Number] more | Additional Orbs required for this level. |
| Top level reached | You've unlocked the highest badge level. |
| Loading... | Fetching your balance and badge progress. |
| Pick a level or type an amount. | Select a level or enter an Orb amount. |
| Your progress hasn't loaded. | Badge progress isn't available yet. |
| You already have [Level]. | You've already unlocked the selected level. |
| Your balance hasn't loaded. | Your Orb balance isn't available yet. |
| You'll have [Number] Orbs left. | Your remaining balance after throwing. |
| You need [Number] more Orbs. | You don't have enough Orbs. |
| Sending... | Your request is being processed. |
| Threw [Number] Orbs into the Void. | Discord accepted your request. |
| Failed: [Error] | The request failed. Check the displayed error. |

**Buttons:**
- **Throw Orbs:** Starts the confirmation process.
- **Confirm: spend [Number]:** Submits the Orb transaction.
- **Refresh:** Reloads your balance and badge progress.
- **Close:** Closes the panel.

> [!IMPORTANT]
> Throwing Orbs is permanent. Always verify the amount before confirming.

## Notes

- Relies on undocumented Discord endpoints, which can change at any time.
- Sends requests through Discord's own client.
- Not affiliated with or endorsed by Discord Inc.

## License

MIT. See [LICENSE](LICENSE).
