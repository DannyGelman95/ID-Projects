# I&D Projects — Employee Portal

WorkDesk (time & work), Taskana (tasks), Human Resources and the Knowledge Base, in the I&D Projects brand
(cobalt `#2B4BF2`, coral `#FF6B4A`, night `#0E1222`; Rubik + Heebo; "I&D" tile logo). Static site, no build step.
English and Hebrew (RTL), light and dark.

## The data: `ID-Projects-Data.json`
All shared data is ONE JSON file in a separate PRIVATE repository, `DannyGelman95/ID-Projects-Data` (branch `main`):

```json
{ "workdesk": {…}, "taskana": {…}, "hr": {…}, "kb": {…}, "expenses": {…} }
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

With the password sign-in only these four can sign in (`pilot` in `config.js`); add a person there and in Management → People.
With the Microsoft sign-in everyone who has a company account can sign in (below).

## Sign in with Microsoft
Whoever has a company Microsoft account (`…@id-projects.com`) can sign in with it: "Sign in with Microsoft" on the
sign-in screen. No GitHub token is needed on the device. The page then talks to the portal's own server
(`server.url` in `config.js`; code in `/server`, a Cloudflare Worker) instead of GitHub. The server checks the
Microsoft account, sends each person only what their role may see (`server/policy.js`) and refuses changes they may not make.
- An account is matched to the person with the same email address, who keeps their role and data. Somebody new gets the Employee role at the
  first sign-in; raise it in Management → People. To stop someone, block their Microsoft account or make them inactive in Management → People.
- Rules in `policy.js` mirror the pages' own (`PERM` in `index.html` and the others). Change them together; `cd server && node --test` checks them.
- `signIn: "password"` offers Microsoft next to the password sign-in; `"microsoft"` makes it the way in for everyone. The choice is kept per device.
- The server's only secret is `GITHUB_TOKEN`: a fine-grained token for `ID-Projects-Data` only, **Contents: Read and write**. When it expires,
  create a new one and replace it in Cloudflare → Workers → employee-portal → Settings → Variables and Secrets. Never put it in this repository.
- To publish a change of the server: `cd server && npx wrangler deploy`. Merging to `main` publishes the pages only.
- The protection is complete only when nobody else holds a GitHub token for the data repository: such a token still opens the whole file.

## Knowledge Base
Topics and articles are added, edited and removed in the page itself (founders, Operations and HR admins edit;
everyone with access reads). Content is the `kb` section of the data file.

## Business Expenses (`expenses/`)
The company's own expenses (not employees' expense claims, which stay in WorkDesk), in Hebrew. Only the
founders, and whoever a founder names as payroll accountant / bookkeeper (Management → People → Portal access), can open it.
The page check is not what protects the data: anyone with the token of the repository can read the file. Set
`expenses.repo` in `config.js` to keep the expenses in a private repository of their own (`expenses.json`, `receipts/`) with a
second token that only those people have.
- `rules.js`: the Israeli recognition rules as data: yearly amounts, VAT, allocation-number thresholds, depreciation, categories
  and filling instructions. **Review it once a year** and update `CHECKED` and `YEARS`.
- `calc.js`: applies the rules; `node expenses/calc.test.js` checks it. `store.js`: storage. `app.js`: the page.
- Entries are the `expenses` section of the data file. Receipts are files in the data repository: `receipts/<year>/…`.
- The report is for the accountant. It is not an official form and not tax advice.

## Icons and "Install on your phone"
The five apps' icons are drawn once, in `shared/shell.js` (`ic`); the side rail and the home page's cards both use them (`IDPortal.appIcon`).

Look and feel, the same on every page: the main button is solid cobalt; a chosen filter or section is a pill with a cobalt tint; numbers use the page font with tabular figures; no coloured edge strips and no all-capitals labels. On phones the rail becomes a labelled drawer, opened by the apps button that `shared/shell.js` puts at the start of the top bar, so page bars leave room there. What the rail offers (home, refresh, the other apps, the logo) isn't repeated in a page's own bar. After changing a file under `shared/`, raise its `?v=` number in the pages that load it.
`shared/install.js` is the window behind "Install on your phone": steps for iPhone and Android and a QR code of the portal's
own address with `?install=1`, which opens the same steps on the phone. The code is drawn in the browser (`vendor/qrcode.js`).

## Layout
`index.html` (portal + WorkDesk) · `taskana/` · `hr/` · `kb/` · `expenses/` · `shared/` · `workdesk/` · `icons/` · `vendor/` · `config.js`

## Hosting on GitHub Pages
`.github/workflows/pages.yml` publishes this folder on every push to `main`.
One-time setup: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Pages for a *private* repository needs a paid GitHub plan (Pro, Team or Enterprise). The site address is
`https://dannygelman95.github.io/ID-Projects/` — anyone with the address can load the page, but the data
stays private: it is only readable with a token that has access to the data repository.
