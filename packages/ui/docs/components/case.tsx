import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import { StatusTag } from "./doc";
import type { Status } from "./doc";

/**
 * Building blocks for the pages an outside reader starts from: the Overview and the Case study.
 * Like the blocks in doc.tsx, each carries `sb-unstyled` and uses the app's own tokens.
 */

const external = (href: string) => /^https?:/.test(href);

/** A button-like link. `primary` is the one thing the page most wants opened. */
export const Cta = ({ href, kind = "plain", children }: { href: string; kind?: "primary" | "secondary" | "plain"; children: ReactNode }) => (
    <a
        href={href}
        target={external(href) ? "_blank" : "_top"}
        rel={external(href) ? "noreferrer" : undefined}
        className={cx(
            "sb-unstyled inline-flex items-center rounded-lg px-3.5 py-2 text-sm font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
            kind === "primary" && "bg-brand-400 text-ink hover:bg-brand-500",
            kind === "secondary" && "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover",
            kind === "plain" && "text-brand-secondary underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600",
        )}
    >
        {children}
    </a>
);

export const CtaRow = ({ children }: { children: ReactNode }) => <div className="sb-unstyled mt-5 flex flex-wrap items-center gap-2">{children}</div>;

/**
 * The top of a page written for an outside reader: a label, a title with one accent phrase,
 * two sentences, a row of facts and the links that matter most.
 */
export const PageHeader = ({
    eyebrow,
    title,
    accent,
    lead,
    chips,
    actions,
}: {
    eyebrow: string;
    title: string;
    accent?: string;
    lead: ReactNode;
    chips?: string[];
    actions?: ReactNode;
}) => (
    <header className="sb-unstyled mb-6 rounded-2xl bg-brand-50 px-6 py-8 ring-1 ring-brand-200 ring-inset lg:px-10 lg:py-10">
        <p className="text-sm font-semibold tracking-wide text-brand-secondary uppercase">{eyebrow}</p>
        <h1 className="mt-2 text-display-sm font-semibold text-primary lg:text-display-md">
            {title} {accent && <em className="font-display font-normal">{accent}</em>}
        </h1>
        <div className="mt-3 max-w-2xl text-lg text-secondary">{lead}</div>
        {chips && (
            <ul className="mt-5 flex flex-wrap gap-2">
                {chips.map((chip) => (
                    <li key={chip} className="rounded-full bg-primary px-3 py-1 text-sm font-medium text-secondary ring-1 ring-brand-200 ring-inset">
                        {chip}
                    </li>
                ))}
            </ul>
        )}
        {actions}
    </header>
);

/** Who made this, under the opening of the Overview. */
export const Credit = ({ name, href }: { name: string; href: string }) => (
    <p className="sb-unstyled mb-6 text-sm text-secondary">
        Designed and built by{" "}
        <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-brand-secondary underline underline-offset-4">
            {name}
        </a>
    </p>
);

/**
 * A live story shown at its real width and scaled down to fit the page, so a whole screen can be
 * seen on a written page. It is the screen itself, not a picture of it, and it loads only when it
 * nears the viewport.
 */
export const StoryFrame = ({
    id,
    title,
    width = 1440,
    height = 900,
    caption,
}: {
    id: string;
    title: string;
    width?: number;
    height?: number;
    caption?: ReactNode;
}) => {
    const box = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0.6);

    useEffect(() => {
        const element = box.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => entry && setScale(Math.min(1, entry.contentRect.width / width)));
        observer.observe(element);
        return () => observer.disconnect();
    }, [width]);

    return (
        <figure className="sb-unstyled my-6">
            <div ref={box} className="overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset" style={{ height: Math.round(height * scale) }}>
                <iframe
                    title={title}
                    src={`./iframe.html?id=${encodeURIComponent(id)}&viewMode=story`}
                    loading="lazy"
                    width={width}
                    height={height}
                    className="origin-top-left border-0"
                    style={{ transform: `scale(${scale})` }}
                />
            </div>
            {caption && <figcaption className="mt-2 text-sm text-tertiary">{caption}</figcaption>}
        </figure>
    );
};

/** Phone-width stories side by side, each in a plain phone outline. */
export const PhoneFrames = ({ items, caption }: { items: { id: string; title: string }[]; caption?: ReactNode }) => (
    <figure className="sb-unstyled my-6">
        <div className="flex flex-wrap justify-center gap-5 rounded-xl bg-secondary p-5 ring-1 ring-secondary ring-inset">
            {items.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-[28px] bg-primary ring-4 ring-brand-900" style={{ width: 234, height: 506 }}>
                    <iframe
                        title={item.title}
                        src={`./iframe.html?id=${encodeURIComponent(item.id)}&viewMode=story`}
                        loading="lazy"
                        width={390}
                        height={844}
                        className="origin-top-left border-0"
                        style={{ transform: "scale(0.6)" }}
                    />
                </div>
            ))}
        </div>
        {caption && <figcaption className="mt-2 text-sm text-tertiary">{caption}</figcaption>}
    </figure>
);

/** A picture with its title and a sentence, for the device mockups. */
export const Figure = ({ src, alt, title, children }: { src: string; alt: string; title?: string; children?: ReactNode }) => (
    <figure className="sb-unstyled my-6">
        <img src={src} alt={alt} loading="lazy" className="w-full rounded-xl ring-1 ring-secondary ring-inset" />
        {(title || children) && (
            <figcaption className="mt-3">
                {title && <p className="text-md font-semibold text-primary">{title}</p>}
                {children && <div className="mt-0.5 max-w-2xl text-sm text-secondary">{children}</div>}
            </figcaption>
        )}
    </figure>
);

