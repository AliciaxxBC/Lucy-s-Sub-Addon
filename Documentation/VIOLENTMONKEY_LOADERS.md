# Violentmonkey loaders

The source archive did not include the GitLab repository URL or existing Violentmonkey loader files.
The two production `.user.js` loaders are therefore intentionally not fabricated with guessed URLs.

After this project is pushed to GitLab, create two loaders:

- `DOM/Loader/Lucy-DOM.user.js`
- `SUB/Loader/Lucy-SUB.user.js`

Each loader should use `@require` URLs for only its own client files plus `Shared/BC-V3-Transport.js`.

DOM load order:
1. `DOM/Core/DOM-Core.js`
2. `Shared/BC-V3-Transport.js`
3. `DOM/Features/DOM-Features.js`
4. Each enabled `DOM/Features/**/DOM-*.js` module
5. DOM bootstrap: create a controller transport using role `controller` and `localId: LucyDOM.id`, then call `LucyDOM.attachTransport(transport)`.

SUB load order:
1. `SUB/Core/SUB-Core.js`
2. `Shared/BC-V3-Transport.js`
3. `SUB/Features/SUB-Features.js`
4. Each enabled `SUB/Features/**/SUB-*.js` module
5. SUB bootstrap: create a listener transport using role `listener` and `localId: listener.id`, create the listener with that transport, then call `LucySUBFeatures.compose(listener)`.

Do not load DOM source files from the SUB loader or SUB source files from the DOM loader.

The transport adapter's `create()` requires the local ID returned by the corresponding core instance. Do not guess or hard-code those IDs.
