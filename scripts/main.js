const MODULE = "sf2e-void-ui";

// The stylesheet keys everything off <html data-sf2e-theme="...">.
function applyTheme(theme) {
    if (theme === "off") delete document.documentElement.dataset.sf2eTheme;
    else document.documentElement.dataset.sf2eTheme = theme;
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
    applyTheme(game.settings.get(MODULE, "theme"));
});
