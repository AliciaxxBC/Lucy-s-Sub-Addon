// ==UserScript==
// @name         Lucy SUB
// @namespace    https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @version      1.0.0
// @description  Lucy listener client and V3 room transport.
// @author       AliciaxxBC
// @match        https://www.bondageprojects.elementfx.com/*
// @match        https://bondageprojects.elementfx.com/*
// @match        https://www.bondageprojects.com/*
// @match        https://bondageprojects.com/*
// @match        https://www.bondage-europe.com/*
// @match        https://bondage-europe.com/*
// @match        https://www.bondage-asia.com/*
// @match        https://bondage-asia.com/*
// @run-at       document-idle
// @noframes
// @grant        none
// @homepageURL  https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Core/SUB-Core.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/Shared/BC-V3-Transport.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/SUB-Features.js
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

    const listener = ROOT.LucySUBCore.create({
      label: "Lucy Listener"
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
