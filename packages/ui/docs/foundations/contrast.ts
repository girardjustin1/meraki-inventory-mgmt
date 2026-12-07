import type { Pair } from "./tokens";

/**
 * The pairs measured on the Accessibility page: a text or line color and the surface it sits on,
 * as the light theme maps them in styles/theme.css. Names are token names without `--color-`.
 */
export const CONTRAST_TEXT: Pair[] = [
    { label: "Primary text on a card", fg: "neutral-900", bg: "white", where: "Titles, item names, numbers.", kind: "text" },
    { label: "Primary text on the page", fg: "neutral-900", bg: "neutral-50", where: "Page titles on the mist background.", kind: "text" },
    { label: "Body text on a card", fg: "neutral-700", bg: "white", where: "Table cells and running text.", kind: "text" },
    { label: "Supporting text on a card", fg: "neutral-600", bg: "white", where: "The line under a card title.", kind: "text" },
    { label: "Supporting text on the page", fg: "neutral-600", bg: "neutral-50", where: "The line under a page title.", kind: "text" },
    { label: "Quietest text on a header row", fg: "neutral-500", bg: "neutral-50", where: "Column headers, 12 px.", kind: "text" },
    { label: "Placeholder in a field", fg: "neutral-500", bg: "white", where: "“Search by name, brand or barcode”.", kind: "text" },
    { label: "Link", fg: "brand-700", bg: "white", where: "Links and text buttons.", kind: "text" },
    { label: "Link on a selected row", fg: "brand-700", bg: "brand-50", where: "A checked row in a table.", kind: "text" },
    { label: "Ink on aqua", fg: "ink", bg: "brand-400", where: "The primary button.", kind: "text" },
    { label: "White on deep teal", fg: "white", bg: "brand-700", where: "Solid controls and the selected filter.", kind: "text" },
    { label: "White on the floating bar", fg: "white", bg: "neutral-950", where: "The bulk action bar and the save bar.", kind: "text" },
];

export const CONTRAST_STATUS: Pair[] = [
    { label: "Red badge", fg: "red-700", bg: "red-50", where: "Out of stock, High, Canceled.", kind: "text" },
    { label: "Amber badge", fg: "yellow-700", bg: "yellow-50", where: "Low, Medium, Awaiting approval.", kind: "text" },
    { label: "Green badge", fg: "green-700", bg: "green-50", where: "In stock, Received, Approved.", kind: "text" },
    { label: "Blue badge", fg: "blue-700", bg: "blue-50", where: "Overstocked, In progress.", kind: "text" },
    { label: "Gray badge", fg: "neutral-700", bg: "neutral-50", where: "Draft, Scheduled, No par set.", kind: "text" },
    { label: "Aqua badge", fg: "brand-700", bg: "brand-50", where: "Sent, Admin.", kind: "text" },
    { label: "Red text on a card", fg: "red-600", bg: "white", where: "“4 out” on Home.", kind: "text" },
    { label: "Amber text on a card", fg: "yellow-600", bg: "white", where: "“119 unconfirmed” on Home.", kind: "text" },
    { label: "Green text on a card", fg: "green-600", bg: "white", where: "Anywhere green is used as plain small text.", kind: "text" },
    { label: "Amber number on a stat card", fg: "yellow-600", bg: "white", where: "A 24 to 30 px number, which counts as large text.", kind: "large" },
    { label: "Green number on a stat card", fg: "green-600", bg: "white", where: "A 24 to 30 px number, which counts as large text.", kind: "large" },
];

export const CONTRAST_UI: Pair[] = [
    { label: "Focus outline", fg: "brand-700", bg: "white", where: "Keyboard focus on any control.", kind: "ui" },
    { label: "Aqua fill against the card", fg: "brand-400", bg: "white", where: "The edge of the primary button.", kind: "ui" },
    { label: "Input edge", fg: "neutral-300", bg: "white", where: "The 1 px line around a field.", kind: "ui" },
    { label: "Card edge", fg: "neutral-200", bg: "neutral-50", where: "The 1 px line around a card.", kind: "ui" },
    {
        label: "Quiet icon",
        fg: "neutral-400",
        bg: "white",
        where: "Sidebar icons, and the small icon at the start of a detail line. Each sits beside its word.",
        kind: "ui",
    },
    { label: "Icon of the current place", fg: "neutral-500", bg: "white", where: "The sidebar icon for the screen you are on.", kind: "ui" },
];
