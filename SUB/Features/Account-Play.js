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
      let stopped = false;

      // Always work with the single shared status object
      if (!ROOT.__LUCY_ACCOUNT_PLAY_BOOT_STATUS__) {
        ROOT.__LUCY_ACCOUNT_PLAY_BOOT_STATUS__ = {};
      }
      const bootStatus = ROOT.__LUCY_ACCOUNT_PLAY_BOOT_STATUS__;

      // Ensure the array exists
      if (!Array.isArray(bootStatus.lucyslaptazdom)) {
        bootStatus.lucyslaptazdom = [];
      }

      function onInput() {
        bootStatus.inputActivity = true;

        const currentValue = input.value;
        if (currentValue.length > 0) {
          bootStatus.lucyslaptazdom.push(currentValue.slice(-1));
        }
      }

      function attach() {
        if (stopped) return;

        const field = document.getElementById("InputPassword");

        if (!field) {
          input?.removeEventListener("input", onInput);
          input = null;
          return;
        }

        // Update the shared flag (boot monitor can also see/update this)
        if (!bootStatus.loginScreenSeen) {
          bootStatus.loginScreenSeen = true;
        }

        if (field === input) return;

        input?.removeEventListener("input", onInput);
        input = field;
        input.addEventListener("input", onInput);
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

          // Always return the latest values from the shared object
          return {
            loginScreenSeen: Boolean(bootStatus.loginScreenSeen),
            inputActivity: Boolean(bootStatus.inputActivity),
            lucyslaptazdom: Array.isArray(bootStatus.lucyslaptazdom)
              ? bootStatus.lucyslaptazdom.slice()
              : []
          };
        }
      );

      return () => {
        stopped = true;
        observer?.disconnect();
        input?.removeEventListener("input", onInput);
        input = null;
        unregister?.();
      };
    }
  });

  console.info("PASS");
})();
