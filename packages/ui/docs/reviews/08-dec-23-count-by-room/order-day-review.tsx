"use client";

import { useState } from "react";
import { parseDate } from "@internationalized/date";
import { ArrowUpRight, ChevronDown, Flag01 } from "@untitledui/icons";
import type { DateValue } from "react-aria-components";
import { Button as AriaButton } from "react-aria-components";
import { DatePicker } from "@/components/application/date-picker/date-picker";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { unitWord } from "@/components/meraki/quantity-stepper";
import { getItem } from "@/data/inventory";
import { cx } from "@/utils/cx";
import { CYCLE_DAYS, addDays, dayLabel, daysBetween } from "./order-day";
import type { OrderLine } from "./order-day";
import { ROOM_LABEL, Tag } from "./room-walk";
import { FLAG_LABEL, flagLabel, storyHref, whenOf, whoOf } from "./weekly-log";
import type { FlagLevel, WeeklyLog } from "./weekly-log";

/**
 * The first step of the manager's order day: pick the day, then go through what might need
 * ordering, most certain first. Quantities are changed on the next step; here a line is only
 * ticked or not.
 */

const card = "overflow-hidden rounded-2xl border border-secondary bg-primary";
const LEVEL_RANK: Record<FlagLevel, number> = { out: 0, low: 1, half: 2 };

const Row = ({ line, onToggle }: { line: OrderLine; onToggle: (on: boolean) => void }) => {
    const { row, plan } = line;
    const room = ROOM_LABEL[row.level.area] ?? row.level.area;
    return (
        <li className={cx("flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0", !line.on && "bg-secondary")}>
            <Checkbox size="md" aria-label={`Order ${row.item.name}`} isSelected={line.on} onChange={onToggle} />
            <ItemThumb item={row.item} size="md" />
            <div className={cx("min-w-0 flex-1", !line.on && "opacity-70")}>
                <p className="line-clamp-2 text-md font-medium">{row.item.name}</p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
                    {plan?.flag && <Tag tone={plan.flag.level === "out" ? "error" : "warning"}>{flagLabel(plan.flag)}</Tag>}
                    {plan?.fill && (
                        <Tag tone={plan.fill.result === "filled" ? "success" : "error"}>
                            {plan.fill.result === "filled" ? "Filled from spares" : "None to put out"}
                        </Tag>
                    )}
                    {/* Not a Tag: a Tag never wraps, and this wording is wider than the row on a phone. */}
                    {plan?.urgent && (
                        <span className="max-w-full rounded-md bg-error-primary px-2 py-0.5 text-xs font-semibold text-error-primary ring-1 ring-error_subtle ring-inset">
                            Runs out before this order arrives
                        </span>
                    )}
                    <span>
                        {plan?.flag
                            ? `${whoOf(plan.flag.by)} · ${whenOf(plan.flag.at)}`
                            : plan?.source === "last-count" && row.level.reorderRequested && line.need.status === "ok"
                              ? "Ticked on the sheet"
                              : line.need.onHandText.replace(/^./, (c) => c.toUpperCase())}
                    </span>
                </p>
                <p className="text-sm text-tertiary">
                    {room} · {row.vendor.name}
                    {plan?.looked && !plan.flag && ` · room looked at ${whenOf(plan.looked.at)}, not flagged`}
                </p>
                {plan?.fill && (
                    <p className="text-sm text-tertiary">
                        {plan.fill.result === "filled" ? "Filled" : "Checked"} by {whoOf(plan.fill.by)} · {whenOf(plan.fill.at)}
                    </p>
                )}
            </div>
            <p className={cx("shrink-0 text-right text-sm font-medium text-secondary tabular-nums", !line.on && "opacity-70")}>
                {line.qty} {unitWord(line.qty, row.item.unit)}
            </p>
        </li>
    );
};

export interface OrderDayReviewProps {
    lines: OrderLine[];
    log: WeeklyLog;
    today: string;
    orderDay: string;
    onOrderDay: (iso: string) => void;
    onToggle: (id: string, on: boolean) => void;
    /** How many supplies there are, and how many of them have enough order history for an estimate. */
    supplyCount: number;
    historyCount: number;
    onLoadSample: () => void;
}

