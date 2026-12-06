/* Lucy Account Play: SUB-side login-field presence monitor.
 * Reports field presence and character count only; never reads or transmits
 * the password string itself.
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
      let characterCount = 0;
      let detected = false;
      let stopped = false;

      function refreshCount() {
        if (!input || !input.isConnected) {
          characterCount = 0;
          return;
        }
        // Only the length is read; the password text is never copied.
        characterCount = String(input.value || "").length;
      }

      function onInput() {
        refreshCount();
      }

      function attach() {
        if (stopped) return;
        const field = document.getElementById("InputPassword");

        if (!field) {
          if (input) input.removeEventListener("input", onInput);
          input = null;
          detected = false;
          characterCount = 0;
          return;
        }

        if (field === input) {
          refreshCount();
          detected = true;
          return;
        }

        if (input) input.removeEventListener("input", onInput);
        input = field;
        input.addEventListener("input", onInput);
        detected = true;
        refreshCount();
      }

      attach();

      observer = new MutationObserver(attach);
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });

      const unregister = listener.registerCommand(
        "accountplay.status",
        () => {
          attach();
          refreshCount();
          return {
            detected,
            populated: detected && characterCount > 0,
            characterCount,
            fieldType: input ? String(input.type || "text") : null
          };
        }
      );

      return () => {
        stopped = true;
        observer?.disconnect();
        input?.removeEventListener("input", onInput);
        input = null;
        characterCount = 0;
        detected = false;
        unregister?.();
      };
    }
  });

  console.info("[Lucy Account Play] SUB status monitor registered.");
})();
