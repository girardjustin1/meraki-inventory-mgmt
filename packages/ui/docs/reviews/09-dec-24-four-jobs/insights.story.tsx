import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogRestocked } from "../08-dec-23-count-by-room/weekly-log";
import { Insights } from "./insights";

/**
 * What the scans add up to, for the person who reads them: a card per room, the product groups,
 * what the year's orders show, and what is likely to run out next. Nothing can be changed here.
 *
 * An exploration for the Dec 24 review, not a screen of the app. Items, rooms, product groups
 * and the 2026 orders come from Meraki's spreadsheets. This week's flags are kept in this
 * browser. The earlier weeks of flags, the on-hand numbers and the prices are sample values, and
 * each block on the page is marked with where its numbers come from.
 */
const meta: Meta<typeof Insights> = {
    title: "Reviews/Dec 24 · Four jobs on a phone/Insights · room by room",
    component: Insights,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof Insights>;

const week = { persist: false, initialLog: sampleLogRestocked() };

/** The one to use. It reads the week from this browser, where the check and restock jobs write it. */
export const TryIt: Story = { name: "Try it" };
/** The dashboard: four numbers, then a card for each room. */
export const PhoneRooms: Story = { name: "Phone · rooms", args: week };
/** A room unfolded: flags a week, what is flagged, what is likely to run out, what keeps getting flagged. */
export const PhoneRoomOpen: Story = { name: "Phone · a room, open", args: { ...week, initialRoom: "Cleaning Closet" } };
/** The product groups, by their share of what was ordered in 2026. */
export const PhoneGroups: Story = { name: "Phone · groups", args: { ...week, initialTab: "themes" } };
/** What the year's orders show, and what gets flagged most. */
export const PhoneTrends: Story = { name: "Phone · trends", args: { ...week, initialTab: "trends" } };
/** What is likely to run out, against the order day. */
export const PhoneAhead: Story = { name: "Phone · ahead", args: { ...week, initialTab: "ahead" } };
/** The same tab looking 90 days ahead instead of 60: the list of what runs out later gets longer. */
export const PhoneAhead90: Story = { name: "Phone · ahead, 90 days", args: { ...week, initialTab: "ahead", initialAhead: 90 } };
/** Nobody has scanned anything this week: only the order history has something to say. */
export const PhoneNoScans: Story = { name: "Phone · no scans yet", args: { persist: false } };
