const MODULE = "sf2e-void-ui";

// The stylesheets key everything off attributes on <html>:
// data-sf2e-theme (palette), data-sft-chat (chat log restyle), data-sft-font (display font).
function applyTheme(theme) {
    if (theme === "off") delete document.documentElement.dataset.sf2eTheme;
    else document.documentElement.dataset.sf2eTheme = theme;
}

function applyFlag(key, on) {
    if (on) document.documentElement.dataset[key] = "";
    else delete document.documentElement.dataset[key];
}

Hooks.once("init", () => {
    game.settings.register(MODULE, "theme", {
        name: "UI theme",
        hint: "Restyles the Foundry interface and SF2e sheets. Looks best with Foundry's own colour scheme set to Dark.",
        scope: "client", // per browser, so each player picks their own; readable during init
        config: true,
        type: String,
        choices: {
            void: "Void: black glass, cyan glow",
            nebula: "Nebula: deep violet, magenta glow",
            hazard: "Hazard: amber terminal",
            slate: "Slate: soft dark grey",
            off: "Off (system default look)",
        },
        default: "void",
        onChange: applyTheme,
    });

    game.settings.register(MODULE, "chatCards", {
        name: "Holo chat cards",
        hint: "Restyles the chat log: framed portraits, player-coloured headers, whisper and GM-only badges, glowing roll results and themed buttons.",
        scope: "client",
        config: true,
        type: Boolean,
        default: true,
        onChange: (on) => applyFlag("sftChat", on),
    });

    game.settings.register(MODULE, "displayFont", {
        name: "Sci-fi heading font",
        hint: "Uses the bundled Oxanium font for window titles, chat card titles, names and roll totals. Body text is unchanged.",
        scope: "client",
        config: true,
        type: Boolean,
        default: true,
        onChange: (on) => applyFlag("sftFont", on),
    });

    applyTheme(game.settings.get(MODULE, "theme"));
    applyFlag("sftChat", game.settings.get(MODULE, "chatCards"));
    applyFlag("sftFont", game.settings.get(MODULE, "displayFont"));
});

/* ---------- Chat messages ---------- */

const ROLL_BADGES = {
    secret: { label: "Secret", icon: "fa-eye-slash" },
    self: { label: "Self", icon: "fa-user-secret" },
    gm: { label: "GM only", icon: "fa-user-shield" },
    whisper: { label: "Whisper", icon: "fa-comment-dots" },
};

function rollBadgeFor(message) {
    const whisper = message.whisper ?? [];
    const authorId = message.author?.id;
    if (message.blind) return "secret";
    if (!whisper.length) return null;
    if (message.isRoll) {
        return whisper.length === 1 && whisper[0] === authorId ? "self" : "gm";
    }
    return "whisper";
}

// Enemies get a red header edge instead of the player colour, unless their token's
// disposition is Secret (so the colour doesn't give the game away).
function allianceFor(message) {
    const actor = message.speakerActor ?? message.actor;
    if (!actor) return null;
    const token = message.token ?? null;
    if (token?.disposition === CONST.TOKEN_DISPOSITIONS.SECRET) return null;
    const alliance = actor.alliance;
    return typeof alliance === "string" ? alliance : null;
}

Hooks.on("renderChatMessageHTML", (message, html) => {
    try {
        if (!(html instanceof HTMLElement)) return;

        const color = message.author?.color?.css ?? message.author?.color?.toString?.() ?? null;
        if (color) html.style.setProperty("--sft-player", color);

        const alliance = allianceFor(message);
        if (alliance) html.dataset.sftAlliance = alliance;

        const badge = rollBadgeFor(message);
        const header = html.querySelector(".message-header");
        if (badge && header && !header.querySelector(".sft-rolltype")) {
            const { label, icon } = ROLL_BADGES[badge];
            const el = document.createElement("span");
            el.className = `sft-rolltype ${badge}`;
            el.innerHTML = `<i class="fa-solid ${icon}" inert></i> ${label}`;
            const meta = header.querySelector(".message-metadata");
            if (meta) meta.prepend(el);
            else header.append(el);
            html.dataset.sftRolltype = badge;
        }
    } catch (err) {
        console.warn(`${MODULE} | could not decorate chat message`, err);
    }
});
