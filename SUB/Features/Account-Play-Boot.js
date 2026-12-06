/* Lucy Account Play boot monitor.
 * Runs on the menu/login screen before Player.MemberNumber exists.
 * Tracks login-field presence and input activity only; never reads field contents.
 */
(() => {
  "use strict";

  const ROOT = window;
  const STATE_KEY = "__LUCY_ACCOUNT_PLAY_BOOT_STATUS__";
  const INSTANCE_KEY = "__LUCY_ACCOUNT_PLAY_BOOT_MONITOR__";

  const previous = ROOT[INSTANCE_KEY];
  if (previous && typeof previous.stop === "function") {
    try {
      previous.stop();
    } catch (error) {
      console.warn("[Lucy Account Play Boot] Previous monitor cleanup failed:", error);
    }
  }

  const state = ROOT[STATE_KEY] || {
    loginScreenSeen: false,
    inputActivity: false,
    loginFieldCurrentlyPresent: false,
    lastSeenAt: null
  };

  let field = null;
  let observer = null;
  let stopped = false;

  function onInput() {
    state.inputActivity = true;
  }

  function detachField() {
    if (field) {
      field.removeEventListener("input", onInput);
      field = null;
    }
    state.loginFieldCurrentlyPresent = false;
  }

  function scan() {
    if (stopped) return;

    const found = document.getElementById("InputPassword");

    if (!found) {
      detachField();
      return;
    }

    if (found !== field) {
      detachField();
      field = found;
      field.addEventListener("input", onInput);
    }

    state.loginScreenSeen = true;
    state.loginFieldCurrentlyPresent = true;
    if (state.lastSeenAt === null) state.lastSeenAt = Date.now();
  }

  scan();

  if (document.documentElement) {
    observer = new MutationObserver(scan);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  const instance = {
    stop() {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      observer = null;
      detachField();
      if (ROOT[INSTANCE_KEY] === instance) {
        delete ROOT[INSTANCE_KEY];
      }
    }
  };

  ROOT[STATE_KEY] = state;
  ROOT[INSTANCE_KEY] = instance;

  console.info("[Lucy Account Play Boot] Status-only login monitor ready.");
})();
