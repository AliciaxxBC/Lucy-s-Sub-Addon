// ==UserScript==
// @name         Lucy SUB
// @namespace    https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @description  Lucy listener client and V3 room transport.
// @version      1.28.0
// @include      /^https:\/\/(?:[a-z0-9-]+\.)*(?:bondageprojects\.elementfx\.com|bondage-europe\.com|bondageeurope\.com|bondageprojects\.com|bondage-asia\.com)(?:\/.*)?$/
// @exclude      *://*/changelog.html*
// @run-at       document-end
// @inject-into  page
// @author       AliciaxxBC
// @noframes
// @grant        none
// @homepageURL  https://github.com/AliciaxxBC/Lucy-s-Sub-Addon
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Loader/Lucy-SUB.user.js
// @require      https://cdn.jsdelivr.net/npm/bondage-club-mod-sdk@1.2.0/dist/bcmodsdk.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/Shared/Lucy-Mod-SDK.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Core/SUB-Core.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/Shared/BC-V3-Transport.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/SUB-Features.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Luck.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Sedate.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Blindness.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Type.js
// @require      https://raw.githubusercontent.com/AliciaxxBC/Lucy-s-Sub-Addon/main/SUB/Features/Words.js
// ==/UserScript==

(() => {
  "use strict";

  const ROOT = window;
  const INSTANCE_KEY = "__LUCY_SUB_LOADER__";

  const previous = ROOT[INSTANCE_KEY];
  if (previous && typeof previous.stop === "function") {
    try {
      previous.stop();
    } catch (error) {
      console.warn("[Lucy SUB] Previous instance cleanup failed:", error);
    }
  }

  let timer = null;
  let started = false;
  let stopped = false;
  let listener = null;
  let transport = null;

  function gameIsReady() {
    const memberNumber = Number(ROOT.Player?.MemberNumber);

    return Number.isSafeInteger(memberNumber) &&
      memberNumber > 0 &&
      typeof ROOT.ServerSend === "function" &&
      typeof ROOT.ChatRoomMessage === "function" &&
      ROOT.LucySUBCore &&
      ROOT.LucySUBFeatures &&
      ROOT.LucyBCV3Transport &&
      ROOT.LucyModSDK?.api;
  }

  function start() {
    if (started || stopped || !gameIsReady()) return false;

    const playerName = String(
      ROOT.Player?.Name ||
      ROOT.Player?.Nickname ||
      ROOT.Character?.Name ||
      "Lucy Listener"
    ).trim();

    let nextListener = null;
    let nextTransport = null;

    try {
      nextListener = ROOT.LucySUBCore.create({
        label: playerName || "Lucy Listener",
        metadata: { name: playerName || "Lucy Listener" }
      });

      nextTransport = ROOT.LucyBCV3Transport.create({
        role: "listener",
        localId: nextListener.id
      });

      nextListener.attachTransport(nextTransport);
      ROOT.LucySUBFeatures.compose(nextListener);
    } catch (error) {
      try {
        nextListener?.stop();
      } finally {
        nextTransport?.close();
      }
      throw error;
    }

    listener = nextListener;
    transport = nextTransport;
    started = true;

    console.info("[Lucy SUB] Listener connected to the V3 room transport.");
    return true;
  }

  const instance = {
    stop() {
      if (stopped) return;
      stopped = true;

      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }

      if (ROOT[INSTANCE_KEY] === instance) {
        delete ROOT[INSTANCE_KEY];
      }

      if (started) {
        try {
          ROOT.LucySUBFeatures.stop();
          listener?.stop();
        } finally {
          transport?.close();
          listener = null;
          transport = null;
          started = false;
        }
      }
    }
  };

  // Publish the controller before starting the poll so a second evaluation
  // can always stop the first one, even if no player exists yet.
  ROOT[INSTANCE_KEY] = instance;

  try {
    if (!start()) {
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
    }
  } catch (error) {
    instance.stop();
    console.error("[Lucy SUB] Startup failed:", error);
  }
})();
