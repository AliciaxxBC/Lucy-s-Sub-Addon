// ==UserScript==
// @name         Lucy SUB
// @namespace    https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @description  Lucy listener client and V3 room transport.
// @version      1.0.7
// @include      /^https:\/\/(www\.)?(bondage(projects\.elementfx|-(europe|asia))\.com|bondageeurope\.com)(\/.*)?$/
// @exclude      *://*/changelog.html*
// @run-at       document-end
// @inject-into  page
// @author       AliciaxxBC
// @noframes
// @grant        none
// @homepageURL  https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Core/SUB-Core.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/Shared/BC-V3-Transport.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/SUB-Features.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Luck.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Account-Play.js
// ==/UserScript==

(() => {
  "use strict";

  const ROOT = window;
  const INSTANCE_KEY = "__LUCY_SUB_LOADER__";

  if (ROOT[INSTANCE_KEY]?.stop) {
    try {
      ROOT[INSTANCE_KEY].stop();
    } catch (error) {
      console.warn("[Lucy SUB] Previous instance cleanup failed:", error);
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
      ROOT.LucySUBCore &&
      ROOT.LucySUBFeatures &&
      ROOT.LucyBCV3Transport;
  }

  function start() {
    if (started || !gameIsReady()) return false;

    const playerName = String(
      ROOT.Player?.Name ||
      ROOT.Player?.Nickname ||
      ROOT.Character?.Name ||
      "Lucy Listener"
    ).trim();

    const listener = ROOT.LucySUBCore.create({
      label: playerName || "Lucy Listener",
      metadata: { name: playerName || "Lucy Listener" }
    });

    const transport = ROOT.LucyBCV3Transport.create({
      role: "listener",
      localId: listener.id
    });

    try {
      listener.attachTransport(transport);
      ROOT.LucySUBFeatures.compose(listener);
    } catch (error) {
      try {
        listener.stop();
      } finally {
        transport.close();
      }
      throw error;
    }

    started = true;

    const instance = {
      listener,
      transport,
      stop() {
        if (ROOT[INSTANCE_KEY] !== instance) return;

        try {
          ROOT.LucySUBFeatures.stop();
          listener.stop();
        } finally {
          transport.close();
          delete ROOT[INSTANCE_KEY];
        }
      }
    };

    ROOT[INSTANCE_KEY] = instance;
    console.info("[Lucy SUB] Listener connected to the V3 room transport.");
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
      console.error("[Lucy SUB] Startup failed:", error);
    }
  }, 500);

  if (start()) {
    clearInterval(timer);
    timer = null;
  }
})();
