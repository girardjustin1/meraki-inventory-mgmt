/**
 * Old Storybook links that still have to open the right page.
 *
 * A story file pins its `id`, so a story keeps its address when its sidebar title moves. Two things
 * cannot be pinned and are listed here instead, old id to new id:
 *   - a docs page that moved (ids without the `--docs` ending)
 *   - a story whose export was renamed (full story ids)
 * manager.ts rewrites the address before Storybook reads it.
 */
export const movedDocs: Record<string, string> = {
    // Dec 6, 2026: the client's working pages and the review rounds became Project record.
    "start-here-status-board": "project-record-status-board",
    "start-here-how-to-review": "project-record-how-to-review",
    "start-here-process-roadmap": "project-record-process-roadmap",
    "start-here-style-guide": "foundations-style-guide",
    "reviews-dec-1-·-storybook-reorganised-summary": "project-record-dec-1-·-storybook-reorganized-summary",
    "reviews-dec-1-·-storybook-reorganized-summary": "project-record-dec-1-·-storybook-reorganized-summary",
    "reviews-nov-15-·-pagination-navigation-summary": "project-record-nov-15-·-pagination-navigation-summary",
    "reviews-nov-14-·-live-on-github-pages-summary": "project-record-nov-14-·-live-on-github-pages-summary",
    "reviews-nov-14-·-product-imagery-summary": "project-record-nov-14-·-product-imagery-summary",
    "reviews-nov-14-·-one-list-pattern-summary": "project-record-nov-14-·-one-list-pattern-summary",
    "reviews-nov-14-·-first-pass-summary": "project-record-nov-14-·-first-pass-summary",
};

/** Dec 6, 2026: stories renamed with the American spelling of the word they show. */
export const movedStories: Record<string, string> = {
    "meraki-command-menu--colour-code": "meraki-command-menu--color-code",
    "meraki-cycle-mix-chart--colour-families": "meraki-cycle-mix-chart--color-families",
    "meraki-forecast-sparkline--polish-colour": "meraki-forecast-sparkline--polish-color",
    "screens-insights-insights--colours": "screens-insights-insights--colors",
    "screens-insights-insights--colours-mobile": "screens-insights-insights--colors-mobile",
};

/** The new `path` for an old one, or undefined when nothing moved. */
export function redirectedPath(path: string | null): string | undefined {
    const [, kind, raw] = path?.match(/^\/(docs|story)\/(.+)$/) ?? [];
    if (!kind || !raw) return undefined;
    const id = decodeURIComponent(raw);
    if (movedStories[id]) return `/${kind}/${movedStories[id]}`;
    const page = id.endsWith("--docs") ? movedDocs[id.slice(0, -"--docs".length)] : undefined;
    return page ? `/docs/${page}--docs` : undefined;
}
