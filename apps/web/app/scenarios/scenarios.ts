import { ROLE_LABEL, users } from "@/data/inventory";
import type { User } from "@/data/types";
import { ALL_PERMISSIONS, PERMISSION_GROUPS, grantsFor, isAdmin } from "@/engine/permissions";
import { JOBS } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/jobs";
import { SALON_LABEL, roleWords, samplePeople } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/people";
import type { PhoneScreenId } from "./phone-screens";

/**
 * What the scenarios menu lists: each person, what they are allowed to do, and the situations to
 * look at as them. What a person may do is read from the same places the screens read it
 * (engine/permissions.ts, and the sample people of the phone app), never typed here.
 */

/** "stop": the app turns the person away, on purpose. "gap": it should, and does not yet. */
export type Mark = "stop" | "gap";

export interface Scenario {
    id: string;
    title: string;
    /** What to look at, in a sentence. */
    note: string;
    href: string;
    mark?: Mark;
}

export interface ScenarioPerson {
    id: string;
    name: string;
    /** Their role and salon. */
    who: string;
    can: string[];
    cannot: string[];
    /** Whose eyes the full app is seen through while this person is open. */
    viewer?: string;
    /** How wide to show their screens to start with. */
    width: Width;
    scenarios: Scenario[];
}

export type Width = "phone" | "desktop";
export type AppId = "phone" | "full";

type Row = [id: string, title: string, note: string, href: string, mark?: Mark];
const rows = (person: string, list: Row[]): Scenario[] => list.map(([id, title, note, href, mark]) => ({ id: `${person}.${id}`, title, note, href, mark }));

/* ------------------------------------------------------------------------ Phone app --- */

type PhoneRow = [screen: PhoneScreenId, title: string, note: string, mark?: Mark];
const screens = (list: PhoneRow[]): Scenario[] =>
    list.map(([screen, title, note, mark]) => ({ id: screen, title, note, href: `/scenarios/phone?screen=${screen}`, mark }));

const onList = samplePeople();
const phonePerson = (phone: string, id: string, list: PhoneRow[]): ScenarioPerson => {
    const p = onList.find((x) => x.phone === phone);
    if (!p) throw new Error(`No sample person has the number ${phone}`);
    const admin = Boolean(p.owner || p.setsJobs);
    // The phone app here has checking, moving and refilling as one screen, and the move job opens all three.
    const does = (job: (typeof JOBS)[number]["id"]) => p.jobs.includes(job) || ((job === "check" || job === "restock") && p.jobs.includes("move"));
    const extra: [string, boolean][] = [
        ["See who did what", admin || p.jobs.includes("insights") || p.jobs.includes("order")],
        ["Send lists to vendors", p.jobs.includes("order")],
        ["Add people and set jobs", admin],
    ];
    return {
        id,
        name: p.name,
        who: roleWords(p),
        can: [...JOBS.filter((j) => does(j.id)).map((j) => j.label), ...extra.filter(([, yes]) => yes).map(([label]) => label)],
        cannot: [...JOBS.filter((j) => !does(j.id)).map((j) => j.label), ...extra.filter(([, yes]) => !yes).map(([label]) => label)],
        width: "phone",
        scenarios: screens(list),
    };
};

