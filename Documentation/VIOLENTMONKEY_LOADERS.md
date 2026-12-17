# Violentmonkey loaders

Both production userscripts are present in this repository. Install both for the complete Lucy controller/listener addon.

## DOM loader

File: `DOM/Loader/Lucy-DOM.user.js`

- Runs on the supported Bondage Club domains and pages, not only inside a chat room.
- Loads DOM Core, shared V3 transport, DOM feature composer, Control Panel and the five DOM controls.
- DOM Core creates the floating on-screen controller when the page document is ready. This is not a Profile > Extensions entry.
- The loader waits for a logged-in Player, room messaging functions and the shared Mod SDK registration before attaching the controller transport.

Load order:
1. `DOM/Core/DOM-Core.js`
2. `Shared/BC-V3-Transport.js`
3. `DOM/Features/DOM-Features.js`
4. `DOM/Features/Control-Panel.js`
5. `DOM/Features/Controls/Luck.js`
6. `DOM/Features/Controls/Sedate.js`
7. `DOM/Features/Controls/Blindness.js`
8. `DOM/Features/Controls/Type.js`
9. `DOM/Features/Controls/Words.js`
10. DOM loader bootstrap attaches a controller transport using `LucyDOM.id`.

## SUB loader

File: `SUB/Loader/Lucy-SUB.user.js`

- Runs on supported Bondage Club pages, including before account login.
- Loads the pinned Bondage Club Mod SDK 1.2.0 dependency from jsDelivr.
- Loads `Shared/Lucy-Mod-SDK.js` immediately after the SDK. It registers the addon once as `LucySUB` / `Lucy SUB Addon`, version `1.28.0`, repository `https://github.com/AliciaxxBC/Lucy-s-Sub-Addon`.
- Then loads SUB Core, shared V3 transport, SUB composer and listener feature modules.
- Waits for a logged-in Player and room messaging functions before creating a listener.

Load order:
1. Bondage Club Mod SDK 1.2.0 (CDN `dist/bcmodsdk.js`)
2. `Shared/Lucy-Mod-SDK.js`
3. `SUB/Core/SUB-Core.js`
4. `Shared/BC-V3-Transport.js`
5. `SUB/Features/SUB-Features.js`
6. `SUB/Features/Luck.js`
7. `SUB/Features/Sedate.js`
8. `SUB/Features/Blindness.js`
9. `SUB/Features/Type.js`
10. `SUB/Features/Words.js`
11. SUB loader bootstrap creates the listener, creates a listener transport using the generated `listener.id`, attaches it and composes SUB features.

The SUB loader owns the only SDK dependency and registration. DOM waits for `window.LucyModSDK.api`, so both sides share the same SDK instance and addon identity. Feature code must reuse this API; do not register another Mod SDK mod from a feature.

## Installation and updates

Install:
- `https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Loader/Lucy-DOM.user.js`
- `https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js`

Both include raw GitHub `@downloadURL` and `@updateURL` metadata. Updating the two loaders pulls current source and the pinned SDK library dependency. The SDK CDN must be reachable for SUB registration and hooks to initialize.

Do not load DOM source from the SUB loader or SUB source from the DOM loader. Do not add a Profile > Extensions menu.
