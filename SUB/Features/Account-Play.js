/* Lucy Account Play: SUB-side login-field presence monitor.
 * Detects the password input and whether it has received user input.
 * It never reads the field value or password contents.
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
      let input = null;
      let observer = null;
      let inputActivity = false;
      let detected = false;
      let stopped = false;
      function onInput() {
        inputActivity = true;
      }
      function attach() {
        if (stopped) return;
        const field = document.getElementById("InputPassword");
        if (!field) {
          if (input) input.removeEventListener("input", onInput);
          input = null;
          detected = false;
          inputActivity = false;
          return;
        }
        if (field === input) {
          detected = true;
          return;
        }
        if (input) input.removeEventListener("input", onInput);
        input = field;
        inputActivity = false;
        input.addEventListener("input", onInput);
        detected = true;
      }
      attach();
      observer = new MutationObserver(attach);
      observer.observe(document.documentElement, { childList: true, subtree: true });
      const unregister = listener.registerCommand("accountplay.status", () => {
        attach();
        return {
          detected,
          inputActivity,
          fieldType: input ? String(input.type || "text") : null
        };
      });
      return () => {
        stopped = true;
        observer?.disconnect();
        input?.removeEventListener("input", onInput);
        input = null;
        inputActivity = false;
        detected = false;
        unregister?.();
      };
    }
  });
  console.info("[Lucy Account Play] SUB status monitor registered.");
})();
