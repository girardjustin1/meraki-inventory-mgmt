"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, ReverseLeft, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { ItemThumb } from "@/components/meraki/item-thumb";
import type { Item, LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { titleOf } from "../08-dec-23-count-by-room/look-up";
import type { WalkRoom } from "../08-dec-23-count-by-room/room-walk";
import type { Move } from "../08-dec-23-count-by-room/weekly-log";
import { card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { foundNone, sparesLeft } from "../11-dec-24-after-the-demo/boxes";
import type { BoxLine } from "../11-dec-24-after-the-demo/boxes";
import { boxLinesOf } from "./quiet-row";

/**
 * An exploration for the "Check and move" round of Dec 24, not a component of the app.
 *
 * Moving, kept apart from the signs. The picked things are a list to tick; what is ticked is sent
 * to one destination, chosen on a sheet. A color with spare bottles in a back-stock box is taken
 * from the box, one bottle for each finish ticked. Anything else is taken from the place it is kept.
 */

export const heading = "text-xs font-semibold tracking-wide text-tertiary uppercase";

/** A native picker: on a phone it opens the wheel, which is the easiest way through a long list. */
export const Picker = ({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) => {
    const id = useId();
    return (
        <div>
            <label htmlFor={id} className={heading}>
                {label}
            </label>
            <span className="relative mt-2 block">
                <select
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="min-h-12 w-full cursor-pointer appearance-none rounded-xl bg-primary pr-10 pl-3.5 text-md text-primary ring-1 ring-primary outline-hidden ring-inset focus:ring-2 focus:ring-brand"
                >
                    {children}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-fg-quaternary" aria-hidden="true" />
            </span>
        </div>
    );
};

/** A picked thing, with the place it is kept. */
export interface MoveThing {
    id: string;
    item: Item;
    roomId: string;
    placeId: string;
    /** Its own place, as it is said: "Polish wall · Chisel · 1 to 15". */
    home: string;
}

/** Where a thing is taken from: a back-stock box (one finish of a color), or the place it is kept. */
export interface Source {
    key: string;
    itemId: string;
    /** "Box WH2", or the place it is kept. */
    label: string;
    line?: BoxLine;
    /** Spares the box should still hold. Only for a box. */
    left?: number;
}

/** Where the ticked things go: each to its own place, or all to one room (and one shelf or bin of it). */
export type Destination = { kind: "own" } | { kind: "place"; room: string; place: string };

/** One thing moved, or one box found empty, on this visit. */
export interface Sent {
    id: string;
    itemId: string;
    result: "moved" | "none";
    /** "1 regular" for a bottle from a box. */
    what: string;
    from: string;
    to?: string;
    /** The finish, when it came from a box: the week's log holds the same move. */
    variant?: string;
}

export const sourcesOf = (location: LocationId, thing: MoveThing, moves: Move[]): Source[] => {
    const lines = boxLinesOf(location, thing.id);
    if (lines.length === 0) return [{ key: `${thing.id}/shelf`, itemId: thing.id, label: thing.home }];
    return lines.map((line) => ({
        key: line.key,
        itemId: thing.id,
        label: `Box ${line.box}`,
        line,
        left: foundNone(line, moves) ? 0 : sparesLeft(line, moves),
    }));
};
const canTake = (s: Source) => !s.line || (s.left ?? 0) > 0;

export const destinationLabel = (dest: Destination, rooms: WalkRoom[]) => {
    if (dest.kind === "own") return "its own place";
    const room = rooms.find((r) => r.id === dest.room);
    const shelf = room?.containers.find((c) => c.id === dest.place);
    return [room?.label, shelf?.label].filter(Boolean).join(" · ");
};

/** What a move would do: what goes where, and what stays because it is already there. */
export const planMove = (things: MoveThing[], sources: Source[], dest: Destination, rooms: WalkRoom[]) => {
    const go: { source: Source; thing: MoveThing; to: string }[] = [];
    const stay: MoveThing[] = [];
    for (const source of sources) {
        const thing = things.find((t) => t.id === source.itemId);
        if (!thing) continue;
        const there = dest.kind === "own" ? !source.line : !source.line && thing.roomId === dest.room && (dest.place === "all" || dest.place === thing.placeId);
        if (there) stay.push(thing);
        else go.push({ source, thing, to: dest.kind === "own" ? thing.home : destinationLabel(dest, rooms) });
    }
    return { go, stay };
};

const tick = "flex size-9 shrink-0 items-center justify-center rounded-full";
const small =
    "flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2";

/** The picked things, to tick. A color with two finishes in its box says which finish once it is ticked. */
export const MoveList = ({
    things,
    location,
    moves,
    selected,
    onSelect,
    onEmpty,
}: {
    things: MoveThing[];
    location: LocationId;
    moves: Move[];
    /** The keys of the sources that are ticked. */
    selected: string[];
    onSelect: (keys: string[]) => void;
    /** The box had none of what was ticked. */
    onEmpty: (thing: MoveThing, sources: Source[]) => void;
}) => (
    <ul className={card}>
        {things.map((thing) => {
            const sources = sourcesOf(location, thing, moves);
            const boxes = sources.filter((s) => s.line);
            const open = sources.filter(canTake);
            const mine = sources.filter((s) => selected.includes(s.key));
            const on = mine.length > 0;
            const others = selected.filter((k) => !sources.some((s) => s.key === k));
            const where =
                boxes.length > 0
                    ? `${boxes[0]?.label} · ${open.length === 0 ? "none left" : boxes.map((s) => `${s.left} ${s.line?.variant.label.toLowerCase()}`).join(" · ")}`
                    : thing.home;
            return (
                <li key={thing.id} className={cx("border-b border-secondary last:border-b-0", on && "bg-brand-primary")}>
                    <AriaButton
                        isDisabled={open.length === 0}
                        aria-pressed={on}
                        aria-label={`${on ? "Leave" : "Move"} ${thing.item.name}`}
                        onPress={() => onSelect(on ? others : [...others, open[0]?.key ?? ""])}
                        className={cx(
                            "flex w-full items-center gap-3 px-3 py-2.5 text-left outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:-outline-offset-2",
                            open.length === 0 ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                            !on && open.length > 0 && "hover:bg-primary_hover",
                        )}
                    >
                        <span className={cx(tick, on ? "bg-brand-solid text-white" : "ring-2 ring-primary ring-inset")}>
                            {on && <Check className="size-5" aria-hidden="true" />}
                        </span>
                        <ItemThumb item={thing.item} size="md" />
                        <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-md font-medium">{titleOf(thing.item)}</span>
                            <span className="block truncate text-sm text-tertiary">{where}</span>
                        </span>
                    </AriaButton>
                    {on && boxes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pr-3 pb-3 pl-[3.75rem]">
                            {boxes.length > 1 &&
                                boxes.map((s) => {
                                    const picked = selected.includes(s.key);
                                    return (
                                        <AriaButton
                                            key={s.key}
                                            isDisabled={!canTake(s)}
                                            aria-pressed={picked}
                                            onPress={() => onSelect(picked ? selected.filter((k) => k !== s.key) : [...selected, s.key])}
                                            className={cx(
                                                small,
                                                picked ? "bg-brand-solid text-white" : "bg-primary text-secondary ring-1 ring-primary ring-inset",
                                                !canTake(s) && "cursor-not-allowed opacity-50",
                                            )}
                                        >
                                            1 {s.line?.variant.label.toLowerCase()}
                                        </AriaButton>
                                    );
                                })}
                            <AriaButton onPress={() => onEmpty(thing, mine)} className={cx(small, "ml-auto px-2 text-tertiary underline underline-offset-2")}>
                                Box is empty
                            </AriaButton>
                        </div>
                    )}
                </li>
            );
        })}
    </ul>
);

/** What was moved on this visit, newest first, each with a way to take it back. */
export const SentList = ({ sent, items, onUndo }: { sent: Sent[]; items: Map<string, Item>; onUndo?: (s: Sent) => void }) => {
    if (sent.length === 0) return null;
    const moved = sent.filter((s) => s.result === "moved").length;
    return (
        <section aria-label="Moved">
            <h3 className={cx(heading, "mb-2")}>
                Moved {moved}
                {sent.length > moved && ` · ${sent.length - moved} not there`}
            </h3>
            <ul className={card}>
                {sent.map((s) => {
                    const item = items.get(s.itemId);
                    if (!item) return null;
                    return (
                        <li key={s.id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                            <ItemThumb item={item} size="md" />
                            <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-md font-medium">{titleOf(item)}</p>
                                {s.result === "moved" ? (
                                    <p className="text-sm text-tertiary">
                                        {s.what && `${s.what} · `}
                                        {s.from}
                                        <ArrowRight className="mx-1 inline size-3.5 align-[-2px]" aria-label="to" />
                                        {s.to}
                                    </p>
                                ) : (
                                    <p className="text-sm font-medium text-error-primary">None in {s.from.replace(/^Box /, "box ")}</p>
                                )}
                            </div>
                            {onUndo && (
                                <AriaButton
                                    onPress={() => onUndo(s)}
                                    aria-label={`Take back ${item.name}`}
                                    className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                >
                                    <ReverseLeft className="size-4" aria-hidden="true" />
                                    Undo
                                </AriaButton>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

const choice =
    "-mx-2 flex min-h-14 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2";

/** Where the ticked things are going. Nothing moves until "Move". */
export const DestinationSheet = ({
    isOpen,
    onClose,
    rooms,
    names,
    hasBox,
    value,
    onChange,
    going,
    staying,
    onMove,
}: {
    isOpen: boolean;
    onClose: () => void;
    rooms: WalkRoom[];
    /** What is ticked, by name. */
    names: string[];
    /** Something ticked comes out of a box, so "its own place" means something. */
    hasBox: boolean;
    value: Destination | null;
    onChange: (dest: Destination) => void;
    /** How many would move to the place chosen, and what would stay because it is already there. */
    going: number;
    staying: string[];
    onMove: () => void;
}) => (
    <AriaModalOverlay
        isOpen={isOpen}
        onOpenChange={(open) => !open && onClose()}
        isDismissable
        className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/70"
    >
        <AriaModal className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-3xl bg-primary font-body text-primary shadow-xl">
            <AriaDialog aria-label="Move to" className="flex min-h-0 flex-1 flex-col outline-hidden">
                <header className="flex items-center justify-between gap-3 border-b border-secondary py-2 pr-2 pl-5">
                    <h2 className="text-lg font-semibold">Move to</h2>
                    <AriaButton
                        aria-label="Close"
                        onPress={onClose}
                        className="flex size-11 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                    >
                        <XClose className="size-6" aria-hidden="true" />
                    </AriaButton>
                </header>
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
                    <p className="line-clamp-2 text-sm text-tertiary">{names.join(", ")}</p>
                    <ul role="radiogroup" aria-label="Where to" className="flex flex-col gap-1">
                        {hasBox && (
                            <li>
                                <AriaButton
                                    aria-pressed={value?.kind === "own"}
                                    onPress={() => onChange({ kind: "own" })}
                                    className={cx(choice, value?.kind === "own" ? "bg-brand-primary" : "hover:bg-primary_hover")}
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-md font-semibold">Its own place</span>
                                        <span className="block text-sm text-tertiary">Out of the box, onto the wall where it is kept</span>
                                    </span>
                                    {value?.kind === "own" && <Check className="size-6 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                                </AriaButton>
                            </li>
                        )}
                        {rooms.map((r) => {
                            const on = value?.kind === "place" && value.room === r.id;
                            const Icon = r.icon;
                            return (
                                <li key={r.id}>
                                    <AriaButton
                                        aria-pressed={on}
                                        onPress={() => onChange({ kind: "place", room: r.id, place: "all" })}
                                        className={cx(choice, on ? "bg-brand-primary" : "hover:bg-primary_hover")}
                                    >
                                        <Icon className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-md font-semibold">{r.label}</span>
                                            <span className="block text-sm text-tertiary tabular-nums">
                                                {r.containers.length} {r.containers.length === 1 ? "place" : "places"}
                                            </span>
                                        </span>
                                        {on && <Check className="size-6 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                                    </AriaButton>
                                    {on && value.kind === "place" && r.containers.length > 1 && (
                                        <div className="pt-1 pb-3">
                                            <Picker
                                                label="Shelf or bin"
                                                value={value.place}
                                                onChange={(place) => onChange({ kind: "place", room: r.id, place })}
                                            >
                                                <option value="all">Anywhere in {r.label}</option>
                                                {r.containers.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.label}
                                                    </option>
                                                ))}
                                            </Picker>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    {staying.length > 0 && (
                        <p className="text-sm text-tertiary" aria-live="polite">
                            {staying.join(", ")} {staying.length === 1 ? "is" : "are"} already there and {staying.length === 1 ? "stays" : "stay"}.
                        </p>
                    )}
                </div>
                <footer className="grid grid-cols-2 gap-2 border-t border-secondary px-4 pt-3 pb-[calc(0.75rem+var(--safe-bottom))]">
                    <AriaButton onPress={onClose} className={cx(quietButton, "min-h-14 rounded-2xl")}>
                        Cancel
                    </AriaButton>
                    <AriaButton
                        isDisabled={!value || going === 0}
                        onPress={onMove}
                        className={cx(primaryButton, "min-h-14 rounded-2xl tabular-nums", (!value || going === 0) && "cursor-not-allowed opacity-50")}
                    >
                        Move {going > 0 ? going : ""}
                    </AriaButton>
                </footer>
            </AriaDialog>
        </AriaModal>
    </AriaModalOverlay>
);
