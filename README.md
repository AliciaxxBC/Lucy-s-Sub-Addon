# Lucy Project

Lucy is split into two independently loaded clients:

- **DOM**: controller interface, participant selection, settings and commands.
- **SUB**: listener runtime and command handlers.
- **Shared**: transport adapter used by both clients.

The DOM and SUB folders are source separation, not separate Git repositories. Each Violentmonkey loader must include only its own client files and the shared transport.

## Layout

```text
Lucy-Project/
├── DOM/
│   ├── Core/DOM-Core.js
│   ├── Features/
│   │   ├── DOM-Features.js
│   │   └── Demo/DOM-Demo.js
│   └── Loader/Lucy-DOM.user.js       # create after GitLab URL is known
├── SUB/
│   ├── Core/SUB-Core.js
│   ├── Features/
│   │   ├── SUB-Features.js
│   │   └── Demo/SUB-Demo.js
│   └── Loader/Lucy-SUB.user.js       # create after GitLab URL is known
├── Shared/BC-V3-Transport.js
├── Documentation/
├── Tests/
└── Backups/
```

## Feature registration

DOM feature modules register with `LucyDOMFeatures.registerModule({ id, register(DOM) {} })`.
SUB feature modules register with `LucySUBFeatures.registerModule({ id, register(listener) {} })`.

Load each composer before its feature modules. Modules registered after the composer are installed immediately when a controller/listener has been composed.

Adding a feature requires:
1. Add its DOM module, if it has a UI.
2. Add its SUB module, if it needs listener-side commands.
3. Add the module URLs to the relevant Violentmonkey loader(s).

The composers and cores do not need to be edited for ordinary feature additions.

## Local demo safety

The DOM Demo refuses to start if a transport is already attached. This prevents a local in-memory demo from silently replacing a live room transport. Stop the local demo to detach and close its temporary transport pair.

## Current limitations

- The actual Violentmonkey loaders are not included yet because the supplied archive did not contain them and no GitLab repository URL was supplied.
- The generic cores and V3 adapter have passed JavaScript syntax checks, but they have not been verified in a live Bondage Club room.
- `Tests/` remains reserved; no automated integration test suite was supplied.
