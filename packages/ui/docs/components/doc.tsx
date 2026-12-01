import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

/**
 * Building blocks for the docs pages (Start Here, Foundations, Edge cases, Reviews, Research).
 *
 * Every block carries `sb-unstyled`, which tells Storybook's docs styles to leave it alone, and is
 * styled with the app's own tokens so the pages look like the product they describe.
 */

/** A link out of a docs page. Storybook pages are opened in the whole window, not inside the preview frame. */
export const DocLink = ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => {
    const external = /^https?:/.test(href);
    return (
        <a
            href={href}
            target={external ? "_blank" : "_top"}
            rel={external ? "noreferrer" : undefined}
            className={cx(
                "font-semibold text-brand-secondary underline decoration-brand-300 underline-offset-2 outline-focus-ring hover:decoration-brand-600 focus-visible:outline-2",
                className,
            )}
        >
            {children}
        </a>
    );
};

/** The frame of a docs page: a readable column in the app's type. */
export const Page = ({ children }: { children: ReactNode }) => <div className="mx-auto max-w-4xl font-body text-primary">{children}</div>;

/** The top of a page: a small label, the title with one accent word, and a sentence under it. */
export const Hero = ({ eyebrow, title, accent, children }: { eyebrow: string; title: string; accent?: string; children?: ReactNode }) => (
    <header className="sb-unstyled mb-8 rounded-2xl bg-brand-50 px-6 py-8 ring-1 ring-brand-200 ring-inset lg:px-10 lg:py-10">
        <p className="text-sm font-semibold tracking-wide text-brand-secondary uppercase">{eyebrow}</p>
        <h1 className="mt-2 text-display-sm font-semibold text-primary lg:text-display-md">
            {title} {accent && <em className="font-display font-normal">{accent}</em>}
        </h1>
        {/* A div, not a p: MDX wraps a line of text in its own paragraph. */}
        {children && <div className="mt-3 max-w-2xl text-lg text-secondary [&>p]:m-0">{children}</div>}
    </header>
);

/** The opening paragraph: what the page is for, in two or three sentences. */
export const Lead = ({ children }: { children: ReactNode }) => (
    <div className="sb-unstyled my-5 text-lg leading-relaxed text-secondary [&>p]:m-0">{children}</div>
);

const TONES = {
    note: "bg-secondary ring-secondary",
    done: "bg-success-primary ring-success-200",
    warning: "bg-warning-primary ring-warning-200",
    client: "bg-brand-50 ring-brand-200",
} as const;

/** A boxed aside. `client` is for something Meraki has to decide or supply. */
export const Callout = ({ tone = "note", title, children }: { tone?: keyof typeof TONES; title?: string; children: ReactNode }) => (
    <aside className={cx("sb-unstyled my-5 rounded-xl px-5 py-4 text-md text-secondary ring-1 ring-inset", TONES[tone])}>
        {title && <p className="mb-1 font-semibold text-primary">{title}</p>}
        <div className="[&_a]:font-semibold [&_a]:text-brand-secondary [&_a]:underline [&_a]:underline-offset-2 [&>p]:m-0 [&>p+p]:mt-2">{children}</div>
    </aside>
);

