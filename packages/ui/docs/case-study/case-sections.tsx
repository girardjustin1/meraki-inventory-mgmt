"use client";

/**
 * The Case study pages: problem, solution, information architecture, mediums, start to finish.
 * Facts come from docs/PRD.md (the findings and goals), the code (navigation, roles, types) and the
 * project's own history (the rounds). Change a fact there first, then here.
 */
import type { ReactNode } from "react";
import { PermissionMatrix } from "@/components/meraki/permission-matrix";
import {
    Callout,
    Decision,
    DocLink,
    DocTable,
    Facts,
    Figure,
    KeyLines,
    PhoneFrames,
    SCREEN,
    SiteMap,
    StatusTag,
    Steps,
    StoryFrame,
    Timeline,
    app,
    docs,
    published,
    story,
} from "../components";

const mockup = (name: string) => `./case-study/${name}.jpg`;

/** The links at the foot of each case-study page: back, and on to the next. */
export const NextPage = ({ back, next }: { back?: [string, string]; next?: [string, string] }) => (
    <nav className="sb-unstyled mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-secondary pt-5 text-sm font-semibold">
        {back ? (
            <a href={docs(back[1])} target="_top" className="text-secondary underline-offset-4 hover:underline">
                ← {back[0]}
            </a>
        ) : (
            <span />
        )}
        {next && (
            <a href={docs(next[1])} target="_top" className="text-brand-secondary underline-offset-4 hover:underline">
                Next: {next[0]} →
            </a>
        )}
    </nav>
);

/* ----------------------------------------------------------------------- Problem --- */

export const Situation = () => (
    <KeyLines
        items={[
            ["The business", "A nail salon with two locations north of Boston, Lynnfield and Newburyport."],
            [
                "The stock",
                "145 supplies in four areas (nail area, supply closet, cleaning closet, wax room), 1,583 polish colors across five lines, and 19 sets of nail tips.",
            ],
            ["The tools", "Three spreadsheet workbooks: the inventory list, the order form, and the monthly backlog."],
            [
                "The routine",
                "A monthly cycle: management counts by the 25th, orders go out in the first week of the month, and the front desk receives deliveries as they arrive.",
            ],
        ]}
    />
);

export const Findings = () => (
    <DocTable
        columns={["What the workbooks showed", "The detail", "What it meant for the design"]}
        rows={[
            [
                "Orders take a long time to land",
                "About 48 days on average from the count to the receipt, for the main nail-supply vendor.",
                "Par levels have to cover a long gap, or orders have to go out sooner after the count. This is the biggest lever on running out.",
            ],
            [
                "Much of what is ordered is never logged as received",
                "Of 338 order lines with a quantity, 209 have a receipt. At Lynnfield 119 lines are open, including all 15 lines of the July supply order.",
                "Receiving has to be a required step with a named person. Until it happens, the app says “not confirmed”, never “lost”.",
            ],
            [
                "Vendors short-ship",
                "The main vendor filled 61% of the quantity on orders where receiving began; another filled 41%.",
                "Fill rate per vendor belongs in the monthly digest.",
            ],
            [
                "Receipts do not always match orders",
                "8 lines where the quantity received differs (one line: 20 ordered, 6 received). 7 polish lines where a different type arrived.",
                "Receiving needs accept and reject quantities per line, and a way to record that a different type arrived.",
            ],
            ["Order sizes jump", "3 lines at twice the item’s usual quantity or more.", "Warn at the moment of ordering, not afterwards."],
            [
                "Quantities are often words",
                "32 items are tracked as “Halfway Full” or “Order at halfway”.",
                "Bulk items are counted by fill level (Empty, ¼, Half, ¾, Full), not forced into a number.",
            ],
            [
                "The catalog is large",
                "1,583 polish colors next to 145 supplies.",
                "Polish needs its own view, by swatch. Counting has to be fast and in shelf order.",
            ],
            [
                "There is no cost data",
                "No prices anywhere in the workbooks.",
                "Spend and stock value cannot be real yet. The prototype uses sample costs and labels every one.",
            ],
            [
                "There is no usage data",
                "Only orders and occasional on-hand numbers. 25 of 145 supplies have two or more order cycles.",
                "Forecasts start from order history and say how confident they are.",
            ],
            ["Par levels are incomplete", "31 supplies have no par level; 2 are paused.", "The app flags these as data to fix and still works without them."],
            [
                "The list has drifted",
                "2 products appear twice; 15 order lines match no catalog item.",
                "A one-time clean-up, then the app prevents new duplicates.",
            ],
        ]}
        caption="From the salons’ own 2026 workbooks, imported as they were. One caution: a line with no receipt may simply never have been checked off on the sheet."
    />
);

