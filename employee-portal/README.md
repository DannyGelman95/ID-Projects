# I&D Projects — Employee Portal

WorkDesk (time & work), Taskana (tasks), Human Resources and the Knowledge Base, in the I&D Projects brand
(cobalt `#2B4BF2`, coral `#FF6B4A`, night `#0E1222`; Rubik + Heebo; "I&D" tile logo). Static site, no build step.
English and Hebrew (RTL), light and dark.

## The data: `ID-Projects-Data.json`
All shared data is ONE JSON file in a separate PRIVATE repository, `DannyGelman95/ID-Projects-Data` (branch `main`):

```json
{ "workdesk": {…}, "taskana": {…}, "hr": {…}, "kb": {…} }
```
Each application owns one section (`shared/datafile.js`). A save re-reads the newest file, checks the section is
still the version it was based on (otherwise it merges, as before), swaps its section in and commits. Every save is a
commit, so the Git history is the backup.

Settings are in `config.js`: `storage: "github"`, `github: {owner, repo}`, `dataFile`, `dataBranch`.
**The data repository must stay private** — the file holds everyone's records and password hashes. This code repository can be public or private.

### First start (once)
1. Serve this folder (GitHub Pages, any static host, or `python3 -m http.server`) and open `index.html`.
2. The portal asks for a GitHub token (once per device): fine-grained token, only the `ID-Projects-Data` repository, **Contents: Read and write**.
3. First person: choose "Start with the I&D Projects team", sign in with the first-time password `IDWorkdesk1`
   (set in `config.js`) and choose your own password. Everyone else does the same with their own account.

## People
| Account | Title | Access |
|---|---|---|
| inon.kanner@id-projects.com | CEO / Founder | CEO role — identical to Danny |
| danny.gelman@id-projects.com | CEO / Founder | CEO role — identical to Inon |
| office@id-projects.com | Operations | Operations role |
| daniel.barak@id-projects.com | HR Manager | Employee role + HR admin |

Only these four can sign in (`pilot` in `config.js`); add a person there and in Management → People.

## Knowledge Base
Topics and articles are added, edited and removed in the page itself (founders, Operations and HR admins edit;
everyone with access reads). Content is the `kb` section of the data file.

## Layout
`index.html` (portal + WorkDesk) · `taskana/` · `hr/` · `kb/` · `shared/` · `workdesk/` · `icons/` · `vendor/` · `config.js`

## Hosting on GitHub Pages
`.github/workflows/pages.yml` publishes this folder on every push to `main`.
One-time setup: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Pages for a *private* repository needs a paid GitHub plan (Pro, Team or Enterprise). The site address is
`https://dannygelman95.github.io/ID-Projects/` — anyone with the address can load the page, but the data
stays private: it is only readable with a token that has access to the data repository.
