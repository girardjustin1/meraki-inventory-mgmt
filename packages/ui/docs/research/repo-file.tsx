import { useEffect, useRef } from "react";
import { Markdown } from "@storybook/addon-docs/blocks";
import { Callout, DocLink, published } from "../components";

/**
 * A Markdown file from the repository, shown as it is under a note that names it.
 *
 * The file is the source, so nothing is written twice. The page imports the text itself
 * (`import raw from "../../../../docs/PRD.md?raw"`), because the import has to sit where Vite can see it.
 */
export const RepoFile = ({ path, raw }: { path: string; raw: string }) => {
    const body = useRef<HTMLDivElement>(null);

    // Storybook opens a link from Markdown in the whole window, which would take the reader out of
    // Storybook. Links to other sites open in a new tab instead, as `DocLink` does.
    useEffect(() => {
        body.current?.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((link) => {
            link.target = "_blank";
            link.rel = "noreferrer";
        });
    }, [raw]);

    return (
        <>
            <Callout title="Shown from the repository">
                <p>
                    This page shows the file{" "}
                    <code className="rounded-md bg-primary px-1.5 py-0.5 font-mono text-sm text-primary ring-1 ring-secondary ring-inset">{path}</code> as it
                    is. The file is the source: to change this page, edit the file.{" "}
                    <DocLink href={`${published.repo}/blob/main/${path}`}>Open the file on GitHub</DocLink>
                </p>
            </Callout>
            <div ref={body}>
                <Markdown>{raw}</Markdown>
            </div>
        </>
    );
};