export const Statement = () => (
    <Callout tone="client" title="The problem, in one paragraph">
        The salons could not answer three questions from their spreadsheets: what is on the shelf right now, what is on its way, and what has gone missing.
        Ordering depended on a monthly count that took about 48 days to turn into stock on the shelf, and nobody could tell a late delivery from one that never
        came. The people who count, order and receive are busy salon staff, standing at a shelf with a phone, not at a desk.
    </Callout>
);

export const People = () => (
    <DocTable
        columns={["Role", "What they do", "Sees costs", "Where"]}
        rows={[
            ["Owner", "Approves orders, reviews flags, reads the digests, manages the team and settings. Sees both salons.", "Yes", "Phone, desktop"],
            ["Manager", "Schedules and approves counts, builds orders, reviews flags for their salon.", "Yes", "Desktop, phone"],
            ["Front desk", "Receives deliveries, counts assigned shelves.", "No", "Phone, shared tablet"],
            ["Technician", "Logs what they use, counts assigned shelves.", "No", "Phone"],
        ]}
    />
);

export const Goals = () => (
    <Steps
        items={[
            { title: "See the shelf", text: "Everyone can see what is on the shelf at each salon, on a phone, in under ten seconds." },
            { title: "A record nobody can edit", text: "Every change to stock has a person, a time and a reason attached, and cannot be changed afterwards." },
            { title: "Told what to order", text: "Managers are told what to order and when, with the reasoning shown." },
            { title: "Noticed in days", text: "Anything unusual is flagged with its evidence, so a loss is noticed in days, not months." },
            { title: "One email that asks for a decision", text: "The owner gets one weekly and one monthly email that says what needs a decision." },
        ]}
    />
);

export const Constraints = () => (
    <DocTable
        columns={["Constraint", "What it led to"]}
        rows={[
            ["No prices and no usage history exist", "Sample costs, each labeled. Forecasts that state their confidence."],
            ["Staff must not be named in a public prototype", "Every person on screen is invented. The importer removes names from the workbooks."],
            [
                "No accounts exist yet",
                "The prototype runs with no sign-in and no keys. Sign-in, the database and email are written and tested, and switched off.",
            ],
            [
                "Most vendors have no ordering API",
                "The app prepares each order and a person places it: by email, a pre-filled cart link, or a printed pick list.",
            ],
            ["Appointments stay in the booking system", "Out of scope for the first release: point of sale, payroll, accounting and booking."],
        ]}
    />
);

/* ---------------------------------------------------------------------- Solution --- */

export const Loop = () => (
    <Steps
        items={[
            {
                title: "Count",
                text: (
                    <>
                        Scheduled by shelf, counted on a phone, blind: the counter does not see the expected number.{" "}
                        <DocLink href={story(SCREEN.countSession, "Mobile")}>A count in progress</DocLink>
                    </>
                ),
            },
            {
                title: "Review",
                text: (
                    <>
                        A manager compares counted against expected, accepts or asks for a recount, then approves. Nobody approves their own count.{" "}
                        <DocLink href={story(SCREEN.countReview, "Desktop")}>Count review</DocLink>
                    </>
                ),
            },
            {
                title: "Order",
                text: (
                    <>
                        The app proposes an order per vendor from days of cover and par levels, with the reason for each line. A manager edits it; an admin
                        approves it. <DocLink href={story(SCREEN.newOrder, "Desktop")}>New order</DocLink>
                    </>
                ),
            },
            {
                title: "Receive",
                text: (
                    <>
                        Per line: accept, reject, or record that a different type arrived. A partial delivery keeps the order open.{" "}
                        <DocLink href={story(SCREEN.receive, "Desktop")}>Receive delivery</DocLink>
                    </>
                ),
            },
            {
                title: "Flag and report",
                text: (
                    <>
                        Rules run on the record and raise a flag with its evidence. A weekly and a monthly digest say what needs a decision.{" "}
                        <DocLink href={story(SCREEN.flag, "Desktop")}>A flag and its evidence</DocLink>
                    </>
                ),
            },
        ]}
    />
);

