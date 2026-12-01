import type { ReactNode } from "react";
import type { Decorator } from "@storybook/nextjs-vite";
import { DocLink, newStory, reshow } from "../components";
import type { EdgeCase, EdgeGroup } from "./cases";

type StoryModule = Parameters<typeof reshow>[0];

/** "StockNothingMatches" to "Stock Nothing Matches", the way Storybook spaces an export name. */
const spaced = (exportName: string) => exportName.replace(/([a-z0-9])([A-Z])/g, "$1 $2");

/** Where a case's story lives in the sidebar. */
export const linkTo = (group: EdgeGroup, exportName: string) => newStory(`Edge cases/${group.title}`, spaced(exportName));

/**
 * An existing story, shown again as an edge case with its sentence from `cases.ts` under it.
 *
 * The story file still writes the name out (`name: "Stock · nothing matches the search"`), because
 * Storybook reads names without running the code. If that name and the one in `cases.ts` differ,
 * the story stops and says so, so the sidebar and the overview table cannot drift apart.
 */
export function show(module: StoryModule, exportName: string, edgeCase: EdgeCase) {
    const story = reshow(module, exportName);
    const sameName: Decorator = (Story, context) => {
        if (context.name !== edgeCase.name) {
            throw new Error(`Edge cases: this story is named "${context.name}" in its story file and "${edgeCase.name}" in cases.ts. Make them match.`);
        }
        return Story();
    };
    return {
        ...story,
        parameters: {
            ...story.parameters,
            docs: { ...story.parameters?.docs, description: { ...story.parameters?.docs?.description, story: edgeCase.expect } },
        },
        decorators: [...story.decorators, sameName],
    };
}

/** Column headings of the tables on the overview page. */
export const COLUMNS = ["Situation", "What should happen", "Story"];

/** One table row per case: the situation, the sentence, and a link that opens the story. */
export const rows = (group: EdgeGroup): ReactNode[][] =>
    Object.entries(group.cases).map(([exportName, edgeCase]) => [
        edgeCase.name,
        edgeCase.expect,
        <DocLink key={exportName} href={linkTo(group, exportName)} className="whitespace-nowrap">
            Open
        </DocLink>,
    ]);

/** A card per group for the top of the overview page, leading to the group's first story. */
export const cards = (groups: EdgeGroup[]) =>
    groups.map((group) => {
        const names = Object.keys(group.cases);
        return { title: group.title, text: group.summary, href: linkTo(group, names[0] as string), label: `${names.length} stories` };
    });
