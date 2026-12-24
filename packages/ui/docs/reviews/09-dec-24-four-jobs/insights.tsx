"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { RealDataBadge, SampleBadge } from "@/components/meraki/status-badges";
import { getItem, locations, users } from "@/data/inventory";
import type { StockRow } from "@/data/inventory";
import type { Item, LocationId } from "@/data/types";
import { formatCurrency } from "@/engine/stock";
import { cx } from "@/utils/cx";
import { dayLabel } from "../08-dec-23-count-by-room/order-day";
import { Tag } from "../08-dec-23-count-by-room/room-walk";
import { flagLabel, sampleLogRestocked, useWeeklyLog, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { AHEAD_CHOICES, DEFAULT_AHEAD, HISTORY_WEEKS, buildInsights, localToday, orderDayFor } from "./insights-data";
import type { AheadDays, RoomInsight } from "./insights-data";
import { MiniBars, Segmented, ShareBar, Stat, TopBar, card } from "./parts";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * What the scans add up to, for the person who reads them and does not order: a dashboard with a
 * card per room, the product groups, what the orders show over the year, and what is likely to
 * run out next. Nothing can be changed here. Every block says where its numbers come from.
 */

export type InsightsTab = "rooms" | "themes" | "trends" | "ahead";
const TABS: { id: InsightsTab; label: string }[] = [
    { id: "rooms", label: "Rooms" },
    { id: "themes", label: "Groups" },
    { id: "trends", label: "Trends" },
    { id: "ahead", label: "Ahead" },
];

const Block = ({ title, source, note, children }: { title: string; source: "real" | "mixed" | "sample" | "week"; note?: string; children: ReactNode }) => (
    <section aria-label={title} className={cx(card, "flex flex-col gap-3 p-4")}>
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <h3 className="text-md font-semibold">{title}</h3>
            <span className="flex flex-wrap items-center gap-1.5">
                {(source === "real" || source === "mixed") && <RealDataBadge />}
                {source === "mixed" && <SampleBadge label="Sample counts" />}
                {source === "sample" && <SampleBadge label="Sample history" />}
                {source === "week" && <SampleBadge label="This week’s scans" />}
            </span>
        </header>
        {children}
        {note && <p className="text-xs text-tertiary">{note}</p>}
    </section>
);

const Line = ({ row, item = row?.item, name, note, end }: { row?: StockRow; item?: Item; name: string; note: ReactNode; end?: ReactNode }) => (
    <li className="flex items-center gap-3 py-2">
        {item && <ItemThumb item={item} size="sm" />}
        <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium">{name}</p>
            <p className="text-sm text-tertiary">{note}</p>
        </div>
        {end}
    </li>
);

const RoomCard = ({ room, open, onToggle, days }: { room: RoomInsight; open: boolean; onToggle: () => void; days: number }) => {
    const flags = room.flagged.length;
    return (
        <li className={card}>
            <AriaButton
                onPress={onToggle}
                aria-expanded={open}
                className="flex w-full cursor-pointer flex-col gap-3 p-4 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
            >
                <span className="flex w-full items-center gap-3">
                    <span
                        className={cx(
                            "flex size-12 shrink-0 items-center justify-center rounded-xl",
                            room.looked ? "bg-success-secondary text-fg-success-primary" : "bg-brand-secondary text-fg-brand-primary",
                        )}
                    >
                        <room.icon className="size-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-lg font-semibold">{room.label}</span>
                        <span className="block truncate text-sm text-tertiary">
                            {room.looked ? `Looked at by ${whoOf(room.looked.by)} · ${whenOf(room.looked.at)}` : "Not looked at this week"}
                        </span>
                    </span>
                    <ChevronDown
                        className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", open && "rotate-180")}
                        aria-hidden="true"
                    />
                </span>
                <span className="flex flex-wrap items-center gap-1.5">
                    {room.out > 0 && <Tag tone="error">{`${room.out} out`}</Tag>}
                    {room.low > 0 && <Tag tone="warning">{`${room.low} low`}</Tag>}
                    {room.half > 0 && <Tag tone="warning">{`${room.half} half`}</Tag>}
                    {room.filled > 0 && <Tag tone="success">{`${room.filled} filled`}</Tag>}
                    {flags === 0 && <span className="text-sm text-tertiary">{room.looked ? "Nothing flagged" : "No flags yet"}</span>}
                    {room.likely.length > 0 && <span className="text-sm text-secondary tabular-nums">· {room.likely.length} likely to run out</span>}
                </span>
            </AriaButton>

            {open && (
                <div className="flex flex-col gap-4 border-t border-secondary p-4">
                    {room.weeks.length > 0 && (
                        <div>
                            <p className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-secondary">
                                Flags a week
                                <SampleBadge label="Sample history" />
                            </p>
                            <MiniBars data={room.weeks} label={`Flags a week in the ${room.label}`} />
                        </div>
                    )}
                    {flags > 0 && (
                        <div>
                            <p className="text-sm font-medium text-secondary">Flagged this week</p>
                            <ul className="divide-y divide-secondary">
                                {room.flagged.map((f) => (
                                    <Line
                                        key={f.row.item.id}
                                        row={f.row}
                                        name={f.row.item.name}
                                        note={`${whoOf(f.flag.by)} · ${whenOf(f.flag.at)}${f.fill ? ` · ${f.fill.result === "filled" ? "filled" : "none to put out"} (${whoOf(f.fill.by)})` : ""}`}
                                        end={<Tag tone={f.flag.level === "out" ? "error" : "warning"}>{flagLabel(f.flag)}</Tag>}
                                    />
                                ))}
                            </ul>
                        </div>
                    )}
                    {room.likely.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-secondary">Likely to run out in {days} days, from the order history</p>
                            <ul className="divide-y divide-secondary">
                                {room.likely.slice(0, 4).map((l) => (
                                    <Line
                                        key={l.row.item.id}
                                        row={l.row}
                                        name={l.row.item.name}
                                        note={l.need.onHandText.replace(/^./, (c) => c.toUpperCase())}
                                        end={l.urgent ? <Tag tone="error">Soon</Tag> : undefined}
                                    />
                                ))}
                            </ul>
                            {room.likely.length > 4 && <p className="text-sm text-tertiary">And {room.likely.length - 4} more.</p>}
                        </div>
                    )}
                    {room.repeats.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-secondary">Keeps getting flagged</p>
                            <ul className="divide-y divide-secondary">
                                {room.repeats.slice(0, 3).map((r) => (
                                    <Line
                                        key={r.row.item.id}
                                        row={r.row}
                                        name={r.row.item.name}
                                        note={`${r.weeks} of the last ${HISTORY_WEEKS + 1} weeks (sample history)`}
                                    />
                                ))}
                            </ul>
                        </div>
                    )}
                    {flags === 0 && room.likely.length === 0 && room.repeats.length === 0 && (
                        <p className="text-sm text-tertiary">
                            {room.total.toLocaleString("en-US")} things are kept here. Nothing is flagged, and there is no order history to predict from.
                        </p>
                    )}
                </div>
            )}
        </li>
    );
};