export const StockFrame = () => (
    <StoryFrame
        id="screens-stock-stock-list--desktop"
        title="The stock list at desktop width"
        caption="The stock list, live. One line per item, one badge per status, quantities that can be edited in place, and one bar for search, filters, sorting and columns."
    />
);

export const PRINCIPLES: [string, string][] = [
    ["Say each thing once", "One badge per status. Not a colored number, a meter and a badge."],
    ["One line per row", "Tables have one line per row, with numbers right-aligned."],
    ["Edit where you look", "Quantities change in place."],
    ["One search-and-filter bar per list", "With a view picker and a column chooser."],
    ["Headers explain themselves", "A tooltip on the column header, not paragraphs on the page."],
    ["A main column and a plain rail", "Detail pages have a main column of cards and a plain right rail for status and organization."],
    ["Optional fields are chips", "They open when needed."],
    ["One action cluster, one save bar", "Actions sit at the top right. One “Unsaved changes” bar handles every edit on a page."],
    ["Navigation by job", "Inventory, Purchasing, Review, Insights."],
];

export const Principles = () => (
    <DocTable columns={["Principle", "What it means on screen"]} rows={PRINCIPLES.map(([name, text], index) => [`${index + 1}. ${name}`, text])} />
);

export const Decisions = () => (
    <>
        <Decision
            question="How do you count something that is not a number?"
            chose="Fill levels: Empty, ¼, Half, ¾, Full."
            because="32 items on the sheet were tracked in words such as “Halfway Full”. A gallon of acetone is not usefully “0.6”."
            instead="Forcing every item into a quantity, which would have made staff guess."
            see={["An item counted by fill level", story(SCREEN.item, "Fill Level Item")]}
        />
        <Decision
            question="How does a count stay honest?"
            chose="Counts are blind by default, done on a phone in shelf order, and approved by someone else."
            because="A counter who sees the expected number tends to confirm it. The person who counts cannot approve their own count."
            see={["The count nobody can approve for themselves", story(SCREEN.countReview, "Own Count")]}
        />
        <Decision
            question="What does a missing receipt mean?"
            chose="“Not confirmed.” Incoming stock is shown apart from stock on hand until someone receives it."
            because="129 of 338 order lines had no receipt, and the sheets could not say whether the goods never came or were never checked off. Calling them lost would have accused people of something the data could not show."
            instead="Counting unreceived orders as stock, or as loss."
            see={["A delivery received in part", story(SCREEN.receive, "Partial Receipt")]}
        />
        <Decision
            question="How do 1,583 polish colors fit in a stock list?"
            chose="Their own tab, shown as a wall of swatches. Regular, Gel and Dip are finishes of one color, not three products."
            because="A color is found by eye and by code, not by reading a name in a table. With finishes as variants there is one entry per shade, which is how the salon thinks about a color."
            see={["The polish wall", story(SCREEN.stock, "Polish")]}
        />
        <Decision
            question="How much should the app decide about ordering?"
            chose="It suggests, with the reason on every line. A person edits the quantities, and an admin who did not build the order approves it."
            because="The forecast starts from thin history, so it has to show its working and stay editable. A quantity at twice the usual order or more gets a warning before it is sent, not after."
            see={["An unusually large quantity", story(SCREEN.newOrder, "Unusual Quantity")]}
        />
        <Decision
            question="How do you send an order when the vendor has no API?"
            chose="Each order gets the method that fits its vendor: an emailed purchase order, a link that opens a pre-filled cart, or a pick list to print or check off on a phone."
            because="Research found an ordering API at one vendor only, and access to it is by application. For everyone else the app prepares the order and a person places it."
            see={["Send orders", story(SCREEN.sendOrders, "Desktop")]}
        />
        <Decision
            question="How do you show data that is not real?"
            chose="Label it where it appears. A “Prototype data” note on each screen, and a “Sample” tag on each made-up number."
            because="A prototype with invented costs next to real product names is easy to misread. Nothing sample should ever be taken for a real count or a real cost."
            see={["Data & sample rules", docs("Foundations/Data & sample rules")]}
        />
        <Decision
            question="Why does every list look the same?"
            chose="One list pattern: one toolbar, one-line rows, and actions on several rows at once. Stock is the reference; Orders, Counts, Flags, Activity and Collections follow it."
            because="The first pass gave each list its own layout. Comparing it with the Shopify admin, which the client prefers, led to nine principles and one pattern to learn."
            see={["Rows selected on the stock list", story(SCREEN.stock, "Selected")]}
        />
    </>
);

