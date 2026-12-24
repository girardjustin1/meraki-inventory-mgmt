import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogWithMoves } from "./boxes";
import { WhoDidWhat } from "./who-did-what";

/**
 * Every check, move and restock this week in one list, newest first, each with a name and a
 * time. The marks were already being kept by the other jobs; this page puts them in order so the
 * owner or a manager can see who did what without asking around. It reads and changes nothing.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. The people are
 * sample people and the week is a sample week.
 */
const meta: Meta<typeof WhoDidWhat> = {
    title: "Reviews/Dec 24 · After the demo/Who did what",
    component: WhoDidWhat,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof WhoDidWhat>;

const week = { persist: false, initialLog: sampleLogWithMoves() };

/** The one to use: it reads the week the other "Try it" pages write in this browser. */
export const TryIt: Story = { name: "Try it" };
/** A week under way: three people, and all three kinds of work. */
export const PhoneWeek: Story = { name: "Phone · the week", args: week };
/** One person's lines only. */
export const PhoneOnePerson: Story = { name: "Phone · one person", args: { ...week, initialWho: "u-tech-1" } };
/** One kind only: the bottles moved from back stock. */
export const PhoneMoves: Story = { name: "Phone · moves only", args: { ...week, initialKind: "move" } };
/** A person and a kind that have nothing in common this week. */
export const PhoneNoMatch: Story = { name: "Phone · nothing matches", args: { ...week, initialWho: "u-tech-2", initialKind: "move" } };
/** The start of a week. */
export const PhoneNothingYet: Story = { name: "Phone · nothing yet", args: { persist: false } };