/** The story first, then the way in, then each person from the fewest jobs to the most. */
const PHONE: ScenarioPerson[] = [
    {
        id: "story",
        name: "The week, in order",
        who: "Lynnfield · from the check to the delivery",
        can: [],
        cannot: [],
        width: "phone",
        scenarios: screens([
            ["story-door", "1 · Sign in", "Everybody starts here: a mobile number, a code, then their own job."],
            ["story-pick", "2 · Pick what is low", "Morgan, front desk, has the check and move jobs. Walk a room and tap the plus on anything low, out or missing."],
            ["story-status", "3 · Give each a sign", "Half, low, out or can’t find. Nothing is counted."],
            ["story-move", "4 · Move stock", "The Move side: tick what is going somewhere, then say where."],
            ["story-refill", "5 · Refill", "The Refill side: say where the stock came from, then what was filled."],
            ["story-review", "6 · Review", "Everything in the check, before it goes."],
            ["story-sent", "7 · Send", "The receipt: what was in it and who it went to."],
            ["story-home", "8 · The manager’s home", "Jordan, the manager, holds every job. Each one shows the week’s numbers."],
            ["story-insights", "9 · Insights", "What runs out before the next order arrives, room by room."],
            ["story-order", "10 · Build the order", "Order day: the flagged list becomes an order with prices."],
            ["story-lists", "11 · Lists for vendors", "One message for each vendor, their codes first."],
            ["story-texted", "12 · Order sent", "What the page says has and has not happened. In the prototype nothing is sent."],
            ["story-delivery", "13 · The delivery arrives", "Taylor has the restock job. Filled from a delivery, a thing comes off the order."],
            ["story-timeline", "14 · Who did what", "Avery, the owner, sees every check, move and refill with a name and a time."],
        ]),
    },
    {
        id: "door",
        name: "Getting in",
        who: "Anybody with the link",
        can: [],
        cannot: [],
        width: "phone",
        scenarios: screens([
            ["whole", "Try it yourself", "Tap the number box to fill in a sample, type any six digits, take the lesson and land on the job. This one remembers what you do."],
            ["door", "Sign in", "The first page: what the app is, and a box for a mobile number."],
            ["door-code", "Type the code", "The text has gone out. In the prototype, any six digits work."],
            ["door-wrong", "Wrong code", "What a code that does not match looks like. Type any other six digits to get in."],
            ["door-locked", "Too many tries", "A pause, and who to ask.", "stop"],
            ["door-stranger", "Not on the list", "A number the salon has not added is turned away before any text is sent.", "stop"],
        ]),
    },
    phonePerson("19785550108", "phone-none", [
        ["none-door", "Stopped at sign in", "On the list, but nobody has set a job.", "stop"],
        ["none-open", "Already in, no job", "What the app shows if their only job is taken away.", "stop"],
    ]),
    phonePerson("19785550105", "phone-check", [
        ["check-lesson", "First day", "One job, one lesson."],
        ["check-open", "Opens on the check", "Newburyport’s rooms."],
        ["check-status", "Signs only", "Without the move job there is no Move side and no Refill side."],
        ["check-menu", "Menu", "One job and nothing else."],
    ]),
    phonePerson("19785550106", "phone-move", [
        ["move-lesson", "First day", "Two lessons: giving a sign, and moving a bottle."],
        ["move-practice", "Practice", "A pretend bottle, scanned."],
        ["move-open", "Opens on check and move", "The move job opens the whole screen. Tap the plus on what is low, or on what is going somewhere."],
        ["move-status", "Give each a sign", "Whoever moves stock also says what level it is at."],
        ["move-side", "Move side", "Tick what is going somewhere, then say where."],
        ["move-refill", "Refill side", "Whoever moves stock can also say a shelf was filled."],
        ["move-review", "Review", "The signs given and what moved, with a cross to take a thing off and Send at the foot."],
        ["move-sent", "Sent", "The receipt: what was in it, who it went to and when."],
        ["move-scanned", "A bottle scanned", "Its box is named, with one tap to say it moved. This is the earlier move screen."],
        ["move-menu", "Menu", "One entry: check and move."],
    ]),
    phonePerson("19785550104", "phone-both", [
        ["both-open", "Opens on the check", "No home page: checking, moving and refilling are one screen. Tap the plus on what is low."],
        ["both-filters", "Filters", "Status this week, room, kind, brand, and what was low at the last count."],
        ["both-by-status", "By status", "“Has a sign” lists what is flagged this week, the worst first."],
        ["both-brands", "Brands", "A page of its own: find by name, or sort by letter or product type."],
        ["both-status", "Give each a sign", "Only what was picked. The cross takes one off, and “Clear all” takes off the lot."],
        ["both-move", "Move side", "Tick what is going somewhere."],
        ["both-move-to", "Move to", "Its own place, or a room and a shelf."],
        ["both-refill", "Refill side", "Where the stock came from, then “Filled” or “None left” for each thing."],
        ["both-review", "Review", "Everything in the check, with a cross to take a thing off and Send at the foot."],
        ["both-sent", "Sent", "The receipt: what was in it, who it went to and when."],
        ["both-nothing", "Nothing to send", "No sign given and nothing moved, so Send stays off.", "stop"],
        ["both-menu", "Menu", "One entry for all of it."],
    ]),
    phonePerson("19785550107", "phone-restock", [
        ["restock-lesson", "First day", "Has never signed in: the restock lesson."],
        ["restock-open", "Opens on what to fill", "What was flagged, and where the refill came from."],
        ["restock-scan", "Scan to fill", "The scanner, with sample codes standing in for the camera."],
        ["restock-menu", "Menu, two salons", "One job in both salons, so the salon switch is here."],
    ]),
    phonePerson("19785550103", "phone-reader", [
        ["reader-home", "Home", "A manager who reads the numbers and does not order."],
        ["reader-insights", "Insights, no order", "The same page without the way on to the order."],
        ["reader-timeline", "Who did what", "Newburyport only."],
        ["reader-menu", "Menu", "No vendor lists and no People."],
    ]),
    phonePerson("19785550102", "phone-manager", [
        ["manager-home", "Home", "The manager the owner named: every job, and People."],
        ["manager-lesson", "First day", "A lesson for each job they hold, in any order."],
        ["manager-check", "Check, with the order next", "The week’s list leads on to the order for somebody who builds it."],
        ["manager-insights", "Insights", "What runs out before the next order, room by room."],
        ["manager-order", "Order day", "From the flagged list to an order with prices."],
        ["manager-lists", "Lists for vendors", "One message for each vendor, their codes first, a section for each salon."],
        ["manager-texted", "After texting a vendor", "What the page says has and has not happened."],
        ["manager-people", "People, as a manager", "The same list, but managers’ rows are the owner’s to change."],
        ["manager-other-salon", "In the other salon", "Every job follows the salon they are standing in."],
        ["manager-menu", "Menu", "Everything they can open."],
    ]),
    phonePerson("19785550101", "phone-owner", [
        ["owner-home", "Home", "All five jobs, both salons, and the pages that come with them."],
        ["owner-people", "Who can sign in", "Everybody on the list, their salon and their job."],
        ["owner-add", "Add a person", "A name, a mobile number, a salon and a first job."],
        ["owner-second-job", "Two jobs is the limit", "Morgan already holds two, so the other three are held back and it says why."],
        ["owner-manager", "Change a manager", "A manager can hold any number of jobs, and the owner decides who may add people."],
        ["owner-remove", "Take somebody off", "Asked once before it happens."],
        ["owner-timeline", "Who did what", "Every check, move and restock this week, with a name and a time."],
    ]),
];