export const NotYet = () => (
    <DocTable
        columns={["Not done", "Where it stands"]}
        rows={[
            ["Use by the salons", "The walkthrough with the owner is the next step. Nothing here has been tested with staff."],
            ["Real accounts and saved data", "Sign-in, the database and email are written and tested, and not connected."],
            ["The scanner on a real phone in the salon", "It works in a desktop browser with a test video. Read rates on small polish bottles are not known."],
            ["Real costs", "They wait on invoices or a price list."],
            ["Working offline", "A later milestone. The first release is online only."],
        ]}
    />
);

/* -------------------------------------------------- Information architecture --- */

const s = (path: string, name = "Desktop") => story(path, name);

export const NavMap = () => (
    <SiteMap
        groups={[
            {
                name: "Home",
                note: "What needs doing today",
                items: [
                    { label: "Home", href: s(SCREEN.home) },
                    { label: "Notifications", href: s(SCREEN.notifications) },
                ],
            },
            {
                name: "Inventory",
                note: "What is on the shelf",
                items: [
                    { label: "Stock", href: s(SCREEN.stock), note: "supplies, polish, tips" },
                    { label: "Item detail", href: s(SCREEN.item) },
                    { label: "Collections", href: s(SCREEN.collections) },
                    { label: "Collection detail", href: s(SCREEN.collection) },
                    { label: "Counts", href: s(SCREEN.counts) },
                    { label: "Count session", href: s(SCREEN.countSession, "Mobile") },
                    { label: "Count review", href: s(SCREEN.countReview) },
                    { label: "Scan", href: s(SCREEN.scan, "Mobile") },
                ],
            },
            {
                name: "Purchasing",
                note: "What is on its way",
                items: [
                    { label: "Orders", href: s(SCREEN.orders) },
                    { label: "Order detail", href: s(SCREEN.order) },
                    { label: "New order", href: s(SCREEN.newOrder) },
                    { label: "Send orders", href: s(SCREEN.sendOrders) },
                    { label: "Receive", href: s(SCREEN.receive) },
                    { label: "Tasks", href: s(SCREEN.tasks) },
                    { label: "Pickup run", href: s(SCREEN.pickupRun, "Mobile") },
                ],
            },
            {
                name: "Review",
                note: "What does not add up",
                items: [
                    { label: "Flags", href: s(SCREEN.flags) },
                    { label: "Flag detail", href: s(SCREEN.flag) },
                    { label: "Activity", href: s(SCREEN.activity) },
                ],
            },
            {
                name: "Insights",
                note: "The trend",
                items: [
                    { label: "Insights", href: s(SCREEN.insights) },
                    { label: "Reports", href: s(SCREEN.reports) },
                    { label: "Digests", href: s(SCREEN.digest) },
                ],
            },
            {
                name: "Admin",
                note: "Who can do what",
                items: [
                    { label: "Team", href: s(SCREEN.team) },
                    { label: "Settings", href: s(SCREEN.settings), note: "admins only" },
                ],
            },
            {
                name: "Access",
                note: "Getting in",
                items: [
                    { label: "Sign in", href: s(SCREEN.signIn) },
                    { label: "Accept invite", href: s(SCREEN.invite) },
                    { label: "PIN lock", href: s(SCREEN.pinLock, "Mobile") },
                ],
            },
            { name: "On a phone only", note: "The fifth tab", items: [{ label: "More", href: s(SCREEN.more, "Mobile"), note: "everything not on a tab" }] },
        ]}
    />
);

