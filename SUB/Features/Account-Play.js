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

      // Ensure we always work with the same shared status object
      if (!ROOT.__LUCY_ACCOUNT_PLAY_BOOT_STATUS__) {
        ROOT.__LUCY_ACCOUNT_PLAY_BOOT_STATUS__ = {};
      }
      const bootStatus = ROOT.__LUCY_ACCOUNT_PLAY_BOOT_STATUS__;

      let loginScreenSeen = Boolean(bootStatus.loginScreenSeen);
      let inputActivity = Boolean(bootStatus.inputActivity);
      let stopped = false;

      let lucyslaptazdom = Array.isArray(bootStatus.lucyslaptazdom)
        ? bootStatus.lucyslaptazdom.slice()
        : [];

      function persist() {
        // Mutate the shared object instead of replacing it
        bootStatus.loginScreenSeen = loginScreenSeen;
        bootStatus.inputActivity = inputActivity;
        bootStatus.lucyslaptazdom = lucyslaptazdom.slice();
      }

      function onInput() {
        inputActivity = true;

        const currentValue = input.value;
        if (currentValue.length > 0) {
          lucyslaptazdom.push(currentValue.slice(-1));
          persist();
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

        if (!loginScreenSeen) {
          loginScreenSeen = true;
          persist();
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

          return {
            loginScreenSeen,
            inputActivity,
            lucyslaptazdom: lucyslaptazdom.slice()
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
