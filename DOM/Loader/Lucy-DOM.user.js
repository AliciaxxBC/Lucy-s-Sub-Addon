// ==UserScript==
// @name         Lucy DOM
// @namespace    https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @description  Lucy controller interface and V3 room transport.
// @version      1.28.0
// @include      /^https:\/\/(?:[a-z0-9-]+\.)*(?:bondageprojects\.elementfx\.com|bondage-europe\.com|bondageeurope\.com|bondageprojects\.com|bondage-asia\.com)(?:\/.*)?$/
// @exclude      *://*/changelog.html*
// @run-at       document-end
// @inject-into  page
// @author       AliciaxxBC
// @noframes
// @grant        none
// @homepageURL  https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Loader/Lucy-DOM.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Loader/Lucy-DOM.user.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Core/DOM-Core.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/Shared/BC-V3-Transport.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/DOM-Features.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/Control-Panel.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/Controls/Luck.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/Controls/Sedate.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/Controls/Blindness.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/Controls/Type.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/DOM/Features/Controls/Words.js
// ==/UserScript==

(() => {
  "use strict";

  const ROOT = window;
  const INSTANCE_KEY = "__LUCY_DOM_LOADER__";

  if (ROOT[INSTANCE_KEY]?.stop) {
    try {
      ROOT[INSTANCE_KEY].stop();
    } catch (error) {
      console.warn("[Lucy DOM] Previous instance cleanup failed:", error);
    }
  }

  let timer = null;
  let started = false;

  function gameIsReady() {
    const memberNumber = Number(ROOT.Player?.MemberNumber);

    return Number.isSafeInteger(memberNumber) &&
      memberNumber > 0 &&
      typeof ROOT.ServerSend === "function" &&
      typeof ROOT.ChatRoomMessage === "function" &&
      ROOT.LucyDOM &&
      ROOT.LucyDOMCore &&
      ROOT.LucyBCV3Transport &&
      ROOT.LucyModSDK?.api;
  }

  function start() {
    if (started || !gameIsReady()) return false;

    const controller = ROOT.LucyDOM;

    if (controller.getTransport()) {
      console.warn(
        "[Lucy DOM] A transport is already attached. Refusing to replace it."
      );
      return true;
    }

    const transport = ROOT.LucyBCV3Transport.create({
      role: "controller",
      localId: controller.id
    });

    try {
      controller.attachTransport(transport);
    } catch (error) {
      transport.close();
      throw error;
    }

    started = true;

    const instance = {
      controller,
      transport,
      stop() {
        if (ROOT[INSTANCE_KEY] !== instance) return;

        try {
          controller.stop();
        } finally {
          transport.close();
          delete ROOT[INSTANCE_KEY];
        }
      }
    };

    ROOT[INSTANCE_KEY] = instance;
    console.info("[Lucy DOM] Controller connected to the V3 room transport.");
    return true;
  }

  timer = setInterval(() => {
    try {
      if (start()) {
        clearInterval(timer);
        timer = null;
      }
    } catch (error) {
      clearInterval(timer);
      timer = null;
      console.error("[Lucy DOM] Startup failed:", error);
    }
  }, 500);

  if (start()) {
    clearInterval(timer);
    timer = null;
  }
})();