export const PhoneNav = () => (
    <PhoneFrames
        items={[
            { id: "screens-overview-home--mobile", title: "Home on a phone, with the five tabs" },
            { id: "screens-stock-stock-list--mobile", title: "Stock on a phone" },
            { id: "screens-overview-more--mobile", title: "The More screen on a phone" },
        ]}
        caption="On a phone the sidebar becomes five tabs: Home, Stock, Scan, Orders and More. Scan sits in the center because it is the action most often started standing at a shelf."
    />
);

export const Roles = () => (
    <div className="sb-unstyled my-5 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
        <PermissionMatrix />
    </div>
);

export const Objects = () => (
    <DocTable
        columns={["Thing", "What it is", "Where you meet it"]}
        rows={[
            ["Item", "A supply, a polish color (with its finishes: Regular, Gel, Dip) or a set of nail tips.", "Stock, item detail"],
            ["Salon and shelf", "Each item lives on a shelf in an area of one salon. Counts follow shelf order.", "Stock, counts, scan"],
            ["Stock level", "How much of an item one salon has: on hand, incoming, par and reorder point.", "Stock, item detail"],
            [
                "Movement",
                "One change to a quantity, with a person, a time and a reason: counted, received, used, adjusted, transferred. It cannot be edited afterwards.",
                "Item history, activity",
            ],
            ["Count", "A scheduled count of one shelf or one collection: its lines, then a review.", "Counts, count session, count review"],
            ["Purchase order", "Lines for one vendor, from draft through approval, sending and receiving.", "Orders, order detail, send orders, receive"],
            ["Flag", "Something a rule found unusual, with its evidence, a severity and an outcome.", "Review queue, flag detail"],
            ["Task", "A piece of work for one person: a pickup run, a count, a delivery to receive, something to review.", "Home, tasks"],
            ["Note", "A comment on an item, order, flag or task, with @mentions.", "Wherever the thing is"],
            ["Collection", "A saved set of items: a shelf, a service kit, a count list.", "Collections"],
            ["Vendor", "Who an item is bought from, how orders reach them, and how long they take.", "Orders, item detail, settings"],
            ["Person", "A role (owner, manager, front desk, technician), an access level and the salons they belong to.", "Team"],
        ]}
    />
);

const Box = ({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "brand" }) => (
    <span
        className={`rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 ring-inset ${tone === "brand" ? "bg-brand-50 text-brand-secondary ring-brand-200" : "bg-primary text-primary ring-secondary"}`}
    >
        {children}
    </span>
);
const Arrow = () => (
    <span aria-hidden="true" className="text-tertiary">
        →
    </span>
);

/** How the record turns into everything else the app shows. */
export const Flow = () => (
    <figure className="sb-unstyled my-5 rounded-xl bg-secondary p-5 ring-1 ring-secondary ring-inset">
        <div className="flex flex-wrap items-center gap-2">
            <Box>Count</Box>
            <Box>Receive</Box>
            <Box>Use</Box>
            <Box>Adjust</Box>
            <Arrow />
            <Box tone="brand">Movement (who, when, why)</Box>
            <Arrow />
            <Box>Stock level</Box>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
            <Box>Stock level</Box>
            <Arrow />
            <Box>Forecast</Box>
            <Arrow />
            <Box>Suggested order</Box>
            <Arrow />
            <Box>Purchase order</Box>
            <Arrow />
            <Box>Receive</Box>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
            <Box tone="brand">Movements and orders</Box>
            <Arrow />
            <Box>Rules</Box>
            <Arrow />
            <Box>Flags</Box>
            <Arrow />
            <Box>Digest</Box>
        </div>
        <figcaption className="mt-4 text-sm text-tertiary">
            Everything is worked out from the record of movements. Nothing on a screen is typed in twice, and receiving an order writes the next movement, which
            closes the loop.
        </figcaption>
    </figure>
);

