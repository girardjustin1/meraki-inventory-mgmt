/**
 * Link helpers for the docs pages. Ids are derived from titles the way Storybook derives them,
 * so a link is written as a path a person can read.
 *
 * Story files moved in the Dec 1, 2026 reorganization and each pins its `id` to its old path,
 * so story links use the OLD sidebar path (the constants below). Docs pages use today's title;
 * when a docs page moves, its old address goes in `.storybook/redirects.ts`.
 */

/** Storybook's own id rule. */
const sanitize = (text: string) =>
    text
        .toLowerCase()
        .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, "-")
        .replace(/-+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");

/** A docs page by its sidebar title: `docs("Project record/How to review")`. */
export const docs = (title: string) => `./?path=/docs/${sanitize(title)}--docs`;

/**
 * A story by its pinned path and its export name, spaced as Storybook spaces it:
 * `story(SCREEN.stock, "Low Stock Only")` for the export `LowStockOnly`.
 */
export const story = (pinnedPath: string, name: string) => `./?path=/story/${sanitize(pinnedPath)}--${sanitize(name)}`;

/** A story that was added after the reorganization, by today's sidebar title. */
export const newStory = (title: string, name: string) => `./?path=/story/${sanitize(title)}--${sanitize(name)}`;

const isLocal = () => typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);

/**
 * A page of the running prototype. Locally that is the Next.js dev server; on GitHub Pages
 * Storybook lives at /meraki-inventory-mgmt/storybook/, one folder below the app.
 */
export const app = (path = "/") => `${isLocal() ? "http://localhost:3007/" : "../"}${path.replace(/^\//, "")}`;

/** Pinned paths of the screens (their sidebar paths before Dec 1, 2026). */
export const SCREEN = {
    home: "Screens/Overview/Home",
    more: "Screens/Overview/More",
    notifications: "Screens/Notifications/Inbox",
    stock: "Screens/Stock/Stock list",
    item: "Screens/Stock/Item detail",
    collections: "Screens/Stock/Collections",
    collection: "Screens/Stock/Collection detail",
    counts: "Screens/Counts/Counts",
    countSession: "Screens/Counts/Count session",
    countReview: "Screens/Counts/Count review",
    scan: "Screens/Scan/Scan",
    orders: "Screens/Orders/Orders",
    order: "Screens/Orders/Order detail",
    newOrder: "Screens/Orders/New order",
    sendOrders: "Screens/Orders/Send orders",
    receive: "Screens/Receiving/Receive delivery",
    tasks: "Screens/Tasks/Tasks",
    pickupRun: "Screens/Tasks/Pickup run",
    flags: "Screens/Flags/Review queue",
    flag: "Screens/Flags/Flag detail",
    activity: "Screens/Activity/Activity log",
    insights: "Screens/Insights/Insights",
    reports: "Screens/Reports/Reports",
    digest: "Screens/Digests/Digest",
    team: "Screens/Settings/Team",
    settings: "Screens/Settings/Settings",
    signIn: "Screens/Auth/Sign in",
    invite: "Screens/Auth/Accept invite",
    pinLock: "Screens/Auth/PIN lock",
} as const;

/** Pinned path of one of our components: `component("List pagination")`. */
export const component = (name: string) => `Meraki/${name}`;

export const published = {
    app: "https://girardjustin1.github.io/meraki-inventory-mgmt/",
    storybook: "https://girardjustin1.github.io/meraki-inventory-mgmt/storybook/",
    repo: "https://github.com/girardjustin1/meraki-inventory-mgmt",
    /** The designer's portfolio, for the credit line. */
    portfolio: "https://girardjustin.com",
    /** The sister project: the salons' website and its own Storybook. */
    websiteStorybook: "https://girardjustin1.github.io/meraki-website/storybook/?path=/docs/start-here-overview--docs",
};
