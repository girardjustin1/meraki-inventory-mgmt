"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
    ArrowRight,
    Check,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    FilterLines,
    Menu01,
    Plus,
    Scan,
    SearchLg,
    Send01,
    ShoppingCart01,
    SwitchHorizontal01,
    XClose,
} from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { BarcodeScanner } from "@/components/meraki/barcode-scanner";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { DEMO_CODES, describeCode, lookupCode } from "@/components/meraki/scan-lookup";
import { locations, users } from "@/data/inventory";
import type { Item, ItemKind, LocationId } from "@/data/types";
import { can } from "@/engine/permissions";
import { stockStatus } from "@/engine/stock";
import { cx } from "@/utils/cx";
import { AppMenu, initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { buildRows, findTyped, lineOf, titleOf } from "../08-dec-23-count-by-room/look-up";
import { buildRooms } from "../08-dec-23-count-by-room/room-walk";
import { useWeeklyLog, weekOf, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { FlagLevel, WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { DestinationSheet, MoveList, Picker, SentList, destinationLabel, heading, planMove, sourcesOf } from "./move-parts";
import type { Destination, MoveThing, Sent, Source } from "./move-parts";
import { LevelSign, QuietRowCheckOnly, SIGNS, SIGN_LABEL, SignName, boxLinesOf, recordBoxMove, signOn, takeBackBoxMove } from "./quiet-row";
import type { Sign } from "./quiet-row";

/**
 * An exploration for the "Check and move" round of Dec 24, not a screen of the app.
 *
 * The check in two steps, where the versions before did both on one row:
 *
 * 1. Pick. One strip holds everything that narrows the list: search, filters, scan and the rooms as chips.
 *    The strip scrolls sideways as a whole.
 *    Search opens in place of the row; filters open as a sheet. Each thing in the list has a plus,
 *    and picking is all this step does.
 * 2. Only the things picked, under a switch with two sides. "Status" is the bar of signs for each
 *    thing, and one bar that sets them all. "Move" is the same things as a list to tick, then one
 *    destination for what is ticked. The two never share a row.
 * 3. Review. Everything picked, read only: the sign each thing was given, what was left with no sign, and
 *    what was moved. "Send" is here and nowhere else.
 * 4. The receipt: that it was sent, what was in it, who it went to and when. The week's list is one tap away.
 *
 * A sign is still written to the week as it is tapped, so nothing is lost when the phone is put down.
 * "Send" is the moment the person who orders is told. Nothing is sent to anyone in this exploration.
 */

/** Everything that narrows the list, apart from the words typed. */
export interface PickFilters {
    /** A room: its area name in the data, or "all". */
    room: string;
    /** A storage place of that room: its id, or "all". */
    place: string;
    kind: "all" | ItemKind;
    /** A brand, or a polish line, as it is shown beside the name. */
    brand: string;
    /** Only what the last count had as low or out. */
    lowLast: boolean;
    /** Only colors with spare bottles in a back-stock box. */
    spares: boolean;
    /** Leave out what is already flagged this week. */
    unflagged: boolean;
}
const NO_FILTERS: PickFilters = { room: "all", place: "all", kind: "all", brand: "all", lowLast: false, spares: false, unflagged: false };

const KIND_LABEL: Record<ItemKind, string> = { supply: "Supplies", polish: "Polish", tips: "Tips" };
const ONLY: { id: "lowLast" | "spares" | "unflagged"; label: string; note: string }[] = [
    { id: "lowLast", label: "Low at the last count", note: "What the last count had as low or out" },
    { id: "unflagged", label: "Not flagged yet", note: "Leave out what is already on this week’s list" },
    { id: "spares", label: "Has spares in a box", note: "Colors with bottles in a back-stock box" },
];
const SIGN_ORDER: Sign[] = ["missing", "out", "low", "half"];
const PAGE = 40;

interface Entry {
    id: string;
    item: Item;
    room: string;
    roomLabel: string;
    place: string;
    placeLabel: string;
    brand: string;
    low: boolean;
}

export interface PickThenStatusProps {
    location?: LocationId;
    /** Keep the week in this browser and share it with the other jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is checking: the id of a sample person. */
    checker?: string;
    /** Filters already set. */
    initialFilters?: Partial<PickFilters>;
    /** Open with the search field showing, and this typed in it. */
    initialQuery?: string;
    /** Open with the filter sheet showing. */
    initialSheet?: boolean;
    /** Things already picked: their ids. */
    initialPicks?: string[];
    /** Open on this step. */
    initialStep?: "pick" | "status" | "review" | "sent" | "done";
    /** In step 2, open on this side of the switch. */
    initialTab?: "status" | "move";
    /** In step 2, things already ticked for moving: their ids. */
    initialMoving?: string[];
    /** Open with the destination sheet showing. */
    initialDestination?: boolean;
    /** Open with the menu showing. */
    initialMenu?: boolean;
    /** The person holds the move job: step 2 gets its "Move" side. */
    canMove?: boolean;
    /** The person builds the order: the week's list leads on to it. */
    onOrder?: () => void;
    /** Shown inside the phone app, which has its own menu and its own person. */
    onMenu?: () => void;
}

const round =
    "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-fg-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2 focus-visible:outline-offset-2";
const chip =
    "flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-md font-semibold whitespace-nowrap outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2";
const chipOn = "bg-brand-solid text-white";
const chipOff = "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover";
const dot = "rounded-full px-1.5 py-0.5 text-xs leading-none font-semibold tabular-nums";
const pill = "flex shrink-0 items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-sm leading-none font-semibold whitespace-nowrap";
export const PickThenStatus = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    checker: initialChecker = "u-fd-lyn",
    initialFilters,
    initialQuery,
    initialSheet = false,
    initialPicks = [],
    initialStep = "pick",
    initialTab = "status",
    initialMoving = [],
    initialDestination = false,
    initialMenu = false,
    canMove = true,
    onOrder,
    onMenu,
}: PickThenStatusProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const people = useMemo(() => users.filter((u) => u.locations.includes(location)), [location]);
    const rooms = useMemo(() => buildRooms(location), [location]);
    const rows = useMemo(() => buildRows(location), [location]);
    const byId = useMemo(() => new Map(rows.map((r) => [r.item.id, r])), [rows]);
    // Every thing once, with the room and the place it is kept in.
    const entries = useMemo(() => {
        const seen = new Set<string>();
        const list: Entry[] = [];
        for (const r of rooms)
            for (const c of r.containers)
                for (const l of c.lines) {
                    if (seen.has(l.key)) continue;
                    seen.add(l.key);
                    const status = stockStatus(l.level);
                    list.push({
                        id: l.key,
                        item: l.item,
                        room: r.id,
                        roomLabel: r.label,
                        place: c.id,
                        placeLabel: c.label,
                        brand: lineOf(l.item),
                        low: status === "low" || status === "out",
                    });
                }
        return list;
    }, [rooms]);
    const entryOf = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);

    const week = useWeeklyLog(location, persist, initialLog);
    const { log, flag } = week;
    const [weekStart] = useState(() => weekOf());
    const [checker, setChecker] = useState(initialChecker);
    const [step, setStep] = useState(initialStep);
    const [filters, setFilters] = useState<PickFilters>({ ...NO_FILTERS, ...initialFilters });
    const [draft, setDraft] = useState<PickFilters | null>(initialSheet ? { ...NO_FILTERS, ...initialFilters } : null);
    const [query, setQuery] = useState(initialQuery ?? "");
    const [searching, setSearching] = useState(initialQuery !== undefined);
    const [picks, setPicks] = useState<string[]>(initialPicks);
    const [shown, setShown] = useState(PAGE);
    const [scan, setScan] = useState<{ open: boolean; note?: string; added?: string }>({ open: false });
    const [skipped, setSkipped] = useState("");
    const [menu, setMenu] = useState(initialMenu);
    // Step 2 has two sides. Moving has its own ticks, one destination, and a list of what went.
    const [tab, setTab] = useState<"status" | "move">(canMove ? initialTab : "status");
    const [moving, setMoving] = useState<string[] | null>(null);
    const [dest, setDest] = useState<Destination | null>(null);
    const [destOpen, setDestOpen] = useState(initialDestination);
    const [sent, setSent] = useState<Sent[]>([]);
    const [moveNote, setMoveNote] = useState("");
    // When this check was sent. A story that opens on the receipt has no tap to take the time from.
    const [sentAt, setSentAt] = useState<string | null>(null);
    const serial = useRef(0);
    const user = people.find((u) => u.id === checker) ?? users.find((u) => u.id === checker) ?? people[0];
    const fieldRef = useRef<HTMLInputElement>(null);
    const chips = useRef<HTMLDivElement>(null);
    const openMenu = onMenu ?? (() => setMenu(true));
    const top = () => window.scrollTo({ top: 0 });
    const weekLabel = new Date(`${weekStart}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const typed = useMemo(() => (query.trim() ? new Set(findTyped(rows, byId, query, 400).map((r) => r.item.id)) : null), [rows, byId, query]);
    const passes = (e: Entry, f: PickFilters) =>
        (f.room === "all" || e.room === f.room) &&
        (f.place === "all" || e.place === f.place) &&
        (f.kind === "all" || e.item.kind === f.kind) &&
        (f.brand === "all" || e.brand === f.brand) &&
        (!f.lowLast || e.low) &&
        (!f.unflagged || !log.flags[e.id]) &&
        (!f.spares || boxLinesOf(location, e.id).length > 0);
    const found = entries.filter((e) => passes(e, filters) && (!typed || typed.has(e.id)));
    const extra = [filters.place !== "all", filters.kind !== "all", filters.brand !== "all", filters.lowLast, filters.spares, filters.unflagged].filter(
        Boolean,
    ).length;
    const said = [
        filters.place !== "all" && entries.find((e) => e.place === filters.place)?.placeLabel,
        filters.kind !== "all" && KIND_LABEL[filters.kind],
        filters.brand !== "all" && filters.brand,
        ...ONLY.filter((o) => filters[o.id]).map((o) => o.label),
    ].filter(Boolean);

    const flaggedIds = Object.keys(log.flags);
    const signOf = (id: string): Sign | undefined => (log.flags[id] ? (log.flags[id]?.missing ? "missing" : log.flags[id]?.level) : undefined);
    const flaggedPicks = picks.filter((id) => log.flags[id] && entryOf.has(id));
    const plainPicks = picks.filter((id) => !log.flags[id] && entryOf.has(id));
    const set = flaggedPicks.length;
    // Who the check goes to: the manager of this salon who builds the order, or anyone else here who can.
    const orderer =
        people.find((u) => u.id !== checker && u.role === "manager" && can(u, "orders.create", location)) ??
        people.find((u) => u.id !== checker && can(u, "orders.create", location));
    const sentWhen =
        sentAt ??
        flaggedPicks
            .map((id) => log.flags[id]?.at ?? "")
            .sort()
            .pop();

    const things: MoveThing[] = picks.flatMap((id) => {
        const e = entryOf.get(id);
        return e ? [{ id, item: e.item, roomId: e.room, placeId: e.place, home: `${e.roomLabel} · ${e.placeLabel}` }] : [];
    });
    const moves = log.moves ?? [];
    const allSources = things.flatMap((t) => sourcesOf(location, t, moves));
    const firstOpen = (id: string) => allSources.find((s) => s.itemId === id && (!s.line || (s.left ?? 0) > 0))?.key;
    // What is ticked. A story can start with things ticked: each gets the first place it can be taken from.
    const ticked = moving ?? initialMoving.flatMap((id) => firstOpen(id) ?? []);
    const tickedSources = allSources.filter((s) => ticked.includes(s.key));
    const allFromBoxes = tickedSources.length > 0 && tickedSources.every((s) => s.line);
    const going = dest ?? (allFromBoxes ? ({ kind: "own" } as Destination) : null);
    const plan = going ? planMove(things, tickedSources, going, rooms) : null;
    const whatOf = (s: Source) => (s.line ? `1 ${s.line.variant.label.toLowerCase()}` : "");

    const doMove = () => {
        if (!plan || !going || plan.go.length === 0) return;
        const at = (serial.current += 1);
        for (const g of plan.go) if (g.source.line) recordBoxMove(week, g.source.line, "moved", checker);
        setSent((now) => [
            ...plan.go.map((g) => ({
                id: `${at}/${g.source.key}`,
                itemId: g.thing.id,
                result: "moved" as const,
                what: whatOf(g.source),
                from: g.source.label,
                to: g.to,
                variant: g.source.line?.variant.id,
            })),
            ...now,
        ]);
        setMoveNote(`Moved ${plan.go.length} to ${destinationLabel(going, rooms)}.`);
        setMoving([]);
        setDest(null);
        setDestOpen(false);
    };
    const undoSent = (s: Sent) => {
        if (s.variant) takeBackBoxMove(week, s.itemId, s.variant, s.result, checker);
        setSent((now) => now.filter((x) => x.id !== s.id));
        setMoveNote("");
    };

    const change = (next: PickFilters) => {
        setFilters(next);
        setShown(PAGE);
    };
    const toggle = (id: string) => setPicks((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

    // The strip is wider than a phone and scrolls as a whole. The chip that is picked is brought into view with the least
    // movement, so search and filters stay on screen whenever the chip fits beside them.
    useEffect(() => {
        const row = chips.current;
        const on = row?.querySelector<HTMLElement>('[aria-current="true"]');
        if (!row || !on) return;
        const edge = 16;
        const start = on.offsetLeft - row.offsetLeft;
        if (start + on.offsetWidth + edge > row.scrollLeft + row.clientWidth) row.scrollTo({ left: start + on.offsetWidth + edge - row.clientWidth });
        else if (start - edge < row.scrollLeft) row.scrollTo({ left: Math.max(0, start - edge) });
    }, [filters.room, searching, step]);
    useEffect(() => {
        if (searching) fieldRef.current?.focus();
    }, [searching]);

    const onScan = (code: string) => {
        const result = lookupCode(code, location);
        if (result.kind === "item") {
            if (!entryOf.has(result.item.id))
                return setScan({ open: true, note: `${result.item.name} is not kept at ${place?.shortName ?? "this location"}.` });
            setPicks((now) => (now.includes(result.item.id) ? now : [...now, result.item.id]));
            setScan({ open: true, added: result.item.id });
        } else if (result.kind === "shelf") {
            const r = rooms.find((x) => x.id === result.area);
            const label = /^\d/.test(result.shelf) ? `Shelf ${result.shelf}` : result.shelf;
            if (r) change({ ...NO_FILTERS, room: r.id, place: r.containers.find((c) => c.label === label)?.id ?? "all" });
            setScan({ open: false });
        } else {
            setScan({ open: true, note: `Nothing in the catalog carries the code ${code}. Close the scanner and type its name.` });
        }
    };

    // One answer for everything picked. A bottle of polish is there or it is not, so "half" skips the colors and says so.
    // The sign every pick carries, when they all carry the same one: the bar for all of them shows it, and a second tap takes it off.
    const first = picks.length > 0 ? signOf(picks[0] as string) : undefined;
    const allSign = first && picks.every((id) => signOf(id) === first) ? first : undefined;
    const setAll = (sign: Sign) => {
        if (sign === allSign) {
            for (const id of picks) flag(id, undefined, checker);
            setSkipped("");
            return;
        }
        let left = 0;
        for (const id of picks) {
            const item = entryOf.get(id)?.item;
            if (!item) continue;
            if (sign === "half" && item.kind === "polish") left += 1;
            else if (sign === "missing") flag(id, "out", checker, true);
            else flag(id, sign as FlagLevel, checker);
        }
        setSkipped(left ? `Half skipped ${left} ${left === 1 ? "color" : "colors"}: a bottle is there or it is not.` : "");
    };

    const draftCount = draft ? entries.filter((e) => passes(e, draft) && (!typed || typed.has(e.id))).length : 0;
    const draftRoom = draft ? rooms.find((r) => r.id === draft.room) : undefined;
    const draftBrands = draft
        ? [...new Set(entries.filter((e) => draft.room === "all" || e.room === draft.room).map((e) => e.brand))].filter(Boolean).sort()
        : [];

    const itemOf = new Map(things.map((t) => [t.id, t.item]));
    const sum = [set > 0 && `${set} flagged`, sent.length > 0 && `${sent.length} moved`].filter(Boolean).join(" and ");
    // What this check holds, read only: the review shows it before it goes, the receipt after.
    const contents = (
        <>
            {flaggedPicks.length > 0 && (
                <section aria-label="Flagged">
                    <h3 className={cx(heading, "mb-2")}>Flagged {flaggedPicks.length}</h3>
                    <ul className={card}>
                        {flaggedPicks.map((id) => {
                            const e = entryOf.get(id);
                            const sign = signOf(id);
                            if (!e || !sign) return null;
                            return (
                                <li key={id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                                    <ItemThumb item={e.item} size="md" />
                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-md font-medium">{titleOf(e.item)}</p>
                                        <p className="truncate text-sm text-tertiary">
                                            {e.roomLabel} · {e.placeLabel}
                                        </p>
                                    </div>
                                    <span className={cx(pill, signOn[sign])}>
                                        <LevelSign sign={sign} className="h-4 w-3" />
                                        {SIGN_LABEL[sign]}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
            <SentList sent={sent} items={itemOf} />
        </>
    );

    return (
        <div className="flex min-h-dvh flex-col bg-secondary font-body text-primary">
            <header className="flex items-center gap-1 border-b border-secondary bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-3 pb-2 pl-1.5">
                <AriaButton
                    aria-label="Open the menu"
                    onPress={openMenu}
                    className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
                >
                    <Menu01 className="size-6" aria-hidden="true" />
                </AriaButton>
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-lg font-semibold">{canMove ? "Check and move" : "Check"}</h1>
                    <p className="truncate text-sm text-tertiary">
                        {place?.shortName} · week of {weekLabel}
                    </p>
                </div>
                {user && (
                    <AriaButton
                        aria-label={`Checking as ${user.name}. Open the menu`}
                        onPress={openMenu}
                        className="shrink-0 cursor-pointer rounded-full outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <Avatar size="md" initials={initialsOf(user.name)} alt="" />
                    </AriaButton>
                )}
            </header>

            {/* Step 1: narrow the list, and add what is running low. */}
            {step === "pick" && (
                <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="bg-primary px-4 pt-3 pb-3">
                        {searching ? (
                            <div className="flex items-center gap-1">
                                <label className="flex min-h-11 min-w-0 flex-1 items-center rounded-full bg-primary ring-1 ring-primary ring-inset focus-within:ring-2 focus-within:ring-brand">
                                    <span className="sr-only">Find a thing</span>
                                    <SearchLg className="ml-3.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                    <input
                                        ref={fieldRef}
                                        type="text"
                                        inputMode="search"
                                        enterKeyHint="search"
                                        autoComplete="off"
                                        placeholder={
                                            filters.room === "all" ? "Name or code" : `In ${rooms.find((r) => r.id === filters.room)?.label ?? "this room"}`
                                        }
                                        value={query}
                                        onChange={(e) => {
                                            setQuery(e.target.value);
                                            setShown(PAGE);
                                        }}
                                        className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-md text-primary outline-hidden placeholder:text-placeholder"
                                    />
                                    {query !== "" && (
                                        <AriaButton
                                            aria-label="Clear"
                                            onPress={() => {
                                                setQuery("");
                                                fieldRef.current?.focus();
                                            }}
                                            className="mr-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                                        >
                                            <XClose className="size-5" aria-hidden="true" />
                                        </AriaButton>
                                    )}
                                </label>
                                <AriaButton
                                    onPress={() => {
                                        setQuery("");
                                        setSearching(false);
                                    }}
                                    className="min-h-11 shrink-0 cursor-pointer rounded-lg px-2.5 text-md font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                >
                                    Cancel
                                </AriaButton>
                            </div>
                        ) : (
                            <div
                                ref={chips}
                                className="-mx-4 -my-1.5 flex [scrollbar-width:none] items-center gap-2 overflow-x-auto px-4 py-1.5 [&::-webkit-scrollbar]:hidden"
                            >
                                <AriaButton aria-label="Search" onPress={() => setSearching(true)} className={round}>
                                    <SearchLg className="size-5" aria-hidden="true" />
                                </AriaButton>
                                <AriaButton
                                    aria-label={extra ? `Filters, ${extra} on` : "Filters"}
                                    onPress={() => setDraft(filters)}
                                    className={cx(round, "relative", extra > 0 && "text-brand-secondary ring-2 ring-brand")}
                                >
                                    <FilterLines className="size-5" aria-hidden="true" />
                                    {extra > 0 && <span className={cx(dot, "absolute -top-1 -right-1 bg-brand-solid text-white")}>{extra}</span>}
                                </AriaButton>
                                <AriaButton aria-label="Scan a barcode" onPress={() => setScan({ open: true })} className={round}>
                                    <Scan className="size-5" aria-hidden="true" />
                                </AriaButton>
                                <AriaButton
                                    onPress={() => change({ ...filters, room: "all", place: "all" })}
                                    aria-current={filters.room === "all" ? "true" : undefined}
                                    className={cx(chip, filters.room === "all" ? chipOn : chipOff)}
                                >
                                    All
                                </AriaButton>
                                {rooms.map((r) => {
                                    const on = filters.room === r.id;
                                    return (
                                        <AriaButton
                                            key={r.id}
                                            onPress={() => change({ ...filters, room: r.id, place: "all", brand: "all" })}
                                            aria-current={on ? "true" : undefined}
                                            className={cx(chip, on ? chipOn : chipOff)}
                                        >
                                            {r.label}
                                        </AriaButton>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="flex items-baseline justify-between gap-3 px-4 pt-3 text-sm text-tertiary">
                        <p className="min-w-0 truncate tabular-nums" aria-live="polite">
                            <span className="font-semibold text-secondary">
                                {found.length.toLocaleString("en-US")} {found.length === 1 ? "thing" : "things"}
                            </span>
                            {said.length > 0 && ` · ${said.join(" · ")}`}
                        </p>
                        {(extra > 0 || filters.room !== "all") && (
                            <AriaButton
                                onPress={() => change(NO_FILTERS)}
                                className="shrink-0 cursor-pointer rounded-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                            >
                                Clear
                            </AriaButton>
                        )}
                    </div>

                    <div className="p-4 pt-3">
                        {found.length === 0 ? (
                            <p className={cx(card, "px-4 py-4 text-md text-secondary")}>
                                Nothing matches. Try fewer letters, another room, or take a filter off.
                            </p>
                        ) : (
                            <ul className={card}>
                                {found.slice(0, shown).map((e) => {
                                    const on = picks.includes(e.id);
                                    const sign = signOf(e.id);
                                    return (
                                        <li key={e.id} className="border-b border-secondary last:border-b-0">
                                            <AriaButton
                                                onPress={() => toggle(e.id)}
                                                aria-pressed={on}
                                                aria-label={`${on ? "Take off" : "Add"} ${e.item.name}`}
                                                className={cx(
                                                    "flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:-outline-offset-2",
                                                    on ? "bg-brand-primary" : "hover:bg-primary_hover",
                                                )}
                                            >
                                                <span
                                                    className={cx(
                                                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                                                        on ? "bg-brand-solid text-white" : "text-fg-brand-primary ring-2 ring-brand ring-inset",
                                                    )}
                                                >
                                                    {on ? <Check className="size-5" aria-hidden="true" /> : <Plus className="size-5" aria-hidden="true" />}
                                                </span>
                                                <ItemThumb item={e.item} size="md" />
                                                <span className="min-w-0 flex-1">
                                                    <span className="line-clamp-2 text-md font-medium">{titleOf(e.item)}</span>
                                                    <span className="block truncate text-sm text-tertiary">
                                                        {[filters.room === "all" ? e.roomLabel : e.brand, e.placeLabel].filter(Boolean).join(" · ")}
                                                    </span>
                                                </span>
                                                {sign && (
                                                    <span
                                                        className={cx(
                                                            "flex shrink-0 items-center gap-1.5 text-sm font-semibold",
                                                            sign === "half" || sign === "low" ? "text-warning-primary" : "text-error-primary",
                                                        )}
                                                    >
                                                        <LevelSign sign={sign} className="h-4 w-3" />
                                                        {SIGN_LABEL[sign]}
                                                    </span>
                                                )}
                                            </AriaButton>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                        {found.length > shown && (
                            <AriaButton onPress={() => setShown(shown + PAGE)} className={cx(quietButton, "mt-3 w-full")}>
                                Show more
                            </AriaButton>
                        )}
                    </div>

                    <SampleDataNote className="mx-4 mt-auto mb-4">
                        An exploration, not a screen of the app. Rooms, shelves, items, box codes and spares come from Meraki’s spreadsheets. “Low at the last
                        count” reads sample counts. The people are sample people, and what is flagged is kept in this browser only.
                    </SampleDataNote>
                </main>
            )}

            {/* Step 2: only what was picked, and how each one is. */}
            {step === "status" && (
                <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="flex flex-col gap-3 bg-primary px-4 pt-3 pb-4">
                        {canMove ? (
                            <div
                                role="group"
                                aria-label="What to do with these"
                                className="grid grid-cols-2 gap-1 rounded-2xl bg-secondary p-1 ring-1 ring-secondary ring-inset"
                            >
                                {(["status", "move"] as const).map((t) => {
                                    const on = tab === t;
                                    const count = t === "status" ? `${set} of ${picks.length}` : sent.filter((x) => x.result === "moved").length || "";
                                    return (
                                        <AriaButton
                                            key={t}
                                            aria-pressed={on}
                                            onPress={() => {
                                                setTab(t);
                                                top();
                                            }}
                                            className={cx(
                                                "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-md font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                                                on
                                                    ? "bg-primary text-primary shadow-xs ring-1 ring-secondary ring-inset"
                                                    : "text-tertiary hover:text-secondary",
                                            )}
                                        >
                                            {t === "move" && <SwitchHorizontal01 className="size-5" aria-hidden="true" />}
                                            {t === "status" ? "Status" : "Move"}
                                            {count !== "" && (
                                                <span className={cx(dot, on ? "bg-primary-solid text-white" : "bg-quaternary text-secondary")}>{count}</span>
                                            )}
                                        </AriaButton>
                                    );
                                })}
                            </div>
                        ) : (
                            <h2 className="text-display-xs font-semibold">How is each one?</h2>
                        )}
                        {tab === "move" && <p className="text-md text-secondary">Tick what you are moving, then say where it goes.</p>}
                    </div>
                    {tab === "status" && (
                        <div className="flex flex-col gap-4 p-4">
                            {picks.length > 1 && (
                                <section aria-label="The same for all" className="-mb-2 flex flex-col gap-2">
                                    <h3 className={heading}>The same for all {picks.length}</h3>
                                    <div>
                                        <div
                                            role="group"
                                            aria-label="Set all"
                                            className="flex h-11 items-stretch overflow-hidden rounded-xl border border-primary bg-primary"
                                        >
                                            {SIGNS.map((sign) => (
                                                <AriaButton
                                                    key={sign}
                                                    aria-label={`All ${SIGN_LABEL[sign].toLowerCase()}`}
                                                    aria-pressed={sign === allSign}
                                                    onPress={() => setAll(sign)}
                                                    className={cx(
                                                        "flex flex-1 cursor-pointer items-center justify-center border-l border-secondary outline-focus-ring transition duration-100 ease-linear first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2",
                                                        sign === allSign ? signOn[sign] : "text-fg-tertiary hover:bg-primary_hover hover:text-fg-secondary",
                                                    )}
                                                >
                                                    <LevelSign sign={sign} className="h-5 w-3.5" />
                                                </AriaButton>
                                            ))}
                                        </div>
                                        <SignName signs={SIGNS} current={allSign} />
                                    </div>
                                    {skipped && (
                                        <p className="text-sm text-tertiary" aria-live="polite">
                                            {skipped}
                                        </p>
                                    )}
                                </section>
                            )}
                            <ul className={card}>
                                {picks.map((id) => {
                                    const e = entryOf.get(id);
                                    if (!e) return null;
                                    return (
                                        <QuietRowCheckOnly
                                            key={id}
                                            item={e.item}
                                            sub={`${e.roomLabel} · ${e.placeLabel}`}
                                            flag={log.flags[id]}
                                            onFlag={(level, missing) => flag(id, level, checker, missing)}
                                            where="room"
                                            week={week}
                                            by={checker}
                                            location={location}
                                            labelUnder
                                        />
                                    );
                                })}
                            </ul>
                            <p className="text-sm text-tertiary">A thing with no sign is left off the list: it counts as fine.</p>
                        </div>
                    )}
                    {tab === "move" && (
                        <div className="flex flex-1 flex-col gap-4 p-4">
                            {moveNote && (
                                <p className="flex items-center gap-2 text-md font-semibold text-success-primary" aria-live="polite">
                                    <Check className="size-5" aria-hidden="true" />
                                    {moveNote}
                                </p>
                            )}
                            <MoveList things={things} location={location} moves={moves} selected={ticked} onSelect={setMoving} />
                            <SentList sent={sent} items={itemOf} onUndo={undoSent} />
                            <SampleDataNote className="mt-auto">
                                An exploration. A bottle taken from a box is counted against that box for the week. Where a thing was moved to is shown on this
                                screen only: nothing stores a destination yet.
                            </SampleDataNote>
                        </div>
                    )}
                </main>
            )}

            {/* Step 3: everything in this check, read only, before it goes. */}
            {step === "review" && (
                <main aria-label="Review" className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="bg-primary px-4 pt-4 pb-4">
                        <h2 className="text-display-xs font-semibold">Review</h2>
                        <p className="mt-1 text-md text-secondary">
                            {sum === ""
                                ? "Nothing to send yet. Go back and give a thing its sign."
                                : orderer
                                  ? `Look it over, then send it to ${whoOf(orderer.id)}.`
                                  : "Look it over, then send it."}
                        </p>
                    </div>
                    <div className="flex flex-col gap-4 p-4">
                        {contents}
                        {plainPicks.length > 0 && (
                            <section aria-label="No sign">
                                <h3 className={cx(heading, "mb-2")}>No sign {plainPicks.length}</h3>
                                <ul className={card}>
                                    {plainPicks.map((id) => {
                                        const e = entryOf.get(id);
                                        if (!e) return null;
                                        return (
                                            <li key={id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                                                <ItemThumb item={e.item} size="md" />
                                                <div className="min-w-0 flex-1">
                                                    <p className="line-clamp-2 text-md font-medium text-secondary">{titleOf(e.item)}</p>
                                                    <p className="truncate text-sm text-tertiary">Left off: it counts as fine</p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}
                    </div>
                </main>
            )}

            {/* The receipt: it went, what was in it, who has it now. */}
            {step === "sent" && (
                <main aria-label="Sent" className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="flex flex-col gap-2 bg-primary px-4 pt-6 pb-5" aria-live="polite">
                        <CheckCircle className="size-10 text-fg-success-primary" aria-hidden="true" />
                        <h2 className="text-display-xs font-semibold">Sent</h2>
                        <p className="text-md text-secondary">
                            {sum || "This check"} went to {orderer ? `${whoOf(orderer.id)}, who builds the order` : "whoever builds the order"}.
                        </p>
                        <p className="text-sm text-tertiary">
                            {whoOf(checker)}
                            {sentWhen && ` · ${whenOf(sentWhen)}`}
                        </p>
                    </div>
                    <div className="flex flex-col gap-4 p-4">
                        {contents}
                        <AriaButton
                            onPress={() => {
                                setStep("done");
                                top();
                            }}
                            className={cx(
                                card,
                                "flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 text-left text-md font-semibold outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2",
                            )}
                        >
                            <ShoppingCart01 className="size-5 shrink-0 text-fg-tertiary" aria-hidden="true" />
                            <span className="min-w-0 flex-1">This week’s list</span>
                            <span className={cx(dot, "bg-warning-solid text-ink")}>{flaggedIds.length}</span>
                            <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                        </AriaButton>
                        <p className="text-sm text-tertiary">This is a prototype. Nothing is sent to anyone yet.</p>
                    </div>
                </main>
            )}

            {/* The week's list, with what was just added in it. */}
            {step === "done" && (
                <main aria-label="Flagged this week" className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="bg-primary px-4 pt-4 pb-4">
                        <h2 className="text-display-xs font-semibold">Flagged this week</h2>
                        <p className="mt-1 text-md text-secondary">
                            {flaggedIds.length === 0 ? "Nothing yet." : "This list goes to whoever builds the order."}
                        </p>
                    </div>
                    <div className="flex flex-col gap-4 p-4">
                        {SIGN_ORDER.map((sign) => {
                            const ids = flaggedIds.filter((id) => signOf(id) === sign);
                            if (ids.length === 0) return null;
                            return (
                                <section key={sign} aria-label={SIGN_LABEL[sign]}>
                                    <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
                                        <LevelSign sign={sign} className="h-4 w-3 text-fg-secondary" />
                                        {SIGN_LABEL[sign]}
                                        <span className="font-medium text-tertiary tabular-nums">{ids.length}</span>
                                    </h3>
                                    <ul className={card}>
                                        {ids.map((id) => {
                                            const e = entryOf.get(id);
                                            const f = log.flags[id];
                                            if (!e || !f) return null;
                                            return (
                                                <li key={id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                                                    <ItemThumb item={e.item} size="md" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="line-clamp-2 text-md font-medium">{titleOf(e.item)}</p>
                                                        <p className="truncate text-sm text-tertiary">
                                                            {e.roomLabel} · {whoOf(f.by)} · {whenOf(f.at)}
                                                        </p>
                                                    </div>
                                                    {picks.includes(id) && <span className={cx(dot, "bg-brand-primary text-brand-secondary")}>New</span>}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            );
                        })}
                        <SentList sent={sent} items={itemOf} />
                    </div>
                </main>
            )}

            {/* The foot of the page: what is picked and the way on. */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-secondary bg-primary px-3 pt-2 pb-[calc(0.5rem+var(--safe-bottom))]">
                <div className="mx-auto flex w-full max-w-2xl items-center gap-2">
                    {step === "pick" && (
                        <>
                            {flaggedIds.length > 0 && (
                                <AriaButton
                                    aria-label={`${flaggedIds.length} flagged this week. Open the list`}
                                    onPress={() => {
                                        setStep("done");
                                        top();
                                    }}
                                    className={cx(quietButton, "relative min-h-14 w-14 shrink-0 rounded-2xl px-0")}
                                >
                                    <ShoppingCart01 className="size-6" aria-hidden="true" />
                                    <span className={cx(dot, "absolute top-1.5 right-1.5 bg-warning-solid text-ink")}>{flaggedIds.length}</span>
                                </AriaButton>
                            )}
                            <AriaButton
                                isDisabled={picks.length === 0}
                                onPress={() => {
                                    setStep("status");
                                    top();
                                }}
                                className={cx(
                                    "flex min-h-14 flex-1 cursor-pointer items-center gap-3 rounded-2xl pr-4 pl-5 text-md font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2",
                                    picks.length > 0
                                        ? "bg-primary-solid text-white"
                                        : "cursor-not-allowed bg-secondary font-medium text-tertiary ring-1 ring-secondary ring-inset",
                                )}
                            >
                                <span className="min-w-0 flex-1 truncate text-left tabular-nums">
                                    {picks.length === 0 ? "Tap + on what is low" : `${picks.length} picked`}
                                </span>
                                {picks.length > 0 && (
                                    <>
                                        Next
                                        <ArrowRight className="size-5" aria-hidden="true" />
                                    </>
                                )}
                            </AriaButton>
                        </>
                    )}
                    {step === "status" && (
                        <>
                            <AriaButton
                                onPress={() => {
                                    setStep("pick");
                                    top();
                                }}
                                className={cx(quietButton, "min-h-14 shrink-0 rounded-2xl pl-3")}
                            >
                                <ChevronLeft className="size-5" aria-hidden="true" />
                                Back
                            </AriaButton>
                            {tab === "move" && ticked.length > 0 ? (
                                <AriaButton
                                    onPress={() => setDestOpen(true)}
                                    className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 rounded-2xl bg-primary-solid pr-4 pl-5 text-md font-semibold text-white outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <span className="min-w-0 flex-1 truncate text-left tabular-nums">{ticked.length} to move</span>
                                    Where to
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </AriaButton>
                            ) : (
                                <AriaButton
                                    onPress={() => {
                                        setStep("review");
                                        top();
                                    }}
                                    className={cx(primaryButton, "min-h-14 flex-1 rounded-2xl")}
                                >
                                    Review
                                    {tab === "status" && (
                                        <span className={cx(dot, "bg-primary-solid text-white")}>
                                            {set} of {picks.length}
                                        </span>
                                    )}
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </AriaButton>
                            )}
                        </>
                    )}
                    {step === "review" && (
                        <>
                            <AriaButton
                                onPress={() => {
                                    setStep("status");
                                    top();
                                }}
                                className={cx(quietButton, "min-h-14 shrink-0 rounded-2xl pl-3")}
                            >
                                <ChevronLeft className="size-5" aria-hidden="true" />
                                Back
                            </AriaButton>
                            <AriaButton
                                isDisabled={sum === ""}
                                onPress={() => {
                                    setSentAt(new Date().toISOString());
                                    setStep("sent");
                                    top();
                                }}
                                className={cx(
                                    sum === ""
                                        ? "flex cursor-not-allowed items-center justify-center bg-secondary text-md font-medium text-tertiary ring-1 ring-secondary ring-inset"
                                        : primaryButton,
                                    "min-h-14 flex-1 rounded-2xl",
                                )}
                            >
                                {sum === "" ? (
                                    "Nothing to send"
                                ) : (
                                    <>
                                        <Send01 className="size-5" aria-hidden="true" />
                                        Send
                                    </>
                                )}
                            </AriaButton>
                        </>
                    )}
                    {(step === "done" || step === "sent") && (
                        <>
                            <AriaButton
                                onPress={() => {
                                    setSentAt(null);
                                    setPicks([]);
                                    setSkipped("");
                                    setMoving([]);
                                    setSent([]);
                                    setMoveNote("");
                                    setTab("status");
                                    setStep("pick");
                                    top();
                                }}
                                className={cx(onOrder ? quietButton : primaryButton, "min-h-14 flex-1 rounded-2xl")}
                            >
                                <Plus className="size-5" aria-hidden="true" />
                                Check more
                            </AriaButton>
                            {onOrder && (
                                <AriaButton onPress={onOrder} className={cx(primaryButton, "min-h-14 flex-1 rounded-2xl")}>
                                    <ShoppingCart01 className="size-5" aria-hidden="true" />
                                    Build order
                                </AriaButton>
                            )}
                        </>
                    )}
                </div>
            </div>

            <DestinationSheet
                isOpen={destOpen && step === "status" && ticked.length > 0}
                onClose={() => {
                    setDestOpen(false);
                    setDest(null);
                }}
                rooms={rooms}
                names={[...new Set(tickedSources.map((s) => things.find((t) => t.id === s.itemId)?.item.name ?? ""))]}
                hasBox={tickedSources.some((s) => s.line)}
                value={going}
                onChange={setDest}
                going={plan?.go.length ?? 0}
                staying={[...new Set((plan?.stay ?? []).map((t) => t.item.name))]}
                onMove={doMove}
            />

            {/* The filters, as a sheet. Nothing changes behind it until "Show". */}
            <AriaModalOverlay
                isOpen={draft !== null}
                onOpenChange={(open) => !open && setDraft(null)}
                isDismissable
                className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/70"
            >
                <AriaModal className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-3xl bg-primary font-body text-primary shadow-xl">
                    <AriaDialog aria-label="Filters" className="flex min-h-0 flex-1 flex-col outline-hidden">
                        {draft && (
                            <>
                                <header className="flex items-center justify-between gap-3 border-b border-secondary py-2 pr-2 pl-5">
                                    <h2 className="text-lg font-semibold">Filters</h2>
                                    <AriaButton
                                        aria-label="Close the filters"
                                        onPress={() => setDraft(null)}
                                        className="flex size-11 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                                    >
                                        <XClose className="size-6" aria-hidden="true" />
                                    </AriaButton>
                                </header>
                                <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
                                    <section aria-label="Show only">
                                        <h3 className={heading}>Show only</h3>
                                        <ul className="mt-2 flex flex-col gap-1">
                                            {ONLY.map((o) => (
                                                <li key={o.id}>
                                                    <AriaButton
                                                        aria-pressed={draft[o.id]}
                                                        onPress={() => setDraft({ ...draft, [o.id]: !draft[o.id] })}
                                                        className={cx(
                                                            "-mx-2 flex min-h-14 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                                                            draft[o.id] ? "bg-brand-primary" : "hover:bg-primary_hover",
                                                        )}
                                                    >
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block text-md font-semibold">{o.label}</span>
                                                            <span className="block text-sm text-tertiary">{o.note}</span>
                                                        </span>
                                                        {draft[o.id] && <Check className="size-6 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                                                    </AriaButton>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>

                                    <section aria-label="Room">
                                        <h3 className={heading}>Room</h3>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {[{ id: "all", label: "All" }, ...rooms].map((r) => (
                                                <AriaButton
                                                    key={r.id}
                                                    aria-pressed={draft.room === r.id}
                                                    onPress={() => setDraft({ ...draft, room: r.id, place: "all", brand: "all" })}
                                                    className={cx(chip, draft.room === r.id ? chipOn : chipOff)}
                                                >
                                                    {r.label}
                                                </AriaButton>
                                            ))}
                                        </div>
                                    </section>

                                    {draftRoom && draftRoom.containers.length > 1 && (
                                        <Picker label="Shelf or bin" value={draft.place} onChange={(v) => setDraft({ ...draft, place: v })}>
                                            <option value="all">All of {draftRoom.label}</option>
                                            {draftRoom.containers.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.label}
                                                </option>
                                            ))}
                                        </Picker>
                                    )}

                                    <section aria-label="Kind">
                                        <h3 className={heading}>Kind</h3>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {(["all", "supply", "polish", "tips"] as const).map((k) => (
                                                <AriaButton
                                                    key={k}
                                                    aria-pressed={draft.kind === k}
                                                    onPress={() => setDraft({ ...draft, kind: k })}
                                                    className={cx(chip, draft.kind === k ? chipOn : chipOff)}
                                                >
                                                    {k === "all" ? "All" : KIND_LABEL[k]}
                                                </AriaButton>
                                            ))}
                                        </div>
                                    </section>

                                    <Picker label="Brand" value={draft.brand} onChange={(v) => setDraft({ ...draft, brand: v })}>
                                        <option value="all">All brands</option>
                                        {draftBrands.map((b) => (
                                            <option key={b} value={b}>
                                                {b}
                                            </option>
                                        ))}
                                    </Picker>
                                </div>
                                <footer className="grid grid-cols-2 gap-2 border-t border-secondary px-4 pt-3 pb-[calc(0.75rem+var(--safe-bottom))]">
                                    <AriaButton onPress={() => setDraft(NO_FILTERS)} className={cx(quietButton, "min-h-14 rounded-2xl")}>
                                        Reset
                                    </AriaButton>
                                    <AriaButton
                                        onPress={() => {
                                            change(draft);
                                            setDraft(null);
                                        }}
                                        className={cx(primaryButton, "min-h-14 rounded-2xl tabular-nums")}
                                    >
                                        Show {draftCount.toLocaleString("en-US")}
                                    </AriaButton>
                                </footer>
                            </>
                        )}
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>

            {user && !onMenu && (
                <AppMenu
                    isOpen={menu}
                    onClose={() => setMenu(false)}
                    user={user}
                    place={place?.name ?? ""}
                    people={people}
                    onSwitch={setChecker}
                    current={scan.open ? "scan" : step === "done" ? "flagged" : "rooms"}
                    flagged={flaggedIds.length}
                    onGo={(to) => {
                        if (to === "scan") setScan({ open: true });
                        else {
                            setStep(to === "flagged" ? "done" : "pick");
                            top();
                        }
                    }}
                />
            )}

            {/* The scanner: a code that is read adds its thing to what is picked. */}
            <AriaModalOverlay
                isOpen={scan.open}
                onOpenChange={(open) => !open && setScan({ open: false })}
                isDismissable
                className="fixed inset-0 z-50 flex bg-overlay/70 lg:items-center lg:justify-center lg:p-6"
            >
                <AriaModal className="flex size-full flex-col bg-secondary font-body text-primary lg:h-auto lg:max-h-full lg:max-w-md lg:overflow-hidden lg:rounded-2xl lg:shadow-xl">
                    <AriaDialog aria-label="Scan" className="flex min-h-0 flex-1 flex-col overflow-y-auto outline-hidden">
                        <header className="flex items-center justify-between gap-3 bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-2 pb-2 pl-4">
                            <h2 className="text-lg font-semibold">Scan to add</h2>
                            <AriaButton
                                aria-label="Close the scanner"
                                onPress={() => setScan({ open: false })}
                                className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                            >
                                <XClose className="size-6" aria-hidden="true" />
                            </AriaButton>
                        </header>
                        <BarcodeScanner
                            onDetect={onScan}
                            paused={Boolean(scan.added)}
                            simulate={{ codes: DEMO_CODES, label: (code) => describeCode(code, location) }}
                            hint="Point at the barcode on a bottle or box, or at a shelf label"
                            className="shrink-0"
                        />
                        <div className="flex flex-col gap-3 p-4 pb-[calc(1rem+var(--safe-bottom))]" aria-live="polite">
                            {!scan.added && !scan.note && <p className="text-md text-secondary">A thing that is read is added to what you picked.</p>}
                            {scan.note && <p className={cx(card, "px-4 py-3 text-md text-secondary")}>{scan.note}</p>}
                            {scan.added && entryOf.get(scan.added) && (
                                <>
                                    <div className={cx(card, "flex items-center gap-3 px-4 py-3")}>
                                        <ItemThumb item={entryOf.get(scan.added)!.item} size="md" />
                                        <div className="min-w-0 flex-1">
                                            <p className="line-clamp-2 text-md font-medium">{titleOf(entryOf.get(scan.added)!.item)}</p>
                                            <p className="text-sm font-semibold text-success-primary">Added · {picks.length} picked</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <AriaButton onPress={() => setScan({ open: true })} className={quietButton}>
                                            <Scan className="size-5" aria-hidden="true" />
                                            Scan another
                                        </AriaButton>
                                        <AriaButton onPress={() => setScan({ open: false })} className={primaryButton}>
                                            <Check className="size-5" aria-hidden="true" />
                                            Done
                                        </AriaButton>
                                    </div>
                                </>
                            )}
                        </div>
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>
        </div>
    );
};
