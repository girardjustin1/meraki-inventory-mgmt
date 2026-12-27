# Meraki Inventory

The inventory app for Meraki Spa's two salons, Lynnfield and Newburyport. Staff count stock, reorder, receive deliveries and review anything that looks wrong, at a desk or on a phone at the shelf.

**[Open the prototype](https://girardjustin1.github.io/meraki-inventory-mgmt/)** · **[Open the Storybook](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/start-here-overview--docs)**

[![The Home screen: what to reorder, review and receive today](docs/images/home-desktop.png)](https://girardjustin1.github.io/meraki-inventory-mgmt/home/)

This is a working prototype. You can click through every screen with no account and nothing to install. It runs on Meraki's real catalog and 2026 order history, with sample values where the records hold none. Sign-in, the database and email are built but not connected yet, so nothing you change is saved.

The link opens on a start page: what the prototype is, and a list of scenarios to open one at a time, each seen as the person who would use it. The full app is one click from there.

## What people do with it

Every change to a quantity is recorded with who made it and why. The app works out the rest from that record: what is on hand, how fast it is used, what to order, and what does not add up.

| The job | What the app does | Try it |
| --- | --- | --- |
| **Start the day** | Home shows what to reorder, review and receive, the tasks due today, and the items running low. Each role sees its own version. | [Home](https://girardjustin1.github.io/meraki-inventory-mgmt/) |
| **Know what is on the shelf** | Supplies, 1,583 polish colors and Gel-X tips, each with a photo, a quantity, a par level and days of cover. Search, filter, save a view, or check rows and act on them together. | [Stock](https://girardjustin1.github.io/meraki-inventory-mgmt/stock/) |
| **Count** | A manager schedules a count for a shelf or a saved set of items. Staff count on a phone, one item at a time, by hand or by scanning. Counts are blind by default: the quantity the system expects is hidden, so the count is not led by it. | [Counts](https://girardjustin1.github.io/meraki-inventory-mgmt/counts/) · [Scan](https://girardjustin1.github.io/meraki-inventory-mgmt/scan/) |
| **Reorder** | The app suggests what to order and how much, from usage and par levels. Build an order for one vendor, then send it as an email draft, a pick list for buying in person, or links to the vendor's cart. | [Orders](https://girardjustin1.github.io/meraki-inventory-mgmt/orders/) |
| **Receive a delivery** | Log what arrived against what was ordered. A delivery that does not match the order is recorded and raised for review. | [Receive](https://girardjustin1.github.io/meraki-inventory-mgmt/receive/) |
| **Review what looks wrong** | Flags are raised automatically: a count that does not match, a write-off after hours, a delivery that came up short, an item about to run out. Each one shows its evidence and is closed with an outcome. | [Flags](https://girardjustin1.github.io/meraki-inventory-mgmt/flags/) |
| **Follow up** | Tasks, notes with @mentions, and notifications keep a question with the item, order or flag it is about. | [Tasks](https://girardjustin1.github.io/meraki-inventory-mgmt/tasks/) |
| **See the trend** | Usage, forecasts and vendor performance, plus a weekly and a monthly digest written for the owner. | [Insights](https://girardjustin1.github.io/meraki-inventory-mgmt/insights/) · [Digest](https://girardjustin1.github.io/meraki-inventory-mgmt/digest/) |

<p>
  <img src="docs/images/home-phone.png" width="240" alt="Home on a phone" />
  <img src="docs/images/count-phone.png" width="240" alt="Counting a shelf on a phone" />
  <img src="docs/images/flags-phone.png" width="240" alt="The review queue on a phone" />
</p>

On a phone the app can be added to the home screen and used like any other app, with Scan one tap away in the middle of the tab bar.

### Who sees what

| Role | Can | Cannot |
| --- | --- | --- |
| **Owner** | Everything, at both salons: approve orders, manage the team, change settings. | |
| **Manager** | Adjust stock, schedule and approve counts, build orders, receive deliveries, resolve flags, see costs and reports. | Approve orders, manage the team or settings. |
| **Front desk** | See stock, count, log usage, see orders and receive deliveries. | See costs, build orders, open flags. |
| **Technician** | See stock, count, and log what they use. | Open orders, flags or the activity log. |

A screen a role cannot open says so in words.

### Safeguards

- Nobody approves or receives an order they created.
- Nobody approves a count they performed.
- Nobody closes a flag about themselves.
- Changing a quantity needs a reason, and every change is in the activity log.
- Dismissing a high-severity flag, or making someone an admin, asks for confirmation first.

These apply to the owner too.

### Trying the prototype

- **Scenarios**: the [start page](https://girardjustin1.github.io/meraki-inventory-mgmt/) lists every sample person, what they can and cannot do, and situations to open as them. "The week, in order" walks from the weekly check to the order going out and the delivery being put away. Every stop has its own link.
- **View as**: there is no sign-in yet. The name at the bottom left of the sidebar switches between the owner, a manager, front desk and a technician. It opens as the owner.
- **Both salons**: as the owner, switch between Lynnfield and Newburyport in the sidebar. Other roles see their own salon.
- **Search**: the search icon beside the logo, or Cmd+K, finds products, color codes, orders, flags and pages.
- **Links**: every view has its own address, so it can be copied and sent. For example, [gel polish](https://girardjustin1.github.io/meraki-inventory-mgmt/stock/?tab=polish&finish=gel) or [high-severity flags](https://girardjustin1.github.io/meraki-inventory-mgmt/flags/?severity=high).
- **PIN**: the lock screen's prototype PIN is `2580`.
- **Scanner**: [/scan/](https://girardjustin1.github.io/meraki-inventory-mgmt/scan/) uses demo barcodes. Add `?live=1` to use the camera.

## The Storybook

The [Storybook](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/start-here-overview--docs) holds the whole project as a case study: the problem, the solution, every screen in every state, the design system the screens are made from, and a record of each round of changes.

| Section | What is in it |
| --- | --- |
| [**Start Here**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/start-here-overview--docs) | The case on one page: five lines, where to look, a live screen, and what is real. |
| [**Case study**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-problem--docs) | [The problem](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-problem--docs), [the solution](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-solution--docs), the [information architecture](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-information-architecture--docs) as a site map and an object map, [user flows](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-user-flows--docs) drawn in lanes, [the mediums](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-mediums--docs) it lives on, and the project from [start to finish](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/case-study-start-to-finish--docs). |
| [**Screens**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/screens-screen-index--docs) | All 29 screens, grouped like the app's own navigation, each at desktop and phone width. |
| [**Edge cases**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/edge-cases-overview--docs) | 70 situations where the usual screen does not fit, each with one sentence saying what should happen: empty lists, roles without access, missing data, limits, safeguards, errors, and the same on a phone. |
| [**Foundations**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/foundations-introduction--docs) | The design system's rules: color, type, spacing, shape and motion, icons and accessibility, plus the rules for sample data, roles and links. |
| [**Components**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/components-overview--docs) | The parts screens are built from: 50 of our own, grouped by the job they do, and the Untitled UI library underneath. |
| [**Research**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/research-overview--docs) | The requirements, the research behind them, and how the app is put together. |
| [**Project record**](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/project-record-about-this-record--docs) | The working pages written for the client ([status board](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/project-record-status-board--docs), [how to review](https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/?path=/docs/project-record-how-to-review--docs)) and one folder per round of changes. |

The salons' website is a separate project with its own design system and Storybook: [A nail salon's website, rebuilt around booking](https://girardjustin1.github.io/meraki-website/storybook/?path=/docs/start-here-overview--docs).

## What is real and what is sample

| Real, from Meraki's workbooks | Sample, until real data exists |
| --- | --- |
| The catalog: 145 supplies, 1,583 polish colors, 19 Gel-X tip boxes | Unit costs and order totals |
| Shelves, vendors and par levels | Staff names (everyone shown is fictional) |
| Every 2026 order | Most counts, and all Newburyport stock |

Screens that show sample values say so, with a "Prototype data" note that explains which numbers are which. Product photos are linked from the brands' own public pages for the prototype and need approval before any other use.

## For developers

```bash
npm install
npm run dev           # the prototype, http://localhost:3000
npm run storybook     # the Storybook, http://localhost:6006
```

No keys are needed. If port 6006 is taken, run `npx storybook dev -p 6007` from `packages/ui`.

| Read | For |
| --- | --- |
| [docs/PRD.md](docs/PRD.md) | What the app does, what the spreadsheets showed, milestones, open questions |
| [docs/architecture.md](docs/architecture.md) | How the pieces fit: Next.js, Clerk, Supabase, Resend |
| [docs/research/](docs/research/) | UX patterns, inventory controls, vendor and product data, product imagery |
| [docs/github-pages.md](docs/github-pages.md) | How the live prototype is built. It is rebuilt from `main` on every push |
| [apps/web/README.md](apps/web/README.md) | Connecting Clerk, Supabase, Resend and Vercel |

```
packages/ui/
  components/      Untitled UI (vendored) and components/meraki (ours)
  screens/         one folder per screen, with its stories
  docs/            the Storybook's own pages: Start Here, Edge cases, Reviews, Research
  engine/          forecast, flags, digest, stock status: pure TypeScript, tested
  data/            prototype data layer and seed JSON imported from the workbooks
  styles/          theme matched to merakispainc.com
apps/web/          Next.js app: routes, API routes, email templates, PWA manifest
supabase/          schema and row-level security
tools/import/      turns the Excel workbooks into seed JSON
docs/              PRD, architecture, research
references/        client spreadsheets and private files (git-ignored)
```

Checks:

```bash
npm run type-check
npm run test:engine     # forecast, flag and digest rules
npm run test:db         # schema and row-level security, in an in-memory Postgres
npm run build-storybook
npm run build
npm run build:pages     # the static site that GitHub Pages serves
```

To re-import the spreadsheets:

```bash
python3 -m venv .venv && .venv/bin/pip install openpyxl
.venv/bin/python tools/import/import_spreadsheets.py references/111426
```

Staff names in the workbooks are replaced with roles before anything is written to the repo.
