"use client";

import { useMemo, useState } from "react";
import type { FC } from "react";
import { Archive, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Droplets01, Package, Palette, Scissors01, Stars01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { FillLevelPicker } from "@/components/meraki/fill-level-picker";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { QuantityStepper, unitWord } from "@/components/meraki/quantity-stepper";
import { getItem, stock } from "@/data/inventory";
import { POLISH_LINE_LABEL } from "@/data/labels";
import type { FillLevel, Item, LocationId, StockLevel } from "@/data/types";
import { FILL_LABEL, stockStatus } from "@/engine/stock";
import { cx } from "@/utils/cx";

/**
 * An exploration for the Dec 23 review, not a screen of the app.
 *
 * One idea: a count is a walk. Pick a room, open a container, and for each thing in it either
 * tap the check (the number is right) or change the number. Nothing else is on the page.
 * Rooms are the areas already in the data; a container is a shelf code, or the item's category
 * where the sheet gives no shelf; on the polish wall it is a brand line and a color family.
 */

export interface WalkLine {
    key: string;
    item: Item;
    level: StockLevel;
    /** What the last count recorded: spare bottles for polish, units on hand for everything else. */
    last: number;
    unit: string;
}
type Line = WalkLine;
export interface WalkContainer {
    id: string;
    label: string;
    lines: Line[];
}
type Container = WalkContainer;
export interface WalkRoom {
    id: string;
    label: string;
    icon: FC<{ className?: string }>;
    containers: Container[];
    total: number;
}
type Room = WalkRoom;
/** What was entered for one thing in a walk: a number, or a fill level for a thing checked by eye. */
export type CountEntry = { qty?: number; fill?: FillLevel };
type Entry = CountEntry;

const ROOM_ICON: Record<string, FC<{ className?: string }>> = {
    "Polish wall": Palette,
    "Nail Area": Scissors01,
    "Supply Closet": Archive,
    "Cleaning Closet": Droplets01,
    "Wax Room": Stars01,
};
const ROOM_ORDER = ["Polish wall", "Nail Area", "Supply Closet", "Cleaning Closet", "Wax Room"];
export const ROOM_LABEL: Record<string, string> = {
    "Nail Area": "Nail area",
    "Supply Closet": "Supply closet",
    "Cleaning Closet": "Cleaning closet",
    "Wax Room": "Wax room",
};

export const containerOf = (item: Item, level: StockLevel) => {
    if (item.kind === "polish") {
        const line = item.line ? POLISH_LINE_LABEL[item.line] : (item.brand ?? "Polish");
        return item.colorFamily ? `${line} · ${item.colorFamily}` : line;
    }
    if (level.shelf) return /^\d/.test(level.shelf) ? `Shelf ${level.shelf}` : level.shelf;
    return /^uncategori[sz]ed$/i.test(item.category) ? "Other supplies" : item.category;
};

/** A container a person can finish in one go. A longer one is cut into runs of color codes, the way the boxes are numbered. */
const RUN = 24;
const split = (id: string, label: string, lines: Line[]): Container[] => {
    if (lines.length <= RUN * 2) return [{ id: `${id}/${label}`, label, lines }];
    const sorted = [...lines].sort((a, b) => (a.item.colorCode ?? a.item.name).localeCompare(b.item.colorCode ?? b.item.name, "en-US", { numeric: true }));
    const runs: Container[] = [];
    for (let i = 0; i < sorted.length; i += RUN) {
        const run = sorted.slice(i, i + RUN);
        const name = `${label} · ${run[0]?.item.colorCode ?? i + 1} to ${run.at(-1)?.item.colorCode ?? i + run.length}`;
        runs.push({ id: `${id}/${name}`, label: name, lines: run });
    }
    return runs;
};

export const buildRooms = (location: LocationId, kinds?: Item["kind"][]): Room[] => {
    const rooms = new Map<string, Map<string, Line[]>>();
    for (const level of stock) {
        if (level.locationId !== location) continue;
        const item = getItem(level.itemId);
        if (!item || item.discontinued) continue;
        if (kinds && !kinds.includes(item.kind)) continue;
        const polish = item.kind === "polish";
        const line: Line = { key: item.id, item, level, last: polish ? (level.backstock ?? level.onHand) : level.onHand, unit: polish ? "spare" : item.unit };
        const containers = rooms.get(level.area) ?? new Map<string, Line[]>();
        const name = containerOf(item, level);
        containers.set(name, [...(containers.get(name) ?? []), line]);
        rooms.set(level.area, containers);
    }
    return [...rooms.entries()]
        .sort(([a], [b]) => ROOM_ORDER.indexOf(a) - ROOM_ORDER.indexOf(b))
        .map(([area, containers]) => {
            const list = [...containers.entries()]
                .sort(([a], [b]) => a.localeCompare(b, "en-US", { numeric: true }))
                .flatMap(([label, lines]) => split(area, label, lines));
            return {
                id: area,
                label: ROOM_LABEL[area] ?? area,
                icon: ROOM_ICON[area] ?? Package,
                containers: list,
                total: list.reduce((n, c) => n + c.lines.length, 0),
            };
        });
};

/** Status of a line with what was just entered, so "Low" appears the moment the number says so. */
const statusAfter = (line: Line, entry: Entry | undefined) => {
    if (!entry) return stockStatus(line.level);
    if (entry.fill) return stockStatus({ ...line.level, fillLevel: entry.fill });
    const polish = line.item.kind === "polish";
    return stockStatus({ ...line.level, onHand: polish ? (line.level.inUse ?? 0) + (entry.qty ?? 0) : (entry.qty ?? 0) });
};

const Progress = ({ done, total, className }: { done: number; total: number; className?: string }) => (
    <span
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={`${done} of ${total} checked`}
        className={cx("block h-2 w-full overflow-hidden rounded-full bg-quaternary", className)}
    >
        <span
            className={cx("block h-full rounded-full", done === total ? "bg-success-solid" : "bg-brand-solid")}
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
        />
    </span>
);

export const Tag = ({ tone, children }: { tone: "error" | "warning" | "success"; children: string }) => (
    <span
        className={cx(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
            tone === "error" && "bg-error-primary text-error-primary ring-error_subtle",
            tone === "warning" && "ring-warning-200 bg-warning-primary text-warning-primary",
            tone === "success" && "ring-success-200 bg-success-primary text-success-primary",
        )}
    >
        {children}
    </span>
);

export interface RoomWalkProps {
    location?: LocationId;
    /**
     * Show the last count and let one tap say "same as last time". Turn off for a blind count:
     * every number starts empty and has to be entered.
     */
    showLast?: boolean;
    /** Open on this room (its area name in the data). */
    initialRoom?: string;
    /** Open on this container of that room. */
    initialContainer?: string;
    /** Start with this many containers already checked, as if the walk were under way. */
    containersDone?: number;
    /** Count only these kinds of thing. All of them when left out. */
    kinds?: Item["kind"][];
    /** What has been entered, when another page keeps it (the run-through does). Left out, the walk keeps its own. */
    entries?: Record<string, CountEntry>;
    onEntriesChange?: (entries: Record<string, CountEntry>) => void;
    /** Sits inside another page: fills the space it is given in place of the whole window. */
    embedded?: boolean;
    /** The small line above "Pick a room". */
    eyebrow?: string;
}

export const RoomWalk = ({
    location = "lynnfield",
    showLast = true,
    initialRoom,
    initialContainer,
    containersDone = 0,
    kinds,
    entries: kept,
    onEntriesChange,
    embedded = false,
    eyebrow = "Lynnfield · December count",
}: RoomWalkProps) => {
    const kindsKey = kinds?.join(",");
    const rooms = useMemo(() => buildRooms(location, kindsKey ? (kindsKey.split(",") as Item["kind"][]) : undefined), [location, kindsKey]);
    const [roomId, setRoomId] = useState<string | null>(initialRoom ?? null);
    const [openId, setOpenId] = useState<string | null>(() => {
        if (!initialRoom) return null;
        return initialContainer ? `${initialRoom}/${initialContainer}` : (rooms.find((r) => r.id === initialRoom)?.containers[0]?.id ?? null);
    });
    const [own, setOwn] = useState<Record<string, Entry>>(() => {
        const seeded: Record<string, Entry> = {};
        const small = rooms.flatMap((r) => (r.id === "Polish wall" ? [] : r.containers)).slice(0, containersDone);
        for (const c of small) for (const l of c.lines) seeded[l.key] = l.level.fillLevel ? { fill: l.level.fillLevel } : { qty: l.last };
        return seeded;
    });

    const entries = kept ?? own;
    const setEntries = (change: (all: Record<string, Entry>) => Record<string, Entry>) => {
        if (kept && onEntriesChange) onEntriesChange(change(kept));
        else setOwn(change);
    };

    const set = (key: string, entry: Entry) => setEntries((all) => ({ ...all, [key]: entry }));
    const doneIn = (lines: Line[]) => lines.filter((l) => entries[l.key]).length;
    const room = rooms.find((r) => r.id === roomId) ?? null;
    const total = rooms.reduce((n, r) => n + r.total, 0);
    const done = rooms.reduce((n, r) => n + r.containers.reduce((m, c) => m + doneIn(c.lines), 0), 0);

    // Inside another page that page owns the h1.
    const Heading = embedded ? "h2" : "h1";

    const openRoom = (r: Room) => {
        setRoomId(r.id);
        setOpenId((r.containers.find((c) => doneIn(c.lines) < c.lines.length) ?? r.containers[0])?.id ?? null);
    };

    const confirmAll = (c: Container) =>
        setEntries((all) => {
            const next = { ...all };
            for (const l of c.lines) next[l.key] ??= l.level.fillLevel ? { fill: l.level.fillLevel } : { qty: l.last };
            return next;
        });

    return (
        <div className={cx("flex bg-secondary font-body text-primary", embedded ? "min-h-0 flex-1" : "min-h-dvh")}>
            {/* Rooms. The whole page on a phone until a room is opened; the left column on a desk. */}
            <section
                aria-label="Rooms"
                className={cx(
                    "flex w-full flex-col max-lg:pb-[var(--safe-bottom)] lg:w-96 lg:shrink-0 lg:border-r lg:border-secondary lg:bg-primary",
                    room && "max-lg:hidden",
                )}
            >
                <header className="bg-primary px-4 pt-[calc(1.25rem+var(--safe-top))] pb-4 lg:px-5">
                    <p className="text-sm font-medium text-tertiary">{eyebrow}</p>
                    <Heading className="mt-0.5 text-display-xs font-semibold">Pick a room</Heading>
                    <div className="mt-3 flex items-center gap-3">
                        <Progress done={done} total={total} />
                        <span className="shrink-0 text-sm font-medium text-secondary tabular-nums">
                            {done.toLocaleString("en-US")} of {total.toLocaleString("en-US")}
                        </span>
                    </div>
                </header>
                <ul className="flex flex-col gap-3 p-4 lg:px-5">
                    {rooms.map((r) => {
                        const lines = r.containers.flatMap((c) => c.lines);
                        const checked = doneIn(lines);
                        const out = lines.filter((l) => statusAfter(l, entries[l.key]) === "out").length;
                        const low = lines.filter((l) => statusAfter(l, entries[l.key]) === "low").length;
                        return (
                            <li key={r.id}>
                                <AriaButton
                                    onPress={() => openRoom(r)}
                                    aria-current={r.id === roomId ? "true" : undefined}
                                    className={cx(
                                        "flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-primary p-4 text-left ring-1 ring-secondary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-secondary_hover focus-visible:outline-2 lg:hover:bg-primary_hover",
                                        r.id === roomId && "lg:ring-2 lg:ring-brand",
                                    )}
                                >
                                    <span
                                        className={cx(
                                            "flex size-12 shrink-0 items-center justify-center rounded-xl",
                                            checked === r.total ? "bg-success-secondary text-fg-success-primary" : "bg-brand-secondary text-fg-brand-primary",
                                        )}
                                    >
                                        {checked === r.total ? (
                                            <Check className="size-6" aria-hidden="true" />
                                        ) : (
                                            <r.icon className="size-6" aria-hidden="true" />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-baseline justify-between gap-2">
                                            <span className="text-lg font-semibold">{r.label}</span>
                                            <span className="shrink-0 text-sm text-tertiary tabular-nums">
                                                {checked.toLocaleString("en-US")} of {r.total.toLocaleString("en-US")}
                                            </span>
                                        </span>
                                        <Progress done={checked} total={r.total} className="mt-2" />
                                        <span className="mt-2 flex flex-wrap items-center gap-1.5">
                                            {out > 0 && <Tag tone="error">{`${out} out`}</Tag>}
                                            {low > 0 && <Tag tone="warning">{`${low} low`}</Tag>}
                                            {out + low === 0 && <Tag tone="success">All stocked</Tag>}
                                        </span>
                                    </span>
                                    <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                </AriaButton>
                            </li>
                        );
                    })}
                </ul>
                <SampleDataNote className="mx-4 mb-6 lg:mx-5">
                    An exploration, not a screen of the app. Rooms, shelves and items come from Meraki’s spreadsheets; the quantities are sample values.
                </SampleDataNote>
            </section>

            {/* One room: its containers, one open at a time. */}
            <section
                aria-label={room ? room.label : "Room"}
                className={cx("flex min-w-0 flex-1 flex-col max-lg:pb-[var(--safe-bottom)]", !room && "max-lg:hidden")}
            >
                {!room && (
                    <div className="m-auto max-w-xs p-8 text-center">
                        <p className="text-lg font-semibold">Pick a room to start</p>
                        <p className="mt-1 text-sm text-tertiary">Each room lists its shelves and bins. Open one and check what is in it.</p>
                    </div>
                )}
                {room && (
                    <>
                        <header className="sticky top-0 z-10 border-b border-secondary bg-primary px-4 pt-[calc(0.75rem+var(--safe-top))] pb-3 lg:px-6">
                            <AriaButton
                                onPress={() => setRoomId(null)}
                                className="-ml-1.5 flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2 lg:hidden"
                            >
                                <ChevronLeft className="size-5" aria-hidden="true" />
                                Rooms
                            </AriaButton>
                            <div className="flex items-baseline justify-between gap-3">
                                <h2 className="text-display-xs font-semibold">{room.label}</h2>
                                <span className="shrink-0 text-sm font-medium text-secondary tabular-nums">
                                    {doneIn(room.containers.flatMap((c) => c.lines)).toLocaleString("en-US")} of {room.total.toLocaleString("en-US")}
                                </span>
                            </div>
                            <Progress done={doneIn(room.containers.flatMap((c) => c.lines))} total={room.total} className="mt-2" />
                        </header>

                        <ul className="mx-auto flex w-full max-w-2xl flex-col gap-3 p-4 lg:p-6">
                            {room.containers.map((c, index) => {
                                const checked = doneIn(c.lines);
                                const complete = checked === c.lines.length;
                                const open = c.id === openId;
                                const next = room.containers[index + 1];
                                return (
                                    <li key={c.id} className="overflow-hidden rounded-2xl border border-secondary bg-primary">
                                        <AriaButton
                                            onPress={() => setOpenId(open ? null : c.id)}
                                            aria-expanded={open}
                                            className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                        >
                                            <span
                                                className={cx(
                                                    "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                                                    complete ? "bg-success-solid text-white" : "bg-secondary text-secondary ring-1 ring-secondary ring-inset",
                                                )}
                                            >
                                                {complete ? <Check className="size-4" aria-hidden="true" /> : index + 1}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-md font-semibold">{c.label}</span>
                                                <span className="block text-sm text-tertiary tabular-nums">
                                                    {complete ? `All ${c.lines.length} checked` : `${checked} of ${c.lines.length} checked`}
                                                </span>
                                            </span>
                                            <ChevronDown
                                                className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", open && "rotate-180")}
                                                aria-hidden="true"
                                            />
                                        </AriaButton>

                                        {open && (
                                            <div className="border-t border-secondary">
                                                {showLast && !complete && (
                                                    <div className="border-b border-secondary px-4 py-3">
                                                        <AriaButton
                                                            onPress={() => confirmAll(c)}
                                                            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
                                                        >
                                                            <Check className="size-5" aria-hidden="true" />
                                                            Nothing changed here
                                                        </AriaButton>
                                                    </div>
                                                )}
                                                <ul>
                                                    {c.lines.map((l) => {
                                                        const entry = entries[l.key];
                                                        const status = statusAfter(l, entry);
                                                        const qty = entry?.qty ?? (showLast ? l.last : 0);
                                                        const fill = entry?.fill ?? (showLast ? l.level.fillLevel : undefined);
                                                        return (
                                                            <li
                                                                key={l.key}
                                                                className={cx(
                                                                    "border-b border-secondary px-4 py-3 last:border-b-0",
                                                                    entry && "bg-success-primary/40",
                                                                )}
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <ItemThumb item={l.item} size="md" />
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="line-clamp-2 text-md font-medium">
                                                                            {l.item.kind === "polish" && l.item.colorCode ? `${l.item.colorCode} · ` : ""}
                                                                            {l.item.name}
                                                                        </p>
                                                                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
                                                                            {showLast && (
                                                                                <span>
                                                                                    Last count:{" "}
                                                                                    {l.level.fillLevel
                                                                                        ? FILL_LABEL[l.level.fillLevel].toLowerCase()
                                                                                        : `${l.last} ${unitWord(l.last, l.unit)}`}
                                                                                </span>
                                                                            )}
                                                                            {entry && status === "out" && <Tag tone="error">Out</Tag>}
                                                                            {entry && status === "low" && <Tag tone="warning">Low</Tag>}
                                                                        </p>
                                                                    </div>
                                                                    <AriaButton
                                                                        aria-label={entry ? `${l.item.name}: checked` : `${l.item.name}: the number is right`}
                                                                        aria-pressed={!!entry}
                                                                        onPress={() => (l.level.fillLevel ? fill && set(l.key, { fill }) : set(l.key, { qty }))}
                                                                        className={cx(
                                                                            "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                                                                            entry
                                                                                ? "bg-success-solid text-white"
                                                                                : "bg-primary text-fg-quaternary ring-2 ring-primary ring-inset hover:bg-primary_hover",
                                                                        )}
                                                                    >
                                                                        <Check className="size-5" aria-hidden="true" />
                                                                    </AriaButton>
                                                                </div>
                                                                <div className="mt-3 pl-13">
                                                                    {l.level.fillLevel ? (
                                                                        <FillLevelPicker
                                                                            label={`How full is ${l.item.name}`}
                                                                            value={fill}
                                                                            onChange={(value) => set(l.key, { fill: value })}
                                                                        />
                                                                    ) : (
                                                                        <QuantityStepper
                                                                            label={`How many ${l.item.name}`}
                                                                            value={qty}
                                                                            unit={unitWord(qty, l.unit)}
                                                                            onChange={(value) => set(l.key, { qty: value })}
                                                                        />
                                                                    )}
                                                                </div>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                                {complete && (
                                                    <div className="border-t border-secondary px-4 py-3">
                                                        <AriaButton
                                                            onPress={() => (next ? setOpenId(next.id) : setRoomId(null))}
                                                            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-400 px-4 text-md font-semibold text-ink outline-focus-ring transition duration-100 ease-linear hover:bg-brand-300 focus-visible:outline-2"
                                                        >
                                                            {next ? `Next: ${next.label}` : "Room done · back to rooms"}
                                                            <ArrowRight className="size-5" aria-hidden="true" />
                                                        </AriaButton>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </section>
        </div>
    );
};