/* ------------------------------------------------------------------------- Full app --- */

const LABEL = new Map(PERMISSION_GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.label] as const)));

const fullPerson = (userId: string, width: Width, list: Row[]): ScenarioPerson => {
    const user = users.find((u) => u.id === userId) as User;
    const grants = grantsFor(user.access, user.role);
    const places = isAdmin(user) || user.locations.length > 1 ? "Both salons" : user.locations.map((l) => SALON_LABEL[l]).join(", ");
    return {
        id: user.id,
        name: user.name,
        who: `${ROLE_LABEL[user.role]} · ${places}`,
        can: ALL_PERMISSIONS.filter((p) => grants.includes(p)).map((p) => LABEL.get(p) ?? p),
        cannot: ALL_PERMISSIONS.filter((p) => !grants.includes(p)).map((p) => LABEL.get(p) ?? p),
        viewer: user.id,
        width,
        scenarios: rows(user.id, list),
    };
};

const WAITING = "/orders/lynnfield-2026-11-supply-nail-supply-store";
const DELIVERY = "/receive/lynnfield-2026-11-supply-dazzle-dry";

/** The same direction as the phone app: from the fewest permissions to the most. */
const FULL: ScenarioPerson[] = [
    {
        id: "new",
        name: "Somebody new",
        who: "Invited, or not",
        can: [],
        cannot: [],
        viewer: "u-owner",
        width: "phone",
        scenarios: rows("new", [
            ["sign-in", "Sign in", "The full app’s sign-in page.", "/sign-in"],
            ["invite", "Accept an invite", "A technician at Lynnfield: what they will be able to do, then a PIN.", "/invite/mk_7Qp2xV9aLr4TnB6c"],
            ["invite-admin", "Accept as an admin", "A manager invited with admin access.", "/invite/mk_Rt5NcA2pXg8LfV1b"],
            ["expired", "Invite too old", "Who to ask for a new one.", "/invite/mk_Yn3GvP6oCx1TrL8w", "stop"],
            ["revoked", "Invite taken back", "It no longer works.", "/invite/mk_Uf9JhD5sAe0MkQ2z", "stop"],
            ["uninvited", "Not invited", "Signed in, but nobody added them.", "/invite/required", "stop"],
            ["lock", "PIN lock", "Four digits to open the app again.", "/lock"],
        ]),
    },
    fullPerson("u-tech-1", "phone", [
        ["home", "Home", "Two tasks and what is running low.", "/home"],
        ["use", "Log what was used", "Scan, then say how much.", "/scan?mode=use"],
        ["count", "Start a count", "The Wax Room, assigned to Sam.", "/counts/cs-lyn-wax"],
        ["pickup", "Costco run", "A list to shop from.", "/tasks/task-pickup-costco"],
        ["own-count", "Cannot approve their own count", "Sam counted it, so somebody else reviews it.", "/counts/cs-lyn-closet", "stop"],
        ["orders", "Orders are closed to them", "It says who can change that.", "/orders", "stop"],
        ["flags", "Flags are closed to them", "Managers and the owner only.", "/flags", "stop"],
        ["activity", "Activity is closed to them", "Managers and the owner only.", "/activity", "stop"],
        ["insights-gap", "Insights, by link", "Not in their menu, but the page opens from its address.", "/insights", "gap"],
        ["reports-gap", "Reports, by link", "Not in their menu, but the page opens from its address.", "/reports", "gap"],
        ["settings-gap", "Settings, by link", "Not in their menu, but the page opens from its address.", "/settings", "gap"],
        ["receive-gap", "Receive a delivery, by link", "Technicians cannot receive, but the page opens.", DELIVERY, "gap"],
    ]),
    fullPerson("u-fd-lyn", "phone", [
        ["home", "Home", "Their tasks for today.", "/home"],
        ["count", "Finish a count", "The Cleaning Closet, part way through.", "/counts/cs-lyn-cleaning"],
        ["receive", "Receive a delivery", "Jordan ordered it, Morgan checks it in.", DELIVERY],
        ["pickup", "Pickup run", "The nail supply store list, in progress.", "/tasks/task-pickup-supply"],
        ["scan", "Scan", "Look something up. Sample codes stand in for the camera.", "/scan"],
        ["more", "More", "Everything else they can open.", "/more"],
        ["order-wait", "Cannot approve an order", "They can see it, and who it waits for.", WAITING, "stop"],
        ["flags", "Flags are closed to them", "Managers and the owner only.", "/flags", "stop"],
        ["build-gap", "Build an order, by link", "Front desk cannot build orders, but the page opens.", "/orders/new", "gap"],
        ["costs-gap", "Costs on an order", "Front desk should not see costs. This page shows them.", WAITING, "gap"],
    ]),
    fullPerson("u-mgr-nbp", "desktop", [
        ["home", "Home", "Newburyport only: no salon switch.", "/home"],
        ["overdue", "Late deliveries", "Orders sent and never marked received.", "/flags?type=overdue-receipt"],
        ["counts", "Counts", "The Nail Area count is past due.", "/counts?view=all"],
        [
            "other-order-gap",
            "The other salon’s order, by link",
            "They cannot edit it, but they can read a Lynnfield order.",
            "/orders/lynnfield-2026-11-supply-amazon",
            "gap",
        ],
    ]),
    fullPerson("u-mgr-lyn", "desktop", [
        ["home", "Home", "Lynnfield only.", "/home"],
        ["build", "Build an order", "What is needed, grouped by vendor, with a suggested quantity.", "/orders/new"],
        ["own-order", "Cannot approve their own order", "Jordan created it, so it waits for somebody else.", WAITING, "stop"],
        ["send", "Send orders", "One vendor at a time, once approved.", "/orders/send"],
        ["own-delivery", "Cannot receive their own order", "Jordan placed it, so somebody else checks it in.", DELIVERY, "stop"],
        ["review", "Review a count", "Sam counted the Supply Closet. Lines that are off need a decision.", "/counts/cs-lyn-closet"],
        ["counts", "Counts", "What is due, in progress and waiting for review.", "/counts?view=all"],
        ["flags", "Flags", "The review queue.", "/flags"],
        ["team", "Team, read only", "Only admins can invite or change a role.", "/settings/team", "stop"],
        ["settings-gap", "Settings, by link", "Not in their menu, but the page opens from its address.", "/settings", "gap"],
    ]),
    fullPerson("u-owner", "desktop", [
        ["home", "Home", "Both salons side by side, and what needs a decision.", "/?loc=lynnfield"],
        ["approve", "Approve an order", "Jordan built it and it waits for an admin. Approve, or send it back.", WAITING],
        ["flags", "High-severity flags", "The review queue, worst first.", "/flags?loc=lynnfield&severity=high"],
        ["flag", "One flag", "Four bottles written off: the evidence, and how to close it.", "/flags/ua-adj-1"],
        ["team", "Team and invites", "Invite people, change a role, take access away.", "/settings/team"],
        ["settings", "Settings", "Alerts, flag rules, vendors and security.", "/settings"],
        ["insights", "Insights", "What the 2026 orders say.", "/insights?loc=lynnfield"],
        ["activity", "Activity", "Who changed what, and when.", "/activity?loc=lynnfield"],
        ["digest", "Digests", "The weekly and monthly email.", "/digest"],
        ["other-salon", "The other salon", "Newburyport’s stock.", "/stock?loc=newburyport"],
    ]),
];

export const APPS: { id: AppId; label: string; note: string; people: ScenarioPerson[] }[] = [
    { id: "phone", label: "Phone app", note: "The newest design. A person’s jobs decide what they see.", people: PHONE },
    { id: "full", label: "Full app", note: "The first design. A person’s role decides what they see.", people: FULL },
];

export interface Stop {
    app: AppId;
    person: ScenarioPerson;
    scenario: Scenario;
}

/** Every scenario in the order of the menu, for Back and Next. */
/** The week told in order: the first group of the phone app, and where "Start the week" begins. */
export const STORY = PHONE[0] as ScenarioPerson;

export const ALL: Stop[] = APPS.flatMap((app) => app.people.flatMap((person) => person.scenarios.map((scenario) => ({ app: app.id, person, scenario }))));
