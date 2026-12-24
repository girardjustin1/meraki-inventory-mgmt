"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AlertCircle, ArrowRight, Camera01, Check, ChevronLeft, ChevronRight, Edit05, RefreshCw01, SearchLg } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Input } from "@/components/base/input/input";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { FillLevelPicker } from "@/components/meraki/fill-level-picker";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { QuantityStepper, unitWord } from "@/components/meraki/quantity-stepper";
import { getItem, stock } from "@/data/inventory";
import { POLISH_LINE_LABEL } from "@/data/labels";
import type { FillLevel, Item, LocationId, StockLevel } from "@/data/types";
import { search } from "@/engine/search";
import type { SearchDoc } from "@/engine/search";
import { FILL_LABEL, stockStatus } from "@/engine/stock";
import { cx } from "@/utils/cx";
import { ROOM_LABEL, Tag, containerOf } from "./room-walk";

/**
 * An exploration for the Dec 23 review, not a screen of the app.
 *
 * One idea: start from the thing in your hand. Type its name or the code on its label, or take
 * a picture of it, and the app answers with one item and one question: how many, or how full.
 *
 * What is real here: the catalog, where each item is kept, and the matching (typed text and the
 * text read from a picture are both looked up in the catalog). What is staged: the picture and
 * the reading of it. No camera and no recognition service is connected.
 */

export interface LookUpRow {
    item: Item;
    level: StockLevel;
    /** What the last count recorded: spare bottles for polish, units on hand for everything else. */
    last: number;
    unit: string;
    doc: SearchDoc;
    /** Exact identifiers, lower-cased: the color code, the SKU and the barcode number. */
    codes: string[];
    /** Everything else worth matching on, lower-cased. */
    hay: string;
}
type Row = LookUpRow;
type Entry = { qty?: number; fill?: FillLevel };
export type LookUpStep = "home" | "camera" | "reading" | "pick" | "unread" | "entry" | "saved";

const norm = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

export const lineOf = (item: Item) => (item.line && item.kind === "polish" ? POLISH_LINE_LABEL[item.line] : (item.brand ?? ""));
export const titleOf = (item: Item) => (item.kind === "polish" && item.colorCode ? `${item.colorCode} · ${item.name}` : item.name);
/** Room, then container. Polish is filed by color family on the wall; its brand line is already shown beside the name. */
export const whereOf = (row: Row) =>
    row.item.kind === "polish"
        ? [row.level.area, row.item.colorFamily].filter(Boolean).join(" · ")
        : `${ROOM_LABEL[row.level.area] ?? row.level.area} · ${containerOf(row.item, row.level)}`;
export const lastOf = (row: Row) => (row.level.fillLevel ? FILL_LABEL[row.level.fillLevel].toLowerCase() : `${row.last} ${unitWord(row.last, row.unit)}`);

export const buildRows = (location: LocationId): Row[] => {
    const rows: Row[] = [];
    for (const level of stock) {
        if (level.locationId !== location) continue;
        const item = getItem(level.itemId);
        if (!item || item.discontinued) continue;
        const polish = item.kind === "polish";
        const codes = [item.colorCode, item.sku, item.upc].filter((c): c is string => !!c);
        const line = lineOf(item);
        rows.push({
            item,
            level,
            last: polish ? (level.backstock ?? level.onHand) : level.onHand,
            unit: polish ? "spare" : item.unit,
            codes: codes.map((c) => norm(c)),
            hay: norm(`${item.name} ${item.brand ?? ""} ${line} ${item.category}`),
            doc: {
                id: item.id,
                kind: polish ? "polish" : "supply",
                title: item.name,
                subtitle: `${item.brand ?? ""} ${line}`,
                keywords: item.category,
                codes,
                href: "",
            },
        });
    }
    return rows;
};

/** Typed text: the same scored search the command menu uses, supplies and polish in one list. */
export const findTyped = (rows: Row[], byId: Map<string, Row>, query: string, limit = 6): Row[] => {
    const hits = search(
        rows.map((r) => r.doc),
        query,
        limit,
    );
    return [...(hits.polish ?? []), ...(hits.supply ?? [])]
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .flatMap((h) => byId.get(h.doc.id) ?? []);
};

