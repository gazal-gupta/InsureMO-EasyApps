# NxSure Partner 360 — agent portal mockup

Clickable mockup of a full agent portal for Motor (retail, fleet), Health (retail, GMS) and retail Travel on InsureMO Easy Apps.

- Open `partner-360.html` in a browser (no build, no server). Data is illustrative and kept in the browser (localStorage); **Reset demo data** is on the Modules & architecture page.
- Use **View as** in the top bar to switch between Agent, Sales Manager, Regional Head, India Head and Channel Ops.
- **Saathi AI** (top right) answers from the portal data in this mockup. In production it calls Claude through a server-side AI gateway (see DESIGN.md section 10).
- `DESIGN.md`: modules, roles, hierarchy, KPI and TAT definitions, technology stack, AI design, data model, Easy Apps integration, roadmap.

Files: `assets/data.js` (seed data and illustrative rating engines), `assets/app-core.js` (shell, routing, charts, AI), `assets/app-sales.js` (agent screens and quote builders), `assets/app-mgmt.js` (dashboards, onboarding, hierarchy, commission, KPI, TAT, audit), `assets/styles.css`.

Premiums, rates and regulatory figures are illustrative and must be confirmed with NxSure underwriting, finance and compliance.
