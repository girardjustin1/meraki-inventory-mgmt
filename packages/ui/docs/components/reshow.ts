import { createElement } from "react";
import type { ComponentType } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Annotations = Record<string, any>;
type StoryModule = { default: Annotations } & Annotations;

const list = <T>(value: T | T[] | undefined): T[] => (value === undefined ? [] : Array.isArray(value) ? value : [value]);

/**
 * A story from another file, ready to show again under a second sidebar path.
 *
 * A story object leans on its file's default export for its component, decorators, parameters and
 * args. Exported from a different file it would lose them, so this folds them into the story
 * itself. Nothing is copied by hand: change the original and every place it is re-shown changes
 * with it.
 *
 *   export const NoMatches = { ...reshow(Stock, "LowStockOnly"), name: "Stock · nothing matches" };
 */
export function reshow(module: StoryModule, exportName: string): Annotations {
    const meta = module.default ?? {};
    const original = module[exportName];
    if (!original) throw new Error(`reshow: no story "${exportName}" in the file titled "${meta.title}"`);
    const story: Annotations = typeof original === "function" ? { ...original, render: original } : original;
    const component = meta.component as ComponentType<Annotations> | undefined;
    return {
        ...story,
        render: story.render ?? meta.render ?? (component ? (args: Annotations) => createElement(component, args) : undefined),
        args: { ...meta.args, ...story.args },
        argTypes: { ...meta.argTypes, ...story.argTypes },
        parameters: { ...meta.parameters, ...story.parameters },
        globals: { ...meta.globals, ...story.globals },
        // Storybook wraps from the first decorator outwards: the story's own sit inside its file's.
        decorators: [...list(story.decorators), ...list(meta.decorators)],
        loaders: [...list(meta.loaders), ...list(story.loaders)],
    };
}
