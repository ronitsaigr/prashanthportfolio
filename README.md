# Prashanth Rapelli

Public portfolio at [prashanthrapelli.online](https://prashanthrapelli.online/).

The live entry point is `index.html`. Content, project writeups and the enquiry
form live there. The `portfolio/` directory contains the stylesheet, navigation
and project behaviour, WebGL cube, static fallback, artwork and local Inter font.
The older React source under `src/` is not mounted by the current homepage.

## Local checks

Use Node 22 and run `npm ci`, then `npm run build` and `npm run preview`.
To check direct static hosting, run `python3 -m http.server 8080` at the
repository root. Keep both CNAME files in sync. The build rewrites public asset
references for the GitHub Pages artifact.

Check #delivery, #orgmanager and #support on mobile and desktop. At #founders,
select each question and verify the matching example and enquiry topic. With
JavaScript off all five examples should be readable. Older #capacity and
#attribution links map to the founder section and selected projects respectively.
Check that changing the topic preserves an edited message. Intercept FormSubmit
requests during testing to avoid sending mail.
