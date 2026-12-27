import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogWithMoves } from "../11-dec-24-after-the-demo/boxes";
import { CheckAndMoveApp } from "./check-and-move";

/**
 * The phone app from the round before with one entry where it had two. "Check" and "Move stock"
 * open the same screen, so the home page and the menu list them once, as "Check and move". They
 * are still two jobs a person can be given. The move job gives the signs as well as the moving;
 * the check job alone gives the signs and no moving.
 *
 * An exploration for the "Check and move" round of Dec 24, not a screen of the app. The people and
 * their numbers are sample ones; items and rooms come from Meraki's spreadsheets.
 */
const meta: Meta<typeof CheckAndMoveApp> = {
    title: "Reviews/Dec 24 · Check and move/The phone · one entry for two jobs",
    component: CheckAndMoveApp,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
    args: { persist: false, initialLog: sampleLogWithMoves(), initialScan: false },
};
export default meta;
type Story = StoryObj<typeof CheckAndMoveApp>;

/** One of the staff who checks and moves: the phone opens straight on the one screen. */
export const PhoneStaff: Story = { name: "Phone · staff who check and move", args: { phone: "19785550104" } };
/** The menu for a manager: four entries where there were five. */
export const PhoneMenu: Story = { name: "Phone · menu", args: { initialMenu: true } };
/** A manager's home page: one card for checking and moving. */
export const PhoneManager: Story = { name: "Phone · a manager’s home" };
/** A manager on the check: the cart at the foot of the page leads on to the order. */
export const PhoneManagerCheck: Story = { name: "Phone · a manager checking", args: { open: "check" } };
/** One of the staff whose one job is "Move stock": the whole screen, signs and moving. */
export const PhoneMover: Story = { name: "Phone · staff with the move job", args: { phone: "19785550106" } };
/** One of the staff who only checks. */
export const PhoneChecker: Story = { name: "Phone · staff who only check", args: { phone: "19785550105" } };
