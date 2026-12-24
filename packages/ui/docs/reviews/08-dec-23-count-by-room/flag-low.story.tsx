import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FlagLow } from "./flag-low";
import { sampleLog } from "./weekly-log";

/**
 * Nobody counts. The checker looks at a room and taps only what is running low: half, low or
 * out. Anything left alone is taken as fine. Each flag and each room looked at records who and
 * when, and the list goes to whoever builds the order.
 *
 * An exploration for the Dec 23 review, not a screen of the app. Rooms, shelves and items come
 * from Meraki's spreadsheets; the people are sample people and the flags stay in this browser.
 */
const meta: Meta<typeof FlagLow> = {
    title: "Reviews/Dec 23 · Count by room/Checker · Flag what is low",
    component: FlagLow,
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof FlagLow>;

const phone = { globals: { viewport: { value: "mobile", isRotated: false } } };
/** The fixed stories below always open the same way. Only "Try it" keeps its flags, and shares them with the manager's page. */
const fixed = { persist: false };
const week = { ...fixed, initialLog: sampleLog() };

/** The one to use. What you flag here shows up on "Manager · Order day › Try it". */
export const TryIt: Story = { name: "Try it" };
/** The same page on a phone, with a week under way. */
export const PhoneRooms: Story = { ...phone, name: "Phone · rooms", args: week };
/** One room open: tap Half, Low or Out on what is running low, then "I looked". */
export const PhoneRoom: Story = { ...phone, name: "Phone · a room", args: { ...week, initialRoom: "Cleaning Closet" } };
/** Find one thing by its name or the code on its label, and flag it from the result. */
export const PhoneFind: Story = { ...phone, name: "Phone · find a thing", args: { ...fixed, initialQuery: "acetone" } };
/** Scan a barcode or a shelf label. Sample codes stand in for the camera here. */
export const PhoneScan: Story = { ...phone, name: "Phone · scan", args: { ...fixed, initialScan: true } };
/** What has been flagged, who by and when, and which rooms have been looked at. */
export const PhoneFlagged: Story = { ...phone, name: "Phone · flagged", args: { ...week, initialTab: "flagged" } };
/** Nothing flagged yet: the start of a week. */
export const PhoneNothingYet: Story = { ...phone, name: "Phone · nothing yet", args: { ...fixed, initialTab: "flagged" } };
/** The menu behind the hamburger, as the front desk sees it: the person at the top, then the sections their role allows. */
export const PhoneMenu: Story = { ...phone, name: "Phone · menu", args: { ...week, initialMenu: true } };
/** The same menu for a manager: "Order day" joins the ordering section. */
export const PhoneMenuManager: Story = { ...phone, name: "Phone · menu, as a manager", args: { ...week, initialMenu: true, checker: "u-mgr-lyn" } };
/** On a desk: rooms, one room, and the flagged list side by side. */
export const Desktop: Story = { args: { ...week, initialRoom: "Wax Room" } };