export const Addresses = () => (
    <DocTable
        columns={["Address", "What it opens"]}
        rows={[
            [<code key="a">/stock?tab=polish&finish=gel</code>, "The polish wall, gel finishes only."],
            [<code key="b">/stock?loc=newburyport&page=3&per=25</code>, "Page three of Newburyport’s stock, 25 rows a page."],
            [<code key="c">/orders?tab=open&vendor=amazon</code>, "Open orders for one vendor."],
            [<code key="d">/flags?severity=high</code>, "High-severity flags."],
            [<code key="e">/items/[id]</code>, "One item, with its history and forecast."],
        ]}
        caption="Tabs, filters, search, sorting and the page number all live in the address, so any view can be bookmarked or sent to someone."
    />
);

/* ----------------------------------------------------------------------- Mediums --- */

export const MediumTable = () => (
    <DocTable
        columns={["Medium", "What it is for", "Who", "Stage"]}
        rows={[
            [
                "Laptop or desktop browser",
                "Office work: building orders, reviewing counts and flags, reports. A sidebar, tables, detail pages with a right rail.",
                "Owner, managers",
                <StatusTag key="s" status="live" />,
            ],
            [
                "Phone web app",
                "Work at the shelf: counting, scanning, receiving, pickup runs. It installs to the home screen and opens full screen, with five tabs.",
                "Everyone",
                <StatusTag key="s" status="live" />,
            ],
            [
                "Camera",
                "Reads product barcodes and the salon’s own shelf labels. Four modes: look up, count, use, receive.",
                "Everyone",
                "Built. Not yet tried on a phone in the salon.",
            ],
            [
                "Email",
                "Invites, a weekly digest, a monthly digest, an alert for a high-severity flag, and purchase orders to vendors.",
                "Owner, managers, vendors",
                <StatusTag key="s" status="not-connected" />,
            ],
            [
                "Paper",
                "A pick list that prints with a box to check by pen, for buying in person. Shelf labels come later.",
                "Whoever does the run",
                <StatusTag key="s" status="live" />,
            ],
            [
                "A vendor’s own site",
                "A link that opens the vendor’s cart already filled, where the vendor’s store supports it.",
                "Whoever places the order",
                "Built. Needs a test with the salons’ own vendor account.",
            ],
            [
                "This Storybook",
                "Where each screen is reviewed, in every state, before it is built into the app.",
                "Reviewers",
                <StatusTag key="s" status="live" />,
            ],
        ]}
        caption="“Live” here means published in the prototype. Nothing is in use at the salons yet."
    />
);

export const DeskFigure = () => (
    <Figure
        src={mockup("home-macbook-front")}
        alt="Laptop showing the inventory app’s Home screen: totals to reorder, review and receive, today’s tasks and a running-low list."
        title="At a desk"
    >
        The owner and managers work in tables: one line per item, a toolbar for search and filters, and detail pages with a rail for status. The sidebar groups
        the app by job.
    </Figure>
);

export const ShelfFigure = () => (
    <Figure
        src={mockup("count-iphone-in-hand")}
        alt="Hand holding a phone midway through a blind count of the cleaning closet, 5 of 12 items counted."
        title="At the shelf"
    >
        A count is one item at a time, with a large stepper, in the order the items sit on the shelf. The main action stays at the bottom of the screen, within
        reach of a thumb.
    </Figure>
);

export const ScanFigure = () => (
    <Figure
        src={mockup("stock-and-scan-iphones")}
        alt="Two phones, one showing the Stock list and one showing the Scan screen with Look up, Count, Use and Receive modes."
        title="Through the camera"
    >
        Scanning runs in the browser, with no app-store install. The prototype shows a demo scanner and says so on screen; it has been tried with a test video
        in a desktop browser, and not yet on a phone in the salon.
    </Figure>
);

export const EmailFrame = () => (
    <StoryFrame
        id="screens-digests-digest--desktop"
        title="The weekly digest, as it reads in the app"
        height={1000}
        caption="The weekly digest. The same content is sent as an email on Monday morning and can be read in the app. Email templates are built for the invite, the two digests and the high-severity alert; sending is not connected."
    />
);