export interface InsightsProps {
    location?: LocationId;
    /** Read the week from this browser, where the other jobs write it. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to show when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is looking: the id of a sample person. */
    person?: string;
    initialTab?: InsightsTab;
    /** Open with this room's card unfolded (its area name in the data). */
    initialRoom?: string;
    /** How far ahead "likely to run out" looks when the page opens. */
    initialAhead?: AheadDays;
    /** Shown inside the page that holds all four jobs: the hamburger calls this. */
    onMenu?: () => void;
    /** Given when this person may also order: adds a way across to the order. */
    onOrder?: () => void;
}

export const Insights = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    person = "u-owner",
    initialTab = "rooms",
    initialRoom,
    initialAhead = DEFAULT_AHEAD,
    onMenu,
    onOrder,
}: InsightsProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const user = users.find((u) => u.id === person);
    const { log, replace } = useWeeklyLog(location, persist, initialLog);
    const [today] = useState(localToday);
    const [orderDay] = useState(() => orderDayFor(location, persist));
    const [tab, setTab] = useState(initialTab);
    const [openRoom, setOpenRoom] = useState<string | null>(initialRoom ?? null);
    const [aheadDays, setAheadDays] = useState<AheadDays>(initialAhead);
    const data = useMemo(() => buildInsights({ location, log, today, orderDay, aheadDays }), [location, log, today, orderDay, aheadDays]);
    const { totals, ahead, trends } = data;

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar title="Insights" sub={`${place?.shortName} · order day ${dayLabel(orderDay)}`} user={user} onMenu={onMenu} />

            <nav aria-label="Parts" className="sticky top-0 z-10 grid grid-cols-4 border-b border-secondary bg-primary">
                {TABS.map((t) => (
                    <AriaButton
                        key={t.id}
                        onPress={() => {
                            setTab(t.id);
                            window.scrollTo({ top: 0 });
                        }}
                        aria-current={tab === t.id ? "page" : undefined}
                        className={cx(
                            "min-h-12 cursor-pointer border-b-2 text-md font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2",
                            tab === t.id ? "border-brand-solid text-brand-secondary" : "border-transparent text-tertiary",
                        )}
                    >
                        {t.label}
                    </AriaButton>
                ))}
            </nav>

            <main aria-label={TABS.find((t) => t.id === tab)?.label} className="flex flex-1 flex-col gap-4 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {tab === "rooms" && (
                    <>
                        <div className="grid grid-cols-2 gap-2">
                            <Stat value={`${totals.looked} of ${totals.rooms}`} label="rooms looked at this week" />
                            <Stat
                                value={totals.flagged}
                                label={`flagged · ${totals.out} out`}
                                tone={totals.out > 0 ? "error" : totals.flagged > 0 ? "warning" : undefined}
                            />
                            <Stat value={totals.filled} label="filled by the restocker" tone={totals.filled > 0 ? "success" : undefined} />
                            <Stat value={totals.likely} label={`likely to run out in ${aheadDays} days`} />
                        </div>
                        {totals.flagged === 0 && totals.looked === 0 && (
                            <div className={cx(card, "px-5 py-5 text-center")}>
                                <p className="text-md font-semibold">No scans yet this week</p>
                                <p className="mt-1 text-sm text-tertiary">
                                    The rooms fill in as people look and flag. The predictions below come from the order history alone.
                                </p>
                                <AriaButton
                                    onPress={() => replace(sampleLogRestocked())}
                                    className="mx-auto mt-3 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                >
                                    Load a sample week
                                </AriaButton>
                            </div>
                        )}
                        <ul className="flex flex-col gap-3">
                            {data.rooms.map((room) => (
                                <RoomCard
                                    key={room.id}
                                    room={room}
                                    open={openRoom === room.id}
                                    onToggle={() => setOpenRoom(openRoom === room.id ? null : room.id)}
                                    days={aheadDays}
                                />
                            ))}
                        </ul>
                    </>
                )}

                {tab === "themes" && (
                    <>
                        <Block
                            title="What stands out"
                            source="real"
                            note={`From the ${data.cycles} supply orders placed in 2026. The line about this week’s flags is from the scans.`}
                        >
                            <ul className="flex flex-col gap-2">
                                {data.headlines.map((h) => (
                                    <li key={h.text} className="flex gap-2 text-md text-secondary">
                                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-fg-brand-primary" />
                                        {h.text}
                                    </li>
                                ))}
                            </ul>
                        </Block>
                        <ul className="flex flex-col gap-3">
                            {data.themes.map((t) => (
                                <li key={t.name} className={cx(card, "flex flex-col gap-2 p-4")}>
                                    <div className="flex items-baseline justify-between gap-3">
                                        <h3 className="text-md font-semibold">{t.name}</h3>
                                        <span className="shrink-0 text-md font-semibold tabular-nums">{Math.round(t.share * 100)}%</span>
                                    </div>
                                    <ShareBar share={t.share} label={`${Math.round(t.share * 100)}% of the units ordered in 2026`} />
                                    <p className="text-sm text-secondary">{t.finding}</p>
                                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary tabular-nums">
                                        <span>
                                            {t.things} {t.things === 1 ? "thing" : "things"} kept
                                        </span>
                                        {t.flaggedNow > 0 && <Tag tone="warning">{`${t.flaggedNow} flagged now`}</Tag>}
                                        {t.likely > 0 && <span>· {t.likely} likely to run out</span>}
                                    </p>
                                </li>
                            ))}
                        </ul>
                        <p className="text-xs text-tertiary">
                            The groups are the categories in Meraki’s sheet. The percentage is each group’s share of the units on the {data.cycles} supply
                            orders of 2026.
                        </p>
                    </>
                )}

                {tab === "trends" && (
                    <>
                        <Block
                            title="Units ordered, order by order"
                            source="real"
                            note={`Supply orders placed at ${place?.shortName} in 2026. Colors and tips are not counted here.`}
                        >
                            <MiniBars data={trends.volume} label="Units on each supply order" height={72} />
                        </Block>
                        <Block title="On every order" source="real">
                            <ul className="divide-y divide-secondary">
                                {trends.staples.map((t) => (
                                    <Line key={t.row.itemId} item={getItem(t.row.itemId)} name={t.row.name} note={t.note} />
                                ))}
                            </ul>
                        </Block>
                        {trends.climbing.length > 0 && (
                            <Block title="Ordered more lately" source="real">
                                <ul className="divide-y divide-secondary">
                                    {trends.climbing.map((t) => (
                                        <Line key={t.row.itemId} item={getItem(t.row.itemId)} name={t.row.name} note={t.note} />
                                    ))}
                                </ul>
                            </Block>
                        )}
                        {trends.quiet.length > 0 && (
                            <Block title="Not on the last two orders" source="real">
                                <ul className="divide-y divide-secondary">
                                    {trends.quiet.map((t) => (
                                        <Line key={t.row.itemId} item={getItem(t.row.itemId)} name={t.row.name} note={t.note} />
                                    ))}
                                </ul>
                            </Block>
                        )}
                        <Block
                            title="Flagged most often"
                            source="sample"
                            note="The app has no past weeks of flags yet. These seven weeks are generated to show what this list would look like; only this week is from the scans."
                        >
                            <ul className="divide-y divide-secondary">
                                {trends.repeats.map((r) => (
                                    <Line key={r.row.item.id} row={r.row} name={r.row.item.name} note={`${r.weeks} of the last ${HISTORY_WEEKS + 1} weeks`} />
                                ))}
                            </ul>
                        </Block>
                    </>
                )}

                {tab === "ahead" && (
                    <>
                        <div className={cx(card, "p-4")}>
                            <p className="text-md">
                                <span className="font-semibold">
                                    Order day is {dayLabel(orderDay)}, {ahead.until === 0 ? "today" : `in ${ahead.until} ${ahead.until === 1 ? "day" : "days"}`}
                                    .
                                </span>{" "}
                                <span className="text-secondary">As things stand, {ahead.lined} things are lined up for it.</span>
                            </p>
                            {onOrder && (
                                <AriaButton
                                    onPress={onOrder}
                                    className="mt-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg text-md font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                >
                                    Go to the order
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </AriaButton>
                            )}
                        </div>
                        <Segmented
                            label="Look ahead"
                            value={aheadDays}
                            onChange={setAheadDays}
                            options={AHEAD_CHOICES.map((d) => ({ id: d, label: `${d} days` }))}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <Stat value={ahead.urgent.length} label="run out before that order arrives" tone={ahead.urgent.length > 0 ? "error" : undefined} />
                            <Stat value={ahead.noneLeft.length} label="flagged, with none to put out" tone={ahead.noneLeft.length > 0 ? "error" : undefined} />
                            <Stat value={`${ahead.units}`} label={`units across ${ahead.byVendor.length} vendors`} />
                            <Stat value={formatCurrency(ahead.cost)} label="rough cost, sample prices" />
                        </div>

                        {ahead.urgent.length > 0 && (
                            <Block
                                title="Runs out before the order arrives"
                                source="mixed"
                                note="Worked out from how fast each was reordered in 2026 and the last count on file. The last counts are sample numbers until a real count is entered."
                            >
                                <ul className="divide-y divide-secondary">
                                    {ahead.urgent.map(({ line, date }) => (
                                        <Line
                                            key={line.row.item.id}
                                            row={line.row}
                                            name={line.row.item.name}
                                            note={
                                                ((line.daysLeft ?? 0) <= 0
                                                    ? "None left on the last count"
                                                    : `About ${line.daysLeft} days left · ${dayLabel(date)}`) +
                                                (line.looked ? ` · ${whoOf(line.looked.by)} looked at the room and did not flag it` : "")
                                            }
                                        />
                                    ))}
                                </ul>
                            </Block>
                        )}

                        {(ahead.later.length > 0 || ahead.slow > 0) && (
                            <Block title={`Runs out later, in the next ${aheadDays} days`} source="mixed">
                                <ul className="divide-y divide-secondary">
                                    {ahead.later.map(({ line, date }) => (
                                        <Line
                                            key={line.row.item.id}
                                            row={line.row}
                                            name={line.row.item.name}
                                            note={`About ${line.daysLeft} days left · ${dayLabel(date)}`}
                                        />
                                    ))}
                                </ul>
                                {ahead.slow > 0 && (
                                    <p className="text-sm text-tertiary">
                                        {ahead.slow} more {ahead.slow === 1 ? "is" : "are"} at or under the low mark but used slowly: more than {aheadDays} days
                                        left.
                                    </p>
                                )}
                            </Block>
                        )}

                        {ahead.keepMore.length > 0 && (
                            <Block
                                title="Worth keeping more of"
                                source="sample"
                                note="A thing flagged week after week is a sign the usual amount kept is too low. Based on the generated history, so read it as an example."
                            >
                                <ul className="divide-y divide-secondary">
                                    {ahead.keepMore.map((r) => (
                                        <Line
                                            key={r.row.item.id}
                                            row={r.row}
                                            name={r.row.item.name}
                                            note={`Flagged ${r.weeks} of the last ${HISTORY_WEEKS + 1} weeks`}
                                        />
                                    ))}
                                </ul>
                            </Block>
                        )}

                        <Block
                            title="Where the order would go"
                            source="week"
                            note="Prices are sample values until real ones are entered, so the cost is only a size, not a quote."
                        >
                            <ul className="divide-y divide-secondary">
                                {ahead.byVendor.map((v) => (
                                    <li key={v.vendor.id} className="flex items-baseline justify-between gap-3 py-2">
                                        <span className="text-sm font-medium">{v.vendor.name}</span>
                                        <span className="text-sm text-tertiary tabular-nums">
                                            {v.things} {v.things === 1 ? "thing" : "things"} · {formatCurrency(v.cost)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </Block>
                        <p className="text-xs text-tertiary">
                            Only {totals.withHistory} of {totals.supplies} supplies have enough order history for a prediction. The rest show up here only when
                            somebody flags them.
                        </p>
                    </>
                )}

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. Items, rooms, product groups and the 2026 orders come from Meraki’s spreadsheets. This week’s flags
                    are kept in this browser, by sample people. The earlier weeks of flags, the on-hand numbers and the prices are sample values.
                </SampleDataNote>
            </main>
        </div>
    );
};