/**
 * Text read from a picture. A word with a digit in it is treated as a code and has to match one
 * exactly; the other words (a brand, a name) only narrow the list. With no code in the picture,
 * the words are searched like typed text.
 */
const findRead = (rows: Row[], byId: Map<string, Row>, text: string): Row[] => {
    const words = norm(text).split(" ").filter(Boolean);
    const codeWords = words.filter((w) => /\d/.test(w) && w.length > 1);
    let pool = rows.filter((r) => codeWords.some((w) => r.codes.includes(w)));
    if (pool.length === 0) return codeWords.length === words.length ? [] : findTyped(rows, byId, text, 3);
    const rest = words.filter((w) => !codeWords.includes(w));
    if (pool.length > 1 && rest.length > 0) {
        const narrowed = pool.filter((r) => rest.every((w) => r.hay.includes(w)));
        if (narrowed.length > 0) pool = narrowed;
    }
    return pool.slice(0, 4);
};

/** The staged pictures. `text` is what a reader would hand back; an empty string means nothing could be read. */
export const SHOTS = {
    label: { name: "Bin label", text: "PK01", lines: ["PK01"], shape: "label" },
    bottle: { name: "Bottle sticker", text: "Dazzle Dry DD10", lines: ["Dazzle Dry", "DD10"], shape: "sticker" },
    tub: { name: "Tub", text: "KDS Orange Sugar Scrub", lines: ["KDS", "Orange Sugar Scrub"], shape: "tub" },
    blurry: { name: "Blurry", text: "", lines: ["PK01"], shape: "label" },
} as const;
export type ShotId = keyof typeof SHOTS;

/** A drawn stand-in for a photo: no real photograph is used anywhere in this exploration. */
const StagedPicture = ({ shot, className }: { shot: ShotId; className?: string }) => {
    const s = SHOTS[shot];
    const blurry = shot === "blurry";
    return (
        <div
            role="img"
            aria-label={blurry ? "Staged picture: a label too blurry to read" : `Staged picture: a label that says ${s.lines.join(" ")}`}
            className={cx("relative flex items-center justify-center overflow-hidden rounded-3xl bg-primary-solid", className)}
        >
            <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-secondary">Staged picture</span>
            {/* The frame a person lines the label up in. */}
            <span aria-hidden="true" className="absolute inset-x-8 inset-y-12 rounded-2xl ring-2 ring-white/70" />
            <div
                aria-hidden="true"
                className={cx(
                    "flex flex-col items-center justify-center bg-primary text-primary shadow-lg",
                    s.shape === "label" && "-rotate-3 rounded-md px-8 py-5",
                    s.shape === "sticker" && "size-36 rotate-6 rounded-full",
                    s.shape === "tub" && "rotate-2 rounded-xl px-6 py-8",
                    blurry && "opacity-70 blur-sm",
                )}
            >
                {s.lines.map((line, i) => (
                    <span key={line} className={cx("font-semibold", s.lines.length === 1 || i === 1 ? "text-display-sm" : "text-md text-tertiary")}>
                        {line}
                    </span>
                ))}
            </div>
        </div>
    );
};

export const primaryButton =
    "flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-400 px-5 text-lg font-semibold text-ink outline-focus-ring transition duration-100 ease-linear hover:bg-brand-300 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50";
export const quietButton =
    "flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2";

/** One item in a list: its picture, its code and name, and where it is kept. */
export const ItemRow = ({ row, onPress, trailing }: { row: Row; onPress?: () => void; trailing?: ReactNode }) => {
    const body = (
        <>
            <ItemThumb item={row.item} size="lg" />
            <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-md font-semibold">{titleOf(row.item)}</span>
                <span className="block truncate text-sm text-tertiary">{[lineOf(row.item), whereOf(row)].filter(Boolean).join(" · ")}</span>
            </span>
            {trailing ?? (onPress && <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />)}
        </>
    );
    if (!onPress) return <div className="flex items-center gap-3 px-4 py-3">{body}</div>;
    return (
        <AriaButton
            onPress={onPress}
            className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
            {body}
        </AriaButton>
    );
};