export const PaperFrame = () => (
    <StoryFrame
        id="meraki-pick-list--costco"
        title="A pick list for an in-store run"
        width={640}
        height={620}
        caption="A pick list for a vendor where supplies are bought in person. It prints as a plain sheet with a box per line, or is checked off on a phone in the store."
    />
);

export const MediumRules = () => (
    <DocTable
        columns={["Rule across mediums", "Why"]}
        rows={[
            [
                "One layout that changes at one width",
                "The sidebar and tables become a top bar, five tabs and cards below 1024 pixels. There is no separate mobile app to keep in step.",
            ],
            [
                "A shared tablet gets the same layout",
                "The front desk may use a tablet. It shows the phone layout or the desktop one depending on its width; nothing is designed for a tablet alone.",
            ],
            ["Emails carry no prices", "The vendor’s invoice is the record of price, and an email can be forwarded."],
            ["Paper has to work without color", "The pick list prints boxes and text. Status colors and rings do not print."],
        ]}
    />
);

/* ---------------------------------------------------------------- Start to finish --- */

export const ProjectFacts = () => (
    <Facts
        items={[
            { value: "7", label: "Rounds", note: "November 14 to December 6, 2026" },
            { value: "29", label: "Screens", note: "Each at desktop and phone width" },
            { value: "50", label: "Components of its own", note: "On an open-source base library" },
            { value: "398", label: "Automated checks", note: "48 on the rules, 350 on access" },
        ]}
    />
);

const round = (title: string) => docs(`Project record/${title}/Summary`);

export const Rounds = () => (
    <Timeline
        items={[
            {
                date: "Nov 14",
                title: "The workbooks",
                body: "The salons’ three spreadsheet workbooks were imported as they were, with staff names removed. Reading them gave eleven findings, and the requirements were written from those.",
                links: [
                    ["The problem", docs("Case study/Problem")],
                    ["Product requirements", docs("Research/Product requirements")],
                ],
            },
            {
                date: "Nov 14",
                title: "Research",
                body: "Interface patterns from inventory and ordering products, standard inventory controls, what each vendor allows for ordering, and where product data and photos can come from.",
                links: [["Research", docs("Research/Overview")]],
            },
            {
                date: "Nov 14",
                title: "First pass",
                body: "A design system themed to the salons’ website. The forecast, flag and digest rules written as tested code. The first 21 screens at two widths, then access and invites, sending orders, insights, search and notes.",
                status: "live",
                links: [["Round summary", round("Nov 14 · First pass")]],
            },
            {
                date: "Nov 14",
                title: "One list pattern",
                body: "The first pass was compared with the Shopify admin, which the client prefers. That gave nine interface principles, one pattern for every list, rebuilt item and order pages, collections, and polish finishes as variants of one color.",
                status: "live",
                links: [["Round summary", round("Nov 14 · One list pattern")]],
            },
            {
                date: "Nov 14",
                title: "Product imagery",
                body: "A photo for every polish color and tip set, and for 92 of the 145 supplies. Real swatch colors for 1,253 shades; the rest are estimated from the photo and labeled approximate.",
                status: "live",
                links: [["Round summary", round("Nov 14 · Product imagery")]],
            },
            {
                date: "Nov 14",
                title: "Published",
                body: "The prototype and this Storybook went up as a static site, rebuilt on every merge, so a link could be sent in place of a screen share.",
                status: "live",
                links: [
                    ["Round summary", round("Nov 14 · Live on GitHub Pages")],
                    ["The prototype", app("/")],
                ],
            },
            {
                date: "Nov 15",
                title: "Pagination & navigation",
                body: "Stock lists moved from “Show more” to pages with their own address and a rows-per-page choice. Search became an icon beside the logo.",
                status: "live",
                links: [["Round summary", round("Nov 15 · Pagination & navigation")]],
            },
            {
                date: "Dec 1",
                title: "Storybook reorganized",
                body: "The Storybook was rearranged for someone reviewing the app: screens grouped like the app, 70 edge cases with what should happen in each, and a written summary for every round.",
                status: "live",
                links: [["Round summary", round("Dec 1 · Storybook reorganized")]],
            },
            {
                date: "Dec 6",
                title: "Case study",
                body: "The Storybook reframed for an outside reader: this case study, fuller design system pages, device mockups, and American spelling throughout the app.",
                status: "in-review",
                links: [["Round summary", round("Dec 6 · Case study")]],
            },
            {
                date: "Next",
                title: "Walk the screens with the owner",
                body: "Settle the open questions, then connect real accounts and load the cleaned supply list.",
                status: "planned",
                links: [["Status board", docs("Project record/Status board")]],
            },
        ]}
    />
);

