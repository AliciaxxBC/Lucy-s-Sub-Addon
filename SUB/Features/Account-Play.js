/* Lucy Account Play: status-only SUB listener.
 * Never reads, stores, or transmits login-field contents.
 */
(() => {
  "use strict";
  const ROOT = window;
  if (!ROOT.LucySUBFeatures) {
    console.error("[Lucy Account Play] SUB feature composer is not loaded.");
    return;
  }
  ROOT.LucySUBFeatures.registerModule({
    id: "account-play",
    register(listener) {
      const STATE_KEY = "__LUCY_ACCOUNT_PLAY_BOOT_STATUS__";
      if (!ROOT[STATE_KEY]) {
        ROOT[STATE_KEY] = {
          loginScreenSeen: false,
          inputActivity: false,
          loginFieldCurrentlyPresent: false,
          lastSeenAt: null
        };
      }
      const state = ROOT[STATE_KEY];
      const unregister = listener.registerCommand("accountplay.status", () => ({
        loginScreenSeen: Boolean(state.loginScreenSeen),
        inputActivity: Boolean(state.inputActivity)
      }));
      return () => unregister?.();
    }
  });
  console.info("[Lucy Account Play] Status-only SUB module registered.");
})();
