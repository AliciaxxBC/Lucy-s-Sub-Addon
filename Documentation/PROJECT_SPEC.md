# Lucy DOM / SUB client framework

Lucy is one project with two separately loaded clients. The DOM is the controller UI; the SUB is a silent listener/executor. They communicate through the shared Bondage Club V3 transport adapter.

## Project layout

```text
Lucy-Project/
├── DOM/
│   ├── Core/DOM-Core.js
│   ├── Features/DOM-Features.js
│   ├── Features/Demo/DOM-Demo.js
│   └── Loader/Lucy-DOM.user.js
├── SUB/
│   ├── Core/SUB-Core.js
│   ├── Features/SUB-Features.js
│   ├── Features/Demo/SUB-Demo.js
│   └── Loader/Lucy-SUB.user.js
├── Shared/BC-V3-Transport.js
├── Documentation/
├── Tests/
└── Backups/
```

The two loader files are pending the GitLab repository URL. See `Documentation/VIOLENTMONKEY_LOADERS.md`.

## Responsibilities

### DOM client
`DOM/Core/DOM-Core.js` owns the controller UI, feature workspaces, participant records and selection, per-participant settings, transport attachment, request IDs, timeouts and response subscriptions.

`DOM/Features/DOM-Features.js` is the DOM feature composer. It accepts feature modules through `registerModule`, installs them into the active controller, and owns module cleanup.

`DOM/Features/Demo/DOM-Demo.js` supplies a standalone demo workspace. Its local in-memory listener is refused if a real transport is already attached, preventing accidental replacement of the production connection.

### SUB client
`SUB/Core/SUB-Core.js` owns listener discovery, command registration/execution, response caching and heartbeat announcements. It has no GUI.

`SUB/Features/SUB-Features.js` is the SUB feature composer. It installs and cleans up listener-side feature modules.

`SUB/Features/Demo/SUB-Demo.js` registers the harmless `demo.increment` and `demo.echo` commands.

### Shared transport
`Shared/BC-V3-Transport.js` adapts the generic `LUCY/1` packet interface to the legacy `LUCY3` hidden room message envelope. Both loaders include this shared file, but neither client loads the other client's source.

## Loading order

DOM:
1. DOM Core
2. Shared V3 transport adapter
3. DOM feature composer
4. DOM feature modules
5. DOM loader bootstrap creates the controller adapter using `LucyDOM.id` and attaches it.

SUB:
1. SUB Core
2. Shared V3 transport adapter
3. SUB feature composer
4. SUB feature modules
5. SUB loader bootstrap creates the listener and adapter using the listener's generated ID, then composes SUB features.

The adapter requires the exact local ID returned by the matching core instance. Never hard-code a local ID.

## Feature module contracts

DOM:
```js
LucyDOMFeatures.registerModule({
  id: "sample",
  register(DOM) {
    return DOM.registerFeature({
      id: "sample",
      title: "Sample",
      mount(api, workspace) {
        // Build the feature UI.
        return () => {};
      }
    });
  }
});
```

SUB:
```js
LucySUBFeatures.registerModule({
  id: "sample",
  register(listener) {
    return listener.registerCommand("sample.command", async (payload, context) => {
      return { accepted: true };
    });
  }
});
```

The `register` method may return a cleanup function or an object with `unmount()`.

## Safety and trust boundaries

Commands are data, not source code. Feature handlers must validate payloads, keep values bounded, and avoid evaluating arbitrary strings. The transport's sender/member identifiers are not cryptographic authentication. Host-specific authorization and permission checks must be implemented and reviewed before any sensitive action is exposed.

## Validation status

The supplied JavaScript files passed Node syntax checks before this reorganisation. The new composer and demo modules should be syntax-checked as part of this package. No live-room or cross-account integration test has yet been performed.
