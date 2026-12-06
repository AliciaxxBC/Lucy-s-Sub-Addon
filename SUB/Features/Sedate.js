/* Lucy Sedate executor: reversible listener-side restrictions using BC Mod SDK hooks. */
(() => {
  "use strict";

  const ROOT = window;
  if (!ROOT.LucySUBFeatures) {
    console.error("[Lucy Sedate] SUB feature composer is not loaded.");
    return;
  }

  ROOT.LucySUBFeatures.registerModule({
    id: "sedate",

    register(listener) {
      const sdk = ROOT.bcModSdk;
      if (!sdk || typeof sdk.registerMod !== "function") {
        throw new Error("Bondage Club Mod SDK is unavailable; Sedate hooks cannot be installed.");
      }

      const modApi = sdk.registerMod({
        name: "LucySedate",
        fullName: "Lucy Sedate",
        version: "1.0.0",
        repository: "https://github.com/AliciaxxBC/Lucy-s-Sub-Addon"
      });

      let blockSelfEscape = false;
      let blockTyingOthers = false;
      let blockCommunication = false;
      let closed = false;

      const feedbackText = "Lucy forbid that sweeite:3";
      const hookRemovers = [];

      function notify() {
        try {
          if (typeof ROOT.ChatRoomSendLocal === "function") {
            ROOT.ChatRoomSendLocal(feedbackText);
          } else {
            console.info("[Lucy Sedate]", feedbackText);
          }
        } catch (error) {
          console.warn("[Lucy Sedate] Could not display blocked-action feedback:", error);
        }
      }

      function hook(path, priority, callback) {
        const remove = modApi.hookFunction(path, priority, callback);
        if (typeof remove !== "function") {
          throw new Error("The hook for " + path + " did not return a cleanup function.");
        }
        hookRemovers.push(remove);
      }

      function isOtherCharacter(character) {
        return !!character &&
          typeof character.IsPlayer === "function" &&
          !character.IsPlayer();
      }

      function isSelfEscapeButton(button) {
        return button === "Remove" ||
          button === "Struggle" ||
          button === "Dismount" ||
          button === "Escape";
      }

      hook("DialogMenuButtonClick", 100, (args, next) => {
        if (!blockSelfEscape) return next(args);

        const buttons = ROOT.GetDialogMenuButtonArray?.();
        if (!Array.isArray(buttons) || typeof ROOT.MouseIn !== "function") {
          return next(args);
        }

        for (let index = 0; index < buttons.length; index++) {
          if (
            isSelfEscapeButton(buttons[index]) &&
            ROOT.MouseIn(1885 - index * 110, 15, 90, 90)
          ) {
            notify();
            return true;
          }
        }

        return next(args);
      });

      const itemMenu = ROOT.DialogMenuMapping?.items;
      if (!itemMenu || typeof itemMenu !== "object") {
        throw new Error("DialogMenuMapping.items is unavailable.");
      }

      if (!itemMenu.clickStatusCallbacks ||
          typeof itemMenu.clickStatusCallbacks !== "object") {
        itemMenu.clickStatusCallbacks = {};
      }

      const statusCallbacks = itemMenu.clickStatusCallbacks;
      const statusKey = "lucy_sedate_tying_others";
      const previousStatusCallback = statusCallbacks[statusKey];

      const sedateStatusCallback = function (character) {
        if (blockTyingOthers && isOtherCharacter(character)) {
          return "Restricted by Lucy Sedate";
        }
        if (typeof previousStatusCallback === "function") {
          return previousStatusCallback.apply(this, arguments);
        }
        return undefined;
      };

      statusCallbacks[statusKey] = sedateStatusCallback;

      hook("DialogMenuMapping.items._ClickButton", 100, (args, next) => {
        if (blockTyingOthers && isOtherCharacter(args[1])) {
          notify();
          return true;
        }
        return next(args);
      });

      hook("DialogMenuMapping.items.eventListeners._ClickDisabledButton", 100, (args, next) => {
        const character = ROOT.DialogMenuMapping?.items?.C;
        if (blockTyingOthers && isOtherCharacter(character)) {
          notify();
        }
        return next(args);
      });

      const blockSpeech = (args, next) => {
        if (blockCommunication) {
          notify();
          return true;
        }
        return next(args);
      };

      hook("ChatRoomSendChat", 100, blockSpeech);
      hook("CommandParse", 100, blockSpeech);
      hook("ChatRoomSendAttemptEmote", 100, blockSpeech);
      hook("ChatRoomSendEmote", 100, blockSpeech);
      hook("ChatRoomSendWhisper", 100, blockSpeech);
      hook("ServerSendBeepMessage", 100, blockSpeech);

      const unregister = listener.registerCommand("sedate.set", payload => {
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          throw new TypeError("Sedate settings must be an object.");
        }

        for (const key of [
          "blockSelfEscape",
          "blockTyingOthers",
          "blockCommunication"
        ]) {
          if (typeof payload[key] !== "boolean") {
            throw new TypeError("Sedate setting '" + key + "' must be true or false.");
          }
        }

        blockSelfEscape = payload.blockSelfEscape;
        blockTyingOthers = payload.blockTyingOthers;
        blockCommunication = payload.blockCommunication;

        return {
          blockSelfEscape,
          blockTyingOthers,
          blockCommunication
        };
      });

      return () => {
        if (closed) return;
        closed = true;

        blockSelfEscape = false;
        blockTyingOthers = false;
        blockCommunication = false;

        unregister?.();

        if (statusCallbacks[statusKey] === sedateStatusCallback) {
          if (typeof previousStatusCallback === "function") {
            statusCallbacks[statusKey] = previousStatusCallback;
          } else {
            delete statusCallbacks[statusKey];
          }
        }

        for (let index = hookRemovers.length - 1; index >= 0; index--) {
          try {
            hookRemovers[index]();
          } catch (error) {
            console.warn("[Lucy Sedate] Hook cleanup failed:", error);
          }
        }

        try {
          modApi.unload?.();
        } catch (error) {
          console.warn("[Lucy Sedate] Mod SDK cleanup failed:", error);
        }
      };
    }
  });

  console.info("[Lucy Sedate] SUB executor registered.");
})();
