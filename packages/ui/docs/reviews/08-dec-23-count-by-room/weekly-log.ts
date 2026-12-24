"use client";

import { useState, useSyncExternalStore } from "react";
import { users } from "@/data/inventory";
import type { LocationId } from "@/data/types";

/**
 * What the checker flagged this week, kept in the browser so the two explorations that use it
 * agree: "Flag what is low" writes it, and the manager's order day reads it.
 *
 * Nothing is counted. A thing is either left alone (taken as fine) or flagged at one of three
 * levels, and a room is marked once somebody has looked at it. Each mark carries who and when.
 * A stand-in for the table the app would keep. A new week starts with an empty log.
 */
export type FlagLevel = "half" | "low" | "out";
export const FLAG_LEVELS: FlagLevel[] = ["half", "low", "out"];
export const FLAG_LABEL: Record<FlagLevel, string> = { half: "Half", low: "Low", out: "Out" };

export interface Flag {
    level: FlagLevel;
    /**
     * "Can't find it": the thing should be on the shelf and is not there. For the order it counts
     * as out; for people it is a different ask, so it is named differently wherever it is shown.
     */
    missing?: boolean;
    /** Id of the person who flagged it. */
    by: string;
    /** When, as an ISO time. */
    at: string;
}
export interface RoomCheck {
    by: string;
    at: string;
}
/** What the person restocking said about a thing: they filled it, or there was none to put out. */
export type FillResult = "filled" | "none";
/** Where a fill came from: spare stock kept in the salon, or a delivery that just came in. */
export type FillSource = "spares" | "delivery";
export const FILL_SOURCE_LABEL: Record<FillSource, string> = { spares: "spare stock", delivery: "a delivery" };
export interface Fill {
    result: FillResult;
    /** Only on a fill. Left out by answers written before the question was asked: read as spare stock. */
    from?: FillSource;
    by: string;
    at: string;
}
/**
 * A trip to a back-stock box: one bottle taken out and put on the wall, or nothing there to take.
 * Each is its own line, so two bottles of one color are two lines.
 */
export interface Move {
    /** Unique in the week: the time it was made, with the item. */
    id: string;
    itemId: string;
    /** The finish: "regular" or "gel". */
    variant: string;
    /** The box, as it is written on the box. */
    box: string;
    /** "moved": one bottle went to the wall. "none": the box had none of this color. */
    result: "moved" | "none";
    by: string;
    at: string;
}
/** What a flag is called where it is shown: its level, or "Can't find it". */
export const flagLabel = (flag: Pick<Flag, "level" | "missing">) => (flag.missing ? "Can’t find it" : FLAG_LABEL[flag.level]);

