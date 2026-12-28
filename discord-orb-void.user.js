// ==UserScript==
// @name         Discord Orb Void
// @version      1.1.0
// @author       rawmearzu
// @license      MIT
// @description  Panel for The Void badge: levels, progress, balance and throwing Orbs.
// @homepageURL  https://github.com/rawmearzu/discord-orb-void
// @downloadURL  https://raw.githubusercontent.com/rawmearzu/discord-orb-void/main/discord-orb-void.user.js
// @updateURL    https://raw.githubusercontent.com/rawmearzu/discord-orb-void/main/discord-orb-void.user.js
// @match        https://discord.com/*
// @match        https://ptb.discord.com/*
// @match        https://canary.discord.com/*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

// Works as a userscript, or pasted into DevTools (browser, Stable, PTB, Canary).
(() => {
    "use strict";
    const SINK_ID = "1586948886608478208";
    const ID = "orb-void";
    // Userscript managers define GM_info; a plain console does not.
    const IN_CONSOLE = typeof GM_info === "undefined";

    if (!/^((ptb|canary)\.)?discord\.com$/.test(location.hostname)) {
        console.error("Orb Void: run this on discord.com, ptb.discord.com or canary.discord.com.");
        return;
    }

    // Fallback names and costs; Discord's badge data replaces them when it loads.
    const LEVELS = "Eclipse:1,Meteorite:500,Comet:1000,Cosmic Glow:5000,Protostar:10000,Supergiant:30000,Nebula:100000,Magnetar:200000,Supernova:300000,Quasar:500000"
        .split(",").map(s => ({ name: s.split(":")[0], need: Number(s.split(":")[1]) }));

    const CSS = `
#ID{--brand:var(--brand-500,#5865f2);--tile:var(--background-secondary,var(--background-base-lower,#2b2d31));position:fixed;inset:0;z-index:100000;display:grid;place-items:center;background:#000b;font:14px/1.4 var(--font-primary,system-ui);color:var(--text-default,var(--text-normal,#dbdee1))}
#ID *{box-sizing:border-box;margin:0}
#ID .modal{width:min(600px,94vw);max-height:92vh;overflow:auto;display:grid;gap:14px;padding:20px;border-radius:16px;background:var(--modal-background,var(--background-base-low,#313338))}
#ID .row{display:flex;gap:12px;align-items:center}
#ID .grow{flex:1}
#ID .tile{background:var(--tile);border-radius:8px;padding:12px}
#ID .levels{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}
#ID button,#ID input{font:inherit;color:inherit;border:2px solid transparent;border-radius:8px;padding:8px 14px;background:var(--tile);cursor:pointer}
#ID input{width:100%;background:var(--input-background,var(--background-base-lowest,#1e1f22));cursor:text}
#ID .level{padding:8px 4px;display:grid;justify-items:center;gap:4px;font-size:12px}
#ID .level[aria-pressed=true]{border-color:var(--brand)}
#ID .locked img{opacity:.45;filter:grayscale(1)}
#ID img,#ID .num{width:44px;height:44px;display:grid;place-items:center}
#ID small{color:var(--text-muted,#949ba4)}
#ID progress{width:100%;height:8px;accent-color:var(--brand)}
#ID .primary{background:var(--brand);color:#fff}
#ID .danger{background:var(--status-danger,#da373c)}
#ID button:disabled{opacity:.5;cursor:not-allowed}`.replaceAll("#ID", `#${ID}`);

    const el = (tag, props = {}, ...kids) => {
        const node = Object.assign(document.createElement(tag), props);
        node.append(...kids);
        return node;
    };
    const fmt = n => n.toLocaleString();
    const icon = (src, fallback) => src ? el("img", { src, alt: "" }) : el("span", { className: "num", textContent: fallback });
    const iconUrl = v => !v || /^(https?:|data:|\/)/.test(v) ? v : `https://cdn.discordapp.com/badge-icons/${v}.png`;
    const errorText = e => e?.body?.message || e?.message || e?.status || "unknown error";

    function findClient() {
        const chunks = window.webpackChunkdiscord_app;
        if (!chunks) throw new Error("Discord has not finished loading. Wait, then press Refresh.");
        const runtimes = [];
        chunks.push([[Symbol()], {}, r => runtimes.push(r)]);
        chunks.pop();
        const isClient = o => ["get", "post", "put", "del"].every(k => typeof o?.[k] === "function") && !o.call;
        for (const mod of runtimes.flatMap(r => Object.values(r?.c || {}))) {
            try {
                if (mod.exports === window) continue;
                const found = [mod.exports, ...Object.values(mod.exports || {})].find(isClient);
                if (found) return found;
            } catch { /* some exports throw on access */ }
        }
        throw new Error("Discord's request client was not found.");
    }

    function open() {
        document.getElementById(ID)?.remove();
        let client, balance = null, thrown = null, chosen = -1, armed = false, busy = false, message = "", loadError = "";

        const hero = el("div");
        const title = el("h2");
        const bar = el("progress", { max: 1 });
        const subtitle = el("small");
        const stats = el("div", { className: "tile" });
        const levels = el("div", { className: "levels" });
        const input = el("input", { type: "number", min: 1, step: 1, placeholder: "Orbs to throw" });
        const status = el("small", { role: "status" });
        const send = el("button");
        const close = el("button", { textContent: "Close", onclick: () => root.remove() });
        const reload = el("button", { textContent: "Refresh", onclick: () => { message = ""; load(); } });

        function render() {
            const n = Number(input.value);
            const valid = Number.isSafeInteger(n) && n > 0;
            const enough = balance !== null && n <= balance;
            const reached = LEVELS.filter(l => thrown !== null && thrown >= l.need).length;
            const current = LEVELS[reached - 1], next = LEVELS[reached], from = current?.need || 0;

            hero.replaceChildren(icon(current?.icon, "?"));
            title.textContent = current ? `The Void: ${current.name}` : "The Void";
            bar.value = thrown === null ? 0 : next ? (thrown - from) / (next.need - from) : 1;
            subtitle.textContent = loadError ? loadError : thrown === null ? "Loading..." : next ? `${fmt(next.need - thrown)} Orbs to ${next.name}` : "Top level reached";
            stats.textContent = `Balance: ${balance === null ? "?" : fmt(balance)} Orbs. Thrown: ${thrown === null ? "?" : fmt(thrown)} Orbs.`;

            levels.replaceChildren(...LEVELS.map((level, i) => {
                const note = i < reached ? "Reached" : thrown === null ? `${fmt(level.need)} total` : `${fmt(level.need - thrown)} more`;
                const button = el("button", { className: i < reached ? "level" : "level locked", onclick: () => {
                    chosen = i;
                    armed = false;
                    message = thrown === null ? "Your progress hasn't loaded." : i < reached ? `You already have ${level.name}.` : "";
                    input.value = message ? "" : level.need - thrown;
                    render();
                } }, icon(level.icon, i + 1), level.name, el("small", { textContent: note }));
                button.setAttribute("aria-pressed", chosen === i);
                return button;
            }));

            send.disabled = busy || !valid || !enough;
            send.className = armed ? "danger" : "primary";
            send.textContent = armed ? `Confirm: spend ${fmt(n)}` : "Throw Orbs";
            status.textContent = message || (!valid ? "Pick a level or type an amount."
                : balance === null ? "Your balance hasn't loaded."
                : enough ? `You'll have ${fmt(balance - n)} Orbs left.` : `You need ${fmt(n - balance)} more Orbs.`);
        }

        async function load() {
            armed = false;
            loadError = "";
            render();
            const get = async (url, use) => {
                try {
                    client ??= findClient();
                    use((await client.get({ url })).body);
                } catch (e) {
                    console.error("Orb Void:", url, e);
                    loadError += `${url.split("/@me/")[1]} failed (${e?.status || ""} ${errorText(e)}). `;
                }
                render();
            };
            await Promise.all([
                get("/users/@me/virtual-currency/balance", body => { balance = body?.balance ?? null; }),
                get("/users/@me/badges/23", badge => {
                    thrown = badge.stats?.find(s => s.unit === "burnt_orbs")?.value
                        ?? badge.progress?.find(p => p.unit === "burnt_orbs")?.current ?? null;
                    if (thrown === null) loadError += "Discord returned no thrown total. ";
                    badge.tiers?.forEach((tier, i) => {
                        if (LEVELS[i]) Object.assign(LEVELS[i], {
                            name: tier.name || LEVELS[i].name,
                            need: tier.requirements?.[0]?.threshold ?? tier.threshold ?? LEVELS[i].need,
                            icon: iconUrl(tier.simple_icon_url || tier.complex_icon_static_url || tier.icon)
                        });
                    });
                })
            ]);
        }

        input.oninput = () => { chosen = -1; armed = false; message = ""; render(); };

        send.onclick = async () => {
            if (!armed) { armed = true; return render(); }
            const quantity = Number(input.value);
            armed = false;
            busy = true;
            message = "Sending...";
            render();
            try {
                await client.post({
                    url: "/users/@me/virtual-currency/orb-void",
                    body: { sink_id: SINK_ID, quantity, batch_timestamp: new Date() }
                });
                input.value = "";
                chosen = -1;
                message = `Threw ${fmt(quantity)} Orbs into the Void.`;
                await load();
            } catch (e) {
                message = `Failed: ${errorText(e)}`;
            }
            busy = false;
            render();
        };

        const root = el("div", { id: ID }, el("style", { textContent: CSS }),
            el("div", { className: "modal", role: "dialog", ariaLabel: "Orb Void" },
                el("div", { className: "row" }, hero, el("div", { className: "grow" }, title, bar, subtitle)),
                stats, levels, input, status,
                el("div", { className: "row" }, el("span", { className: "grow" }), close, reload, send)));
        document.body.append(root);
        render();
        load();
    }

    // Re-running replaces the old button and panel instead of stacking them.
    document.getElementById(ID)?.remove();
    document.getElementById(`${ID}-launcher`)?.remove();
    document.body.append(el("button", {
        id: `${ID}-launcher`, textContent: "Orb Void", onclick: open,
        style: "position:fixed;right:16px;bottom:80px;z-index:99999;padding:8px 12px;border:0;border-radius:8px;background:#5865f2;color:#fff;cursor:pointer"
    }));

    // Someone pasting into the console wants the panel now.
    if (IN_CONSOLE) open();
})();
