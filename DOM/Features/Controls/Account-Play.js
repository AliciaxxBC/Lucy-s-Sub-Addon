/* Lucy Account Play: DOM-side status panel and reveal placeholder.
 * This module intentionally does not retrieve or display password contents.
 */
(() => {
  "use strict";
  const ROOT = window;
  if (!ROOT.LucyControlPanel) {
    console.error("[Lucy Account Play] Control panel is not loaded.");
    return;
  }

  ROOT.LucyControlPanel.registerControl({
    id: "account-play",
    title: "Account Play",
    description: "Login-field detection and account-play status.",
    keywords: ["account", "login", "password", "credential", "reveal"],
    mount(context, workspace) {
      const make = (tag, cls, value) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (value !== undefined) node.textContent = String(value);
        return node;
      };

      let selectedId = null;
      const target = make("div", "lucy-control-target", "No listener selected.");
      const state = make("p", "lucy-control-state", "Waiting for listener status.");
      const details = make("div", "lucy-control-multiplier", "Login field: not checked");
      const reveal = make("button", "lucy-button", "Reveal Password");
      reveal.type = "button";
      reveal.disabled = true;
      reveal.title = "Password reveal is not implemented.";
      const note = make(
        "p",
        "lucy-control-note",
        "The listener reports whether the login field is present and its character count. Password contents are not collected or transmitted. The reveal control is a placeholder."
      );

      workspace.append(target, details, reveal, note, state);

      function queryStatus(peer) {
        selectedId = peer?.id || null;
        target.textContent = peer
          ? "Target listener: " + (peer.label || peer.id) + " · ID " + peer.id
          : "No listener selected. Select one on Dashboard.";

        if (!peer || !peer.online) {
          details.textContent = "Login field: unavailable";
          state.textContent = peer
            ? "Selected listener is offline."
            : "Choose a listener to check login status.";
          return;
        }

        details.textContent = "Checking login field…";
        state.textContent = "Requesting status from listener…";
        try {
          context.sendCommand("accountplay.status", {}, peer.id);
        } catch (error) {
          state.textContent = "Could not request status: " + (error.message || error);
        }
      }

      const offSelection = context.onSelectionChange(queryStatus);
      const offResponse = context.onResponse(message => {
        if (
          message.command !== "accountplay.status" ||
          String(message.from) !== String(selectedId)
        ) return;

        if (message.status !== "ok" || !message.result) {
          details.textContent = "Login field: status unavailable";
          state.textContent = message.error?.message || message.status || "Request failed.";
          return;
        }

        const result = message.result;
        details.textContent = result.detected
          ? "Login field: detected · " +
            (result.populated ? "has text · " : "empty · ") +
            "Character count: " + result.characterCount
          : "Login field: not detected";

        state.textContent = "Status updated from listener.";
      });

      queryStatus(context.getSelectedParticipant());

      return () => {
        offSelection?.();
        offResponse?.();
      };
    }
  });

  console.info("[Lucy Account Play] DOM control registered.");
})();
