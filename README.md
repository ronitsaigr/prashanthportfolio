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

Check the project links at `#delivery`, `#orgmanager`, `#attribution` and `#support` on desktop and mobile.
The `#capacity` planner runs locally in `portfolio/capacity.js`. Check the 28-video weekly limit with the sample values, then change review hours from 7 to 8 and confirm all 32 fit. Confirm that the project
enquiry link fills in a topic without overwriting a visitor's message.
The payment and support examples use fixed, illustrative records. The live
form posts to FormSubmit. Intercept it when testing to avoid sending mail.