/** A table from plain data. MDX in this Storybook has no Markdown tables, so tables are written this way. */
export const DocTable = ({ columns, rows, caption }: { columns: string[]; rows: ReactNode[][]; caption?: string }) => (
    <figure className="sb-unstyled my-5">
        <div className="overflow-x-auto rounded-xl bg-primary ring-1 ring-secondary ring-inset">
            <table className="w-full border-collapse text-left text-sm">
                <thead>
                    <tr className="border-b border-secondary bg-secondary">
                        {columns.map((column) => (
                            <th key={column} scope="col" className="px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-tertiary">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, r) => (
                        <tr key={r} className="border-b border-secondary last:border-b-0">
                            {row.map((cell, c) => (
                                <td key={c} className={cx("px-4 py-3 align-top text-secondary", c === 0 && "font-semibold text-primary")}>
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        {caption && <figcaption className="mt-2 text-xs text-tertiary">{caption}</figcaption>}
    </figure>
);

export type Status = "live" | "in-review" | "waiting-on-meraki" | "not-connected" | "planned";

const STATUS: Record<Status, { label: string; className: string }> = {
    live: { label: "Live", className: "bg-success-primary text-success-primary ring-success-200" },
    "in-review": { label: "In review", className: "bg-brand-50 text-brand-secondary ring-brand-200" },
    "waiting-on-meraki": { label: "Waiting on Meraki", className: "bg-warning-primary text-warning-primary ring-warning-200" },
    "not-connected": { label: "Built, not connected", className: "bg-secondary text-secondary ring-secondary" },
    planned: { label: "Planned", className: "bg-primary text-tertiary ring-secondary" },
};

/** Where a piece of work stands. The same five words are used everywhere. */
export const StatusTag = ({ status }: { status: Status }) => (
    <span
        className={cx(
            "sb-unstyled inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
            STATUS[status].className,
        )}
    >
        {STATUS[status].label}
    </span>
);

/** A grid of cards that each lead somewhere: the "go here next" block. */
export const LinkCards = ({ items }: { items: { title: string; text: string; href: string; label?: string }[] }) => (
    <div className="sb-unstyled my-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
            <a
                key={item.title}
                href={item.href}
                target={/^https?:/.test(item.href) ? "_blank" : "_top"}
                rel="noreferrer"
                className="group flex flex-col gap-1 rounded-xl bg-primary p-4 ring-1 ring-secondary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
            >
                <span className="text-md font-semibold text-primary">{item.title}</span>
                <span className="text-sm text-tertiary">{item.text}</span>
                <span className="mt-auto pt-2 text-sm font-semibold text-brand-secondary">{item.label ?? "Open"} →</span>
            </a>
        ))}
    </div>
);

/** A row of plain facts: a number or a word, and what it is. */
export const Facts = ({ items }: { items: { value: string; label: string; note?: string }[] }) => (
    <dl className="sb-unstyled my-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => (
            <div key={item.label} className="rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <dd className="text-display-xs font-semibold text-primary tabular-nums">{item.value}</dd>
                <dt className="mt-1 text-sm font-medium text-secondary">{item.label}</dt>
                {item.note && <p className="mt-1 text-xs text-tertiary">{item.note}</p>}
            </div>
        ))}
    </dl>
);

/** Numbered steps, for a "how to" that has an order. */
export const Steps = ({ items }: { items: { title: string; text: ReactNode }[] }) => (
    <ol className="sb-unstyled my-5 flex flex-col gap-3">
        {items.map((item, index) => (
            <li key={item.title} className="flex gap-4 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-400 text-sm font-semibold text-ink">{index + 1}</span>
                <div className="min-w-0">
                    <p className="text-md font-semibold text-primary">{item.title}</p>
                    <div className="mt-0.5 text-sm text-secondary">{item.text}</div>
                </div>
            </li>
        ))}
    </ol>
);

/** A colour chip with its name and value, for the Foundations pages. */
export const Swatch = ({ name, value, token, note, dark }: { name: string; value: string; token?: string; note?: string; dark?: boolean }) => (
    <div className="sb-unstyled overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset">
        {/* Filled from the token itself, so the chip can never drift from the theme. `value` is only the label. */}
        <div
            className={cx("flex h-20 items-end p-3 text-xs font-semibold", dark ? "text-white" : "text-ink")}
            style={{ backgroundColor: token ? `var(--color-${token})` : value }}
        >
            {value}
        </div>
        <div className="p-3">
            <p className="text-sm font-semibold text-primary">{name}</p>
            {token && <p className="font-mono text-xs text-tertiary">{token}</p>}
            {note && <p className="mt-1 text-xs text-tertiary">{note}</p>}
        </div>
    </div>
);

export const SwatchGrid = ({ children }: { children: ReactNode }) => (
    <div className="sb-unstyled my-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{children}</div>
);
