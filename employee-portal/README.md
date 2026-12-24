# I&D Projects — Employee Portal

The employee portal (sign-in, home, WorkDesk, Taskana, HR, Handbook, Knowledge Base) in the I&D Projects brand:
cobalt `#2B4BF2`, coral `#FF6B4A`, night `#0E1222`, Rubik (headings) and Heebo (body, Hebrew included), "I&D" tile logo.
It is a static site: open it from any web server, no build step. English and Hebrew (RTL), light and dark.

## Run locally
```bash
python3 -m http.server 8765   # from this folder, then open http://localhost:8765/
```
Demo sign-in (see `config.js`): `danny.gelman@idprojects.example` (or `inon.kanner@…`, `daniel.barak@…`), password `IDWorkdesk1`; you choose a new password on first sign-in.

## Team
Inon Kanner — CEO & Founder · Danny Gelman — Co-CEO & Founder (equal partners) · Daniel Barak — first employee.

## Before real use — placeholders to replace
- `config.js`: `@idprojects.example` is a placeholder domain; set the real company domain, set `demoData:false`, and choose where data is stored (`storage`, GitHub owner/repo).
- Company legal name, address, phone and website for work-order PDFs (`ID_CO` in `index.html`) are empty on purpose.
- Handbook screenshots are not bundled (missing images are hidden). Knowledge Base policy and training articles were inherited from the previous version and need review.

## Layout
`index.html` (portal + WorkDesk) · `taskana/` · `hr/` · `handbook/` · `kb/` · `shared/` (shell, design.css, fonts) · `icons/` · `vendor/`
