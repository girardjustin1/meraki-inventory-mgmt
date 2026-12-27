import type { Status } from "./components/doc";

/**
 * Where each part of the project stands. Feeds Project record › Status board.
 * When work merges or something is decided, change its row here: the page reads this file.
 */
export interface StatusRow {
    area: "Screens" | "Data" | "Services" | "Decisions";
    item: string;
    status: Status;
    note: string;
    /** Sidebar title of a docs page that says more. */
    more?: string;
}

export const STATUS_ROWS: StatusRow[] = [
    // Screens
    {
        area: "Screens",
        item: "All 29 screens, desktop and phone",
        status: "live",
        note: "Published as a clickable prototype. Edits last until the page is reloaded.",
        more: "Screens/Screen index",
    },
    {
        area: "Screens",
        item: "One list pattern with batch actions",
        status: "live",
        note: "Stock, Orders, Counts, Flags, Activity and Collections share one toolbar, one-line rows and batch actions.",
        more: "Project record/Nov 14 · One list pattern/Summary",
    },
    {
        area: "Screens",
        item: "Stock pagination and the search icon",
        status: "live",
        note: "Each page of a list has its own address; search is an icon beside the logo.",
        more: "Project record/Nov 15 · Pagination & navigation/Summary",
    },
    {
        area: "Screens",
        item: "This Storybook's new structure",
        status: "live",
        note: "Start Here, Edge cases and Reviews were added on Dec 1. The repository's README was rewritten to match.",
        more: "Project record/Dec 1 · Storybook reorganized/Summary",
    },
    {
        area: "Screens",
        item: "The case study and the fuller design system pages",
        status: "in-review",
        note: "A front door for an outside reader, five case-study pages, more Foundations pages, and American spelling. On a branch, not published.",
        more: "Project record/Dec 6 · Case study/Summary",
    },
    {
        area: "Screens",
        item: "A count done room by room on a phone",
        status: "in-review",
        note: "An exploration beside the count as built: rooms, then shelves and bins, one tap for each thing. Sample quantities; not a screen of the app yet.",
        more: "Reviews/Dec 23 · Count by room/Summary",
    },
    {
        area: "Screens",
        item: "Look up one thing by typing or by picture, then enter how many or how full",
        status: "in-review",
        note: "An exploration: the typed search and the matching run on the real catalog; the picture and the reading of it are staged. No camera or recognition service is connected.",
        more: "Reviews/Dec 23 · Count by room/Summary",
    },
    {
        area: "Screens",
        item: "One page from the count to a sent order: count, list, one order per vendor, prices, send",
        status: "in-review",
        note: "An exploration: the reorder rule, the vendors and the wording of the email and the pick list are the prototype’s own; the quantities and every price are sample values. Nothing is sent from the page.",
        more: "Reviews/Dec 23 · Count by room/Summary",
    },
    {
        area: "Screens",
        item: "A weekly check with no counting: look at a room and flag only what is half, low or out, with who flagged it and when",
        status: "in-review",
        note: "An exploration: rooms, shelves and items are the prototype’s own; the people are sample people and the flags stay in the browser. It carries a menu behind a hamburger, with entries shown by role.",
        more: "Reviews/Dec 23 · Count by room/Summary",
    },
    {
        area: "Screens",
        item: "A manager’s order day: what was flagged this week, what the order history says will run low, then the list, orders, prices and send",
        status: "in-review",
        note: "An exploration: the reorder rule and the vendors are the prototype’s own; the flags, the quantities and every price are sample values. Only 44 of 145 supplies have enough order history for a forecast. Nothing is sent from the page.",
        more: "Reviews/Dec 23 · Count by room/Summary",
    },
    {
        area: "Screens",
        item: "One phone app shaped by the jobs a person holds: check, restock, insights, order",
        status: "in-review",
        note: "An exploration: staff hold one job, and a manager or the owner can hold several. Each job starts from one of the app’s own permissions. The people are sample people.",
        more: "Reviews/Dec 24 · Four jobs on a phone/Summary",
    },
    {
        area: "Screens",
        item: "People and jobs: the owner, and one manager the owner names, set who does what",
        status: "in-review",
        note: "An exploration: a job set here lasts until the page is reloaded. The app has no place yet to store one person’s job.",
        more: "Reviews/Dec 24 · Four jobs on a phone/Summary",
    },
    {
        area: "Screens",
        item: "Sign in with Google only, and a page that says what the app is, what to do and why",
        status: "in-review",
        note: "An exploration: one button, three steps, and plain words for what went wrong at the door. Nothing is connected to Google or to a sign-in service.",
        more: "Reviews/Dec 24 · Sign in and first day/Summary",
    },
    {
        area: "Screens",
        item: "People: the list of Google addresses that may sign in, with each person’s job",
        status: "in-review",
        note: "An exploration: add people from a sample list of the salon’s Google accounts or by typing an address, set a job, and see who has signed in. Kept until the page is reloaded. It overlaps with People and jobs; the two should become one.",
        more: "Reviews/Dec 24 · Sign in and first day/Summary",
    },
    {
        area: "Screens",
        item: "First day: a lesson for the job a person was given, with a pretend shelf to try",
        status: "in-review",
        note: "An exploration: five lessons, 27 steps, each a picture of the prototype’s own screen with the thing to tap ringed. Not tried with staff, on a real phone, or with a real camera.",
        more: "Reviews/Dec 24 · Sign in and first day/Summary",
    },
    {
        area: "Screens",
        item: "Sign in with a mobile number and a texted code",
        status: "in-review",
        note: "An exploration that replaces the Google button: a number box, a six-digit code, and plain words for each thing that can go wrong. No texting service is connected; the page takes any six digits.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Screens",
        item: "People: mobile numbers, a salon for each person, and one job or two",
        status: "in-review",
        note: "An exploration: add a person by number, tick their salons, give staff a second job at most, change a number, take somebody off. Kept until the page is reloaded. It is meant to replace the two earlier People pages.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Screens",
        item: "Move stock: a fifth job, from a back-stock box to the wall",
        status: "in-review",
        note: "An exploration: scan or find a color, then one tap for “Moved 1” or “Box empty”. Boxes and spares are from the polish sheet, Lynnfield only. The job has no permission in the app’s rules yet.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Screens",
        item: "Check: a fourth answer, “Can’t find it”",
        status: "in-review",
        note: "An exploration: kept as an Out flag with a mark, so the order math is unchanged and every list can name it differently.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Screens",
        item: "Check and move: one bar of signs for each thing, and moving a bottle as a line on its row",
        status: "in-review",
        note: "An exploration that changes the two entries above: signs in place of word buttons, “can’t find” on the same bar, and “Move 1” under a flagged color that has spares in a box. One screen and one menu entry; still two jobs. The latest version is two steps: pick what is low, then a sign, a move or a refill for each pick, then a review and Send. Not tried on a real phone or with staff.",
        more: "Reviews/Dec 24 · Check and move/Summary",
    },
    {
        area: "Screens",
        item: "Order: one list for each vendor, by the vendor’s own code, as a text or an email",
        status: "in-review",
        note: "An exploration: a labeled list for each salon in one message. Both buttons open a draft on the person’s own phone and send nothing. The two vendors and which line goes to which are sample choices.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Screens",
        item: "Who did what: a week of checks, moves and restocks in one list",
        status: "in-review",
        note: "An exploration: built from the marks the other pages keep in the browser, so it shows what stands this week, not every change.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Screens",
        item: "“I’ll do this” in Slack",
        status: "in-review",
        note: "A staged picture of a message with one button per task. Nothing is connected to Slack and no message is sent.",
        more: "Reviews/Dec 24 · After the demo/Summary",
    },
    {
        area: "Data",
        item: "“Restock rooms” as a permission of its own",
        status: "not-connected",
        note: "In the app’s permissions for a manager and the front desk, and in the database rules that mirror them. The tests that compare the two pass. No database is connected yet.",
        more: "Reviews/Dec 24 · Four jobs on a phone/Summary",
    },
    {
        area: "Screens",
        item: "Restock: fill what was flagged, scan it, and confirm “Filled” or “None to put out”",
        status: "in-review",
        note: "An exploration: the restocker says whether the stock came from spare stock or a delivery. A thing filled from a delivery comes off the order; one filled from spare stock stays on it, unticked. The answers stay in the browser. The scanner reads sample codes; no real camera was tried.",
        more: "Reviews/Dec 24 · Four jobs on a phone/Summary",
    },
    {
        area: "Screens",
        item: "Insights on a phone: a card for each room, product groups, trends in the orders, and what is likely to run out",
        status: "in-review",
        note: "An exploration: the order history is the four real supply orders of 2026. The counts on file and the prices are sample values, and the seven earlier weeks of flags are generated and labeled as sample history. The look-ahead can be set to 30, 60 or 90 days.",
        more: "Reviews/Dec 24 · Four jobs on a phone/Summary",
    },
    {
        area: "Screens",
        item: "Barcode scanner on a real iPhone",
        status: "planned",
        note: "Works in desktop Chrome with a test video. Not yet tried on a phone in the salon.",
    },

    // Data
    {
        area: "Data",
        item: "Catalog and 2026 orders",
        status: "live",
        note: "145 supplies, 1,583 polish colors and 19 tip boxes, imported from the three workbooks.",
        more: "Foundations/Data & sample rules",
    },
    {
        area: "Data",
        item: "Product photos and swatch colors",
        status: "live",
        note: "Every color and tip box, and 92 of 145 supplies. Photos are linked from brand sites, not yet approved for public use.",
        more: "Project record/Nov 14 · Product imagery/Summary",
    },
    { area: "Data", item: "Costs and invoices", status: "waiting-on-meraki", note: "No prices are in the workbooks, so every dollar figure is a sample." },
    {
        area: "Data",
        item: "Newburyport's inventory list",
        status: "waiting-on-meraki",
        note: "Only an order form exists. Newburyport stock on screen is sample data.",
    },
    {
        area: "Data",
        item: "Corrections the photo search found",
        status: "waiting-on-meraki",
        note: "About 20 wrong color codes and 130 misspelt names in the sheets, listed for someone to check against the shelf.",
        more: "Research/Product imagery",
    },

    // Services
    {
        area: "Services",
        item: "Sign-in with Google and the PIN lock",
        status: "not-connected",
        note: "Screens and server code are written. No Clerk project exists yet.",
    },
    {
        area: "Services",
        item: "Database",
        status: "not-connected",
        note: "Schema and access rules are written and tested in a throwaway database. No Supabase project exists yet.",
    },
    {
        area: "Services",
        item: "Digest and alert emails",
        status: "not-connected",
        note: "Templates and schedules are written. No Resend account or sending domain yet.",
    },
    {
        area: "Services",
        item: "Hosting",
        status: "live",
        note: "The prototype is on GitHub Pages. The real app needs a host that runs a server, such as Vercel.",
        more: "Project record/Nov 14 · Live on GitHub Pages/Summary",
    },

    // Decisions
    {
        area: "Decisions",
        item: "Who approves orders",
        status: "waiting-on-meraki",
        note: "The app requires an admin who did not create the order. If admins also build orders, Meraki needs at least two.",
    },
    { area: "Decisions", item: "Open invite links", status: "waiting-on-meraki", note: "Keep them for hiring at the front desk, or allow email invites only." },
    {
        area: "Decisions",
        item: "Phones, a shared tablet, or both",
        status: "waiting-on-meraki",
        note: "Decides how prominent the PIN and switching person should be.",
    },
    {
        area: "Decisions",
        item: "The 119 Lynnfield order lines never marked received",
        status: "waiting-on-meraki",
        note: "A one-time check of whether those goods arrived would reset the baseline.",
    },
    { area: "Decisions", item: "Repository visibility", status: "live", note: "Public by choice. Nothing private goes in the repository or on these pages." },
];
