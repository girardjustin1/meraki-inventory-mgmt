import type { StockRow } from "@/data/inventory";
import type { FillLevel } from "@/data/types";
import { fillLevelOrderQty, suggestOrderQty } from "@/engine/forecast";
import { FILL_LABEL, formatCount, stockStatus } from "@/engine/stock";
import type { CountEntry } from "./room-walk";
import { FLAG_LABEL, whenOf, whoOf } from "./weekly-log";
import type { Fill, Flag, FlagLevel, RoomCheck, WeeklyLog } from "./weekly-log";

/**
 * The arithmetic behind the two order explorations. Kept beside them, not in the engine: if either
 * becomes a screen, this moves to `engine/` with tests. The quantity to order always comes from
 * the app's own reorder rule (`suggestOrderQty`); what is added here is only which on-hand number
 * to give it.
 */

export interface Need {
    include: boolean;
    qty: number;
    status: ReturnType<typeof stockStatus>;
    counted: boolean;
    onHandText: string;
}

/**
 * What one supply needs, with today's count where there is one.
 * A tick in the sheet's "Order?" column also puts a thing on the list, the same two conditions
 * `reorderSuggestions` uses for the last count.
 */
export const needOf = (row: StockRow, entry: CountEntry | undefined): Need => {
    const { level, forecast, vendor } = row;
    const fill = entry?.fill ?? level.fillLevel;
    const onHand = entry?.qty ?? level.onHand;
    let suggested = forecast?.suggestedOrderQty ?? 0;
    if (entry)
        suggested = fill
            ? fillLevelOrderQty(fill)
            : suggestOrderQty({
                  onHand,
                  par: level.par,
                  dailyUsage: forecast?.dailyUsage ?? 0,
                  leadTimeDays: vendor.leadTimeDays,
                  safetyStock: forecast?.safetyStock ?? 0,
                  reorderPoint: forecast?.reorderPoint ?? 0,
              });
    return {
        include: suggested > 0 || level.reorderRequested,
        qty: Math.max(suggested, level.reorderQty ?? 0, 1),
        status: stockStatus({ ...level, onHand, fillLevel: fill }, forecast),
        counted: Boolean(entry),
        onHandText: fill ? FILL_LABEL[fill].toLowerCase() : `${formatCount(onHand, row.item.unit)} on hand`,
    };
};

/** Bulk orders go out about once a month: the purchase orders in the data are numbered by month. */
export const CYCLE_DAYS = 30;

const DAY = 86_400_000;
const noon = (iso: string) => Date.parse(`${iso}T12:00:00`);
export const daysBetween = (from: string, to: string) => Math.round((noon(to) - noon(from)) / DAY);
export const addDays = (iso: string, days: number) => {
    const d = new Date(noon(iso) + days * DAY);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const dayLabel = (iso: string) => new Date(noon(iso)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

const FLAG_FILL: Record<FlagLevel, FillLevel> = { half: "half", low: "quarter", out: "empty" };

/**
 * A flag is a look, not a count, so it has to be turned into a number before the reorder rule can
 * use it. Out is zero. Low is the reorder point (or one, where there is none). Half is half of par.
 * None of these is ever more than the last count.
 */
const assumed = (row: StockRow, level: FlagLevel): CountEntry => {
    if (row.level.fillLevel) return { fill: FLAG_FILL[level] };
    if (level === "out") return { qty: 0 };
    const point = Math.max(Math.floor(row.forecast?.reorderPoint ?? 0), 1);
    if (level === "low") return { qty: Math.min(row.level.onHand, point) };
    return { qty: Math.min(row.level.onHand, Math.max(Math.ceil((row.level.par ?? 0) / 2), point)) };
};

export type PlanSource = "flag" | "forecast" | "last-count";

export interface PlanLine {
    row: StockRow;
    source: PlanSource;
    need: Need;
    /** On the order unless the manager says otherwise. */
    on: boolean;
    flag?: Flag;
    /** What the person restocking said about it since: filled, or none to put out. */
    fill?: Fill;
    /** Days of stock left at the usual rate, from the last count. */
    daysLeft?: number;
    /** It would run out before an order placed on the order day arrived. */
    urgent?: boolean;
    /** The room was looked at this week and this thing was left alone. */
    looked?: RoomCheck;
}

/**
 * Everything the manager might put on the order placed on `orderDay`, most certain first:
 *
 *  1. what the checker flagged this week;
 *  2. what the order history says will reach its reorder point before the order after this one
 *     (only supplies with a usage estimate can be here);
 *  3. what the last full count had as low, and nobody has flagged since.
 *
 * Group 1 starts ticked, except a thing the restocker has since filled. Filled from a delivery, it
 * is left off altogether: new stock has arrived. Filled from spare stock, it is shown, unticked:
 * the room is fine, and whether the spares need replacing is for the person ordering to say.
 * Group 2 starts ticked unless somebody looked at that room this week and
 * left the thing alone: a person's eyes beat an estimate. Group 3 starts unticked.
 */
export const planOrderDay = ({ rows, log, today, orderDay }: { rows: StockRow[]; log: WeeklyLog; today: string; orderDay: string }): PlanLine[] => {
    const until = Math.max(0, daysBetween(today, orderDay));
    const plan: PlanLine[] = [];
    for (const row of rows) {
        const flag = log.flags[row.item.id];
        if (flag) {
            const need = needOf(row, assumed(row, flag.level));
            const fill = log.fills?.[row.item.id];
            if (fill?.result === "filled" && fill.from === "delivery") continue;
            plan.push({
                row,
                source: "flag",
                on: fill?.result !== "filled",
                flag,
                fill,
                need: {
                    ...need,
                    include: true,
                    counted: false,
                    status: flag.level === "out" ? "out" : "low",
                    onHandText: `flagged ${FLAG_LABEL[flag.level].toLowerCase()} by ${whoOf(flag.by)}, ${whenOf(flag.at)}`,
                },
            });
            continue;
        }

        const looked = log.rooms[row.level.area];
        const usage = row.forecast?.dailyUsage ?? 0;
        if (usage > 0 && !row.level.fillLevel) {
            const point = row.forecast?.reorderPoint ?? 0;
            const onHand = row.level.onHand;
            const daysToLow = Math.max(0, (onHand - point) / usage);
            if (daysToLow <= until + CYCLE_DAYS) {
                const daysLeft = Math.floor(onHand / usage);
                // The rule is asked what to order at the moment the thing is at its reorder point or on order day, whichever has less on the shelf.
                const projected = Math.min(Math.max(0, Math.floor(onHand - usage * until)), Math.floor(point));
                const need = needOf(row, { qty: projected });
                plan.push({
                    row,
                    source: "forecast",
                    on: !looked,
                    looked,
                    daysLeft,
                    urgent: daysLeft < until + row.vendor.leadTimeDays,
                    need: {
                        ...need,
                        include: true,
                        counted: false,
                        status: onHand <= 0 ? "out" : "low",
                        onHandText: onHand <= 0 ? "none left on the last count" : `about ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left at the usual rate`,
                    },
                });
                continue;
            }
        }

        const need = needOf(row, undefined);
        if (need.include) plan.push({ row, source: "last-count", on: false, looked, need: { ...need, onHandText: `${need.onHandText} on the last count` } });
    }
    return plan;
};

/** One line of the list as the order pages use it. */
export interface OrderLine {
    id: string;
    row: StockRow;
    need: Need;
    plan?: PlanLine;
    on: boolean;
    qty: number;
    /** Added by hand: the reorder rule did not ask for it. */
    byHand: boolean;
}
