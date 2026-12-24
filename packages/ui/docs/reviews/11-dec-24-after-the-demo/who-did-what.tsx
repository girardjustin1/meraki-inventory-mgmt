"use client";

import { useMemo, useState } from "react";
import type { FC } from "react";
import { CheckCircle, ClockRewind, PackageCheck, Scan, SearchLg, SwitchHorizontal01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { getItem, locations, users } from "@/data/inventory";
import type { LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { titleOf } from "../08-dec-23-count-by-room/look-up";
import { ROOM_LABEL } from "../08-dec-23-count-by-room/room-walk";
import { FILL_SOURCE_LABEL, flagLabel, useWeeklyLog, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { TopBar, card } from "../09-dec-24-four-jobs/parts";
import { sampleLogWithMoves } from "./boxes";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * Who did what, this week, in one list. Every mark the other jobs make already carries a name
 * and a time: a flag, a room looked at, a restock answer, a bottle moved from a box. This page
 * only puts them in order, newest first, so the owner or a manager can answer "who checked the
 * wax room?" or "did anybody bring that color forward?" without asking around.
 *
 * It reads; it changes nothing. It shows what stands this week: a flag that was taken off again
 * is not listed. The app would keep every change, including the ones that were undone.
 */

type Kind = "check" | "move" | "restock";

interface Entry {
    id: string;
    kind: Kind;
    by: string;
    at: string;
    /** What was done, after the person's name: "flagged", "looked at". */
    did: string;
    /** The thing or the room. */
    what: string;
    /** The answer, as a short tag. */
    tag?: { label: string; tone: "error" | "warning" | "success" | "quiet" };
}

const KIND: Record<Kind, { label: string; icon: FC<{ className?: string }> }> = {
    check: { label: "Checks", icon: Scan },
    move: { label: "Moves", icon: SwitchHorizontal01 },
    restock: { label: "Restock", icon: PackageCheck },
};

const nameOf = (itemId: string) => {
    const item = getItem(itemId);
    return item ? titleOf(item) : "A thing that is no longer in the catalog";
};

export const buildEntries = (log: WeeklyLog): Entry[] => {
    const entries: Entry[] = [];
    for (const [itemId, flag] of Object.entries(log.flags)) {
        entries.push({
            id: `flag/${itemId}`,
            kind: "check",
            by: flag.by,
            at: flag.at,
            did: flag.missing ? "could not find" : "flagged",
            what: nameOf(itemId),
            tag: { label: flagLabel(flag), tone: flag.missing || flag.level === "out" ? "error" : flag.level === "low" ? "warning" : "quiet" },
        });
    }
    for (const [room, check] of Object.entries(log.rooms)) {
        entries.push({
            id: `room/${room}`,
            kind: "check",
            by: check.by,
            at: check.at,
            did: "looked at",
            what: `the ${(ROOM_LABEL[room] ?? room).toLowerCase()}`,
        });
    }
    const moved = new Set((log.moves ?? []).map((m) => `${m.itemId}/${m.by}`));
    for (const [itemId, fill] of Object.entries(log.fills ?? {})) {
        // A bottle brought from its box is told once, as the move.
        if (moved.has(`${itemId}/${fill.by}`)) continue;
        entries.push({
            id: `fill/${itemId}`,
            kind: "restock",
            by: fill.by,
            at: fill.at,
            did: fill.result === "filled" ? "filled" : "had none to put out of",
            what: nameOf(itemId),
            tag:
                fill.result === "filled"
                    ? { label: `From ${FILL_SOURCE_LABEL[fill.from ?? "spares"]}`, tone: "success" }
                    : { label: "None to put out", tone: "error" },
        });
    }
    for (const move of log.moves ?? []) {
        entries.push({
            id: `move/${move.id}`,
            kind: "move",
            by: move.by,
            at: move.at,
            did: move.result === "moved" ? "moved 1 bottle of" : "found none of",
            what: nameOf(move.itemId),
            tag: move.result === "moved" ? { label: `Box ${move.box} to the wall`, tone: "success" } : { label: `Box ${move.box} is empty`, tone: "error" },
        });
    }
    return entries.sort((a, b) => b.at.localeCompare(a.at));
};

const dayOf = (at: string) => {
    const d = new Date(at);
    const today = new Date();
    const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    if (same(d, today)) return "Today";
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (same(d, yesterday)) return "Yesterday";
    return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
};
const timeOf = (at: string) => new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const TONE: Record<NonNullable<Entry["tag"]>["tone"], string> = {
    error: "bg-error-primary text-error-primary ring-error_subtle",
    warning: "bg-warning-primary text-warning-primary ring-warning-200",
    success: "bg-success-primary text-success-primary ring-success-200",
    quiet: "bg-secondary text-secondary ring-secondary",
};

const chip =
    "flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap ring-1 outline-focus-ring transition duration-100 ease-linear ring-inset focus-visible:outline-2";
const chipOn = "bg-primary-solid text-white ring-transparent";
const chipOff = "bg-primary text-secondary ring-primary hover:bg-primary_hover";

export interface WhoDidWhatProps {
    location?: LocationId;
    /** Read the week kept in this browser, shared with the other jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to show when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is reading: the id of a sample person. */
    person?: string;
    /** Start with only this person's lines. */
    initialWho?: string;
    /** Start with only this kind of line. */
    initialKind?: Kind;
    /** Shown inside the page that holds all the jobs: the hamburger calls this. */
    onMenu?: () => void;
}

export const WhoDidWhat = ({ location = "lynnfield", persist = true, initialLog, person = "u-mgr-lyn", initialWho, initialKind, onMenu }: WhoDidWhatProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const user = users.find((u) => u.id === person);
    const { log, replace } = useWeeklyLog(location, persist, initialLog);
    const [who, setWho] = useState<string | null>(initialWho ?? null);
    const [kind, setKind] = useState<Kind | null>(initialKind ?? null);

    const all = useMemo(() => buildEntries(log), [log]);
    const people = useMemo(() => [...new Set(all.map((e) => e.by))], [all]);
    const shown = all.filter((e) => (!who || e.by === who) && (!kind || e.kind === kind));
    const days = useMemo(() => {
        const map = new Map<string, Entry[]>();
        for (const entry of shown) map.set(dayOf(entry.at), [...(map.get(dayOf(entry.at)) ?? []), entry]);
        return [...map.entries()];
    }, [shown]);
    const countOf = (k: Kind) => all.filter((e) => e.kind === k && (!who || e.by === who)).length;

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar title="Who did what" sub={`${place?.shortName} · this week · ${all.length} things done`} user={user} onMenu={onMenu} />

            <div className="flex flex-col gap-3 bg-primary pt-4 pb-3">
                <p className="px-4 text-md text-secondary">Every check, move and restock this week, newest first, with who did it and when.</p>
                <div role="group" aria-label="Show one person" className="flex gap-2 overflow-x-auto px-4 pb-1">
                    <AriaButton onPress={() => setWho(null)} aria-pressed={who === null} className={cx(chip, who === null ? chipOn : chipOff)}>
                        Everyone
                    </AriaButton>
                    {people.map((id) => (
                        <AriaButton
                            key={id}
                            onPress={() => setWho(who === id ? null : id)}
                            aria-pressed={who === id}
                            className={cx(chip, who === id ? chipOn : chipOff)}
                        >
                            {whoOf(id)}
                            <span className={cx("tabular-nums", who === id ? "text-white/80" : "text-tertiary")}>{all.filter((e) => e.by === id).length}</span>
                        </AriaButton>
                    ))}
                </div>
                <div role="group" aria-label="Show one kind" className="flex gap-2 overflow-x-auto px-4 pb-1">
                    <AriaButton onPress={() => setKind(null)} aria-pressed={kind === null} className={cx(chip, kind === null ? chipOn : chipOff)}>
                        All kinds
                    </AriaButton>
                    {(Object.keys(KIND) as Kind[]).map((k) => {
                        const Icon = KIND[k].icon;
                        return (
                            <AriaButton
                                key={k}
                                onPress={() => setKind(kind === k ? null : k)}
                                aria-pressed={kind === k}
                                className={cx(chip, kind === k ? chipOn : chipOff)}
                            >
                                <Icon className="size-4" aria-hidden="true" />
                                {KIND[k].label}
                                <span className={cx("tabular-nums", kind === k ? "text-white/80" : "text-tertiary")}>{countOf(k)}</span>
                            </AriaButton>
                        );
                    })}
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {all.length === 0 ? (
                    <div className={cx(card, "px-5 py-8 text-center")}>
                        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                            <ClockRewind className="size-6" aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-md font-semibold">Nothing has been done at {place?.shortName} this week</p>
                        <p className="mt-1 text-sm text-tertiary">The first check, move or restock shows up here, with a name and a time on it.</p>
                        <AriaButton
                            onPress={() => replace(sampleLogWithMoves())}
                            className="mx-auto mt-3 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                        >
                            Load a sample week
                        </AriaButton>
                    </div>
                ) : shown.length === 0 ? (
                    <div className={cx(card, "px-5 py-6 text-center")}>
                        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                            <SearchLg className="size-6" aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-md font-semibold">
                            {who ? `${whoOf(who)} has no ${kind ? KIND[kind].label.toLowerCase() : "lines"} this week` : "Nothing of that kind this week"}
                        </p>
                        <AriaButton
                            onPress={() => {
                                setWho(null);
                                setKind(null);
                            }}
                            className="mx-auto mt-2 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                        >
                            Show everything
                        </AriaButton>
                    </div>
                ) : (
                    days.map(([day, entries]) => (
                        <section key={day} aria-label={day}>
                            <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                                {day}
                                <span className="text-sm font-medium text-tertiary tabular-nums">{entries.length}</span>
                            </h2>
                            <ol className={card}>
                                {entries.map((entry) => {
                                    const Icon = KIND[entry.kind].icon;
                                    const name = users.find((u) => u.id === entry.by)?.name ?? "Someone";
                                    return (
                                        <li key={entry.id} className="flex gap-3 border-b border-secondary px-4 py-3 last:border-b-0">
                                            <span className="relative shrink-0">
                                                <Avatar size="md" initials={initialsOf(name)} alt="" />
                                                <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-primary text-fg-secondary ring-1 ring-secondary">
                                                    <Icon className="size-3" aria-hidden="true" />
                                                </span>
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-md">
                                                    <span className="font-semibold">{whoOf(entry.by)}</span> <span className="text-secondary">{entry.did}</span>{" "}
                                                    <span className="font-medium">{entry.what}</span>
                                                </p>
                                                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
                                                    <span className="tabular-nums">{timeOf(entry.at)}</span>
                                                    {entry.tag && (
                                                        <span
                                                            className={cx(
                                                                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
                                                                TONE[entry.tag.tone],
                                                            )}
                                                        >
                                                            {entry.tag.label}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </section>
                    ))
                )}

                {all.length > 0 && (
                    <p className="flex items-start gap-2 text-sm text-tertiary">
                        <CheckCircle className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                        This is what stands right now. A flag that was taken off again is not listed. The app would keep every change, including the ones that
                        were undone.
                    </p>
                )}

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. The people are sample people; the things and rooms come from Meraki’s spreadsheets; the week is
                    kept in this browser only.
                </SampleDataNote>
            </div>
        </div>
    );
};
