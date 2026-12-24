import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLog } from "../08-dec-23-count-by-room/weekly-log";
import { sampleLogWithMoves } from "./boxes";
import { MoveStock } from "./move-stock";

/**
 * The fifth job. A color runs out on the wall and its spares are in a labeled box in back stock.
 * Somebody takes a bottle from the box to the wall and says so with one tap; the app takes one
 * off the box. A box found empty is said the same way, and reaches the person who orders.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. The colors, their
 * box codes and the spares in each box come from Meraki's polish sheet as it was imported, which
 * covers Lynnfield only. The people are sample people and the moves stay in this browser.
 */
const meta: Meta<typeof MoveStock> = {
    title: "Reviews/Dec 24 · After the demo/Move stock · box to wall",
    component: MoveStock,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof MoveStock>;

/** The fixed stories below always open the same way. Only "Try it" keeps what you do, and shares it with the other jobs. */
const fixed = { persist: false };
const week = { ...fixed, initialLog: sampleLogWithMoves() };

/** The one to use. Load a sample week, move a bottle, find a box empty, undo. */
export const TryIt: Story = { name: "Try it" };
/** A week under way: colors flagged on the wall that have a box to go to, the boxes, and what was moved. */
export const PhoneList: Story = { name: "Phone · the list", args: week };
/** The scanner. Sample codes stand in for the camera. */
export const PhoneScan: Story = { name: "Phone · scan", args: { ...week, initialScan: true } };
/** A bottle was read: its box is named and there are two answers. */
export const PhoneScanned: Story = { name: "Phone · scanned", args: { ...week, initialScanItem: "pol-opi-pk01" } };
/** Finding by the code on a box: every color kept in it. */
export const PhoneFind: Story = { name: "Phone · find by box", args: { ...week, initialQuery: "PK1" } };
/** Nothing matches what was typed. */
export const PhoneFindNothing: Story = { name: "Phone · nothing matches", args: { ...week, initialQuery: "zz9" } };
/** One box unfolded from the list of boxes. */
export const PhoneBox: Story = { name: "Phone · a box", args: { ...week, initialBox: "WH1" } };
/** Supplies were flagged this week but no color was: nothing is waiting, and the boxes are still there to scan. */
export const PhoneNothingWaiting: Story = { name: "Phone · nothing waiting", args: { ...fixed, initialLog: sampleLog() } };
/** A salon whose boxes are not written down yet. */
export const PhoneNoBoxes: Story = { name: "Phone · no boxes on the list", args: { ...fixed, location: "newburyport" } };
