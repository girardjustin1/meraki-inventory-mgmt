"use client";

import { useMemo, useState } from "react";
import { Check, PackageCheck, ReverseLeft, Scan } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { DEMO_CODES, labelCodeForItem, lookupCode } from "@/components/meraki/scan-lookup";
import { locations, users } from "@/data/inventory";
import type { LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { buildRows, titleOf, whereOf } from "../08-dec-23-count-by-room/look-up";
import type { LookUpRow } from "../08-dec-23-count-by-room/look-up";
import { ROOM_LABEL, Tag } from "../08-dec-23-count-by-room/room-walk";
import { FILL_SOURCE_LABEL, flagLabel, sampleLog, useWeeklyLog, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { Fill, FillResult, FillSource, Flag, WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { ScanSheet, Segmented, TopBar, card, primaryButton, quietButton } from "./parts";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * The restocker's phone. It lists what was flagged this week, room by room. The person fills a
 * thing, scans it, and confirms: "Filled", or "None to put out" when there was nothing left to
 * bring. Before filling, the person says where the stock is coming from: spare stock kept in the
 * salon, or a delivery that just came in. Filled from a delivery, a thing comes off the order.
 * Filled from spare stock, it stays on the order page, unticked. With none left, it stays on,
 * marked. Each answer records who and when, in the same log the checker and the order page use.
 */

const LEVEL_RANK = { out: 0, low: 1, half: 2 } as const;

const Answer = ({ row, flag, fill, onFill }: { row: LookUpRow; flag?: Flag; fill?: Fill; onFill: (result: FillResult | undefined) => void }) => (
    <li
        className={cx(
            "border-b border-secondary px-4 py-3 last:border-b-0",
            fill && (fill.result === "filled" ? "bg-success-primary/60" : "bg-error-primary/60"),
        )}
    >
        <div className="flex items-center gap-3">
            <ItemThumb item={row.item} size="md" />
            <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-md font-medium">{titleOf(row.item)}</p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
                    {flag ? <Tag tone={flag.level === "out" ? "error" : "warning"}>{flagLabel(flag)}</Tag> : <span>Not flagged this week</span>}
                    {flag && (
                        <span>
                            {whoOf(flag.by)} · {whenOf(flag.at)}
                        </span>
                    )}
                </p>
                <p className="truncate text-sm text-tertiary">{whereOf(row)}</p>
            </div>
        </div>
        {fill ? (
            <div className="mt-2 flex items-center justify-between gap-2 pl-13">
                <p className="text-sm font-medium text-secondary">
                    {fill.result === "filled" ? `Filled from ${FILL_SOURCE_LABEL[fill.from ?? "spares"]}` : "None to put out"} · {whoOf(fill.by)} ·{" "}
                    {whenOf(fill.at)}
                </p>
                <AriaButton
                    onPress={() => onFill(undefined)}
                    aria-label={`Take back the answer for ${row.item.name}`}
                    className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                >
                    <ReverseLeft className="size-4" aria-hidden="true" />
                    Undo
                </AriaButton>
            </div>
        ) : (
            <div role="group" aria-label={`Restock ${row.item.name}`} className="mt-3 grid grid-cols-2 gap-2">
                <AriaButton onPress={() => onFill("filled")} className={cx(primaryButton, "min-h-11 px-2")}>
                    <Check className="size-5" aria-hidden="true" />
                    Filled
                </AriaButton>
                <AriaButton onPress={() => onFill("none")} className={cx(quietButton, "min-h-11 px-2")}>
                    None to put out
                </AriaButton>
            </div>
        )}
    </li>
);

export interface RestockProps {
    location?: LocationId;
    /** Keep the week in this browser and share it with the other jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is restocking: the id of a sample person. */
    person?: string;
    /** Open with the scanner showing. */
    initialScan?: boolean;
    /** Open with the scanner showing this thing, as if its barcode had just been read. */
    initialScanItem?: string;
    /** Where the stock is coming from when the page opens. */
    initialFrom?: FillSource;
    /** Shown inside the page that holds all four jobs: the hamburger calls this. */
    onMenu?: () => void;
}

export const Restock = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    person = "u-tech-2",
    initialScan = false,
    initialScanItem,
    initialFrom = "spares",
    onMenu,
}: RestockProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const user = users.find((u) => u.id === person);
    const rows = useMemo(() => buildRows(location), [location]);
    const byId = useMemo(() => new Map(rows.map((r) => [r.item.id, r])), [rows]);
    const { log, fill, replace } = useWeeklyLog(location, persist, initialLog);
    const fills = log.fills ?? {};
    const [scan, setScan] = useState<{ open: boolean; ids: string[]; note?: string }>({
        open: initialScan || Boolean(initialScanItem),
        ids: initialScanItem ? [initialScanItem] : [],
    });
    const closeScan = () => setScan({ open: false, ids: [] });
    // Asked once for the run, not once a thing: a restock run usually comes from one place.
    const [from, setFrom] = useState<FillSource>(initialFrom);
    const source = (
        <Segmented
            label="Filling from"
            value={from}
            onChange={setFrom}
            options={[
                { id: "spares", label: "Spare stock" },
                { id: "delivery", label: "A delivery" },
            ]}
        />
    );

    // What is waiting, room by room, the emptiest first.
    const flaggedIds = Object.keys(log.flags).filter((id) => byId.has(id));
    const waiting = flaggedIds.filter((id) => !fills[id]);
    const done = Object.keys(fills).filter((id) => byId.has(id));
    const groups = new Map<string, string[]>();
    for (const id of waiting) {
        const area = byId.get(id)?.level.area ?? "";
        groups.set(area, [...(groups.get(area) ?? []), id]);
    }
    for (const ids of groups.values()) ids.sort((x, y) => LEVEL_RANK[log.flags[x]?.level ?? "half"] - LEVEL_RANK[log.flags[y]?.level ?? "half"]);
    const byRoom = [...groups.entries()];

    // The scanner offers the things that are waiting, so a tap stands in for holding one up to the camera.
    const codes = [...waiting.slice(0, 5).map(labelCodeForItem), ...DEMO_CODES.slice(0, 2)];

    const onCode = (code: string) => {
        const result = lookupCode(code, location);
        if (result.kind === "item") {
            setScan(
                byId.has(result.item.id)
                    ? { open: true, ids: [result.item.id] }
                    : { open: true, ids: [], note: `${result.item.name} is not kept at ${place?.shortName ?? "this location"}.` },
            );
        } else if (result.kind === "shelf") {
            const ids = waiting.filter((id) => {
                const level = byId.get(id)?.level;
                return level?.area === result.area && level.shelf === result.shelf;
            });
            const name = `${/^\d/.test(result.shelf) ? `Shelf ${result.shelf}` : result.shelf}, ${ROOM_LABEL[result.area] ?? result.area}`;
            setScan(
                ids.length > 0
                    ? { open: true, ids, note: `${name}: ${ids.length} waiting.` }
                    : { open: true, ids: [], note: `${name}: nothing is waiting here.` },
            );
        } else {
            setScan({ open: true, ids: [], note: `Nothing in the catalog carries the code ${code}.` });
        }
    };

    const answer = (id: string) => (result: FillResult | undefined) => fill(id, result, person, from);

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar title="Restock" sub={`${place?.shortName} · ${waiting.length} to fill · ${done.length} done`} user={user} onMenu={onMenu} />

            <div className="bg-primary px-4 pt-4 pb-4">
                <p className="text-md text-secondary">
                    Say where the stock is coming from. Then fill a thing, scan it, and say it is done. If there is none left to bring, say so: the person
                    ordering will see it.
                </p>
                <div className="mt-3">{source}</div>
                <AriaButton onPress={() => setScan({ open: true, ids: [] })} className={cx(primaryButton, "mt-3 min-h-14 w-full text-lg")}>
                    <Scan className="size-6" aria-hidden="true" />
                    Scan what you filled
                </AriaButton>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {waiting.length === 0 && (
                    <div className={cx(card, "px-5 py-6 text-center")}>
                        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                            <PackageCheck className="size-6" aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-md font-semibold">{flaggedIds.length === 0 ? "Nothing is waiting" : "Everything flagged has an answer"}</p>
                        <p className="mt-1 text-sm text-tertiary">
                            {flaggedIds.length === 0 ? "When somebody flags a thing as low, it shows up here." : "New flags show up here as they are made."}
                        </p>
                        {flaggedIds.length === 0 && (
                            <AriaButton
                                onPress={() => replace(sampleLog())}
                                className="mx-auto mt-4 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                            >
                                Load a sample week
                            </AriaButton>
                        )}
                    </div>
                )}

                {byRoom.map(([area, ids]) => (
                    <section key={area} aria-label={ROOM_LABEL[area] ?? area}>
                        <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                            {ROOM_LABEL[area] ?? area}
                            <span className="text-sm font-medium text-tertiary tabular-nums">{ids.length} to fill</span>
                        </h2>
                        <ul className={card}>
                            {ids.map((id) => {
                                const row = byId.get(id);
                                return row ? <Answer key={id} row={row} flag={log.flags[id]} onFill={answer(id)} /> : null;
                            })}
                        </ul>
                    </section>
                ))}

                {done.length > 0 && (
                    <section aria-label="Done">
                        <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                            Done
                            <span className="text-sm font-medium text-tertiary tabular-nums">
                                {done.filter((id) => fills[id]?.result === "filled").length} filled · {done.filter((id) => fills[id]?.result === "none").length}{" "}
                                with none left
                            </span>
                        </h2>
                        <ul className={card}>
                            {done.map((id) => {
                                const row = byId.get(id);
                                return row ? <Answer key={id} row={row} flag={log.flags[id]} fill={fills[id]} onFill={answer(id)} /> : null;
                            })}
                        </ul>
                    </section>
                )}

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. Rooms, shelves and items come from Meraki’s spreadsheets. The people are sample people, and the
                    flags and answers are kept in this browser only.
                </SampleDataNote>
            </div>

            <ScanSheet
                isOpen={scan.open}
                onClose={closeScan}
                location={location}
                onCode={onCode}
                paused={scan.ids.length > 0}
                codes={codes}
                hint="Point at the barcode on what you just filled, or at a shelf label"
            >
                {scan.ids.length === 0 && !scan.note && (
                    <p className="text-md text-secondary">When a code is read, the thing is named here and you confirm it was filled.</p>
                )}
                {scan.note && <p className={cx(card, "px-4 py-3 text-md text-secondary")}>{scan.note}</p>}
                {scan.ids.length > 0 && (
                    <section aria-label="Scanned" className="flex flex-col gap-3">
                        <h3 className="text-lg font-semibold">{scan.ids.length === 1 ? "Did you fill it?" : "Which did you fill?"}</h3>
                        {source}
                        <ul className={card}>
                            {scan.ids.map((id) => {
                                const row = byId.get(id);
                                return row ? <Answer key={id} row={row} flag={log.flags[id]} fill={fills[id]} onFill={answer(id)} /> : null;
                            })}
                        </ul>
                        <div className="grid grid-cols-2 gap-2">
                            <AriaButton onPress={() => setScan({ open: true, ids: [] })} className={quietButton}>
                                <Scan className="size-5" aria-hidden="true" />
                                Scan another
                            </AriaButton>
                            <AriaButton onPress={closeScan} className={primaryButton}>
                                <Check className="size-5" aria-hidden="true" />
                                Done
                            </AriaButton>
                        </div>
                    </section>
                )}
            </ScanSheet>
        </div>
    );
};
