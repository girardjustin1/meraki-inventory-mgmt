import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RoomWalk } from "./room-walk";

/**
 * Version 3 of the count, for the person who walks the salon: rooms, then containers, then one
 * tap per thing. An exploration for the Dec 23 review, built on the areas and shelves already
 * in the data. It is not a screen of the app.
 */
const meta: Meta<typeof RoomWalk> = {
    title: "Reviews/Dec 23 · Count by room/Checker · Room walk",
    component: RoomWalk,
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof RoomWalk>;

const phone = { globals: { viewport: { value: "mobile", isRotated: false } } };

/** Where the walk starts: five rooms, each with how much is checked and what is low or out. */
export const PhoneRooms: Story = { ...phone, name: "Phone · pick a room", args: { containersDone: 3 } };
/** Inside a room: one shelf open. Tap the check when the number is right, or change it. */
export const PhoneShelf: Story = { ...phone, name: "Phone · a shelf", args: { initialRoom: "Nail Area", initialContainer: "Shelf 1B", containersDone: 1 } };
/** Tubs and gallons are checked by eye: five levels instead of a number. */
export const PhoneByEye: Story = { ...phone, name: "Phone · checked by eye", args: { initialRoom: "Wax Room", initialContainer: "Waxing Supplies" } };
/** The other way to count: no last number shown, so nothing can be waved through. Slower, harder to fudge. */
export const PhoneBlind: Story = { ...phone, name: "Phone · blind count", args: { showLast: false, initialRoom: "Nail Area", initialContainer: "Shelf 1B" } };
/** The polish wall: a brand line and a color family at a time, counting spare bottles. */
export const PhonePolishWall: Story = { ...phone, name: "Phone · polish wall", args: { initialRoom: "Polish wall" } };
/** The same walk at a desk: rooms stay on the left while a room is open. */
export const Desktop: Story = { name: "Desktop · rooms beside a room", args: { initialRoom: "Cleaning Closet", containersDone: 2 } };