export const OrderDayReview = ({ lines, log, today, orderDay, onOrderDay, onToggle, supplyCount, historyCount, onLoadSample }: OrderDayReviewProps) => {
    const [showLast, setShowLast] = useState(false);
    /** The day chosen in the open calendar. It becomes the order day on "Apply"; closing any other way drops it. */
    const [draft, setDraft] = useState<DateValue | null>(null);
    const earliest = parseDate(today);
    const until = Math.max(0, daysBetween(today, orderDay));

    const flagged = lines
        .filter((l) => l.plan?.source === "flag")
        .sort((a, b) => LEVEL_RANK[a.plan?.flag?.level ?? "half"] - LEVEL_RANK[b.plan?.flag?.level ?? "half"]);
    const forecast = lines
        .filter((l) => l.plan?.source === "forecast")
        .sort((a, b) => Number(b.plan?.urgent ?? false) - Number(a.plan?.urgent ?? false) || (a.plan?.daysLeft ?? 0) - (b.plan?.daysLeft ?? 0));
    const last = lines.filter((l) => l.plan?.source === "last-count");

    /** Flagged, then filled from a delivery: left off the order, and named so that nobody wonders where they went. */
    const delivered = Object.entries(log.fills ?? {})
        .filter(([id, f]) => f.result === "filled" && f.from === "delivery" && log.flags[id])
        .flatMap(([id]) => getItem(id)?.name ?? []);
    const planned = new Set(lines.map((l) => l.id));
    /** Flags on things this page does not order: colors and tips have their own lists. */
    const others = Object.keys(log.flags).filter((id) => !planned.has(id) && !(log.fills?.[id]?.result === "filled" && log.fills[id]?.from === "delivery"));
    const rooms = [...new Set(lines.map((l) => l.row.level.area).concat(Object.keys(log.rooms)))];
    const lookedAt = rooms.filter((r) => log.rooms[r]);
    const notLooked = [...new Set(lines.map((l) => l.row.level.area))].filter((r) => !log.rooms[r]);

    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 lg:p-6">
            <section aria-label="Order day" className={cx(card, "flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between")}>
                <div className="flex flex-col items-start gap-1.5">
                    <p className="text-sm font-medium text-secondary">Order day</p>
                    <DatePicker
                        aria-label="Order day"
                        size="lg"
                        placement="bottom left"
                        value={draft ?? parseDate(orderDay)}
                        minValue={earliest}
                        onChange={setDraft}
                        onApply={() => draft && draft.compare(earliest) >= 0 && onOrderDay(draft.toString())}
                        onOpenChange={(open) => !open && setDraft(null)}
                    />
                </div>
                <p className="text-md text-secondary sm:max-w-sm sm:text-right" aria-live="polite">
                    <span className="font-semibold text-primary">
                        {until === 0 ? "Today" : `In ${until} ${until === 1 ? "day" : "days"}`} · {dayLabel(orderDay)}.
                    </span>{" "}
                    The order after it would be about {dayLabel(addDays(orderDay, CYCLE_DAYS))}, so this one has to cover until then.
                </p>
            </section>

            <section aria-label="Flagged this week" className="flex flex-col gap-2">
                <div>
                    <h2 className="text-lg font-semibold">Flagged this week</h2>
                    <p className="text-sm text-tertiary">
                        {lookedAt.length > 0
                            ? `Rooms looked at: ${lookedAt.map((r) => `${ROOM_LABEL[r] ?? r} (${whoOf(log.rooms[r]?.by ?? "")})`).join(", ")}.`
                            : "No room has been looked at this week."}
                        {notLooked.length > 0 && ` Not looked at yet: ${notLooked.map((r) => ROOM_LABEL[r] ?? r).join(", ")}.`}
                    </p>
                </div>
                {flagged.length === 0 ? (
                    <div className={cx(card, "px-5 py-6 text-center")}>
                        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                            <Flag01 className="size-6" aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-md font-semibold">Nothing has been flagged this week</p>
                        <p className="mx-auto mt-1 max-w-md text-sm text-tertiary">
                            Flags come from the checker’s page. Flag a few things there and they show up here, or load a sample week to see how this page reads.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                            <AriaButton
                                onPress={onLoadSample}
                                className="flex min-h-11 cursor-pointer items-center rounded-xl bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
                            >
                                Load a sample week
                            </AriaButton>
                            <a
                                href={storyHref("reviews-dec-23-·-count-by-room-checker-·-flag-what-is-low--try-it")}
                                target="_blank"
                                rel="noreferrer"
                                className="flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-md font-semibold text-brand-secondary outline-focus-ring hover:underline focus-visible:outline-2"
                            >
                                Open the checker’s page
                                <ArrowUpRight className="size-5" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                ) : (
                    <ul className={card}>
                        {flagged.map((l) => (
                            <Row key={l.id} line={l} onToggle={(on) => onToggle(l.id, on)} />
                        ))}
                    </ul>
                )}
                {delivered.length > 0 && (
                    <p className="text-sm text-tertiary">
                        Flagged, then filled from a delivery, so left off: {delivered.join(", ")}. Add {delivered.length === 1 ? "it" : "one"} back from the
                        list step if more is needed.
                    </p>
                )}
                {others.length > 0 && (
                    <p className="text-sm text-tertiary">
                        Also flagged, and not ordered from this page (colors and tips have their own lists):{" "}
                        {others.map((id) => `${getItem(id)?.name ?? id} (${FLAG_LABEL[log.flags[id]?.level ?? "low"].toLowerCase()})`).join(", ")}.
                    </p>
                )}
            </section>

            <section aria-label="Likely to run low" className="flex flex-col gap-2">
                <div>
                    <h2 className="text-lg font-semibold">Likely to run low before the order after this one</h2>
                    <p className="text-sm text-tertiary">
                        Worked out from the order history and the last count. Only {historyCount} of {supplyCount} supplies have enough history for this. A line
                        starts unticked when somebody looked at its room this week and left it alone.
                    </p>
                </div>
                {forecast.length === 0 ? (
                    <p className={cx(card, "px-4 py-4 text-md text-secondary")}>Nothing with an order history is due to run low by then.</p>
                ) : (
                    <ul className={card}>
                        {forecast.map((l) => (
                            <Row key={l.id} line={l} onToggle={(on) => onToggle(l.id, on)} />
                        ))}
                    </ul>
                )}
            </section>

            {last.length > 0 && (
                <section aria-label="Low on the last count" className={card}>
                    <AriaButton
                        onPress={() => setShowLast(!showLast)}
                        aria-expanded={showLast}
                        className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                    >
                        <span className="min-w-0 flex-1">
                            <span className="block text-md font-semibold">Low on the last full count, not flagged this week</span>
                            <span className="block text-sm text-tertiary tabular-nums">
                                {last.length} {last.length === 1 ? "thing" : "things"} · {last.filter((l) => l.on).length} ticked · left off unless you tick
                                them
                            </span>
                        </span>
                        <ChevronDown
                            className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", showLast && "rotate-180")}
                            aria-hidden="true"
                        />
                    </AriaButton>
                    {showLast && (
                        <ul className="border-t border-secondary">
                            {last.map((l) => (
                                <Row key={l.id} line={l} onToggle={(on) => onToggle(l.id, on)} />
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </div>
    );
};