/** Label and value rows: the case in five lines, a role card, a list of facts with sentences. */
export const KeyLines = ({ items }: { items: [label: string, value: ReactNode][] }) => (
    <dl className="sb-unstyled my-5 overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset">
        {items.map(([label, value]) => (
            <div key={label} className="grid gap-1 border-b border-secondary px-5 py-4 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="text-sm font-semibold text-primary">{label}</dt>
                <dd className="text-md text-secondary [&_a]:font-semibold [&_a]:text-brand-secondary [&_a]:underline [&_a]:underline-offset-2">{value}</dd>
            </div>
        ))}
    </dl>
);

/** Cards that say how long each one takes: the "where to look" block. */
export const TimeCards = ({
    items,
}: {
    items: { time: string; title: string; text: string; href?: string; label?: string; links?: [label: string, href: string][] }[];
}) => (
    <div className="sb-unstyled my-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
            <div key={item.title} className="flex flex-col gap-1 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <span className="text-xs font-semibold tracking-wide text-brand-secondary uppercase">{item.time}</span>
                <span className="text-md font-semibold text-primary">{item.title}</span>
                <span className="text-sm text-tertiary">{item.text}</span>
                <span className="mt-auto flex flex-col gap-1 pt-3 text-sm font-semibold">
                    {item.href && (
                        <a href={item.href} target="_top" className="text-brand-secondary underline-offset-4 hover:underline">
                            {item.label ?? "Open"} →
                        </a>
                    )}
                    {item.links?.map(([label, href]) => (
                        <a key={label} href={href} target="_top" className="font-medium text-secondary underline-offset-4 hover:underline">
                            {label}
                        </a>
                    ))}
                </span>
            </div>
        ))}
    </div>
);

export interface Milestone {
    date: string;
    title: string;
    body: ReactNode;
    status?: Status;
    /** Shown in place of the status's own word. */
    statusLabel?: string;
    links?: [label: string, href: string][];
}

/** Dated steps down the page: the project from its first day to today. */
export const Timeline = ({ items }: { items: Milestone[] }) => (
    <ol className="sb-unstyled my-6 flex flex-col">
        {items.map((item, index) => (
            <li key={item.title} className="grid gap-x-5 sm:grid-cols-[7.5rem_1fr]">
                <div className="pt-0.5 text-sm font-semibold text-brand-secondary tabular-nums">{item.date}</div>
                <div className={cx("relative border-l border-brand-200 pb-7 pl-6", index === items.length - 1 && "pb-0")}>
                    <span aria-hidden="true" className="absolute top-1.5 -left-[5px] size-2.5 rounded-full bg-brand-400 ring-4 ring-white" />
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-md font-semibold text-primary">{item.title}</h3>
                        {item.status && <StatusTag status={item.status} />}
                        {item.statusLabel && !item.status && (
                            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary ring-1 ring-secondary ring-inset">
                                {item.statusLabel}
                            </span>
                        )}
                    </div>
                    <div className="mt-1 max-w-2xl text-sm text-secondary">{item.body}</div>
                    {item.links && (
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                            {item.links.map(([label, href]) => (
                                <a key={label} href={href} target="_top" className="text-brand-secondary underline-offset-4 hover:underline">
                                    {label} →
                                </a>
                            ))}
                        </p>
                    )}
                </div>
            </li>
        ))}
    </ol>
);

/** One design decision: what had to be settled, what was chosen, and why. */
export const Decision = ({
    question,
    chose,
    because,
    instead,
    see,
}: {
    question: string;
    chose: ReactNode;
    because: ReactNode;
    instead?: ReactNode;
    see?: [label: string, href: string];
}) => (
    <section className="sb-unstyled my-5 rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset">
        <h3 className="text-md font-semibold text-primary">{question}</h3>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-[6.5rem_1fr] sm:gap-x-4">
            <dt className="font-semibold text-brand-secondary">Chose</dt>
            <dd className="text-secondary">{chose}</dd>
            <dt className="font-semibold text-brand-secondary">Because</dt>
            <dd className="text-secondary">{because}</dd>
            {instead && (
                <>
                    <dt className="font-semibold text-tertiary">Not</dt>
                    <dd className="text-tertiary">{instead}</dd>
                </>
            )}
        </dl>
        {see && (
            <p className="mt-3 text-sm font-semibold">
                <a href={see[1]} target="_top" className="text-brand-secondary underline-offset-4 hover:underline">
                    {see[0]} →
                </a>
            </p>
        )}
    </section>
);

/** A tree of boxes, for the navigation map: groups across, their screens under each. */
export const SiteMap = ({ groups }: { groups: { name: string; note?: string; items: { label: string; href?: string; note?: string }[] }[] }) => (
    <div className="sb-unstyled my-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((group) => (
            <div key={group.name} className="rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <p className="text-xs font-semibold tracking-wide text-brand-secondary uppercase">{group.name}</p>
                {group.note && <p className="mt-0.5 text-xs text-tertiary">{group.note}</p>}
                <ul className="mt-3 flex flex-col gap-1.5">
                    {group.items.map((item) => (
                        <li key={item.label} className="text-sm">
                            {item.href ? (
                                <a
                                    href={item.href}
                                    target="_top"
                                    className="font-medium text-primary underline decoration-brand-300 underline-offset-2 hover:decoration-brand-600"
                                >
                                    {item.label}
                                </a>
                            ) : (
                                <span className="font-medium text-primary">{item.label}</span>
                            )}
                            {item.note && <span className="text-tertiary"> · {item.note}</span>}
                        </li>
                    ))}
                </ul>
            </div>
        ))}
    </div>
);
