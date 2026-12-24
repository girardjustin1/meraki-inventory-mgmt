"use client";

/**
 * The maps on the Case study pages: the site map, where each screen lives on a phone, how the
 * app's objects relate, and four flows drawn in lanes. The structure comes from the code:
 * `buildNav` and `MOBILE_TABS` in components/meraki/app-shell.tsx, the routes in apps/web/app,
 * the types in data/types.ts and the grants in engine/permissions.ts. When one of those changes,
 * change the map.
 */
import { DiagramMap, FlowMap, SCREEN, SiteTree, docs, story } from "../components";
import type { MapEdge, MapNode } from "../components";

const s = (path: string, name = "Desktop") => story(path, name);

/* ----------------------------------------------------------------------- Site map --- */

export const SiteMapTree = () => (
    <SiteTree
        id="sitemap"
        root="Meraki Inventory"
        branches={[
            {
                name: "Home",
                note: "Today",
                items: [
                    { label: "Home", href: s(SCREEN.home) },
                    { label: "More", sub: "phone only", href: s(SCREEN.more, "Mobile") },
                ],
            },
            {
                name: "Inventory",
                note: "On the shelf",
                items: [
                    { label: "Stock", href: s(SCREEN.stock), children: [{ label: "Item detail", href: s(SCREEN.item) }] },
                    { label: "Collections", href: s(SCREEN.collections), children: [{ label: "Collection", href: s(SCREEN.collection) }] },
                    {
                        label: "Counts",
                        href: s(SCREEN.counts),
                        children: [
                            { label: "Count session", href: s(SCREEN.countSession, "Mobile") },
                            { label: "Count review", href: s(SCREEN.countReview) },
                        ],
                    },
                    { label: "Scan", href: s(SCREEN.scan, "Mobile") },
                ],
            },
            {
                name: "Purchasing",
                note: "On its way",
                items: [
                    {
                        label: "Orders",
                        href: s(SCREEN.orders),
                        children: [
                            { label: "New order", href: s(SCREEN.newOrder) },
                            { label: "Order detail", href: s(SCREEN.order) },
                            { label: "Send orders", href: s(SCREEN.sendOrders) },
                        ],
                    },
                    { label: "Receive", href: s(SCREEN.receive) },
                    { label: "Tasks", href: s(SCREEN.tasks), children: [{ label: "Pickup run", href: s(SCREEN.pickupRun, "Mobile") }] },
                ],
            },
            {
                name: "Review",
                note: "Does not add up",
                items: [
                    { label: "Flags", href: s(SCREEN.flags), children: [{ label: "Flag detail", href: s(SCREEN.flag) }] },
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
                name: "Account",
                note: "Foot of the sidebar",
                items: [
                    { label: "Notifications", href: s(SCREEN.notifications) },
                    { label: "Team", href: s(SCREEN.team) },
                    { label: "Settings", sub: "admins only", href: s(SCREEN.settings) },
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
        ]}
        caption="All 29 screens. White boxes are in the navigation; gray boxes are reached from the screen above them. Every box opens that screen."
    />
);

/* ------------------------------------------------- Desktop sidebar to phone tabs --- */

const SIDEBAR: { label: string; group: string; goes: "home" | "stock" | "scan" | "orders" | "more" | "bell" }[] = [
    { label: "Home", group: "", goes: "home" },
    { label: "Stock", group: "Inventory", goes: "stock" },
    { label: "Collections", group: "Inventory", goes: "more" },
    { label: "Counts", group: "Inventory", goes: "more" },
    { label: "Scan", group: "Inventory", goes: "scan" },
    { label: "Orders", group: "Purchasing", goes: "orders" },
    { label: "Receive", group: "Purchasing", goes: "more" },
    { label: "Tasks", group: "Purchasing", goes: "more" },
    { label: "Flags", group: "Review", goes: "more" },
    { label: "Activity", group: "Review", goes: "more" },
    { label: "Insights", group: "Insights", goes: "more" },
    { label: "Reports", group: "Insights", goes: "more" },
    { label: "Digests", group: "Insights", goes: "more" },
    { label: "Notifications", group: "Account", goes: "bell" },
    { label: "Team", group: "Account", goes: "more" },
];

const STEP = 34;
/** A tab sits level with the sidebar entry it comes from; More sits in the middle of the ten it holds. */
const TABS: { id: string; label: string; level: number; solid?: boolean }[] = [
    { id: "home", label: "Home · tab 1", level: 0 },
    { id: "stock", label: "Stock · tab 2", level: 1 },
    { id: "scan", label: "Scan · tab 3, in the center", level: 4, solid: true },
    { id: "orders", label: "Orders · tab 4", level: 5 },
    { id: "more", label: "More · tab 5, everything else", level: 9.5 },
    { id: "bell", label: "Bell · in the top bar", level: 13 },
];

export const NavModelMap = () => {
    const nodes: MapNode[] = [
        ...SIDEBAR.map((item, i): MapNode => ({
            id: `d${i}`,
            x: 24,
            y: 20 + i * STEP,
            w: 190,
            h: 26,
            label: item.label,
            tone: item.goes === "more" ? "plain" : "brand",
        })),
        ...TABS.map((tab): MapNode => ({
            id: tab.id,
            x: 600,
            y: 19 + tab.level * STEP,
            w: 232,
            h: 28,
            label: tab.label,
            tone: tab.solid ? "solid" : tab.id === "more" ? "plain" : "brand",
        })),
    ];
    const edges: MapEdge[] = SIDEBAR.map((item, i) => ({ from: `d${i}`, to: item.goes, route: "flow", plain: item.goes === "more" }));
    return (
        <DiagramMap
            id="navmodel"
            title="Where each sidebar entry lives on a phone"
            summary={`Home, Stock, Scan and Orders each have their own tab. Notifications is the bell in the top bar. ${SIDEBAR.filter(
                (item) => item.goes === "more",
            )
                .map((item) => item.label)
                .join(", ")} are under More.`}
            width={856}
            height={20 + SIDEBAR.length * STEP + 14}
            nodes={nodes}
            edges={edges}
            caption="Left: the desktop sidebar, top to bottom. Right: the phone. Four entries get a tab of their own, one is the bell in the top bar, and the other ten are one tap further, under More. Settings, for admins, is under More too."
        />
    );
};

/* -------------------------------------------------------------------- Object map --- */

export const ObjectMap = () => {
    const w = 160;
    const h = 54;
    const col = [16, 240, 464, 688];
    const row = [16, 176, 336];
    const at = (c: number, r: number) => ({ x: col[c] ?? 0, y: row[r] ?? 0, w, h });
    const nodes: MapNode[] = [
        { id: "person", ...at(0, 0), label: "Person", sub: "role, access, salons" },
        { id: "count", ...at(1, 0), label: "Count", sub: "a shelf or a collection" },
        { id: "order", ...at(2, 0), label: "Purchase order", sub: "lines for one vendor" },
        { id: "vendor", ...at(3, 0), label: "Vendor", sub: "how orders reach them" },
        { id: "task", ...at(0, 1), label: "Task", sub: "work for one person" },
        { id: "movement", ...at(1, 1), label: "Movement", sub: "who, when, why", tone: "solid" },
        { id: "level", ...at(2, 1), label: "Stock level", sub: "on hand, incoming, par", tone: "brand" },
        { id: "item", ...at(3, 1), label: "Item", sub: "supply, color or tips", tone: "brand" },
        { id: "note", ...at(0, 2), label: "Note", sub: "with @mentions" },
        { id: "flag", ...at(1, 2), label: "Flag", sub: "evidence, severity" },
        { id: "shelf", ...at(2, 2), label: "Salon and shelf", sub: "where it is kept" },
        { id: "collection", ...at(3, 2), label: "Collection", sub: "a saved set of items" },
    ];
    const edges: MapEdge[] = [
        { from: "person", to: "count", label: "does" },
        { from: "person", to: "task", label: "is given" },
        { from: "count", to: "movement", label: "posts" },
        { from: "order", to: "movement", label: "is received as" },
        { from: "order", to: "vendor", label: "goes to one" },
        { from: "movement", to: "level", label: "changes" },
        { from: "level", to: "item", label: "of one" },
        { from: "vendor", to: "item", label: "supplies" },
        { from: "shelf", to: "level", label: "holds" },
        { from: "collection", to: "item", label: "groups" },
        { from: "movement", to: "flag", label: "rules raise" },
        { from: "note", to: "flag", label: "comments on" },
    ];
    return (
        <DiagramMap
            id="objects"
            title="How the app’s objects relate"
            summary="A person does a count; a count posts movements. A purchase order goes to one vendor and is received as movements. A movement changes a stock level, which is one item at one salon and shelf. Rules read the movements and raise flags. Notes comment on flags, orders and items. Collections group items."
            width={864}
            height={406}
            nodes={nodes}
            edges={edges}
            caption="The movement is the center: a count, a delivery, a use or a correction each end as one. Stock levels, forecasts and flags are worked out from movements and are never typed in."
        />
    );
};

/* ------------------------------------------------------------------------- Flows --- */

export const CountFlow = () => (
    <FlowMap
        id="flow-count"
        title="Counting a shelf"
        lanes={["Manager", "Counter", "The app"]}
        steps={[
            { lane: "Manager", label: "Schedule a count", sub: "Counts", href: s(SCREEN.counts) },
            { lane: "Counter", label: "Open the count", sub: "task or shelf label", href: story(SCREEN.countSession, "Not Started") },
            { lane: "Counter", label: "Count each item, blind", sub: "Count session", href: s(SCREEN.countSession, "Mobile") },
            { lane: "Counter", label: "Review and submit", sub: "Count session", href: story(SCREEN.countSession, "Review Step") },
            { lane: "Manager", label: "Compare, then approve", sub: "Count review", href: s(SCREEN.countReview) },
            { lane: "The app", label: "Post the changes", sub: "as movements", href: s(SCREEN.item) },
            { lane: "The app", label: "Flag a large gap", sub: "Flag detail", href: story(SCREEN.flag, "Count Variance") },
        ]}
        caption="The counter is a technician, the front desk or a manager. Whoever counted cannot be the one who approves."
    />
);

export const OrderFlow = () => (
    <FlowMap
        id="flow-order"
        title="From a suggestion to stock on the shelf"
        lanes={["The app", "Manager", "Admin", "Front desk"]}
        steps={[
            { lane: "The app", label: "Suggest an order", sub: "New order", href: s(SCREEN.newOrder) },
            { lane: "Manager", label: "Edit, save a draft", sub: "one per vendor", href: story(SCREEN.newOrder, "Created") },
            { lane: "Admin", label: "Approve", sub: "Order detail", href: s(SCREEN.order) },
            { lane: "Manager", label: "Send to the vendor", sub: "Send orders", href: s(SCREEN.sendOrders) },
            { lane: "Front desk", label: "Receive, line by line", sub: "Receive delivery", href: s(SCREEN.receive) },
            { lane: "The app", label: "Update stock", sub: "as movements", href: story(SCREEN.item, "With Incoming") },
            { lane: "The app", label: "Flag a mismatch", sub: "Review queue", href: s(SCREEN.flags) },
        ]}
        caption="The app suggests each line with its reason. An order is sent by email, a pre-filled cart link or a pick list, whichever fits the vendor. The person who built an order cannot approve it or receive it."
    />
);

export const FlagFlow = () => (
    <FlowMap
        id="flow-flag"
        title="Reviewing a flag"
        lanes={["The app", "Reviewer"]}
        steps={[
            { lane: "The app", label: "A rule raises a flag", sub: "with evidence", href: s(SCREEN.flag) },
            { lane: "The app", label: "Alert if severity is high", sub: "Notifications", href: s(SCREEN.notifications) },
            { lane: "Reviewer", label: "Open the queue", sub: "Review queue", href: s(SCREEN.flags) },
            { lane: "Reviewer", label: "Read the evidence", sub: "Flag detail", href: story(SCREEN.flag, "Reviewing") },
            { lane: "Reviewer", label: "Close it with an outcome", sub: "PIN first", href: story(SCREEN.flag, "Pin Before Closing") },
            { lane: "The app", label: "Record who and why", sub: "Activity log", href: s(SCREEN.activity) },
        ]}
        caption="The reviewer is a manager or the owner. Nobody closes a flag that is about themselves."
    />
);

export const JoinFlow = () => (
    <FlowMap
        id="flow-join"
        title="Joining the team"
        lanes={["Admin", "The app", "New person"]}
        steps={[
            { lane: "Admin", label: "Invite, with a role", sub: "Team", href: s(SCREEN.team) },
            { lane: "The app", label: "Send an invite link", sub: "by email" },
            { lane: "New person", label: "Accept the invite", sub: "Accept invite", href: s(SCREEN.invite) },
            { lane: "New person", label: "Sign in", sub: "Sign in", href: s(SCREEN.signIn) },
            { lane: "New person", label: "Enter a PIN", sub: "PIN lock", href: s(SCREEN.pinLock, "Mobile") },
            { lane: "New person", label: "Land on Home", sub: "for their role", href: story(SCREEN.home, "Technician") },
        ]}
        caption="Email sending is built and not connected, so in the prototype the invite link is opened by hand."
    />
);

export const flowsPage = docs("Case study/User flows");
