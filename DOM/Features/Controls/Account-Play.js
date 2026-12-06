/* Lucy Account Play: status-only DOM control. */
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
    description: "View login-screen activity reported by the selected listener.",
    keywords: ["account", "login", "activity"],
    mount(context, workspace) {
      const make = (tag, cls, value) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (value !== undefined) node.textContent = String(value);
        return node;
      };
      let selectedId = null;
      const target = make("div", "lucy-control-target", "No listener selected.");
      const activity = make("div", "lucy-control-multiplier", "Login activity: not checked");
      const status = make("p", "lucy-control-state", "Waiting for listener status.");
      workspace.append(target, activity, status);
      function queryStatus(peer) {
        selectedId = peer?.id || null;
        target.textContent = peer
          ? "Target listener: " + (peer.label || peer.id) + " · ID " + peer.id
          : "No listener selected. Select one on Dashboard.";
        if (!peer || !peer.online) {
          activity.textContent = "Login activity: unavailable";
          status.textContent = peer ? "Selected listener is offline." : "Choose a listener.";
          return;
        }
        activity.textContent = "Login activity: checking…";
        status.textContent = "Requesting status from listener…";
        try { context.sendCommand("accountplay.status", {}, peer.id); }
        catch (error) { status.textContent = "Could not request status: " + (error.message || error); }
      }
      const offSelection = context.onSelectionChange(queryStatus);
      const offResponse = context.onResponse(message => {
        if (message.command !== "accountplay.status" ||
            String(message.from) !== String(selectedId)) return;
        if (message.status !== "ok" || !message.result) {
          activity.textContent = "Login activity: unavailable";
          status.textContent = message.error?.message || message.status || "Request failed.";
          return;
        }
        const result = message.result;
        activity.textContent = result.inputActivity
          ? "Login activity: observed"
          : "Login activity: not observed";
        status.textContent = result.loginScreenSeen
          ? "The listener has seen the login screen."
          : "The listener has not seen the login screen yet.";
      });
      queryStatus(context.getSelectedParticipant());
      return () => { offSelection?.(); offResponse?.(); };
    }
  });
  console.info("[Lucy Account Play] Status-only DOM control registered.");
})();
