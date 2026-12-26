# Build rule: strict Content-Security-Policy

A strict CSP will be applied to the site once a build is chosen, and it will not allow `'unsafe-inline'`. Build so that nothing has to be retrofitted later:

- No inline `<script>` anywhere. All JavaScript lives in the app's own `.js` files.
- No inline event handlers (`onclick=` and friends). Use `addEventListener`.
- No `<style>` blocks, and no inline `style` attributes where a class will do. The CSS belongs in the app's stylesheet. Where a dynamic style is genuinely unavoidable, set individual properties through the CSSOM on elements that already carry classes, never injected style text.
- No `eval`, no `new Function`, no dynamically injected script tags.

This is a build requirement, not a follow-up. It also goes into AUDIT.md as a check, together with the exact origins the app calls at runtime - measured from the browser's network panel during a real walkthrough, not grepped from source. Name the endpoint origin, every Firebase auth origin the sign-in popup needs, and the `log.json` host.