export interface LookUpProps {
    location?: LocationId;
    /** Open on this step. */
    initialStep?: LookUpStep;
    /** Text already typed in the search field. */
    initialQuery?: string;
    /** The staged picture in the viewfinder. */
    initialShot?: ShotId;
    /** Open the entry step on this item, as if it had been typed. Without it, the entry step uses what the picture matched. */
    initialItem?: string;
    /** Start with this many items already updated, as if the day were under way. */
    updated?: number;
}

const SEEDED = ["sup-cnc-acetone", "apres-almond-short", "sup-dazzle-dry-remove-acetone"];

export const LookUp = ({ location = "lynnfield", initialStep = "home", initialQuery = "", initialShot = "label", initialItem, updated = 0 }: LookUpProps) => {
    const rows = useMemo(() => buildRows(location), [location]);
    const byId = useMemo(() => new Map(rows.map((r) => [r.item.id, r])), [rows]);

    const [step, setStep] = useState<LookUpStep>(initialStep);
    const [query, setQuery] = useState(initialQuery);
    const [shot, setShot] = useState<ShotId>(initialShot);
    /** How the item on the entry step was found, so the page can say what it read. */
    const [via, setVia] = useState<"typed" | "picture">(initialItem || initialStep === "home" ? "typed" : "picture");
    const [candidates, setCandidates] = useState<Row[]>(() => (initialStep === "pick" ? findRead(rows, byId, SHOTS[initialShot].text) : []));
    const [itemId, setItemId] = useState<string | null>(() => {
        if (initialStep !== "entry" && initialStep !== "saved") return null;
        return initialItem ?? findRead(rows, byId, SHOTS[initialShot].text)[0]?.item.id ?? null;
    });
    const [draft, setDraft] = useState<Entry>({});
    const [saved, setSaved] = useState<Record<string, Entry>>(() => {
        const seeded: Record<string, Entry> = {};
        for (const id of SEEDED.slice(0, updated)) {
            const row = byId.get(id);
            if (row) seeded[id] = row.level.fillLevel ? { fill: row.level.fillLevel } : { qty: row.last };
        }
        if (initialStep === "saved") {
            const row = itemId ? byId.get(itemId) : undefined;
            if (row) seeded[row.item.id] = row.level.fillLevel ? { fill: row.level.fillLevel } : { qty: row.last };
        }
        return seeded;
    });

    const row = itemId ? (byId.get(itemId) ?? null) : null;
    const results = useMemo(() => findTyped(rows, byId, query), [rows, byId, query]);
    const savedRows = Object.keys(saved).flatMap((id) => byId.get(id) ?? []);

    const open = (r: Row, how: "typed" | "picture") => {
        setVia(how);
        setItemId(r.item.id);
        setDraft(saved[r.item.id] ?? {});
        setStep("entry");
    };

    // The reading is staged: a short wait, then the text of the chosen picture is matched against the catalog for real.
    useEffect(() => {
        if (step !== "reading") return;
        const timer = setTimeout(() => {
            const found = findRead(rows, byId, SHOTS[shot].text);
            const only = found[0];
            if (found.length === 1 && only) return open(only, "picture");
            setCandidates(found);
            setStep(found.length === 0 ? "unread" : "pick");
        }, 900);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step]);

    const home = () => {
        setStep("home");
        setQuery("");
    };

    const qty = draft.qty ?? saved[row?.item.id ?? ""]?.qty ?? row?.last ?? 0;
    const fill = draft.fill ?? saved[row?.item.id ?? ""]?.fill ?? row?.level.fillLevel;
    const status = row
        ? row.level.fillLevel
            ? stockStatus({ ...row.level, fillLevel: fill })
            : stockStatus({ ...row.level, onHand: row.item.kind === "polish" ? (row.level.inUse ?? 0) + qty : qty })
        : undefined;

    const save = () => {
        if (!row) return;
        setSaved((all) => ({ ...all, [row.item.id]: row.level.fillLevel ? { fill } : { qty } }));
        setStep("saved");
    };

    const back = (
        <AriaButton
            onPress={home}
            className="-ml-1.5 flex min-h-11 w-fit cursor-pointer items-center gap-1 rounded-lg px-1.5 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
        >
            <ChevronLeft className="size-5" aria-hidden="true" />
            Look up
        </AriaButton>
    );

    return (
        <div className="flex min-h-dvh bg-secondary font-body text-primary">
            {/* Where every look-up starts. The whole page on a phone; the left column on a desk. */}
            <section
                aria-label="Look up"
                className={cx(
                    "flex w-full flex-col max-lg:pb-[var(--safe-bottom)] lg:w-96 lg:shrink-0 lg:border-r lg:border-secondary lg:bg-primary",
                    step !== "home" && "max-lg:hidden",
                )}
            >
                <header className="bg-primary px-4 pt-[calc(1.25rem+var(--safe-top))] pb-4 lg:px-5">
                    <p className="text-sm font-medium text-tertiary">Lynnfield · update one thing</p>
                    <h1 className="mt-0.5 text-display-xs font-semibold">What are you holding?</h1>
                </header>

                <div className="flex flex-col gap-4 p-4 lg:px-5">
                    <AriaButton onPress={() => setStep("camera")} className={cx(primaryButton, "min-h-20 text-xl")}>
                        <Camera01 className="size-7" aria-hidden="true" />
                        Take a picture
                    </AriaButton>

                    <div className="flex items-center gap-3 text-sm font-medium text-tertiary">
                        <span className="h-px flex-1 bg-border-secondary" aria-hidden="true" />
                        or type it
                        <span className="h-px flex-1 bg-border-secondary" aria-hidden="true" />
                    </div>

                    <Input
                        size="md"
                        icon={SearchLg}
                        aria-label="Name, or the code on the label"
                        placeholder="Name, or the code on the label"
                        value={query}
                        onChange={setQuery}
                    />

                    {query.trim() !== "" && (
                        <div className="overflow-hidden rounded-2xl border border-secondary bg-primary" aria-live="polite">
                            {results.length === 0 ? (
                                <p className="px-4 py-4 text-md text-secondary">
                                    Nothing matches “{query.trim()}”. Check the code, or take a picture of the label.
                                </p>
                            ) : (
                                <ul>
                                    {results.map((r) => (
                                        <li key={r.item.id} className="border-b border-secondary last:border-b-0">
                                            <ItemRow row={r} onPress={() => open(r, "typed")} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {query.trim() === "" && savedRows.length > 0 && (
                        <section aria-label="Updated today">
                            <h2 className="mb-2 text-sm font-semibold text-secondary">Updated today · {savedRows.length}</h2>
                            <ul className="overflow-hidden rounded-2xl border border-secondary bg-primary">
                                {savedRows.map((r) => {
                                    const entry = saved[r.item.id];
                                    return (
                                        <li key={r.item.id} className="border-b border-secondary last:border-b-0">
                                            <ItemRow
                                                row={r}
                                                onPress={() => open(r, "typed")}
                                                trailing={
                                                    <span className="shrink-0 text-sm font-semibold text-secondary tabular-nums">
                                                        {entry?.fill ? FILL_LABEL[entry.fill] : `${entry?.qty ?? 0} ${unitWord(entry?.qty ?? 0, r.unit)}`}
                                                    </span>
                                                }
                                            />
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}
                </div>

                <SampleDataNote className="mx-4 mt-auto mb-6 lg:mx-5">
                    An exploration, not a screen of the app. Items and where they are kept come from Meraki’s spreadsheets; the quantities are sample values.
                    The pictures are drawn stand-ins and the reading of them is staged: no camera and no recognition service is connected.
                </SampleDataNote>
            </section>

            {/* The step in hand: the camera, a choice, the one question, or the receipt. */}
            <section
                aria-label="Current step"
                className={cx("flex min-w-0 flex-1 flex-col max-lg:pb-[var(--safe-bottom)]", step === "home" && "max-lg:hidden")}
            >
                {step === "home" && (
                    <div className="m-auto max-w-xs p-8 text-center">
                        <p className="text-lg font-semibold">Take a picture, or type a name or a code</p>
                        <p className="mt-1 text-sm text-tertiary">The item opens here with one question: how many, or how full.</p>
                    </div>
                )}

                {step !== "home" && (
                    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4 max-lg:pt-[calc(1rem+var(--safe-top))] lg:py-8">
                        <div className="lg:hidden">{back}</div>

                        {step === "camera" && (
                            <>
                                <h2 className="text-display-xs font-semibold">Fit the label in the frame</h2>
                                <StagedPicture shot={shot} className="aspect-square w-full" />
                                <AriaButton onPress={() => setStep("reading")} className={primaryButton}>
                                    <Camera01 className="size-6" aria-hidden="true" />
                                    Use this picture
                                </AriaButton>
                                <fieldset className="rounded-2xl bg-primary p-3 ring-1 ring-secondary ring-inset">
                                    <legend className="sr-only">Sample pictures</legend>
                                    <p className="mb-2 text-sm text-tertiary">No camera is connected here. Pick a sample picture to see what happens next.</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {(Object.keys(SHOTS) as ShotId[]).map((id) => (
                                            <AriaButton
                                                key={id}
                                                onPress={() => setShot(id)}
                                                aria-pressed={id === shot}
                                                className={cx(
                                                    "min-h-11 cursor-pointer rounded-xl px-3 text-sm font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                                                    id === shot
                                                        ? "bg-brand-solid text-white"
                                                        : "bg-secondary text-secondary ring-1 ring-secondary ring-inset hover:bg-secondary_hover",
                                                )}
                                            >
                                                {SHOTS[id].name}
                                            </AriaButton>
                                        ))}
                                    </div>
                                </fieldset>
                            </>
                        )}

                        {step === "reading" && (
                            <>
                                <h2 className="text-display-xs font-semibold" aria-live="polite">
                                    Reading the label…
                                </h2>
                                <StagedPicture shot={shot} className="aspect-square w-full opacity-80" />
                            </>
                        )}

                        {step === "pick" && (
                            <>
                                <div>
                                    <h2 className="text-display-xs font-semibold">Which one is it?</h2>
                                    <p className="mt-1 text-md text-secondary">
                                        The picture says “{SHOTS[shot].text}”. {candidates.length} things carry that code.
                                    </p>
                                </div>
                                <ul className="overflow-hidden rounded-2xl border border-secondary bg-primary">
                                    {candidates.map((r) => (
                                        <li key={r.item.id} className="border-b border-secondary last:border-b-0">
                                            <ItemRow row={r} onPress={() => open(r, "picture")} />
                                        </li>
                                    ))}
                                </ul>
                                <AriaButton onPress={() => setStep("camera")} className={quietButton}>
                                    <RefreshCw01 className="size-5" aria-hidden="true" />
                                    None of these · take another picture
                                </AriaButton>
                            </>
                        )}

                        {step === "unread" && (
                            <>
                                <div className="flex flex-col items-center gap-3 rounded-2xl bg-primary px-5 py-8 text-center ring-1 ring-secondary ring-inset">
                                    <span className="flex size-14 items-center justify-center rounded-full bg-warning-secondary text-fg-warning-primary">
                                        <AlertCircle className="size-7" aria-hidden="true" />
                                    </span>
                                    <h2 className="text-display-xs font-semibold">Could not read that one</h2>
                                    <p className="text-md text-secondary">
                                        Move closer, hold still and keep the label flat. Or type the code that is printed on it.
                                    </p>
                                </div>
                                <AriaButton onPress={() => setStep("camera")} className={primaryButton}>
                                    <Camera01 className="size-6" aria-hidden="true" />
                                    Take another picture
                                </AriaButton>
                                <AriaButton onPress={home} className={quietButton}>
                                    <Edit05 className="size-5" aria-hidden="true" />
                                    Type the code
                                </AriaButton>
                            </>
                        )}

                        {step === "entry" && row && (
                            <>
                                {via === "picture" && (
                                    <p className="flex items-center gap-2 text-sm font-medium text-success-primary">
                                        <Check className="size-4" aria-hidden="true" />
                                        Read from the picture: “{SHOTS[shot].text}”
                                    </p>
                                )}
                                <div className="rounded-2xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                                    <div className="flex items-start gap-4">
                                        <ItemThumb item={row.item} size="xl" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium text-tertiary">{lineOf(row.item)}</p>
                                            <h2 className="text-xl font-semibold">{titleOf(row.item)}</h2>
                                        </div>
                                    </div>
                                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-secondary pt-3 text-sm">
                                        <div>
                                            <dt className="text-tertiary">Kept in</dt>
                                            <dd className="font-semibold">{whereOf(row)}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-tertiary">Last count</dt>
                                            <dd className="font-semibold">{lastOf(row)}</dd>
                                        </div>
                                    </dl>
                                </div>

                                <div className="rounded-2xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                                    <div className="mb-3 flex items-center justify-between gap-2">
                                        <h3 className="text-lg font-semibold">
                                            {row.level.fillLevel ? "How full is it?" : row.item.kind === "polish" ? "How many spares?" : "How many are there?"}
                                        </h3>
                                        {status === "out" && <Tag tone="error">Out</Tag>}
                                        {status === "low" && <Tag tone="warning">Low</Tag>}
                                    </div>
                                    {row.level.fillLevel ? (
                                        <FillLevelPicker
                                            size="lg"
                                            label={`How full is ${row.item.name}`}
                                            value={fill}
                                            onChange={(value) => setDraft({ fill: value })}
                                        />
                                    ) : (
                                        <QuantityStepper
                                            size="lg"
                                            label={`How many ${row.item.name}`}
                                            value={qty}
                                            unit={unitWord(qty, row.unit)}
                                            onChange={(value) => setDraft({ qty: value })}
                                        />
                                    )}
                                </div>

                                <AriaButton onPress={save} className={primaryButton}>
                                    <Check className="size-6" aria-hidden="true" />
                                    Save
                                </AriaButton>
                                <AriaButton onPress={via === "picture" ? () => setStep("camera") : home} className={quietButton}>
                                    Not this one · look again
                                </AriaButton>
                            </>
                        )}

                        {step === "saved" && row && (
                            <>
                                <div className="flex flex-col items-center gap-3 rounded-2xl bg-primary px-5 py-8 text-center ring-1 ring-secondary ring-inset">
                                    <span className="flex size-14 items-center justify-center rounded-full bg-success-solid text-white">
                                        <Check className="size-7" aria-hidden="true" />
                                    </span>
                                    <h2 className="text-display-xs font-semibold">Saved</h2>
                                    <p className="text-md text-secondary">
                                        {titleOf(row.item)}:{" "}
                                        <span className="font-semibold text-primary">
                                            {saved[row.item.id]?.fill
                                                ? FILL_LABEL[saved[row.item.id]?.fill as FillLevel].toLowerCase()
                                                : `${saved[row.item.id]?.qty ?? 0} ${unitWord(saved[row.item.id]?.qty ?? 0, row.unit)}`}
                                        </span>
                                    </p>
                                    <p className="text-sm text-tertiary">{whereOf(row)}</p>
                                </div>
                                <AriaButton onPress={() => setStep("camera")} className={primaryButton}>
                                    <Camera01 className="size-6" aria-hidden="true" />
                                    Take another picture
                                </AriaButton>
                                <AriaButton onPress={home} className={quietButton}>
                                    Look up something else
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </AriaButton>
                            </>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};
