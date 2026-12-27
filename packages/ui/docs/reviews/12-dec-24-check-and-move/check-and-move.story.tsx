import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogWithMoves } from "../11-dec-24-after-the-demo/boxes";
import { CheckAndMove } from "./check-and-move";

/**
 * The check as one page for a phone. The rooms are chips across the top, and a room's storage
 * places are a second row. One bar of signs stands in for the word buttons: a container drawn
 * half full, nearly empty and empty, and a dashed one with a question mark for a thing that
 * cannot be found. A color with spare bottles in a back-stock box gets a "Move 1" line once it is
 * flagged. Everything flagged goes in a cart: the bar at the foot of the page counts it by sign.
 *
 * An exploration for the "Check and move" round of Dec 24, not a screen of the app. Rooms, shelves,
 * items, box codes and spares come from Meraki's spreadsheets; the people are sample people, and
 * flags and moves stay in this browser.
 */
const meta: Meta<typeof CheckAndMove> = {
    title: "Reviews/Dec 24 · Check and move/The row · signs for words",
    component: CheckAndMove,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof CheckAndMove>;

/** The fixed stories below always open the same way. Only "Try it" keeps what you do. */
const week = { persist: false, initialLog: sampleLogWithMoves() };

/** The one to use: pick a room, tap a sign, watch the cart count it, flag a color on the polish wall and move a bottle for it. */
export const TryIt: Story = { name: "Try it" };
/** A room: its chip is picked, its storage places are the second row, and one bar sits under each thing. */
export const PhoneRoom: Story = { name: "Phone · a room", args: { ...week, initialRoom: "Nail Area" } };
/** A room part way through: three things flagged, and the cart counting them. */
export const PhoneRoomFlagged: Story = { name: "Phone · a room, some flagged", args: { ...week, initialRoom: "Cleaning Closet" } };
/** The polish wall: many places, so the second row scrolls. */
export const PhoneWall: Story = { name: "Phone · the polish wall", args: { ...week, initialRoom: "Polish wall" } };
/** The start of a week: nothing flagged, and the cart says so. */
export const PhoneEmpty: Story = { name: "Phone · nothing flagged yet", args: { persist: false } };
/** Found by name: a supply with four signs, and a color with three. */
export const PhoneFind: Story = { name: "Phone · found by name", args: { ...week, initialQuery: "G" } };
/** A flagged color that has spares in a box: the line for moving sits under its signs. */
export const PhoneFindColor: Story = { name: "Phone · a color with a box", args: { ...week, initialQuery: "funny" } };
/** The cart: each thing keeps its bar, a color keeps its line for moving, and the week's moves are underneath. */
export const PhoneFlagged: Story = { name: "Phone · the cart", args: { ...week, initialCart: true } };
/** The cart for whoever builds the order: the bar leads on to the order. */
export const PhoneCartOrder: Story = { name: "Phone · the cart, for whoever orders", args: { ...week, initialCart: true, onOrder: () => undefined } };
/** A bottle was scanned: its signs and its box, straight away. */
export const PhoneScanned: Story = { name: "Phone · scanned", args: { ...week, initialScanItem: "pol-opi-pk01" } };
/** Somebody who only checks: the signs, and no line for moving. */
export const PhoneCheckOnly: Story = { name: "Phone · checks only", args: { ...week, canMove: false, initialQuery: "funny" } };
/** Somebody who only moves: what was flagged, read only, and the line for moving. */
export const PhoneMoveOnly: Story = { name: "Phone · moves only", args: { ...week, canFlag: false } };
