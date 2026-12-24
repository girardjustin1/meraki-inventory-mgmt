import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLog, sampleLogRestocked } from "../08-dec-23-count-by-room/weekly-log";
import { Restock } from "./restock";

/**
 * The restocker's phone: what was flagged this week, room by room. Fill a thing, scan it, and
 * confirm: "Filled", or "None to put out". Filled things come off the order; things with none
 * left go to the top of it.
 *
 * An exploration for the Dec 24 review, not a screen of the app. The flags are whatever was
 * tapped on the check job in this browser, by sample people. Nothing leaves the browser.
 */
const meta: Meta<typeof Restock> = {
    title: "Reviews/Dec 24 · Four jobs on a phone/Restock · scan and confirm",
    component: Restock,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof Restock>;

/** The one to use. It reads the flags made on the check job in this browser and writes the answers back. */
export const TryIt: Story = { name: "Try it" };
/** Seven things flagged, none answered yet. */
export const PhoneList: Story = { name: "Phone · the list", args: { persist: false, initialLog: sampleLog() } };
/** The scanner, waiting for a code. The sample codes are the things on the list. */
export const PhoneScan: Story = { name: "Phone · scanner", args: { persist: false, initialLog: sampleLog(), initialScan: true } };
/** A barcode has been read: the thing is named and the phone asks if it was filled. */
export const PhoneScanned: Story = {
    name: "Phone · scanned, confirm",
    args: { persist: false, initialLog: sampleLog(), initialScanItem: "sup-starpil-hard-wax-10lb-bag" },
};
/** Part of the way through: two filled, one with none to put out, four still waiting. */
export const PhonePartDone: Story = { name: "Phone · part done", args: { persist: false, initialLog: sampleLogRestocked() } };
/** Nothing has been flagged this week. */
export const PhoneNothing: Story = { name: "Phone · nothing waiting", args: { persist: false } };