export interface WeeklyLog {
    /** By item id. */
    flags: Record<string, Flag>;
    /** By room: the area name in the data. */
    rooms: Record<string, RoomCheck>;
    /** By item id: the restocker's answer. Left out by logs written before restocking existed. */
    fills?: Record<string, Fill>;
    /** Bottles moved from a back-stock box to the wall, oldest first. Left out by logs written before moving was its own job. */
    moves?: Move[];
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** The Monday that starts the week a day falls in. */
export const weekOf = (day = new Date()) => {
    const d = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return iso(d);
};

/** First name of a sample person, for "flagged by". */
export const whoOf = (userId: string) => users.find((u) => u.id === userId)?.name.split(" ")[0] ?? "Someone";
/** "Tue 9:12 AM" */
export const whenOf = (at: string) => new Date(at).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" });

/** A story opened on its own, without Storybook around it. Relative, so it works on the dev server and on the published build. */
export const storyHref = (id: string) => `iframe.html?id=${encodeURIComponent(id)}&viewMode=story`;

const EMPTY: WeeklyLog = { flags: {}, rooms: {}, fills: {}, moves: [] };
const keyFor = (location: LocationId) => `meraki:flag-log:v1:${location}`;
const listeners = new Set<() => void>();
/** The parsed log is cached by its text, so the same stored text always gives the same object back. */
const cache = new Map<string, { raw: string | null; log: WeeklyLog }>();

const read = (key: string): WeeklyLog => {
    let raw: string | null = null;
    try {
        raw = window.localStorage.getItem(key);
    } catch {
        return cache.get(key)?.log ?? EMPTY;
    }
    const hit = cache.get(key);
    if (hit && hit.raw === raw) return hit.log;
    let log = EMPTY;
    try {
        const stored = raw ? (JSON.parse(raw) as { week?: string; log?: Partial<WeeklyLog> }) : null;
        if (stored?.week === weekOf() && stored.log)
            log = { flags: stored.log.flags ?? {}, rooms: stored.log.rooms ?? {}, fills: stored.log.fills ?? {}, moves: stored.log.moves ?? [] };
    } catch {
        log = EMPTY;
    }
    cache.set(key, { raw, log });
    return log;
};

const write = (key: string, log: WeeklyLog) => {
    const raw = JSON.stringify({ week: weekOf(), log });
    try {
        window.localStorage.setItem(key, raw);
        cache.set(key, { raw, log });
    } catch {
        // Private windows can refuse storage: the log then lasts until the page is closed.
        cache.set(key, { raw: null, log });
    }
    for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
};

/**
 * The week's log for one location. With `persist` off (the fixed stories) it lives in the page
 * and starts from `initial`; with it on, it is shared by every page open in this browser, so a
 * flag made in one window shows up in another.
 */
export const useWeeklyLog = (location: LocationId, persist = true, initial: WeeklyLog = EMPTY) => {
    const key = keyFor(location);
    const stored = useSyncExternalStore(
        subscribe,
        () => (persist ? read(key) : EMPTY),
        () => EMPTY,
    );
    const [own, setOwn] = useState<WeeklyLog>(initial);
    const log = persist ? stored : own;

    const update = (change: (log: WeeklyLog) => WeeklyLog) => {
        if (persist) write(key, change(read(key)));
        else setOwn(change);
    };
    return {
        log,
        /** Flag a thing, or pass no level to take its flag off. */
        flag: (itemId: string, level: FlagLevel | undefined, by: string, missing?: boolean) =>
            update((all) => {
                const flags = { ...all.flags };
                if (level) flags[itemId] = { level, by, at: new Date().toISOString(), ...(missing ? { missing: true } : {}) };
                else delete flags[itemId];
                // A new flag is a new look: whatever the restocker said about the old one no longer stands.
                const fills = { ...all.fills };
                delete fills[itemId];
                return { ...all, flags, fills };
            }),
        /** The restocker's answer for a thing, or pass no result to take it back. */
        fill: (itemId: string, result: FillResult | undefined, by: string, from?: FillSource) =>
            update((all) => {
                const fills = { ...all.fills };
                if (result) fills[itemId] = { result, by, at: new Date().toISOString(), ...(result === "filled" ? { from: from ?? "spares" } : {}) };
                else delete fills[itemId];
                return { ...all, fills };
            }),
        /** A trip to a back-stock box: a bottle moved to the wall, or none there. */
        move: (itemId: string, variant: string, box: string, result: Move["result"], by: string) =>
            update((all) => {
                const at = new Date().toISOString();
                return { ...all, moves: [...(all.moves ?? []), { id: `${at}/${itemId}/${variant}`, itemId, variant, box, result, by, at }] };
            }),
        /** Take a move back. */
        unmove: (id: string) => update((all) => ({ ...all, moves: (all.moves ?? []).filter((m) => m.id !== id) })),
        /** Somebody looked at a room: what they did not flag is taken as fine. */
        looked: (roomId: string, by: string) => update((all) => ({ ...all, rooms: { ...all.rooms, [roomId]: { by, at: new Date().toISOString() } } })),
        replace: (next: WeeklyLog) => update(() => next),
        clear: () => update(() => EMPTY),
    };
};

/**
 * A week that is under way, for the fixed stories and for "Load sample flags": three rooms looked
 * at by the sample front desk person and a handful of things flagged. The nail area is left
 * unlooked so the manager's page shows what it does with a room nobody has checked.
 */
export const sampleLog = (by = "u-fd-lyn"): WeeklyLog => {
    const start = new Date();
    start.setHours(9, 4, 0, 0);
    const at = (minutes: number) => new Date(start.getTime() + minutes * 60_000).toISOString();
    return {
        flags: {
            "sup-purell-hand-sanitizer": { level: "out", by, at: at(1) },
            "sup-berkley-jensen-paper-towel-ultra-strong": { level: "low", by, at: at(2) },
            "sup-laundry-detergent": { level: "half", by, at: at(3) },
            "sup-starpil-hard-wax-10lb-bag": { level: "low", by, at: at(7) },
            "sup-cootton-pads-4x4": { level: "low", by, at: at(8) },
            "sup-cotton-big-bag": { level: "half", by, at: at(12) },
            "sup-nomi-spa-soak-tablets": { level: "out", by, at: at(13) },
        },
        rooms: {
            "Cleaning Closet": { by, at: at(4) },
            "Wax Room": { by, at: at(9) },
            "Supply Closet": { by, at: at(15) },
        },
        fills: {},
    };
};

/** The same week a little later: the sample restocker has filled one thing from spare stock, one from a delivery, and found none of a third. */
export const sampleLogRestocked = (by = "u-fd-lyn", restocker = "u-tech-2"): WeeklyLog => {
    const log = sampleLog(by);
    const start = new Date();
    start.setHours(10, 30, 0, 0);
    const at = (minutes: number) => new Date(start.getTime() + minutes * 60_000).toISOString();
    return {
        ...log,
        fills: {
            "sup-berkley-jensen-paper-towel-ultra-strong": { result: "filled", from: "spares", by: restocker, at: at(0) },
            "sup-laundry-detergent": { result: "filled", from: "delivery", by: restocker, at: at(3) },
            "sup-purell-hand-sanitizer": { result: "none", by: restocker, at: at(5) },
        },
    };
};
