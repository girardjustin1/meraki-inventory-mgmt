import type { FC } from "react";
import { TODAY, items, purchaseOrders, stockRows, vendors } from "@/data/inventory";
import type { StockRow } from "@/data/inventory";
import type { LocationId } from "@/data/types";
import { cyclesOf, demandByItem, demandMix, volumeByCycle } from "@/engine/insights";
import type { DemandRow } from "@/engine/insights";
import { addDays, planOrderDay } from "../08-dec-23-count-by-room/order-day";
import type { PlanLine } from "../08-dec-23-count-by-room/order-day";
import { buildRooms } from "../08-dec-23-count-by-room/room-walk";
import { weekOf } from "../08-dec-23-count-by-room/weekly-log";
import type { Fill, Flag, FlagLevel, RoomCheck, WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";

/**
 * What the insights page shows, worked out in one place. Kept beside the page, not in the engine:
 * it only arranges what the engine and the order-day plan already work out.
 *
 * Three sources, and the page says which is which:
 *  - this week's flags and restock answers, from the log in this browser;
 *  - Meraki's 2026 supply orders (real): what was ordered, order by order. The data layer also
 *    holds sample orders for its current month, built to give the order screens something to
 *    show; they are left out here so that every figure called real is real;
 *  - a SAMPLE history of the seven weeks before this one. The app has no past weeks of flags yet,
 *    so the history is generated to show what a trend from scans would look like.
 */

export const HISTORY_WEEKS = 7;
/** How far ahead "likely to run out" can look, in days of stock left. Past the choice, a thing under its low mark is only used slowly. */
export const AHEAD_CHOICES = [30, 60, 90] as const;
export type AheadDays = (typeof AHEAD_CHOICES)[number];
export const DEFAULT_AHEAD: AheadDays = 60;

export const localToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** The order day set on the Order page in this browser when there is one, or a week from today. */
export const orderDayFor = (location: LocationId, persist: boolean) => {
    if (persist) {
        try {
            const raw = window.localStorage.getItem(`meraki:order-day:v1:${location}`);
            const day = raw ? (JSON.parse(raw) as { orderDay?: string }).orderDay : undefined;
            if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) return day;
        } catch {
            // No storage: fall through to the default.
        }
    }
    return addDays(localToday(), 7);
};

/** A steady number between 0 and 1 for a piece of text, so the sample history is the same on every visit. */
const steady = (text: string) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return ((h >>> 0) % 10_000) / 10_000;
};

/** Sample flags for the weeks before this one, oldest first. Things that are low in the data get flagged more often. */
export const sampleHistory = (rows: StockRow[]): Record<string, FlagLevel>[] =>
    Array.from({ length: HISTORY_WEEKS }, (_, i) => {
        const week: Record<string, FlagLevel> = {};
        for (const row of rows) {
            const chance = row.status === "out" ? 0.7 : row.status === "low" ? 0.38 : row.status === "ok" ? 0.03 : 0.02;
            if (steady(`${row.item.id}/${i}`) >= chance) continue;
            const pick = steady(`${row.item.id}/${i}/level`);
            week[row.item.id] = row.status === "out" ? (pick < 0.5 ? "out" : "low") : row.status === "low" ? (pick < 0.6 ? "low" : "half") : "half";
        }
        return week;
    });

const themeOf = (category: string) =>
    /^uncategori[sz]ed$/i.test(category) ? "Other supplies" : category === "Natural Nail Care - Pedicure" ? "Pedicure care" : category;

const shortMonth = (cycle: string) => new Date(`${cycle}-15T12:00:00`).toLocaleDateString("en-US", { month: "short" });
const pct = (share: number) => `${Math.round(share * 100)}%`;

export interface FlaggedThing {
    row: StockRow;
    flag: Flag;
    fill?: Fill;
}
export interface RepeatThing {
    row: StockRow;
    /** Weeks flagged, out of the sample history plus this week. */
    weeks: number;
}
export interface RoomInsight {
    id: string;
    label: string;
    icon: FC<{ className?: string }>;
    total: number;
    looked?: RoomCheck;
    out: number;
    low: number;
    half: number;
    filled: number;
    noneLeft: number;
    flagged: FlaggedThing[];
    /** What the order history says will run out in this room within the look-ahead, soonest first. */
    likely: PlanLine[];
    /** Flags per week: the sample history, then this week. Empty for a room the history does not cover. */
    weeks: { label: string; value: number; now?: boolean }[];
    repeats: RepeatThing[];
}
export interface ThemeInsight {
    name: string;
    things: number;
    /** Share of all units on 2026 supply orders. */
    share: number;
    qty: number;
    first: number;
    last: number;
    finding: string;
    flaggedNow: number;
    likely: number;
}
export interface TrendThing {
    row: DemandRow;
    note: string;
}

