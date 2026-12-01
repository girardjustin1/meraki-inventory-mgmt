import type { ReactNode } from "react";
import { DocLink, StatusTag } from "../components";
import type { Status } from "../components";

/**
 * Small pieces the round summaries share, on top of the blocks in docs/components.
 * They sit inside a `DocTable` or a `Callout`, which already keep Storybook's docs styles out.
 */

/** The "Where to look" cell of a round's table: one link per line. */
export const Where = ({ links }: { links: [label: string, href: string][] }) => (
    <ul className="m-0 flex min-w-44 list-none flex-col gap-1.5 p-0">
        {links.map(([label, href]) => (
            <li key={label} className="m-0 p-0">
                <DocLink href={href}>{label}</DocLink>
            </li>
        ))}
    </ul>
);

/** A bulleted list for inside a `Callout`: one limit per line. */
export const Points = ({ items }: { items: ReactNode[] }) => (
    <ul className="m-0 flex list-disc flex-col gap-1.5 py-1 pl-5">
        {items.map((item, index) => (
            <li key={index} className="m-0 p-0">
                {item}
            </li>
        ))}
    </ul>
);

/** The last line of a summary: where the round stands, and when it was merged. */
export const StatusLine = ({ status, children }: { status: Status; children: ReactNode }) => (
    <p className="sb-unstyled my-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
        <StatusTag status={status} />
        <span>{children}</span>
    </p>
);
