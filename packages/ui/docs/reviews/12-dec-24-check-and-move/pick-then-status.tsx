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
    PackageCheck,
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
import { FILL_SOURCE_LABEL, useWeeklyLog, weekOf, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { Fill, FillResult, FillSource, Flag, FlagLevel, WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { Segmented, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { ListField, ListPage, TYPES, plain, typeOf } from "./list-page";
import { DestinationSheet, MoveList, SentList, destinationLabel, heading, planMove, sourcesOf } from "./move-parts";
import type { Destination, MoveThing, Sent, Source } from "./move-parts";
import { LevelSign, QuietRowCheckOnly, RemoveButton, SIGNS, SIGN_LABEL, SignName, boxLinesOf, recordBoxMove, signOn, takeBackBoxMove } from "./quiet-row";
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
 * 3. Review. Everything picked: the sign each thing was given, what was left with no sign, and what was
 *    moved. "Send" is here and nowhere else.
 * 4. The receipt: that it was sent, what was in it, who it went to and when. The week's list is one tap away.
 *
 * Anything picked can be taken off again, in step 2 and in the review: the cross on its row, or "Clear all".
 * A sign given in this check goes with it; a sign somebody gave earlier in the week stays. One tap on
 * "Undo" brings it back.
 *
 * Whoever may refill has a third side in step 2, "Refill": where the stock came from (spare stock or a
 * delivery), then "Filled" or "None left" for each thing. It is the restock job's answer, given on the
 * same visit. The list can also be narrowed to the things that carry a sign this week.
 *
 * A sign is still written to the week as it is tapped, so nothing is lost when the phone is put down.
 * "Send" is the moment the person who orders is told. Nothing is sent to anyone in this exploration.
 */

/** Everything that narrows the list, apart from the words typed. */
export interface PickFilters {
    /** A room: its area name in the data, "all", or "waiting" (flagged colors with a spare in a box, for whoever only moves). */
    room: string;
    /** A storage place of that room: its id, or "all". */
    place: string;
    kind: "all" | ItemKind;
    /** A brand, or a polish line, as it is shown beside the name. */
    brand: string;
    /** The type of beauty product, when a brand was chosen under one: "DND" under "Nail care". */
    type: string;
    /** Only what the last count had as low or out. */
    lowLast: boolean;
    /** Only colors with spare bottles in a back-stock box. */
    spares: boolean;
    /** Leave out what is already flagged this week. */
    unflagged: boolean;
    /** Only what carries this sign this week. "any" is everything with a sign, the worst first. */
    sign: "all" | "any" | Sign;
}
const NO_FILTERS: PickFilters = {
    room: "all",
    place: "all",
    kind: "all",
    brand: "all",
    type: "all",
    lowLast: false,
    spares: false,
    unflagged: false,
    sign: "all",
};

const KIND_LABEL: Record<ItemKind, string> = { supply: "Supplies", polish: "Polish", tips: "Tips" };
const ONLY: { id: "lowLast" | "spares" | "unflagged"; label: string; note: string }[] = [
    { id: "lowLast", label: "Low at the last count", note: "What the last count had as low or out" },
    { id: "unflagged", label: "Not flagged yet", note: "Leave out what is already on this week’s list" },
    { id: "spares", label: "Has spares in a box", note: "Colors with bottles in a back-stock box" },
];
const SIGN_ORDER: Sign[] = ["missing", "out", "low", "half"];
/** The sides of step 2. */
export type Side = "status" | "move" | "fill";
/** The sides a person gets, in the order they are shown. The first is the one step 2 opens on. */
export const sidesFor = ({ canFlag = true, canMove = true, canFill = false }: { canFlag?: boolean; canMove?: boolean; canFill?: boolean }): Side[] => [
    ...(canFlag ? ["status" as const] : []),
    ...(canMove ? ["move" as const] : []),
    ...(canFill ? ["fill" as const] : []),
];
export type CheckStep = "pick" | "status" | "review" | "sent" | "done";
/** Where the person is in the check: enough for a link to open the same screen again. */
export interface CheckView {
    step: CheckStep;
    side: Side;
    picks: string[];
}
const SIDE_LABEL: Record<Side, string> = { status: "Status", move: "Move", fill: "Refill" };
const PAGE = 40;

interface Entry {
    id: string;
    item: Item;
    room: string;
    roomLabel: string;
    place: string;
    placeLabel: string;
    brand: string;
    type: string;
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
    /** With the filter sheet, open one of its long lists. */
    initialList?: "brand" | "place";
    /** Things already picked: their ids. */
    initialPicks?: string[];
    /** Open on this step. */
    initialStep?: CheckStep;
    /** In step 2, open on this side of the switch. */
    initialTab?: Side;
    /** On the "Refill" side, where the stock is coming from when the page opens. */
    initialFrom?: FillSource;
    /** In step 2, things already ticked for moving: their ids. */
    initialMoving?: string[];
    /** Open with the destination sheet showing. */
    initialDestination?: boolean;
    /** Open with the menu showing. */
    initialMenu?: boolean;
    /** The person holds the move job: step 2 gets its "Move" side. */
    canMove?: boolean;
    /** The person holds the check job. Without it there are no signs: step 2 is the "Move" side alone. */
    canFlag?: boolean;
    /** The person may refill: step 2 gets its "Refill" side. Off unless asked for. */
    canFill?: boolean;
    /** Things already moved on this visit. */
    initialSent?: Sent[];
    /** The person builds the order: the week's list leads on to it. */
    onOrder?: () => void;
    /** Shown inside the phone app, which has its own menu and its own person. */
    onMenu?: () => void;
    /** Told where the person is each time it changes, for a page that keeps it in its address (a deep link). */
    onView?: (view: CheckView) => void;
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
    initialList,
    initialPicks = [],
    initialStep = "pick",
    initialTab = "status",
    initialMoving = [],
    initialDestination = false,
    initialMenu = false,
    canMove = true,
    canFlag = true,
    canFill = false,
    initialFrom = "spares",
    initialSent = [],
    onOrder,
    onMenu,
    onView,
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
                        type: typeOf(l.item),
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
    // Until a filter is touched, whoever only moves stock sees what is waiting for a bottle, when something is.
    const waits = (id: string) => Boolean(log.flags[id]) && !log.fills?.[id] && boxLinesOf(location, id).length > 0;
    const waiting = canFlag ? 0 : entries.filter((e) => waits(e.id)).length;
    const [chosen, setFilters] = useState<PickFilters | null>(initialFilters ? { ...NO_FILTERS, ...initialFilters } : null);
    const filters = chosen ?? (waiting > 0 ? { ...NO_FILTERS, room: "waiting" } : NO_FILTERS);
    const [draft, setDraft] = useState<PickFilters | null>(initialSheet ? { ...NO_FILTERS, ...initialFilters } : null);
    const [query, setQuery] = useState(initialQuery ?? "");
    const [searching, setSearching] = useState(initialQuery !== undefined);
    const [picks, setPicks] = useState<string[]>(initialPicks);
    const [shown, setShown] = useState(PAGE);
    const [scan, setScan] = useState<{ open: boolean; note?: string; added?: string }>({ open: false });
    // A long choice in the filter sheet opens as a page of its own.
    const [choosing, setChoosing] = useState<"brand" | "place" | null>(null);
    const [skipped, setSkipped] = useState("");
    const [menu, setMenu] = useState(initialMenu);
    // Step 2 has a side for each thing the person may do. Moving has its own ticks, one destination, and a list of what went.
    const sides = sidesFor({ canFlag, canMove, canFill });
    const firstSide: Side = sides[0] ?? "status";
    const [tab, setTab] = useState<Side>(sides.includes(initialTab) ? initialTab : firstSide);
    // Asked once for the visit, not once a thing: a refill usually comes from one place.
    const [from, setFrom] = useState<FillSource>(initialFrom);
    const [moving, setMoving] = useState<string[] | null>(null);
    const [dest, setDest] = useState<Destination | null>(null);
    const [destOpen, setDestOpen] = useState(initialDestination);
    const [sent, setSent] = useState<Sent[]>(initialSent);
    const [moveNote, setMoveNote] = useState("");
    // When this check was sent. A story that opens on the receipt has no tap to take the time from.
    const [sentAt, setSentAt] = useState<string | null>(null);
    // What the week said about a thing before this check gave it a sign, so taking the thing off puts that back.
    const [before, setBefore] = useState<Record<string, { flag?: Flag; fill?: Fill }>>(() =>
        Object.fromEntries(initialPicks.filter((id) => initialLog?.flags[id]?.by === initialChecker).map((id) => [id, {}])),
    );
    // The last thing (or things) taken off, for "Undo".
    const [off, setOff] = useState<{ name: string; put: () => void } | null>(null);
    const serial = useRef(0);
    const user = people.find((u) => u.id === checker) ?? users.find((u) => u.id === checker) ?? people[0];
    const fieldRef = useRef<HTMLInputElement>(null);
    const chips = useRef<HTMLDivElement>(null);
    const openMenu = onMenu ?? (() => setMenu(true));
    const top = () => window.scrollTo({ top: 0 });
    const weekLabel = new Date(`${weekStart}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const typed = useMemo(() => (query.trim() ? new Set(findTyped(rows, byId, query, 400).map((r) => r.item.id)) : null), [rows, byId, query]);
    const signOf = (id: string): Sign | undefined => (log.flags[id] ? (log.flags[id]?.missing ? "missing" : log.flags[id]?.level) : undefined);
    const passes = (e: Entry, f: PickFilters) =>
        (f.sign === "all" || (f.sign === "any" ? Boolean(signOf(e.id)) : signOf(e.id) === f.sign)) &&
        (f.room === "all" || (f.room === "waiting" ? waits(e.id) : e.room === f.room)) &&
        (f.place === "all" || e.place === f.place) &&
        (f.kind === "all" || e.item.kind === f.kind) &&
        (f.brand === "all" || e.brand === f.brand) &&
        (f.type === "all" || e.type === f.type) &&
        (!f.lowLast || e.low) &&
        (!f.unflagged || !log.flags[e.id]) &&
        (!f.spares || boxLinesOf(location, e.id).length > 0);
    const matching = entries.filter((e) => passes(e, filters) && (!typed || typed.has(e.id)));
    // Everything with a sign is listed by how bad it is: can't find and out first, half last.
    const worst = (id: string) => SIGN_ORDER.indexOf(signOf(id) as Sign);
    const found = filters.sign === "any" ? [...matching].sort((a, b) => worst(a.id) - worst(b.id)) : matching;
    const extra = [
        filters.place !== "all",
        filters.kind !== "all",
        filters.brand !== "all",
        filters.sign !== "all",
        filters.lowLast,
        filters.spares,
        filters.unflagged,
    ].filter(Boolean).length;
    const said = [
        filters.place !== "all" && entries.find((e) => e.place === filters.place)?.placeLabel,
        filters.kind !== "all" && KIND_LABEL[filters.kind],
        filters.brand !== "all" && filters.brand,
        filters.type !== "all" && filters.type,
        filters.sign !== "all" && (filters.sign === "any" ? "Has a sign" : SIGN_LABEL[filters.sign]),
        ...ONLY.filter((o) => filters[o.id]).map((o) => o.label),
    ].filter(Boolean);

    const flaggedIds = Object.keys(log.flags);
    const isMoved = (id: string) => sent.some((s) => s.itemId === id);
    const flaggedPicks = canFlag ? picks.filter((id) => log.flags[id] && entryOf.has(id)) : [];
    // What has a refill answer: "Filled", or "None left".
    const filledPicks = canFill ? picks.filter((id) => log.fills?.[id] && entryOf.has(id)) : [];
    // Picked, and nothing came of it: no sign, not moved, not refilled.
    const plainPicks = picks.filter((id) => entryOf.has(id) && !isMoved(id) && !flaggedPicks.includes(id) && !filledPicks.includes(id));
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
    // Whoever only moves picked these to move them, so they start ticked, all but what has gone already.
    const ticked = moving ?? (canFlag ? initialMoving : picks.filter((id) => !isMoved(id))).flatMap((id) => firstOpen(id) ?? []);
    const toMove = canFlag ? things : things.filter((t) => !isMoved(t.id));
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
        // Taken off the picks in the meantime: a thing that is not moved after all is a pick again, so it does not vanish.
        setPicks((now) => (now.includes(s.itemId) ? now : [...now, s.itemId]));
    };

    /** Give a thing its sign, keeping what the week said about it before. */
    const sign = (id: string, level: FlagLevel | undefined, missing?: boolean) => {
        setBefore((now) => (id in now ? now : { ...now, [id]: { flag: log.flags[id], fill: log.fills?.[id] } }));
        flag(id, level, checker, missing);
    };
    /** Say a thing was refilled, or that there was none left to put out. No answer takes it back. */
    const refill = (id: string, result: FillResult | undefined) => {
        setBefore((now) => (id in now ? now : { ...now, [id]: { flag: log.flags[id], fill: log.fills?.[id] } }));
        week.fill(id, result, checker, from);
    };
    /** Take things off this check: the picks, their ticks, and the signs given on this visit. What was moved stays moved, with its own "Undo". */
    const takeOff = (ids: string[]) => {
        const flags = { ...log.flags };
        const fills = { ...log.fills };
        for (const id of ids) {
            const was = before[id];
            if (!was) continue;
            if (was.flag) flags[id] = was.flag;
            else delete flags[id];
            if (was.fill) fills[id] = was.fill;
            else delete fills[id];
        }
        const signed = ids.filter((id) => id in before);
        const old = { picks, moving, before, step, flags: log.flags, fills: log.fills };
        if (signed.length > 0) week.replace({ ...log, flags, fills });
        setBefore((now) => Object.fromEntries(Object.entries(now).filter(([id]) => !ids.includes(id))));
        const left = picks.filter((id) => !ids.includes(id));
        setPicks(left);
        if (moving) setMoving(moving.filter((key) => !allSources.some((s) => s.key === key && ids.includes(s.itemId))));
        setSkipped("");
        // Nothing left to look at: back to the list.
        const emptied = left.length === 0 && sent.length === 0;
        if (emptied) {
            setStep("pick");
            top();
        }
        setOff({
            name: ids.length === 1 ? (entryOf.get(ids[0] ?? "")?.item.name ?? "1 thing") : `${ids.length} things`,
            put: () => {
                if (signed.length > 0) week.replace({ ...log, flags: old.flags, fills: old.fills });
                setPicks(old.picks);
                setMoving(old.moving);
                setBefore(old.before);
                if (emptied) setStep(old.step);
                setOff(null);
            },
        });
    };

    const change = (next: PickFilters) => {
        setFilters(next);
        setShown(PAGE);
    };
    const toggle = (id: string) => {
        if (picks.includes(id) && id in before) return takeOff([id]);
        setPicks((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
        // Ticks follow the picks again, so a thing added on a second trip to the list is ticked as well.
        if (!canFlag) setMoving(null);
        setOff(null);
    };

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
    useEffect(() => {
        onView?.({ step, side: tab, picks });
    }, [onView, step, tab, picks]);
    // A story that opens on one of the lists waits a moment: two layers opened at once leave the one on top deaf to taps.
    useEffect(() => {
        if (!initialList) return;
        const timer = window.setTimeout(() => setChoosing(initialList), 100);
        return () => window.clearTimeout(timer);
    }, [initialList]);
    useEffect(() => {
        if (!off) return;
        const timer = window.setTimeout(() => setOff(null), 8000);
        return () => window.clearTimeout(timer);
    }, [off]);

    const onScan = (code: string) => {
        const result = lookupCode(code, location);
        if (result.kind === "item") {
            if (!entryOf.has(result.item.id))
                return setScan({ open: true, note: `${result.item.name} is not kept at ${place?.shortName ?? "this location"}.` });
            setPicks((now) => (now.includes(result.item.id) ? now : [...now, result.item.id]));
            if (!canFlag) setMoving(null);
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
    const setAll = (all: Sign) => {
        if (all === allSign) {
            for (const id of picks) sign(id, undefined);
            setSkipped("");
            return;
        }
        let left = 0;
        for (const id of picks) {
            const item = entryOf.get(id)?.item;
            if (!item) continue;
            if (all === "half" && item.kind === "polish") left += 1;
            else if (all === "missing") sign(id, "out", true);
            else sign(id, all as FlagLevel);
        }
        setSkipped(left ? `Half skipped ${left} ${left === 1 ? "color" : "colors"}: a bottle is there or it is not.` : "");
    };

    const draftCount = draft ? entries.filter((e) => passes(e, draft) && (!typed || typed.has(e.id))).length : 0;
    const draftRoom = draft ? rooms.find((r) => r.id === draft.room) : undefined;
    // The brands that would leave something in the list, with everything else on the sheet as it stands: by letter, and by type of product.
    const brandList = (() => {
        const rest = draft ? entries.filter((e) => passes(e, { ...draft, brand: "all", type: "all" }) && (!typed || typed.has(e.id))) : [];
        const count = new Map<string, number>();
        const add = (key: string) => count.set(key, (count.get(key) ?? 0) + 1);
        for (const e of rest) {
            if (!e.brand) continue;
            add(e.brand);
            add(`${e.brand}|${e.type}`);
        }
        const names = [...new Set(rest.map((e) => e.brand))].filter(Boolean).sort((a, b) => plain(a).localeCompare(plain(b)));
        const letters = [...new Set(names.map((n) => plain(n).charAt(0).toUpperCase()))];
        return {
            all: { id: "all", label: "All brands", count: rest.length },
            views: [
                {
                    id: "letter",
                    label: "A to Z",
                    groups: letters.map((letter) => ({
                        label: letter,
                        options: names.filter((n) => plain(n).charAt(0).toUpperCase() === letter).map((n) => ({ id: n, label: n, count: count.get(n) ?? 0 })),
                    })),
                },
                {
                    id: "type",
                    label: "Product type",
                    groups: TYPES.map((type) => ({
                        label: type,
                        options: names
                            .filter((n) => count.has(`${n}|${type}`))
                            .map((n) => ({ id: `${n}|${type}`, label: n, count: count.get(`${n}|${type}`) ?? 0 })),
                    })).filter((g) => g.options.length > 0),
                },
            ],
        };
    })();
    const placeCount = (room: string, id: string) =>
        draft ? entries.filter((e) => passes(e, { ...draft, room, place: id }) && (!typed || typed.has(e.id))).length : 0;

    const itemOf = useMemo(() => new Map(entries.map((e) => [e.id, e.item])), [entries]);
    const refilled = filledPicks.filter((id) => log.fills?.[id]?.result === "filled").length;
    const noneLeft = filledPicks.length - refilled;
    const parts = [
        set > 0 && `${set} flagged`,
        sent.length > 0 && `${sent.length} moved`,
        refilled > 0 && `${refilled} refilled`,
        noneLeft > 0 && `${noneLeft} with none left`,
    ].filter((part): part is string => Boolean(part));
    const sum = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : (parts[0] ?? "");
    // What this check holds: the review shows it before it goes, with a way to take each thing off, and the receipt after, read only.
    const contents = (open: boolean) => (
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
                                    {open && <RemoveButton name={e.item.name} onPress={() => takeOff([id])} />}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
            <SentList sent={sent} items={itemOf} onUndo={open ? undoSent : undefined} />
            {filledPicks.length > 0 && (
                <section aria-label="Refilled">
                    <h3 className={cx(heading, "mb-2")}>Refilled {filledPicks.length}</h3>
                    <ul className={card}>
                        {filledPicks.map((id) => {
                            const e = entryOf.get(id);
                            const fill = log.fills?.[id];
                            if (!e || !fill) return null;
                            return (
                                <li key={id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                                    <ItemThumb item={e.item} size="md" />
                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-md font-medium">{titleOf(e.item)}</p>
                                        <p className="truncate text-sm text-tertiary">
                                            {fill.result === "filled" ? `Filled from ${FILL_SOURCE_LABEL[fill.from ?? "spares"]}` : "None left to put out"}
                                        </p>
                                    </div>
                                    {open && (
                                        <AriaButton
                                            aria-label={`Undo the refill of ${e.item.name}`}
                                            onPress={() => refill(id, undefined)}
                                            className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                        >
                                            Undo
                                        </AriaButton>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
        </>
    );
    // What "Clear all" takes off: everything picked, except what has moved already, which has its own "Undo".
    const loose = picks.filter((id) => !isMoved(id) || flaggedPicks.includes(id));
    const clearAll = (
        <AriaButton
            onPress={() => takeOff(loose)}
            className="-my-3 flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
        >
            Clear all
        </AriaButton>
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
                    <h1 className="truncate text-lg font-semibold">{!canFlag ? "Move stock" : canMove ? "Check and move" : "Check"}</h1>
                    <p className="truncate text-sm text-tertiary">
                        {place?.shortName} · week of {weekLabel}
                    </p>
                </div>
                {user && (
                    <AriaButton
                        aria-label={`${canFlag ? "Checking" : "Moving"} as ${user.name}. Open the menu`}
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
                                            filters.room === "all" || filters.room === "waiting"
                                                ? "Name or code"
                                                : `In ${rooms.find((r) => r.id === filters.room)?.label ?? "this room"}`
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
                                {(waiting > 0 || filters.room === "waiting") && (
                                    <AriaButton
                                        onPress={() => change({ ...NO_FILTERS, room: "waiting" })}
                                        aria-current={filters.room === "waiting" ? "true" : undefined}
                                        className={cx(chip, filters.room === "waiting" ? chipOn : chipOff)}
                                    >
                                        Waiting
                                        <span
                                            className={cx(dot, filters.room === "waiting" ? "bg-primary text-brand-secondary" : "bg-quaternary text-secondary")}
                                        >
                                            {waiting}
                                        </span>
                                    </AriaButton>
                                )}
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
                                            onPress={() => change({ ...filters, room: r.id, place: "all", brand: "all", type: "all" })}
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
                            {filters.room === "waiting" && " · low on the wall, spare in a box"}
                            {said.length > 0 && ` · ${said.join(" · ")}`}
                        </p>
                        {(extra > 0 || (filters.room !== "all" && filters.room !== "waiting")) && (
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
                                {filters.room === "waiting" && !typed
                                    ? "Nothing is waiting. Tap “All” to find something else to move."
                                    : "Nothing matches. Try fewer letters, another room, or take a filter off."}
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
                                                        {[filters.room === "all" || filters.room === "waiting" ? e.roomLabel : e.brand, e.placeLabel]
                                                            .filter(Boolean)
                                                            .join(" · ")}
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
                        {sides.length > 1 ? (
                            <div
                                role="group"
                                aria-label="What to do with these"
                                className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-secondary p-1 ring-1 ring-secondary ring-inset"
                            >
                                {sides.map((t) => {
                                    const on = tab === t;
                                    const count =
                                        t === "status"
                                            ? sides.length > 2
                                                ? set || ""
                                                : `${set} of ${picks.length}`
                                            : t === "move"
                                              ? sent.filter((x) => x.result === "moved").length || ""
                                              : filledPicks.length || "";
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
                                            {t === "move" && sides.length < 3 && <SwitchHorizontal01 className="size-5" aria-hidden="true" />}
                                            {SIDE_LABEL[t]}
                                            {count !== "" && (
                                                <span className={cx(dot, on ? "bg-primary-solid text-white" : "bg-quaternary text-secondary")}>{count}</span>
                                            )}
                                        </AriaButton>
                                    );
                                })}
                            </div>
                        ) : (
                            <h2 className="text-display-xs font-semibold">
                                {firstSide === "status" ? "How is each one?" : firstSide === "move" ? "Where is it going?" : "What did you refill?"}
                            </h2>
                        )}
                        {tab === "fill" && <p className="text-md text-secondary">Say where the stock came from, then what you filled.</p>}
                        {tab === "move" && (
                            <p className="text-md text-secondary">
                                {toMove.length > 0
                                    ? "Tick what you are moving, then say where it goes."
                                    : "Everything you picked has moved. Look it over next."}
                            </p>
                        )}
                    </div>
                    {tab === "status" && (
                        <div className="flex flex-col gap-4 p-4">
                            {picks.length > 1 && (
                                <section aria-label="The same for all" className="-mb-2 flex flex-col gap-2">
                                    <div className="flex items-center justify-between gap-3">
                                        <h3 className={heading}>The same for all {picks.length}</h3>
                                        {clearAll}
                                    </div>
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
                                            onFlag={(level, missing) => sign(id, level, missing)}
                                            onRemove={() => takeOff([id])}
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
                            {toMove.length > 0 && (
                                <section aria-label="Picked">
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <h3 className={heading}>Picked {toMove.length}</h3>
                                        {toMove.length > 1 && clearAll}
                                    </div>
                                    <MoveList
                                        things={toMove}
                                        location={location}
                                        moves={moves}
                                        selected={ticked}
                                        onSelect={setMoving}
                                        onRemove={(id) => takeOff([id])}
                                    />
                                </section>
                            )}
                            <SentList sent={sent} items={itemOf} onUndo={undoSent} />
                            <SampleDataNote className="mt-auto">
                                An exploration. A bottle taken from a box is counted against that box for the week. Where a thing was moved to is shown on this
                                screen only: nothing stores a destination yet.
                            </SampleDataNote>
                        </div>
                    )}
                    {tab === "fill" && (
                        <div className="flex flex-1 flex-col gap-4 p-4">
                            <Segmented
                                label="Filling from"
                                value={from}
                                onChange={setFrom}
                                options={[
                                    { id: "spares", label: "Spare stock" },
                                    { id: "delivery", label: "A delivery" },
                                ]}
                            />
                            <section aria-label="Picked">
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <h3 className={heading}>Picked {picks.length}</h3>
                                    {picks.length > 1 && clearAll}
                                </div>
                                <ul className={card}>
                                    {picks.map((id) => {
                                        const e = entryOf.get(id);
                                        if (!e) return null;
                                        const fill = log.fills?.[id];
                                        const has = signOf(id);
                                        return (
                                            <li key={id} className="flex flex-col gap-2.5 border-b border-secondary px-4 py-3 last:border-b-0">
                                                <div className="flex items-center gap-3">
                                                    <ItemThumb item={e.item} size="md" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="line-clamp-2 text-md font-medium">{titleOf(e.item)}</p>
                                                        <p className="truncate text-sm text-tertiary">
                                                            {has ? `${SIGN_LABEL[has]} · ` : ""}
                                                            {e.roomLabel} · {e.placeLabel}
                                                        </p>
                                                    </div>
                                                    <RemoveButton name={e.item.name} onPress={() => takeOff([id])} />
                                                </div>
                                                {fill ? (
                                                    <div className="flex items-center gap-2">
                                                        <p
                                                            className={cx(
                                                                "flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold",
                                                                fill.result === "filled" ? "text-success-primary" : "text-secondary",
                                                            )}
                                                        >
                                                            {fill.result === "filled" && <Check className="size-5 shrink-0" aria-hidden="true" />}
                                                            <span className="min-w-0">
                                                                {fill.result === "filled"
                                                                    ? `Filled from ${FILL_SOURCE_LABEL[fill.from ?? "spares"]}`
                                                                    : "None left to put out"}
                                                                <span className="font-medium text-tertiary">
                                                                    {" "}
                                                                    · {whoOf(fill.by)} · {whenOf(fill.at)}
                                                                </span>
                                                            </span>
                                                        </p>
                                                        <AriaButton
                                                            aria-label={`Undo the refill of ${e.item.name}`}
                                                            onPress={() => refill(id, undefined)}
                                                            className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                                        >
                                                            Undo
                                                        </AriaButton>
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <AriaButton
                                                            aria-label={`Filled ${e.item.name}`}
                                                            onPress={() => refill(id, "filled")}
                                                            className={cx(primaryButton, "min-h-11 px-2")}
                                                        >
                                                            <PackageCheck className="size-5" aria-hidden="true" />
                                                            Filled
                                                        </AriaButton>
                                                        <AriaButton
                                                            aria-label={`None left of ${e.item.name}`}
                                                            onPress={() => refill(id, "none")}
                                                            className={cx(quietButton, "min-h-11 px-2")}
                                                        >
                                                            None left
                                                        </AriaButton>
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                            <p className="text-sm text-tertiary">
                                Filled from a delivery, a thing comes off the order. Filled from spare stock, it stays on for whoever orders to decide.
                            </p>
                        </div>
                    )}
                </main>
            )}

            {/* Step 3: everything in this check before it goes. Anything can still be taken off. */}
            {step === "review" && (
                <main aria-label="Review" className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="bg-primary px-4 pt-4 pb-4">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-display-xs font-semibold">Review</h2>
                            {loose.length > 1 && clearAll}
                        </div>
                        <p className="mt-1 text-md text-secondary">
                            {sum === ""
                                ? canFlag
                                    ? "Nothing to send yet. Go back and give a thing its sign."
                                    : "Nothing has moved yet. Go back and say where it goes."
                                : orderer
                                  ? `Look it over, then send it to ${whoOf(orderer.id)}.`
                                  : "Look it over, then send it."}
                        </p>
                    </div>
                    <div className="flex flex-col gap-4 p-4">
                        {contents(true)}
                        {plainPicks.length > 0 && (
                            <section aria-label={canFlag ? "Nothing said" : "Not moved"}>
                                <h3 className={cx(heading, "mb-2")}>
                                    {canFlag ? "Nothing said" : "Not moved"} {plainPicks.length}
                                </h3>
                                <ul className={card}>
                                    {plainPicks.map((id) => {
                                        const e = entryOf.get(id);
                                        if (!e) return null;
                                        return (
                                            <li key={id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                                                <ItemThumb item={e.item} size="md" />
                                                <div className="min-w-0 flex-1">
                                                    <p className="line-clamp-2 text-md font-medium text-secondary">{titleOf(e.item)}</p>
                                                    <p className="truncate text-sm text-tertiary">
                                                        {canFlag ? "Left off: it counts as fine" : "Still where it was"}
                                                    </p>
                                                </div>
                                                <RemoveButton name={e.item.name} onPress={() => takeOff([id])} />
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
                        {contents(false)}
                        {canFlag && (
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
                        )}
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
                {off && (step === "pick" || step === "status" || step === "review") && (
                    <div
                        role="status"
                        className="absolute inset-x-3 bottom-full mx-auto mb-2 flex max-w-2xl items-center gap-3 rounded-2xl bg-primary-solid py-1 pr-1 pl-4 text-white shadow-lg"
                    >
                        <p className="min-w-0 flex-1 truncate text-sm font-medium">Took off {off.name}</p>
                        <AriaButton
                            onPress={off.put}
                            className="min-h-11 shrink-0 cursor-pointer rounded-xl px-4 text-sm font-semibold outline-focus-ring focus-visible:outline-2"
                        >
                            Undo
                        </AriaButton>
                    </div>
                )}
                <div className="mx-auto flex w-full max-w-2xl items-center gap-2">
                    {step === "pick" && (
                        <>
                            {canFlag && flaggedIds.length > 0 && (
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
                                    setOff(null);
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
                                    {picks.length === 0 ? (canFlag ? "Tap + on what is low" : "Tap + on what to move") : `${picks.length} picked`}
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
                                    setOff(null);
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
                                    setMoving(null);
                                    setSent([]);
                                    setBefore({});
                                    setMoveNote("");
                                    setTab(firstSide);
                                    setStep("pick");
                                    top();
                                }}
                                className={cx(onOrder ? quietButton : primaryButton, "min-h-14 flex-1 rounded-2xl")}
                            >
                                <Plus className="size-5" aria-hidden="true" />
                                {canFlag ? "Check more" : "Move more"}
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
                                            {ONLY.filter((o) => canFlag || o.id !== "unflagged").map((o) => (
                                                <li key={o.id}>
                                                    <AriaButton
                                                        aria-pressed={draft[o.id]}
                                                        onPress={() =>
                                                            setDraft({
                                                                ...draft,
                                                                [o.id]: !draft[o.id],
                                                                ...(o.id === "unflagged" && !draft.unflagged ? { sign: "all" } : {}),
                                                            })
                                                        }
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

                                    {canFlag && (
                                        <section aria-label="Status">
                                            <h3 className={heading}>Status this week</h3>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {(["all", "any", ...SIGN_ORDER] as const).map((sign) => (
                                                    <AriaButton
                                                        key={sign}
                                                        aria-pressed={draft.sign === sign}
                                                        onPress={() => setDraft({ ...draft, sign, ...(sign !== "all" ? { unflagged: false } : {}) })}
                                                        className={cx(chip, draft.sign === sign ? chipOn : chipOff)}
                                                    >
                                                        {sign !== "all" && sign !== "any" && <LevelSign sign={sign} className="h-4 w-3" />}
                                                        {sign === "all" ? "All" : sign === "any" ? "Has a sign" : SIGN_LABEL[sign]}
                                                    </AriaButton>
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    <section aria-label="Room">
                                        <h3 className={heading}>Room</h3>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {[...(waiting > 0 ? [{ id: "waiting", label: "Waiting" }] : []), { id: "all", label: "All" }, ...rooms].map((r) => (
                                                <AriaButton
                                                    key={r.id}
                                                    aria-pressed={draft.room === r.id}
                                                    onPress={() => setDraft({ ...draft, room: r.id, place: "all", brand: "all", type: "all" })}
                                                    className={cx(chip, draft.room === r.id ? chipOn : chipOff)}
                                                >
                                                    {r.label}
                                                </AriaButton>
                                            ))}
                                        </div>
                                    </section>

                                    {draftRoom && draftRoom.containers.length > 1 && (
                                        <ListField
                                            label="Shelf or bin"
                                            value={draftRoom.containers.find((c) => c.id === draft.place)?.label ?? `All of ${draftRoom.label}`}
                                            onPress={() => setChoosing("place")}
                                        />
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

                                    <ListField
                                        label="Brand"
                                        value={
                                            draft.brand === "all" ? "All brands" : [draft.brand, draft.type !== "all" && draft.type].filter(Boolean).join(" · ")
                                        }
                                        onPress={() => setChoosing("brand")}
                                    />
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

            {draft && (
                <ListPage
                    isOpen={choosing === "brand"}
                    title="Brand"
                    find="Find a brand"
                    all={brandList.all}
                    views={brandList.views}
                    initialView={draft.type !== "all" ? "type" : "letter"}
                    value={draft.type !== "all" ? `${draft.brand}|${draft.type}` : draft.brand}
                    onPick={(id) => {
                        const [brand = "all", type = "all"] = id.split("|");
                        setDraft({ ...draft, brand, type });
                        setChoosing(null);
                    }}
                    onClose={() => setChoosing(null)}
                />
            )}
            {draft && draftRoom && (
                <ListPage
                    isOpen={choosing === "place"}
                    title="Shelf or bin"
                    find="Find a shelf or bin"
                    all={{ id: "all", label: `All of ${draftRoom.label}`, count: placeCount(draftRoom.id, "all") }}
                    // In the order they stand in the room, which is how a person walks it.
                    views={[
                        {
                            id: "room",
                            label: "By room",
                            groups: [
                                { label: "", options: draftRoom.containers.map((c) => ({ id: c.id, label: c.label, count: placeCount(draftRoom.id, c.id) })) },
                            ],
                        },
                    ]}
                    value={draft.place}
                    onPick={(id) => {
                        setDraft({ ...draft, place: id });
                        setChoosing(null);
                    }}
                    onClose={() => setChoosing(null)}
                />
            )}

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