export const buildInsights = ({
    location,
    log,
    today,
    orderDay,
    aheadDays = DEFAULT_AHEAD,
}: {
    location: LocationId;
    log: WeeklyLog;
    today: string;
    orderDay: string;
    aheadDays?: AheadDays;
}) => {
    const supplies = stockRows(location, "supply").filter((r) => !r.item.discontinued);
    const all = stockRows(location);
    const rowById = new Map(all.map((r) => [r.item.id, r]));
    const fills = log.fills ?? {};
    const plan = planOrderDay({ rows: supplies, log, today, orderDay });
    const history = sampleHistory(supplies);
    const forecast = plan.filter((l) => l.source === "forecast").sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0));
    const soon = forecast.filter((l) => (l.daysLeft ?? 0) <= aheadDays);
    const thisWeek = weekOf();
    const weekLabel = (back: number) => {
        const d = new Date(`${addDays(thisWeek, -7 * back)}T12:00:00`);
        return `${d.getMonth() + 1}/${d.getDate()}`;
    };

    // How many weeks each thing was flagged, the sample history plus this week.
    const repeatOf = new Map<string, number>();
    for (const week of history) for (const id of Object.keys(week)) repeatOf.set(id, (repeatOf.get(id) ?? 0) + 1);
    for (const id of Object.keys(log.flags)) if (rowById.get(id)?.item.kind === "supply") repeatOf.set(id, (repeatOf.get(id) ?? 0) + 1);
    const repeats: RepeatThing[] = [...repeatOf.entries()]
        .flatMap(([id, weeks]) => {
            const row = rowById.get(id);
            return row && weeks >= 3 ? [{ row, weeks }] : [];
        })
        .sort((a, b) => b.weeks - a.weeks || a.row.item.name.localeCompare(b.row.item.name));

    // ---------------------------------------------------------------------------------- rooms
    const rooms: RoomInsight[] = buildRooms(location).map((room) => {
        const flagged: FlaggedThing[] = Object.entries(log.flags).flatMap(([id, flag]) => {
            const row = rowById.get(id);
            return row && row.level.area === room.id ? [{ row, flag, fill: fills[id] }] : [];
        });
        const count = (level: FlagLevel) => flagged.filter((f) => f.flag.level === level).length;
        const covered = supplies.some((r) => r.level.area === room.id);
        return {
            id: room.id,
            label: room.label,
            icon: room.icon,
            total: room.total,
            looked: log.rooms[room.id],
            out: count("out"),
            low: count("low"),
            half: count("half"),
            filled: flagged.filter((f) => f.fill?.result === "filled").length,
            noneLeft: flagged.filter((f) => f.fill?.result === "none").length,
            flagged,
            likely: soon.filter((l) => l.row.level.area === room.id),
            weeks: covered
                ? [
                      ...history.map((week, i) => ({
                          label: weekLabel(HISTORY_WEEKS - i),
                          value: Object.keys(week).filter((id) => rowById.get(id)?.level.area === room.id).length,
                      })),
                      { label: "Now", value: flagged.length, now: true },
                  ]
                : [],
            repeats: repeats.filter((r) => r.row.level.area === room.id),
        };
    });

    // --------------------------------------------------------------------------------- themes
    // The sample orders are the ones the data layer generates for its own current month.
    const realOrders = purchaseOrders.filter((po) => po.cycle < TODAY.slice(0, 7));
    const cycles = cyclesOf(realOrders, "supply", location);
    const demand = demandByItem(realOrders, items, { kind: "supply", locationId: location });
    const first = cycles[0] ?? "";
    const last = cycles[cycles.length - 1] ?? "";
    const mix = demandMix(demand, cycles, (r) => themeOf(rowById.get(r.itemId)?.item.category ?? "Uncategorised"));
    const themeNames = [...new Set([...mix.map((m) => m.group), ...supplies.map((r) => themeOf(r.item.category))])];
    const themes: ThemeInsight[] = themeNames
        .map((name) => {
            const m = mix.find((x) => x.group === name);
            const inTheme = supplies.filter((r) => themeOf(r.item.category) === name);
            const from = m?.shareByCycle[first] ?? 0;
            const to = m?.shareByCycle[last] ?? 0;
            const finding = !m
                ? "Not on any 2026 order."
                : to - from >= 0.05
                  ? `A bigger part of the order: ${pct(from)} in ${shortMonth(first)}, ${pct(to)} in ${shortMonth(last)}.`
                  : from - to >= 0.05
                    ? `A smaller part of the order: ${pct(from)} in ${shortMonth(first)}, ${pct(to)} in ${shortMonth(last)}.`
                    : `Steady: about ${pct(m.share)} of every order.`;
            return {
                name,
                things: inTheme.length,
                share: m?.share ?? 0,
                qty: m?.qty ?? 0,
                first: from,
                last: to,
                finding,
                flaggedNow: inTheme.filter((r) => log.flags[r.item.id]).length,
                likely: soon.filter((l) => themeOf(l.row.item.category) === name).length,
            };
        })
        .sort((a, b) => b.share - a.share || b.things - a.things);

    // --------------------------------------------------------------------------------- trends
    const volume = volumeByCycle(realOrders, "supply", location).map((v) => ({ label: shortMonth(v.cycle), value: v.qty, now: v.cycle === last }));
    const staples: TrendThing[] = demand
        .filter((d) => d.cycles === cycles.length)
        .map((row) => ({ row, note: `${row.qty} in all, about ${Math.round(row.qty / cycles.length)} an order` }));
    const climbing: TrendThing[] = demand
        .flatMap((row) => {
            const lastQty = row.byCycle[last] ?? 0;
            const before = cycles.length > 1 ? (row.qty - lastQty) / (cycles.length - 1) : 0;
            return row.cycles >= 2 && lastQty >= 2 && lastQty > before * 1.5 ? [{ row, lastQty, before }] : [];
        })
        .sort((a, b) => b.lastQty - b.before - (a.lastQty - a.before))
        .slice(0, 5)
        .map(({ row, lastQty, before }) => ({
            row,
            note: `${lastQty} on the ${shortMonth(last)} order, about ${Math.max(1, Math.round(before))} an order before`,
        }));
    const quiet: TrendThing[] = demand
        .filter((row) => cycles.slice(-2).every((c) => !row.byCycle[c]) && row.qty >= 4)
        .slice(0, 5)
        .map((row) => ({ row, note: `${row.qty} ordered up to ${shortMonth(row.lastCycle)}, none since` }));

    // ------------------------------------------------------------------------------ predictions
    const until = Math.max(0, Math.round((Date.parse(`${orderDay}T12:00:00`) - Date.parse(`${today}T12:00:00`)) / 86_400_000));
    const runsOut = soon.map((line) => ({ line, date: addDays(today, line.daysLeft ?? 0) }));
    const lined = plan.filter((l) => l.on);
    const byVendor = vendors
        .map((vendor) => {
            const lines = lined.filter((l) => l.row.vendor.id === vendor.id);
            return { vendor, things: lines.length, cost: lines.reduce((n, l) => n + l.need.qty * (l.row.item.unitCost ?? 0), 0) };
        })
        .filter((v) => v.things > 0)
        .sort((a, b) => b.things - a.things);

    // -------------------------------------------------------------------------------- headlines
    const riser = [...themes].sort((a, b) => b.last - b.first - (a.last - a.first))[0];
    const faller = [...themes].sort((a, b) => a.last - a.first - (b.last - b.first))[0];
    const busiest = [...rooms].sort((a, b) => b.flagged.length - a.flagged.length)[0];
    const headlines: { text: string; real: boolean }[] = [
        ...(riser && riser.last - riser.first >= 0.05
            ? [
                  {
                      text: `${riser.name} went from ${pct(riser.first)} of the ${shortMonth(first)} order to ${pct(riser.last)} of the ${shortMonth(last)} one.`,
                      real: true,
                  },
              ]
            : []),
        ...(faller && faller.first - faller.last >= 0.05
            ? [
                  {
                      text: `${faller.name} went the other way: ${pct(faller.first)} of the ${shortMonth(first)} order, ${pct(faller.last)} of the ${shortMonth(last)} one.`,
                      real: true,
                  },
              ]
            : []),
        ...(staples.length > 0
            ? [
                  {
                      text: `${staples.length} ${staples.length === 1 ? "thing was" : "things were"} on every one of the ${cycles.length} supply orders this year.`,
                      real: true,
                  },
              ]
            : []),
        ...(busiest && busiest.flagged.length > 0
            ? [{ text: `${busiest.label} has the most flags this week: ${busiest.flagged.length} of the ${Object.keys(log.flags).length}.`, real: false }]
            : []),
    ];

    return {
        rooms,
        themes,
        headlines,
        cycles: cycles.length,
        trends: { volume, staples, climbing, quiet, repeats: repeats.slice(0, 6) },
        ahead: {
            until,
            urgent: runsOut.filter((r) => r.line.urgent),
            later: runsOut.filter((r) => !r.line.urgent),
            /** At or under the low mark, but with more days of stock than the look-ahead at the usual rate. */
            slow: forecast.length - soon.length,
            noneLeft: plan.filter((l) => l.fill?.result === "none"),
            lined: lined.length,
            units: lined.reduce((n, l) => n + l.need.qty, 0),
            cost: byVendor.reduce((n, v) => n + v.cost, 0),
            byVendor,
            keepMore: repeats.filter((r) => r.weeks >= 4).slice(0, 5),
        },
        totals: {
            rooms: rooms.length,
            looked: rooms.filter((r) => r.looked).length,
            flagged: Object.keys(log.flags).filter((id) => rowById.has(id)).length,
            out: rooms.reduce((n, r) => n + r.out, 0),
            filled: Object.values(fills).filter((f) => f.result === "filled").length,
            likely: runsOut.length,
            withHistory: supplies.filter((r) => (r.forecast?.dailyUsage ?? 0) > 0).length,
            supplies: supplies.length,
        },
    };
};

export type Insights = ReturnType<typeof buildInsights>;