export const HowARoundWorks = () => (
    <Steps
        items={[
            { title: "A request", text: "A change is asked for in plain words, often with a screenshot or a reference." },
            { title: "A branch", text: "The work is done on its own branch, and each changed screen gets a story in this Storybook." },
            { title: "A look, locally", text: "The screens are opened and checked at desktop and phone width before anything is published." },
            { title: "A merge", text: "Merging publishes the prototype and this Storybook about two minutes later." },
            { title: "A write-up", text: "The round gets a summary page: what was asked for, what changed, where to look, and what is still open." },
        ]}
    />
);

export const Next = () => (
    <DocTable
        columns={["Milestone", "What it holds", "Waits on"]}
        rows={[
            ["1. Review", "Walk the screens with the owner; settle the open questions.", "Nothing"],
            ["2. Live data", "Create the accounts, load the catalog, real sign-in and PIN.", "Account access, a sending domain"],
            [
                "3. Daily use at Lynnfield",
                "Counts, receiving, adjustments and scanning on real data; shelf labels; the weekly digest.",
                "Milestone 2 and a cleaned supply list",
            ],
            ["4. Ordering", "The reorder builder and approvals; emailed purchase orders; costs from invoices.", "Vendor contacts and price lists"],
            ["5. Newburyport", "The second salon with its own catalog and counts; transfers between salons.", "Newburyport’s inventory list"],
            [
                "6. Deeper insight",
                "Usage per service from the booking system; seasonality; working offline.",
                "Booking-system access, and 6 to 12 months of records",
            ],
        ]}
    />
);

export const Lessons = () => (
    <DocTable
        columns={["What the project showed", "What it changed"]}
        rows={[
            [
                "The data was the research",
                "Reading the three workbooks line by line produced the requirements. The 48-day gap and the 129 unreceived lines were in the sheets, not in anyone’s description of the problem.",
            ],
            [
                "A second look beat the first pass",
                "The first pass said things more than once: a status could be a colored number, a meter and a badge. Comparing it with a product the client already likes cut each screen down and gave every list one pattern.",
            ],
            [
                "Labels keep real and sample apart",
                "With every sample value tagged, real product names and order history can sit next to invented costs and still be told apart.",
            ],
            [
                "Edge cases are where the design is",
                "Writing one sentence for each of 70 awkward situations found gaps that the main screens hid. They are listed, not hidden.",
            ],
        ]}
    />
);

export const KnownGaps = () => (
    <DocTable
        columns={["Known gap", "What should happen"]}
        rows={[
            ["An order, flag, count or task with an id that does not exist opens a default record", "A not-found page, as items and collections already have."],
            ["The Settings screen has no role check", "Only admins should reach it by its address; today it is only hidden from their menu."],
            ["A photo held back for low confidence is not explained on the item page", "A line saying why the placeholder is shown."],
            ["There is no failed-save or offline state", "Each needs a screen and a story before real data is connected."],
        ]}
        caption="These are listed on the Edge cases page under “Not shown yet”."
    />
);

export const Published = () => (
    <p className="sb-unstyled my-4 text-md text-secondary">
        The prototype is at{" "}
        <a href={published.app} target="_blank" rel="noreferrer" className="font-semibold text-brand-secondary underline underline-offset-4">
            girardjustin1.github.io/meraki-inventory-mgmt
        </a>
        . It needs no account, and nothing you change is saved.
    </p>
);
