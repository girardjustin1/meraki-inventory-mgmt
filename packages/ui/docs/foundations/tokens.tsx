"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

/**
 * Live samples for the Foundations pages. Wherever a number can be read from the page itself
 * (a color's value, a contrast ratio, a corner radius) it is read when the page opens, so the
 * documentation shows what the theme does today and not what someone once typed.
 */

type Rgb = [number, number, number];

/** Any CSS color (a variable, oklch, rgb) as sRGB bytes, by painting one pixel with it. */
const resolve = (css: string): Rgb | null => {
    if (typeof document === "undefined") return null;
    // A variable the build left out (the theme only ships the ones in use) has no value: say so, do not guess.
    const name = css.match(/^var\((--[\w-]+)\)$/)?.[1];
    if (name && !getComputedStyle(document.documentElement).getPropertyValue(name).trim()) return null;
    const probe = document.createElement("span");
    probe.style.color = css;
    document.body.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context || !computed) return null;
    context.fillStyle = computed;
    context.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
};

const hex = ([r, g, b]: Rgb) => `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;

const luminance = (rgb: Rgb) => {
    const [r = 0, g = 0, b = 0] = rgb.map((n) => {
        const c = n / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two colors. */
const contrast = (a: Rgb, b: Rgb) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
    return (light + 0.05) / (dark + 0.05);
};

/** Resolved values for a list of CSS colors, filled in once the page is in the browser. */
const useColors = (colors: string[]) => {
    const key = colors.join("|");
    const [values, setValues] = useState<Record<string, Rgb | null>>({});
    useEffect(() => {
        // After the first paint, when the theme's variables are in place.
        const frame = requestAnimationFrame(() => setValues(Object.fromEntries(key.split("|").map((color) => [color, resolve(color)]))));
        return () => cancelAnimationFrame(frame);
    }, [key]);
    return values;
};

const token = (name: string) => `var(--color-${name})`;

/* ------------------------------------------------------------------ color */

/** One scale as a strip of chips, each with its step and its value read from the theme. */
export const ColorScale = ({
    prefix,
    steps,
    theme,
    anchors = {},
}: {
    prefix: string;
    steps: number[];
    /** The values as written in styles/theme.css, used for a step the build does not ship because no screen uses it. */
    theme: Record<number, string>;
    anchors?: Record<number, string>;
}) => {
    const color = (step: number) => `var(--color-${prefix}-${step}, ${theme[step]})`;
    const values = useColors(steps.map(color));
    return (
        <div className="sb-unstyled my-5 overflow-hidden rounded-xl ring-1 ring-secondary ring-inset">
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12">
                {steps.map((step) => {
                    const rgb = values[color(step)];
                    const dark = rgb ? luminance(rgb) < 0.4 : step >= 500;
                    return (
                        <div
                            key={step}
                            className={cx("flex h-24 flex-col justify-between p-2 text-xs", dark ? "text-white" : "text-ink")}
                            style={{ backgroundColor: color(step) }}
                        >
                            <span className="font-semibold">{step}</span>
                            <span className="font-mono">{rgb ? hex(rgb) : ""}</span>
                        </div>
                    );
                })}
            </div>
            {Object.keys(anchors).length > 0 && (
                <ul className="flex flex-col gap-1 bg-primary p-4 text-sm text-secondary">
                    {Object.entries(anchors).map(([step, note]) => (
                        <li key={step}>
                            <span className="font-mono font-semibold text-primary">
                                {prefix}-{step}
                            </span>{" "}
                            {note}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export interface Role {
    /** The class a screen writes. */
    name: string;
    /** The scale step it points at in the light theme. */
    points: string;
    use: string;
    /** A sample drawn with the class itself. */
    sample: ReactNode;
}

const sampleBox = "flex h-9 w-16 items-center justify-center rounded-md text-sm font-semibold";

/** Roles a screen names in place of a color value. Each sample is drawn with the real class. */
export const ROLES: Record<"text" | "surface" | "line", Role[]> = {
    text: [
        {
            name: "text-primary",
            points: "neutral-900",
            use: "Titles, item names, numbers that matter.",
            sample: <span className={cx(sampleBox, "text-primary")}>Aa</span>,
        },
        {
            name: "text-secondary",
            points: "neutral-700",
            use: "Body text, table cells, labels.",
            sample: <span className={cx(sampleBox, "text-secondary")}>Aa</span>,
        },
        {
            name: "text-tertiary",
            points: "neutral-600",
            use: "Supporting lines under a title, hints.",
            sample: <span className={cx(sampleBox, "text-tertiary")}>Aa</span>,
        },
        {
            name: "text-quaternary",
            points: "neutral-500",
            use: "Column headers and the quietest labels.",
            sample: <span className={cx(sampleBox, "text-quaternary")}>Aa</span>,
        },
        {
            name: "text-brand-secondary",
            points: "brand-700",
            use: "Links and anything that can be pressed and is not a button.",
            sample: <span className={cx(sampleBox, "text-brand-secondary")}>Aa</span>,
        },
        {
            name: "text-error-primary",
            points: "red-600",
            use: "The count of things that are out or failed, beside its word.",
            sample: <span className={cx(sampleBox, "text-error-primary")}>Aa</span>,
        },
        {
            name: "text-warning-primary",
            points: "yellow-600",
            use: "The count of things that are low or unconfirmed, beside its word.",
            sample: <span className={cx(sampleBox, "text-warning-primary")}>Aa</span>,
        },
        {
            name: "text-success-primary",
            points: "green-600",
            use: "Received, approved, in stock.",
            sample: <span className={cx(sampleBox, "text-success-primary")}>Aa</span>,
        },
    ],
    surface: [
        {
            name: "bg-primary",
            points: "white",
            use: "Cards, tables, the sidebar, dialogs.",
            sample: <span className={cx(sampleBox, "bg-primary ring-1 ring-secondary ring-inset")} />,
        },
        {
            name: "bg-secondary",
            points: "neutral-50",
            use: "The page behind the cards, table header rows.",
            sample: <span className={cx(sampleBox, "bg-secondary ring-1 ring-secondary ring-inset")} />,
        },
        {
            name: "bg-tertiary",
            points: "neutral-100",
            use: "Tracks: the empty part of a stock meter or progress bar.",
            sample: <span className={cx(sampleBox, "bg-tertiary")} />,
        },
        {
            name: "bg-brand-50",
            points: "brand-50",
            use: "Selected rows and quiet highlights.",
            sample: <span className={cx(sampleBox, "bg-brand-50 ring-1 ring-brand-200 ring-inset")} />,
        },
        {
            name: "bg-brand-400",
            points: "brand-400",
            use: "The primary button, with ink text on it.",
            sample: <span className={cx(sampleBox, "bg-brand-400 text-ink")}>Aa</span>,
        },
        {
            name: "bg-brand-solid",
            points: "brand-700",
            use: "Solid controls: checked boxes, toggles, the selected filter.",
            sample: <span className={cx(sampleBox, "bg-brand-solid text-white")}>Aa</span>,
        },
        {
            name: "bg-primary-solid",
            points: "neutral-950",
            use: "Bars that float over the page: the bulk action bar and the save bar.",
            sample: <span className={cx(sampleBox, "bg-primary-solid text-white")}>Aa</span>,
        },
    ],
    line: [
        {
            name: "ring-secondary",
            points: "neutral-200",
            use: "The edge of every card and the lines between table rows.",
            sample: <span className={cx(sampleBox, "bg-primary ring-1 ring-secondary ring-inset")} />,
        },
        {
            name: "ring-primary",
            points: "neutral-300",
            use: "The edge of inputs and secondary buttons.",
            sample: <span className={cx(sampleBox, "bg-primary ring-1 ring-primary ring-inset")} />,
        },
        {
            name: "ring-brand",
            points: "brand-500",
            use: "An input that has focus.",
            sample: <span className={cx(sampleBox, "bg-primary ring-2 ring-brand ring-inset")} />,
        },
        {
            name: "outline-focus-ring",
            points: "brand-700",
            use: "The keyboard focus outline on everything that can be pressed.",
            sample: <span className={cx(sampleBox, "bg-primary outline-2 outline-offset-2 outline-focus-ring")} />,
        },
    ],
};

export const RoleTable = ({ roles }: { roles: Role[] }) => (
    <figure className="sb-unstyled my-5 overflow-x-auto rounded-xl bg-primary ring-1 ring-secondary ring-inset">
        <table className="w-full border-collapse text-left text-sm">
            <thead>
                <tr className="border-b border-secondary bg-secondary">
                    {["Sample", "Role", "Points at", "Used for"].map((heading) => (
                        <th key={heading} scope="col" className="px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-tertiary">
                            {heading}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {roles.map((role) => (
                    <tr key={role.name} className="border-b border-secondary last:border-b-0">
                        <td className="px-4 py-2.5">{role.sample}</td>
                        <td className="px-4 py-2.5 font-mono text-xs font-semibold whitespace-nowrap text-primary">{role.name}</td>
                        <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-tertiary">{role.points}</td>
                        <td className="px-4 py-2.5 text-secondary">{role.use}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </figure>
);

/* --------------------------------------------------------------- contrast */

export interface Pair {
    /** What the pair is, in the reader's words. */
    label: string;
    /** Token names without the `--color-` prefix, or "white". */
    fg: string;
    bg: string;
    where: string;
    /** `text` needs 4.5:1. `large` (18 px and up, or 14 px bold) and `ui` (lines, icons, focus rings) need 3:1. */
    kind: "text" | "large" | "ui";
}

const NEED = { text: 4.5, large: 3, ui: 3 } as const;
const KIND = { text: "Text", large: "Large text", ui: "Line or icon" } as const;

/** Contrast of real pairs from the theme, measured when the page opens. A pair under its bar is marked, not hidden. */
export const ContrastTable = ({ pairs }: { pairs: Pair[] }) => {
    const values = useColors([...new Set(pairs.flatMap((pair) => [token(pair.fg), token(pair.bg)]))]);
    return (
        <figure className="sb-unstyled my-5 overflow-x-auto rounded-xl bg-primary ring-1 ring-secondary ring-inset" data-testid="contrast-table">
            <table className="w-full border-collapse text-left text-sm">
                <thead>
                    <tr className="border-b border-secondary bg-secondary">
                        {["Sample", "Pair", "Where", "Needs", "Measured", ""].map((heading, index) => (
                            <th key={index} scope="col" className="px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-tertiary">
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {pairs.map((pair) => {
                        const fg = values[token(pair.fg)];
                        const bg = values[token(pair.bg)];
                        const ratio = fg && bg ? contrast(fg, bg) : null;
                        const passes = ratio !== null && ratio >= NEED[pair.kind];
                        return (
                            <tr key={pair.label} className="border-b border-secondary last:border-b-0" data-ratio={ratio?.toFixed(2)} data-pair={pair.label}>
                                <td className="px-4 py-2.5">
                                    <span
                                        className="flex h-9 w-16 items-center justify-center rounded-md text-sm font-semibold ring-1 ring-secondary ring-inset"
                                        style={
                                            pair.kind === "ui"
                                                ? { backgroundColor: token(pair.bg) }
                                                : { backgroundColor: token(pair.bg), color: token(pair.fg) }
                                        }
                                    >
                                        {pair.kind === "ui" ? <span className="h-0.5 w-8 rounded-full" style={{ backgroundColor: token(pair.fg) }} /> : "Aa"}
                                    </span>
                                </td>
                                <td className="px-4 py-2.5">
                                    <span className="font-semibold text-primary">{pair.label}</span>
                                    <span className="block font-mono text-xs text-tertiary">
                                        {pair.fg} on {pair.bg}
                                    </span>
                                </td>
                                <td className="px-4 py-2.5 text-secondary">{pair.where}</td>
                                <td className="px-4 py-2.5 whitespace-nowrap text-tertiary">
                                    {KIND[pair.kind]}, {NEED[pair.kind]}:1
                                </td>
                                <td className="px-4 py-2.5 font-semibold whitespace-nowrap text-primary tabular-nums">
                                    {ratio ? `${ratio.toFixed(1)}:1` : "…"}
                                </td>
                                <td className="px-4 py-2.5 whitespace-nowrap">
                                    {ratio !== null && (
                                        <span
                                            className={cx(
                                                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                                                passes
                                                    ? "ring-success-200 bg-success-primary text-success-primary"
                                                    : "ring-error-200 bg-error-primary text-error-primary",
                                            )}
                                        >
                                            {passes ? "Passes" : "Below the bar"}
                                        </span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </figure>
    );
};

/* ------------------------------------------------------------------- type */

const TYPE: { className: string; name: string; size: string; use: string; sample: string }[] = [
    {
        className: "text-display-md font-semibold",
        name: "display-md",
        size: "36 / 44",
        use: "The title on the sign-in and invite screens, on a desktop.",
        sample: "Know what is on every shelf",
    },
    {
        className: "text-display-sm font-semibold",
        name: "display-sm",
        size: "30 / 38",
        use: "The same titles on a phone, and the number on a stat card.",
        sample: "1,583",
    },
    { className: "text-display-xs font-semibold", name: "display-xs", size: "24 / 32", use: "Every page title on a desktop.", sample: "Stock at Lynnfield" },
    {
        className: "text-xl font-semibold",
        name: "xl",
        size: "20 / 30",
        use: "Every page title on a phone, and headline numbers in the digest.",
        sample: "Review queue",
    },
    {
        className: "text-lg font-semibold",
        name: "lg",
        size: "18 / 28",
        use: "Dialog titles, and the number being typed in the quantity editor.",
        sample: "Add items",
    },
    {
        className: "text-md font-semibold",
        name: "md",
        size: "16 / 24",
        use: "Card titles, the line under a desktop page title, and search and code fields.",
        sample: "Running low",
    },
    {
        className: "text-sm text-secondary",
        name: "sm",
        size: "14 / 20",
        use: "The working size: table cells, body text, buttons.",
        sample: "Nugenesis Base Gel (2) Pink · 5 bottles",
    },
    {
        className: "text-xs font-semibold text-tertiary",
        name: "xs",
        size: "12 / 18",
        use: "Column headers, badges, captions. Nothing is smaller.",
        sample: "On hand",
    },
];

/** Every size the app uses, set in the real class. */
export const TypeScale = () => (
    <div className="sb-unstyled my-5 overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset">
        {TYPE.map((row) => (
            <div key={row.name} className="grid gap-x-6 gap-y-1 border-b border-secondary px-5 py-4 last:border-b-0 lg:grid-cols-[1fr_15rem]">
                <p className={cx("min-w-0 truncate text-primary", row.className)}>{row.sample}</p>
                <div className="text-sm text-tertiary">
                    <span className="font-mono text-xs font-semibold text-primary">text-{row.name}</span>
                    <span className="font-mono text-xs"> · {row.size} px</span>
                    <span className="block">{row.use}</span>
                </div>
            </div>
        ))}
    </div>
);

/** The three weights in use and the figures every number is set in. */
export const WeightSamples = () => (
    <div className="sb-unstyled my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
            { className: "font-normal", name: "Regular 400", use: "Running text." },
            { className: "font-medium", name: "Medium 500", use: "Item names, table cells that are links." },
            { className: "font-semibold", name: "Semibold 600", use: "Titles, buttons, column headers." },
            { className: "font-medium tabular-nums", name: "Tabular figures", use: "Every quantity, price and date in a column.", sample: "1,583  111  8" },
        ].map((weight) => (
            <div key={weight.name} className="rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <p className={cx("text-xl text-primary", weight.className)}>{weight.sample ?? "Figtree"}</p>
                <p className="mt-2 text-sm font-semibold text-primary">{weight.name}</p>
                <p className="text-sm text-tertiary">{weight.use}</p>
            </div>
        ))}
    </div>
);

/* ---------------------------------------------------------------- spacing */

const SPACE: { step: string; px: number; use: string }[] = [
    { step: "0.5", px: 2, use: "Between a card title and the line under it." },
    { step: "1", px: 4, use: "Between a page title and the lines around it." },
    { step: "1.5", px: 6, use: "Between a small icon and the words beside it." },
    { step: "2", px: 8, use: "Between the buttons in a card header." },
    { step: "3", px: 12, use: "Table cell padding left and right, and between a page’s action buttons. The most used step." },
    { step: "4", px: 16, use: "Card padding and the page margin on a phone." },
    { step: "5", px: 20, use: "Card padding on a desktop." },
    { step: "6", px: 24, use: "Between cards on a phone." },
    { step: "8", px: 32, use: "Between cards on a desktop, and the page margin from 768 px wide." },
];

/** The spacing steps the app's own components use, drawn to size. */
export const SpacingScale = () => (
    <div className="sb-unstyled my-5 overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset">
        {SPACE.map((row) => (
            <div key={row.step} className="grid grid-cols-[6.5rem_5rem_1fr] items-center gap-4 border-b border-secondary px-5 py-2.5 text-sm last:border-b-0">
                <span className="font-mono text-xs font-semibold whitespace-nowrap text-primary">
                    {row.step} <span className="font-normal text-tertiary">· {row.px} px</span>
                </span>
                <span className="h-3 rounded-xs bg-brand-400" style={{ width: row.px * 2 }} aria-hidden="true" />
                <span className="text-secondary">{row.use}</span>
            </div>
        ))}
        <p className="bg-secondary px-5 py-2 text-xs text-tertiary">Bars are drawn at twice their size so the small steps can be seen.</p>
    </div>
);

const dim = "text-[11px] font-semibold text-brand-secondary";

/** The frame of the app at a desktop width and on a phone, with the measurements that hold it. */
export const ShellDiagram = () => (
    <div className="sb-unstyled my-6 grid gap-4 lg:grid-cols-[1fr_15rem]">
        <figure>
            <div className="flex h-72 overflow-hidden rounded-xl border border-primary bg-secondary">
                <div className="flex w-[21%] shrink-0 flex-col justify-between border-r border-secondary bg-primary p-3">
                    <div className="flex flex-col gap-1.5">
                        <span className="h-3 w-14 rounded-xs bg-brand-400" />
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <span key={n} className={cx("h-2.5 rounded-xs bg-tertiary", n === 2 ? "w-full bg-brand-100" : "w-3/4")} />
                        ))}
                    </div>
                    <span className={dim}>Sidebar · 280 px, fixed</span>
                </div>
                <div className="flex min-w-0 flex-1 justify-center px-[4%] py-4">
                    <div className="flex w-full flex-col gap-3">
                        <span className="h-4 w-1/3 rounded-xs bg-quaternary" />
                        <div className="flex-1 rounded-lg bg-primary p-3 ring-1 ring-secondary ring-inset">
                            <span className={dim}>Content column · up to 1,280 px, centered</span>
                            <div className="mt-2 flex flex-col gap-1.5">
                                {[1, 2, 3, 4].map((n) => (
                                    <span key={n} className="h-2.5 rounded-xs bg-tertiary" />
                                ))}
                            </div>
                        </div>
                        <span className={dim}>32 px page margin · 32 px between cards</span>
                    </div>
                </div>
            </div>
            <figcaption className="mt-2 text-sm text-tertiary">From 1,024 px wide: a fixed sidebar and one centered column.</figcaption>
        </figure>
        <figure>
            <div className="mx-auto flex h-72 w-40 flex-col overflow-hidden rounded-2xl border border-primary bg-secondary">
                <div className="flex h-9 shrink-0 items-center justify-between border-b border-secondary bg-primary px-2">
                    <span className="h-2.5 w-10 rounded-xs bg-brand-400" />
                    <span className={dim}>56 px</span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-2.5">
                    <span className="h-3 w-2/3 rounded-xs bg-quaternary" />
                    <div className="flex-1 rounded-md bg-primary p-2 ring-1 ring-secondary ring-inset">
                        <span className={dim}>16 px margin</span>
                    </div>
                </div>
                <div className="relative flex h-10 shrink-0 items-center justify-around border-t border-secondary bg-primary px-2">
                    {[1, 2].map((n) => (
                        <span key={n} className="size-3 rounded-xs bg-tertiary" />
                    ))}
                    <span className="-mt-5 flex size-9 items-center justify-center rounded-full bg-brand-400 ring-2 ring-white" />
                    {[3, 4].map((n) => (
                        <span key={n} className="size-3 rounded-xs bg-tertiary" />
                    ))}
                </div>
            </div>
            <figcaption className="mt-2 text-center text-sm text-tertiary">Under 1,024 px: a top bar, and a tab bar with Scan in the middle.</figcaption>
        </figure>
    </div>
);

/** Heights a finger or a pointer has to hit, drawn at their real size. */
export const TargetSamples = () => (
    <div className="sb-unstyled my-5 grid grid-cols-2 items-end gap-5 rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset sm:grid-cols-3 lg:grid-cols-6">
        {[
            { px: 36, name: "36 px", use: "An icon button on a desktop." },
            { px: 40, name: "40 px", use: "A table header row." },
            { px: 44, name: "44 px", use: "The least anything pressable measures on a phone." },
            { px: 48, name: "48 px", use: "A table row on a desktop." },
            { px: 52, name: "52 px", use: "The Scan button in the tab bar." },
            { px: 56, name: "56 px", use: "A list row and a tab on a phone; the top bar." },
        ].map((target) => (
            <div key={target.px} className="flex h-full flex-col justify-end gap-2">
                <span
                    className="flex items-center justify-center rounded-lg bg-brand-50 text-xs font-semibold text-brand-secondary ring-1 ring-brand-200 ring-inset"
                    style={{ width: target.px, height: target.px }}
                >
                    {target.px}
                </span>
                <span className="text-sm font-semibold text-primary">{target.name}</span>
                <span className="text-sm text-tertiary">{target.use}</span>
            </div>
        ))}
    </div>
);

/** The same list as a one-line table row and as a phone row, at their real heights. */
export const RowSamples = () => (
    <div className="sb-unstyled my-5 grid gap-4 lg:grid-cols-[1fr_18rem]">
        <figure>
            <div className="overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset">
                <div className="flex h-10 items-center justify-between border-b border-secondary bg-secondary px-3 text-xs font-semibold text-quaternary">
                    <span>Item</span>
                    <span>On hand</span>
                </div>
                {[
                    ["CnC Acetone", "2 gallons"],
                    ["Cuticle Oil", "0 gallons"],
                ].map(([name, qty]) => (
                    <div key={name} className="flex h-12 items-center justify-between border-b border-secondary px-3 text-sm last:border-b-0">
                        <span className="font-medium text-primary">{name}</span>
                        <span className="text-secondary tabular-nums">{qty}</span>
                    </div>
                ))}
            </div>
            <figcaption className="mt-2 text-sm text-tertiary">Desktop: a 40 px header and 48 px rows, one line each, 12 px cell padding.</figcaption>
        </figure>
        <figure>
            <div className="overflow-hidden rounded-xl bg-primary ring-1 ring-secondary ring-inset">
                {[
                    ["CnC Acetone", "2 gallons · Low"],
                    ["Cuticle Oil", "0 gallons · Out of stock"],
                ].map(([name, line]) => (
                    <div key={name} className="flex min-h-14 flex-col justify-center border-b border-secondary px-3 py-2.5 last:border-b-0">
                        <span className="text-sm font-medium text-primary">{name}</span>
                        <span className="text-xs text-tertiary">{line}</span>
                    </div>
                ))}
            </div>
            <figcaption className="mt-2 text-sm text-tertiary">Phone: rows of at least 56 px, two lines, the whole row pressable.</figcaption>
        </figure>
    </div>
);

/* ------------------------------------------------------------------ shape */

/** A box that reports one of its own computed styles, so the number shown is the one in use. */
const Measured = ({ className, property, children }: { className: string; property: "borderRadius" | "boxShadow"; children: (value: string) => ReactNode }) => {
    const ref = useRef<HTMLSpanElement>(null);
    const [value, setValue] = useState("");
    useEffect(() => {
        const frame = requestAnimationFrame(() => ref.current && setValue(getComputedStyle(ref.current)[property]));
        return () => cancelAnimationFrame(frame);
    }, [property]);
    return (
        <>
            <span ref={ref} className={className} />
            {children(value)}
        </>
    );
};

const RADII: { className: string; name: string; use: string }[] = [
    { className: "rounded-xs", name: "xs", use: "Text links, so the focus outline hugs the words." },
    { className: "rounded-md", name: "md", use: "Field chips and the small pressable cells inside a control." },
    { className: "rounded-lg", name: "lg", use: "Buttons, inputs, menu items, thumbnails." },
    { className: "rounded-xl", name: "xl", use: "Cards, tables, popovers." },
    { className: "rounded-2xl", name: "2xl", use: "Dialogs, sheets and bars that float over the page." },
    { className: "rounded-full", name: "full", use: "Status badges, avatars, the Scan button, filter pills." },
];

export const RadiusScale = () => (
    <div className="sb-unstyled my-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {RADII.map((radius) => (
            <div key={radius.name} className="flex flex-col gap-2 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <Measured className={cx("block h-16 w-full bg-brand-50 ring-1 ring-brand-300 ring-inset", radius.className)} property="borderRadius">
                    {(value) => (
                        <span className="font-mono text-xs font-semibold text-primary">
                            {radius.className}
                            <span className="font-normal text-tertiary"> · {radius.name === "full" ? "pill" : value}</span>
                        </span>
                    )}
                </Measured>
                <span className="text-sm text-tertiary">{radius.use}</span>
            </div>
        ))}
    </div>
);

const SHADOWS: { className: string; name: string; use: string }[] = [
    { className: "shadow-xs", name: "shadow-xs", use: "Every card and table. It only lifts the card off the page." },
    { className: "shadow-lg", name: "shadow-lg", use: "Things that open over the page: menus, popovers, the notification list, the Scan button." },
    { className: "shadow-xl", name: "shadow-xl", use: "Things that float until dismissed: the bulk action bar, sheets on a phone." },
    { className: "shadow-2xl", name: "shadow-2xl", use: "The search dialog, which sits over everything." },
];

export const ShadowScale = () => (
    <div className="sb-unstyled my-5 grid gap-4 rounded-xl bg-secondary p-6 ring-1 ring-secondary ring-inset sm:grid-cols-2 lg:grid-cols-4">
        {SHADOWS.map((shadow) => (
            <div key={shadow.name} className={cx("flex flex-col gap-1 rounded-xl bg-primary p-4 ring-1 ring-secondary_alt", shadow.className)}>
                <span className="font-mono text-xs font-semibold text-primary">{shadow.name}</span>
                <span className="text-sm text-tertiary">{shadow.use}</span>
            </div>
        ))}
    </div>
);

/** The four edges a surface can have, each drawn with the classes the app uses. */
export const EdgeSamples = () => (
    <div className="sb-unstyled my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
            { className: "ring-1 ring-secondary ring-inset shadow-xs", name: "A card", note: "A 1 px inset line and the smallest shadow." },
            { className: "ring-1 ring-primary ring-inset", name: "An input", note: "A slightly darker 1 px line, so a field reads as a field." },
            {
                className: "bg-brand-50 ring-1 ring-brand-200 ring-inset",
                name: "Selected",
                note: "Aqua wash and an aqua line. Never color alone: a checkbox is checked too.",
            },
            {
                className: "outline-2 outline-offset-2 outline-focus-ring ring-1 ring-secondary ring-inset",
                name: "Keyboard focus",
                note: "A 2 px deep teal outline, 2 px away from the edge.",
            },
        ].map((edge) => (
            <div key={edge.name} className="flex flex-col gap-2 p-1">
                <span className={cx("block h-16 rounded-xl bg-primary", edge.className)} />
                <span className="mt-1 text-sm font-semibold text-primary">{edge.name}</span>
                <span className="text-sm text-tertiary">{edge.note}</span>
            </div>
        ))}
    </div>
);

/** Hover or press: the one transition almost everything uses, next to no transition at all. */
export const MotionSamples = () => (
    <div className="sb-unstyled my-5 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
            <button
                type="button"
                className="h-11 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-brand-400 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2"
            >
                Point at me
            </button>
            <span className="text-sm font-semibold text-primary">100 ms, linear</span>
            <span className="text-sm text-tertiary">
                Color and background on hover, press and selection. Fast enough to feel instant, slow enough not to flash.
            </span>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
            <button
                type="button"
                className="h-11 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-secondary ring-1 ring-primary outline-focus-ring ring-inset hover:bg-brand-400 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2"
            >
                Point at me
            </button>
            <span className="text-sm font-semibold text-primary">No transition, for comparison</span>
            <span className="text-sm text-tertiary">The same change with nothing easing it.</span>
        </div>
    </div>
);

/* ----------------------------------------------------------------- layers */

/** The system from the bottom up. Each layer is built only from the ones under it. */
export const Layers = ({ items }: { items: { name: string; count: string; text: string; where: string }[] }) => (
    <ol className="sb-unstyled my-6 flex flex-col-reverse gap-2">
        {items.map((layer, index) => (
            <li key={layer.name} className="grid gap-x-5 gap-y-1 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset sm:grid-cols-[2rem_11rem_1fr]">
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-400 text-sm font-semibold text-ink">{index + 1}</span>
                <div>
                    <p className="text-md font-semibold text-primary">{layer.name}</p>
                    <p className="text-sm font-medium text-brand-secondary">{layer.count}</p>
                </div>
                <div>
                    <p className="text-sm text-secondary">{layer.text}</p>
                    <p className="mt-1 font-mono text-xs text-tertiary">{layer.where}</p>
                </div>
            </li>
        ))}
    </ol>
);
