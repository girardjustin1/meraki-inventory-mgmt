import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { VendorLists } from "./vendor-lists";

/**
 * The order, written the way a vendor reads it: the vendor's own code first on every line, one
 * message for each vendor, a labeled list in it for each salon, and a way to send it as a text
 * as well as an email. Nothing is sent from the page: it opens the phone's own Messages or mail
 * app with the words written.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. The two vendors
 * and which line goes to which are sample choices; the lines are real ones from Meraki's 2026
 * polish orders, standing in for a week's order.
 */
const meta: Meta<typeof VendorLists> = {
    title: "Reviews/Dec 24 · After the demo/Order · lists for vendors",
    component: VendorLists,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof VendorLists>;

/** The one to use: change a number, leave a line off, switch vendor, and watch the message follow. */
export const TryIt: Story = { name: "Try it" };
/** The wholesaler: every line has the vendor's code, and both salons have a list. */
export const PhoneWholesaler: Story = { name: "Phone · both salons, codes first", args: { initialSupplier: "wholesaler" } };
/** The shop nearby: no vendor code is on file for these lines, and the page says so. One salon has nothing for it. */
export const PhoneLocalShop: Story = { name: "Phone · lines with no vendor code", args: { initialSupplier: "local-shop" } };
/** After "Text this list": what the page says has and has not happened. */
export const PhoneTexted: Story = { name: "Phone · after “Text this list”", args: { initialSupplier: "local-shop", initialSent: "text" } };
/** Somebody who orders for one salon only: the other salon's list is not theirs to send. */
export const PhoneOneSalon: Story = {
    name: "Phone · ordering for one salon",
    args: { initialSupplier: "wholesaler", salons: ["newburyport"], person: "u-mgr-nbp" },
};
