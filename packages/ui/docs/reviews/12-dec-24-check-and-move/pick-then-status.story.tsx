import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { sampleLogWithMoves } from "../11-dec-24-after-the-demo/boxes";
import { PickThenStatus } from "./pick-then-status";

/**
 * The check in two steps. Step 1 only picks: one row holds search, filters, the scanner and the
 * rooms as chips, and each thing in the list has a plus. Step 2 shows only what was picked, under
 * a switch: "Status" for the signs, "Move" to tick things and send them to one destination, and
 * "Refill" (for whoever may refill) to say a shelf was filled and where the stock came from.
 *
 * An exploration for the "Check and move" round of Dec 24, not a screen of the app. Rooms, shelves,
 * items, box codes and spares come from Meraki's spreadsheets; "Low at the last count" reads
 * sample counts; the people are sample people, and what is flagged stays in this browser.
 */
const meta: Meta<typeof PickThenStatus> = {
    title: "Reviews/Dec 24 · Check and move/The steps · pick, then status",
    component: PickThenStatus,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof PickThenStatus>;

/** The fixed stories below always open the same way. Only "Try it" keeps what you do. */
const empty = { persist: false };
const picks = ["sup-purell-hand-sanitizer", "sup-swiffer-wet-jet", "pol-opi-wh02"];
const at = "2026-12-24T09:21:00";
/** Two of the three picked things already have their sign. */
const partWay: WeeklyLog = {
    flags: { "sup-purell-hand-sanitizer": { level: "out", by: "u-fd-lyn", at }, "pol-opi-wh02": { level: "low", by: "u-fd-lyn", at } },
    rooms: {},
};

/** The same check, with the hand sanitizer refilled from spare stock on the same visit. */
const refilled: WeeklyLog = {
    ...partWay,
    fills: { "sup-purell-hand-sanitizer": { result: "filled", from: "spares", by: "u-fd-lyn", at: "2026-12-24T09:26:00" } },
};

/** The one to use: narrow the list, add a few things, tap Next, and say how each one is. */
export const TryIt: Story = { name: "Try it" };
/** Step 1, as it opens: every room, nothing picked. */
export const PhonePick: Story = { name: "Phone · 1 · pick", args: empty };
/** A room chip is on, and two things are picked. */
export const PhonePicked: Story = {
    name: "Phone · 1 · a room, two picked",
    args: { ...empty, initialFilters: { room: "Cleaning Closet" }, initialPicks: picks.slice(0, 2) },
};
/** Search opens in place of the row, and looks inside the room that is on. */
export const PhoneSearch: Story = { name: "Phone · 1 · search", args: { ...empty, initialQuery: "bunny", initialPicks: picks.slice(0, 2) } };
/** The filter sheet. */
export const PhoneFilters: Story = { name: "Phone · 1 · filters", args: { ...empty, initialFilters: { room: "Supply Closet" }, initialSheet: true } };
/** The long list of brands, as a page of its own: a field to find one, and two ways to sort. */
export const PhoneBrands: Story = { name: "Phone · 1 · brands", args: { ...empty, initialSheet: true, initialList: "brand" } };
/** Filters on: the button counts them, and the line under the row names them. */
export const PhoneFiltered: Story = {
    name: "Phone · 1 · filters on",
    args: { ...empty, initialFilters: { room: "Supply Closet", lowLast: true, unflagged: true } },
};
/** A week part way through: what is already flagged shows its sign, and the week's list is one tap away. */
/** "Has a sign" in the filter sheet: only what is flagged this week, the worst first. */
export const PhoneByStatus: Story = {
    name: "Phone · 1 · by status",
    args: { persist: false, initialLog: sampleLogWithMoves(), initialFilters: { sign: "any" } },
};
export const PhoneWeek: Story = {
    name: "Phone · 1 · part way through a week",
    args: { persist: false, initialLog: sampleLogWithMoves(), initialFilters: { room: "Cleaning Closet" } },
};
/** Step 2, the "Status" side: only what was picked. Two have their sign. */
export const PhoneStatus: Story = { name: "Phone · 2 · status", args: { persist: false, initialLog: partWay, initialPicks: picks, initialStep: "status" } };
/** Step 2, the "Move" side: the same things to tick. The color comes out of its box; the mop from where it is kept. */
export const PhoneMove: Story = {
    name: "Phone · 2 · move",
    args: { persist: false, initialLog: partWay, initialPicks: picks, initialStep: "status", initialTab: "move", initialMoving: ["pol-opi-wh02"] },
};
/** Where the ticked things are going: each to its own place, or a room and a shelf of it. */
export const PhoneMoveTo: Story = {
    name: "Phone · 2 · move to",
    args: {
        persist: false,
        initialLog: partWay,
        initialPicks: picks,
        initialStep: "status",
        initialTab: "move",
        initialMoving: ["pol-opi-wh02", "sup-swiffer-wet-jet"],
        initialDestination: true,
    },
};
/** Step 2, the "Refill" side, for whoever may refill: where the stock came from, then "Filled" or "None left" for each thing. */
export const PhoneRefill: Story = {
    name: "Phone · 2 · refill",
    args: { persist: false, initialLog: refilled, initialPicks: picks, initialStep: "status", canFill: true, initialTab: "fill" },
};
/** The review with a refill in it, under what was flagged. */
export const PhoneReviewRefill: Story = {
    name: "Phone · 3 · review, with a refill",
    args: { persist: false, initialLog: refilled, initialPicks: picks, initialStep: "review", canFill: true },
};
/** Everything in this check. A cross takes a thing off, and "Send" is at the foot. */
export const PhoneReview: Story = { name: "Phone · 3 · review", args: { persist: false, initialLog: partWay, initialPicks: picks, initialStep: "review" } };
/** Nothing has a sign and nothing was moved: there is nothing to send. */
export const PhoneReviewEmpty: Story = { name: "Phone · 3 · nothing to send", args: { persist: false, initialPicks: picks, initialStep: "review" } };
/** After "Send": that it went, what was in it, and who has it now. */
export const PhoneSent: Story = { name: "Phone · 4 · sent", args: { persist: false, initialLog: partWay, initialPicks: picks, initialStep: "sent" } };
/** The week's list, with what was just added marked. Opened from the receipt, the cart or the menu. */
export const PhoneDone: Story = { name: "Phone · the week’s list", args: { persist: false, initialLog: partWay, initialPicks: picks, initialStep: "done" } };
