"use client";

import { useMemo, useState } from "react";
import { Archive, Check, ChevronDown, ReverseLeft, Scan, SearchLg } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Input } from "@/components/base/input/input";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { DEMO_CODES, labelCodeForItem, lookupCode } from "@/components/meraki/scan-lookup";
import { locations, users } from "@/data/inventory";
import type { LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { titleOf } from "../08-dec-23-count-by-room/look-up";
import { Tag } from "../08-dec-23-count-by-room/room-walk";
import { flagLabel, useWeeklyLog, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { Move, WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { ScanSheet, TopBar, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { boxIsOut, buildBoxLines, byBoxName, foundNone, movedCount, sampleLogWithMoves, sparesLeft } from "./boxes";
import type { BoxLine } from "./boxes";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * The fifth job. A color runs out on the wall; its spare bottles are in a labeled box on the
 * back-stock shelf. Somebody takes a bottle out of the box, puts it on the wall, and says so
 * here with one tap. That is the whole job: nothing is counted and nothing is typed.
 *
 * The app does the arithmetic. Each move takes one off what the box should hold, and when the
 * box should hold none, or the person says they found none, the color is marked for whoever
 * orders. If the color had been flagged on the wall, the move also answers that flag, so it
 * drops off the restock list.
 *
 * It was the owner's ask, and it is its own job so it can be given to the front desk without
 * giving them the rest of restocking.
 */

const finishOf = (line: BoxLine) => line.variant.label;

const Line = ({
    line,
    moves,
    flagged,
    onMove,
}: {
    line: BoxLine;
    moves: Move[];
    /** What the checker said about this color on the wall, when it was flagged. */
    flagged?: string;
    onMove: (result: Move["result"]) => void;
}) => {
    const left = sparesLeft(line, moves);
    const moved = movedCount(line, moves);
    const none = foundNone(line, moves);
    return (
        <li className={cx("border-b border-secondary px-4 py-3 last:border-b-0", none && "bg-error-primary/60")}>
            <div className="flex items-center gap-3">
                <ItemThumb item={line.item} size="md" />
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-md font-medium">{titleOf(line.item)}</p>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
                        <span>
                            {finishOf(line)} · box <span className="font-semibold text-secondary">{line.box}</span>
                        </span>
                        {flagged && <Tag tone={flagged === "Low" ? "warning" : "error"}>{`${flagged} on the wall`}</Tag>}
                    </p>
                    <p data-left className={cx("text-sm font-medium tabular-nums", none || left === 0 ? "text-error-primary" : "text-secondary")}>
                        {none
                            ? "Found none in the box"
                            : left === 0
                              ? "The box should have none left"
                              : `${left} spare${left === 1 ? "" : "s"} should be in the box`}
                        {moved > 0 && <span className="font-normal text-tertiary"> · {moved} moved this week</span>}
                    </p>
                </div>
            </div>
            <div role="group" aria-label={`Move ${line.item.name}, ${finishOf(line)}`} className="mt-3 grid grid-cols-2 gap-2">
                <AriaButton onPress={() => onMove("moved")} className={cx(primaryButton, "min-h-11 px-2 whitespace-nowrap")}>
                    <Check className="size-5 shrink-0" aria-hidden="true" />
                    Moved 1
                </AriaButton>
                <AriaButton
                    onPress={() => onMove("none")}
                    isDisabled={none}
                    className={cx(quietButton, "min-h-11 px-2 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50")}
                >
                    Box empty
                </AriaButton>
            </div>
        </li>
    );
};

export interface MoveStockProps {
    location?: LocationId;
    /** Keep the week in this browser and share it with the other jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is moving stock: the id of a sample person. */
    person?: string;
    /** Open with the scanner showing. */
    initialScan?: boolean;
    /** Open with the scanner showing this color, as if its bottle had just been read. */
    initialScanItem?: string;
    /** Text already typed in "Find a color". */
    initialQuery?: string;
    /** Open with this box unfolded. */
    initialBox?: string;
    /** Shown inside the page that holds all the jobs: the hamburger calls this. */
    onMenu?: () => void;
}

export const MoveStock = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    person = "u-fd-lyn",
    initialScan = false,
    initialScanItem,
    initialQuery = "",
    initialBox,
    onMenu,
}: MoveStockProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const user = users.find((u) => u.id === person);
    const lines = useMemo(() => buildBoxLines(location), [location]);
    const { log, move, unmove, fill, replace } = useWeeklyLog(location, persist, initialLog);
    const moves = log.moves ?? [];
    const fills = log.fills ?? {};
    const [query, setQuery] = useState(initialQuery);
    const [openBox, setOpenBox] = useState<string | null>(initialBox ?? null);
    const [scan, setScan] = useState<{ open: boolean; itemId?: string; note?: string }>({
        open: initialScan || Boolean(initialScanItem),
        itemId: initialScanItem,
    });
    const closeScan = () => setScan({ open: false });

    const linesOf = (itemId: string) => lines.filter((l) => l.item.id === itemId);
    const boxes = useMemo(() => {
        const map = new Map<string, BoxLine[]>();
        for (const line of lines) map.set(line.box, [...(map.get(line.box) ?? []), line]);
        return [...map.entries()].sort((a, b) => byBoxName(a[0], b[0]));
    }, [lines]);

    // Colors flagged on the wall this week that have a box to go to and no answer yet.
    const waiting = lines.filter((l) => log.flags[l.item.id] && !fills[l.item.id]);
    const waitingColors = new Set(waiting.map((l) => l.item.id)).size;
    const q = query.trim().toLowerCase();
    const found = q
        ? lines
              .filter((l) =>
                  [l.item.colorCode, l.item.sku, l.item.name, l.box].some((text) =>
                      (text ?? "").toLowerCase()[text === l.item.name ? "includes" : "startsWith"](q),
                  ),
              )
              .slice(0, 12)
        : [];
    const movedThisWeek = moves.filter((m) => m.result === "moved").length;
    const out = lines.filter((l) => boxIsOut(l, moves));

    const record = (line: BoxLine) => (result: Move["result"]) => {
        move(line.item.id, line.variant.id, line.box, result, person);
        // A color flagged on the wall gets its answer from the move, so nobody is sent to fill it twice.
        if (log.flags[line.item.id] && !fills[line.item.id]) fill(line.item.id, result === "moved" ? "filled" : "none", person, "spares");
    };
    const undo = (m: Move) => {
        unmove(m.id);
        const others = moves.filter((x) => x.id !== m.id && x.itemId === m.itemId);
        if (others.length === 0 && fills[m.itemId]?.by === m.by) fill(m.itemId, undefined, person);
    };
    const flagOf = (line: BoxLine) => {
        const flag = log.flags[line.item.id];
        return flag ? flagLabel(flag) : undefined;
    };

    // The scanner offers a few boxed colors, so a tap stands in for holding a bottle up to the camera.
    const codes = [...new Set([...waiting, ...lines].map((l) => l.item.id))].slice(0, 5).map(labelCodeForItem).concat(DEMO_CODES.slice(0, 1));
    const onCode = (code: string) => {
        const result = lookupCode(code, location);
        if (result.kind !== "item") return setScan({ open: true, note: `Nothing in the catalog carries the code ${code}.` });
        setScan(
            linesOf(result.item.id).length > 0
                ? { open: true, itemId: result.item.id }
                : { open: true, note: `${titleOf(result.item)} has no back-stock box on the list. Its spares are kept somewhere else, or it has none.` },
        );
    };

    const list = (some: BoxLine[]) => (
        <ul className={card}>
            {some.map((line) => (
                <Line key={line.key} line={line} moves={moves} flagged={flagOf(line)} onMove={record(line)} />
            ))}
        </ul>
    );

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar
                title="Move stock"
                sub={`${place?.shortName} · ${movedThisWeek} moved this week · ${out.length} with no spares`}
                user={user}
                onMenu={onMenu}
            />

            <div className="flex flex-col gap-3 bg-primary px-4 pt-4 pb-4">
                <p className="text-md text-secondary">
                    Take a bottle out of its box, put it on the wall, and say so here. The app takes one off the box by itself. If the box has none, say that
                    instead: the person ordering will see it.
                </p>
                <AriaButton onPress={() => setScan({ open: true })} className={cx(primaryButton, "min-h-14 w-full text-lg")}>
                    <Scan className="size-6" aria-hidden="true" />
                    Scan the bottle
                </AriaButton>
                <Input
                    size="md"
                    icon={SearchLg}
                    aria-label="Find a color"
                    placeholder="Find a color: its code, its name, or a box"
                    value={query}
                    onChange={setQuery}
                />
            </div>

            <div className="flex flex-1 flex-col gap-5 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {lines.length === 0 ? (
                    <div className={cx(card, "px-5 py-6 text-center")}>
                        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                            <Archive className="size-6" aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-md font-semibold">No back-stock boxes are on the list for {place?.shortName}</p>
                        <p className="mt-1 text-sm text-tertiary">
                            The boxes come from the polish sheet, and the sheet in the prototype only covers Lynnfield. When this salon’s boxes are written
                            down, they show up here.
                        </p>
                    </div>
                ) : q ? (
                    <section aria-label="Found">
                        <h2 className="mb-2 text-lg font-semibold">{found.length === 0 ? "Nothing matches" : "Found"}</h2>
                        {found.length === 0 ? (
                            <p className={cx(card, "px-4 py-3 text-md text-secondary")}>
                                No color with a back-stock box matches “{query.trim()}”. Try the code on the bottle, a few letters of its name, or the code on
                                the box.
                            </p>
                        ) : (
                            list(found)
                        )}
                    </section>
                ) : (
                    <>
                        <section aria-label="Flagged on the wall">
                            <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                                Flagged on the wall
                                <span className="text-sm font-medium text-tertiary tabular-nums">
                                    {waitingColors} color{waitingColors === 1 ? "" : "s"} waiting
                                </span>
                            </h2>
                            {waiting.length > 0 ? (
                                list(waiting)
                            ) : (
                                <div className={cx(card, "px-5 py-5 text-center")}>
                                    <p className="text-md font-semibold">No color is waiting</p>
                                    <p className="mt-1 text-sm text-tertiary">
                                        When a checker flags a color on the wall that has spares in a box, it shows up here. You can still scan any bottle you
                                        move.
                                    </p>
                                    {Object.keys(log.flags).length === 0 && (
                                        <AriaButton
                                            onPress={() => replace(sampleLogWithMoves())}
                                            className="mx-auto mt-3 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                        >
                                            Load a sample week
                                        </AriaButton>
                                    )}
                                </div>
                            )}
                        </section>

                        <section aria-label="Boxes">
                            <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                                Boxes
                                <span className="text-sm font-medium text-tertiary tabular-nums">{boxes.length} on the back-stock shelf</span>
                            </h2>
                            <ul className={card}>
                                {boxes.map(([box, inBox]) => {
                                    const isOpen = openBox === box;
                                    const spares = inBox.reduce((n, l) => n + sparesLeft(l, moves), 0);
                                    const empty = inBox.filter((l) => boxIsOut(l, moves)).length;
                                    return (
                                        <li key={box} className="border-b border-secondary last:border-b-0">
                                            <AriaButton
                                                onPress={() => setOpenBox(isOpen ? null : box)}
                                                aria-expanded={isOpen}
                                                className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                            >
                                                <span className="flex h-10 min-w-14 shrink-0 items-center justify-center rounded-lg bg-secondary px-2 text-md font-semibold tabular-nums ring-1 ring-secondary ring-inset">
                                                    {box}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-md font-medium tabular-nums">
                                                        {inBox.length} color{inBox.length === 1 ? "" : "s"} · {spares} spare{spares === 1 ? "" : "s"}
                                                    </span>
                                                    {empty > 0 && (
                                                        <span className="block text-sm font-medium text-error-primary tabular-nums">
                                                            {empty} with none left
                                                        </span>
                                                    )}
                                                </span>
                                                <ChevronDown
                                                    className={cx(
                                                        "size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear",
                                                        isOpen && "rotate-180",
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </AriaButton>
                                            {isOpen && (
                                                <ul className="bg-secondary_subtle border-t border-secondary">
                                                    {inBox.map((line) => (
                                                        <Line key={line.key} line={line} moves={moves} flagged={flagOf(line)} onMove={record(line)} />
                                                    ))}
                                                </ul>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    </>
                )}

                {moves.length > 0 && (
                    <section aria-label="This week">
                        <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                            This week
                            <span className="text-sm font-medium text-tertiary tabular-nums">
                                {movedThisWeek} moved · {moves.length - movedThisWeek} found empty
                            </span>
                        </h2>
                        <ul className={card}>
                            {[...moves].reverse().map((m) => {
                                const line = lines.find((l) => l.item.id === m.itemId && l.variant.id === m.variant);
                                if (!line) return null;
                                return (
                                    <li key={m.id} className="flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0">
                                        <ItemThumb item={line.item} size="md" />
                                        <div className="min-w-0 flex-1">
                                            <p className="line-clamp-2 text-md font-medium">{titleOf(line.item)}</p>
                                            <p className={cx("text-sm font-medium", m.result === "none" ? "text-error-primary" : "text-secondary")}>
                                                {m.result === "moved"
                                                    ? `1 ${finishOf(line).toLowerCase()} from box ${m.box} to the wall`
                                                    : `None in box ${m.box}`}
                                            </p>
                                            <p className="truncate text-sm text-tertiary">
                                                {whoOf(m.by)} · {whenOf(m.at)}
                                            </p>
                                        </div>
                                        <AriaButton
                                            onPress={() => undo(m)}
                                            aria-label={`Take back the move of ${line.item.name}`}
                                            className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                        >
                                            <ReverseLeft className="size-4" aria-hidden="true" />
                                            Undo
                                        </AriaButton>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. The colors, their box codes and the spares in each box come from Meraki’s polish sheet as it was
                    imported; the people are sample people, and the moves are kept in this browser only.
                </SampleDataNote>
            </div>

            <ScanSheet
                isOpen={scan.open}
                onClose={closeScan}
                location={location}
                onCode={onCode}
                paused={Boolean(scan.itemId)}
                codes={codes}
                hint="Point at the code on top of the bottle, or at its barcode"
            >
                {!scan.itemId && !scan.note && (
                    <p className="text-md text-secondary">When the bottle is read, its box is named here and you say what you did.</p>
                )}
                {scan.note && <p className={cx(card, "px-4 py-3 text-md text-secondary")}>{scan.note}</p>}
                {scan.itemId && (
                    <section aria-label="Scanned" className="flex flex-col gap-3">
                        <h3 className="text-lg font-semibold">What did you do?</h3>
                        {list(linesOf(scan.itemId))}
                        <div className="grid grid-cols-2 gap-2">
                            <AriaButton onPress={() => setScan({ open: true })} className={quietButton}>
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
