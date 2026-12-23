import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as CountReview from "@/screens/count-review/count-review-screen.story";
import * as CountSession from "@/screens/count-session/count-session-screen.story";
import * as Counts from "@/screens/counts/counts-screen.story";
import * as More from "@/screens/more/more-screen.story";
import { reshow } from "../../components";

/**
 * Versions 1 and 2: the count as the app has it today, at a desk and on a phone, in the order a
 * person meets the screens. Shown again here so they can be compared with the room walk.
 */
const meta: Meta = { title: "Reviews/Dec 23 · Count by room/Today · the count as built", parameters: { layout: "fullscreen" } };
export default meta;

export const DeskCounts: StoryObj = { ...reshow(Counts, "Desktop"), name: "Desk · 1 the list of counts" };
export const DeskSession: StoryObj = { ...reshow(CountSession, "Desktop"), name: "Desk · 2 counting an area" };
export const DeskReview: StoryObj = { ...reshow(CountReview, "Desktop"), name: "Desk · 3 a manager reviews it" };
export const PhoneMore: StoryObj = { ...reshow(More, "Mobile"), name: "Phone · 1 Counts sits under More" };
export const PhoneCounts: StoryObj = { ...reshow(Counts, "Mobile"), name: "Phone · 2 the list of counts" };
export const PhoneSession: StoryObj = { ...reshow(CountSession, "Mobile"), name: "Phone · 3 counting an area" };
export const PhoneSubmit: StoryObj = { ...reshow(CountSession, "ReviewStep"), name: "Phone · 4 the submit step" };
