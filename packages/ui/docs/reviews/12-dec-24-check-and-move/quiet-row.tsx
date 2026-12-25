"use client";

import { Fragment } from "react";
import { ReverseLeft, SwitchHorizontal01, XClose } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { FillGlyph } from "@/components/meraki/fill-level-picker";
import { ItemThumb } from "@/components/meraki/item-thumb";
import type { FillLevel, Item, LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { titleOf } from "../08-dec-23-count-by-room/look-up";
import { FLAG_LEVELS, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { Flag, FlagLevel, Move, useWeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { card } from "../09-dec-24-four-jobs/parts";
import { buildBoxLines, foundNone, movedCount, sparesLeft } from "../11-dec-24-after-the-demo/boxes";
import type { BoxLine } from "../11-dec-24-after-the-demo/boxes";

/**
 * An exploration for the "Check and move" round of Dec 24, not a component of the app.
 *
 * The row from the rounds before had a word button for each answer and a second line for "Can't
 * find it". This one has a single bar of signs: the little container the count already uses,
 * drawn half full, nearly empty and empty, and a dashed one with a question mark for a thing that
 * cannot be found. The word shows up once, beside the name, after a sign is tapped.
 *
 * A color that has spare bottles in a back-stock box gets one more line when it is flagged:
 * the box and what it should still hold, and "Move 1". That line is the whole of the job that was
 * its own screen in the round before.
 */

/** The week's log and the ways to write to it, as the page holds them. */
export type Week = ReturnType<typeof useWeeklyLog>;

export interface FlagRowProps {
    item: Item;
    sub?: string;
    flag?: Flag;
    onFlag: (level: FlagLevel | undefined, missing?: boolean) => void;
    /** Offer the "can't find" sign. */
    cantFind?: boolean;
    /** Where the row is shown: found by name, in a room, under the scanner, or on the flagged list. */
    where?: "find" | "room" | "scan" | "flagged";
    /** The week, handed down from the page: a row that moves a bottle writes to it. */
    week?: Week;
    /** Who is holding the phone. */
    by?: string;
    location?: LocationId;
    /** Name the chosen sign under it, in place of a key at the top of the page. */
    labelUnder?: boolean;
    /** Take the thing off the list it is on: a cross at the end of its first line. */
    onRemove?: () => void;
}

/** Take a picked thing off again. The name is for a screen reader: beside its row, the cross is enough. */
export const RemoveButton = ({ name, onPress }: { name: string; onPress: () => void }) => (
    <AriaButton
        aria-label={`Remove ${name}`}
        onPress={onPress}
        className="-mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-secondary focus-visible:outline-2"
    >
        <XClose className="size-5" aria-hidden="true" />
    </AriaButton>
);

export type Sign = FlagLevel | "missing";
export const SIGNS: Sign[] = [...FLAG_LEVELS, "missing"];
export const SIGN_LABEL: Record<Sign, string> = { half: "Half", low: "Low", out: "Out", missing: "Can’t find" };

/** How full the container is drawn for each level. */
const DRAWN: Record<FlagLevel, FillLevel> = { half: "half", low: "quarter", out: "empty" };

/** One sign: a container filled to its level, or a dashed one with a question mark. */
export const LevelSign = ({ sign, className }: { sign: Sign; className?: string }) =>
    sign === "missing" ? (
        <span
            aria-hidden="true"
            className={cx(
                "flex shrink-0 items-center justify-center rounded-[3px] border-[1.5px] border-dashed border-current text-[0.625rem] leading-none font-bold",
                className,
            )}
        >
            ?
        </span>
    ) : (
        <FillGlyph level={DRAWN[sign]} className={className} />
    );

/** What the signs mean, said once on a page. */
export const LevelKey = ({ className }: { className?: string }) => (
    <ul aria-label="What the signs mean" className={cx("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-tertiary", className)}>
        {SIGNS.map((sign) => (
            <li key={sign} className="flex items-center gap-1.5">
                <LevelSign sign={sign} className="h-4 w-3 text-fg-secondary" />
                {SIGN_LABEL[sign]}
            </li>
        ))}
    </ul>
);

/** The fill of a chosen sign. */
export const signOn: Record<Sign, string> = {
    half: "bg-warning-secondary text-warning-primary",
    low: "bg-warning-solid text-ink",
    out: "bg-error-solid text-white",
    missing: "bg-primary-solid text-white",
};

const signInk: Record<Sign, string> = {
    half: "text-warning-primary",
    low: "text-warning-primary",
    out: "text-error-primary",
    missing: "text-primary",
};

/**
 * The name of the chosen sign, written under it. The line keeps its height when nothing is chosen, so a tap never moves the rows below.
 * It is for the eye only: each sign already carries its name for a screen reader.
 */
export const SignName = ({ signs, current }: { signs: Sign[]; current?: Sign }) => (
    <p aria-hidden="true" data-sign-name className="mt-1 flex h-4 items-center text-sm leading-none font-semibold whitespace-nowrap">
        {signs.map((sign) => (
            <span key={sign} className={cx("flex min-w-0 flex-1 justify-center", signInk[sign])}>
                {sign === current && SIGN_LABEL[sign]}
            </span>
        ))}
    </p>
);

/** The boxes are read from the data once for each salon, not once for each row. */
const boxesBySalon = new Map<LocationId, Map<string, BoxLine[]>>();
export const boxLinesOf = (location: LocationId, itemId: string): BoxLine[] => {
    let byItem = boxesBySalon.get(location);
    if (!byItem) {
        byItem = new Map();
        for (const line of buildBoxLines(location)) byItem.set(line.item.id, [...(byItem.get(line.item.id) ?? []), line]);
        boxesBySalon.set(location, byItem);
    }
    return byItem.get(itemId) ?? [];
};

/** One trip to a box, written to the week: a bottle taken out, or none there. A flag on the color gets its answer from it. */
export const recordBoxMove = (week: Week, line: BoxLine, result: Move["result"], by: string) => {
    week.move(line.item.id, line.variant.id, line.box, result, by);
    if (week.log.flags[line.item.id] && !(week.log.fills ?? {})[line.item.id]) week.fill(line.item.id, result === "moved" ? "filled" : "none", by, "spares");
};
/** Take the newest matching trip back, and the answer it gave the flag when it was the only one. */
export const takeBackBoxMove = (week: Week, itemId: string, variant: string, result: Move["result"], by: string) => {
    const moves = week.log.moves ?? [];
    const last = [...moves].reverse().find((m) => m.itemId === itemId && m.variant === variant && m.result === result);
    if (!last) return;
    week.unmove(last.id);
    const others = moves.filter((m) => m.id !== last.id && m.itemId === itemId);
    if (others.length === 0 && (week.log.fills ?? {})[itemId]?.by === last.by) week.fill(itemId, undefined, by);
};

/** Say that a bottle went from its box to the wall, or that the box had none. A flag on the color gets its answer from it. */
const useMoves = (line: BoxLine, week: Week, by: string) => {
    const moves = week.log.moves ?? [];
    const fills = week.log.fills ?? {};
    const mine = moves.filter((m) => m.itemId === line.item.id && m.variant === line.variant.id);
    return {
        any: mine.length > 0,
        record: (result: Move["result"]) => {
            week.move(line.item.id, line.variant.id, line.box, result, by);
            if (week.log.flags[line.item.id] && !fills[line.item.id]) week.fill(line.item.id, result === "moved" ? "filled" : "none", by, "spares");
        },
        undo: () => {
            const last = mine[mine.length - 1];
            if (!last) return;
            week.unmove(last.id);
            const others = moves.filter((m) => m.id !== last.id && m.itemId === last.itemId);
            if (others.length === 0 && fills[last.itemId]?.by === last.by) week.fill(last.itemId, undefined, by);
        },
    };
};

const bar = "flex h-11 items-stretch overflow-hidden rounded-xl border border-primary bg-primary";
const part = "cursor-pointer outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:-outline-offset-2";

/** What a box should still hold, in a few words: "Box WH2 · 2 regular · 1 gel". */
const BoxNote = ({ box, lines, moves }: { box: string; lines: BoxLine[]; moves: Move[] }) => {
    const alone = lines.length === 1 && lines[0]?.variant.id === "regular";
    const moved = lines.reduce((n, l) => n + movedCount(l, moves), 0);
    return (
        <p data-box className="mt-2 text-sm text-tertiary tabular-nums">
            Box <span className="font-semibold text-secondary">{box}</span>
            {lines.map((line) => {
                const left = sparesLeft(line, moves);
                const none = foundNone(line, moves);
                const finish = line.variant.label.toLowerCase();
                return (
                    <span key={line.key} className={cx((none || left === 0) && "font-medium text-error-primary")}>
                        {" · "}
                        {none ? (alone ? "none found" : `no ${finish} found`) : alone ? (left === 0 ? "none left" : `${left} left`) : `${left} ${finish}`}
                    </span>
                );
            })}
            {moved > 0 && ` · ${moved} moved`}
        </p>
    );
};

/** "Move 1", on its own line, with a way to say the box was empty or to take the last one back. */
const MoveLine = ({ line, week, by, showFinish }: { line: BoxLine; week: Week; by: string; showFinish: boolean }) => {
    const { any, record, undo } = useMoves(line, week, by);
    const finish = line.variant.label.toLowerCase();
    return (
        <div role="group" aria-label={`Move ${line.item.name}, ${finish}`} className={cx(bar, "mt-2")}>
            <AriaButton
                onPress={() => record("moved")}
                aria-label={`Move 1 ${finish} from box ${line.box} to the wall`}
                className={cx(part, "flex min-w-0 flex-1 items-center gap-2 px-3 text-left text-md font-semibold text-secondary hover:bg-primary_hover")}
            >
                <SwitchHorizontal01 className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                <span className="truncate">Move 1{showFinish && ` ${finish}`}</span>
            </AriaButton>
            <AriaButton
                onPress={any ? undo : () => record("none")}
                aria-label={any ? `Take back the last move of ${line.item.name}, ${finish}` : `Box ${line.box} has no ${finish} of ${line.item.name}`}
                className={cx(
                    part,
                    "flex w-20 shrink-0 items-center justify-center gap-1 border-l border-secondary text-sm font-semibold whitespace-nowrap text-tertiary hover:bg-primary_hover hover:text-secondary",
                )}
            >
                {any ? (
                    <>
                        <ReverseLeft className="size-4" aria-hidden="true" />
                        Undo
                    </>
                ) : (
                    "Empty"
                )}
            </AriaButton>
        </div>
    );
};

const Row = ({
    item,
    sub,
    flag,
    onFlag,
    cantFind = true,
    where = "room",
    week,
    by = "",
    location = "lynnfield",
    labelUnder = false,
    onRemove,
    canFlag,
    canMove,
}: FlagRowProps & { canFlag: boolean; canMove: boolean }) => {
    // The sign is named under the bar, so the line beside the name only says who and when.
    const under = labelUnder && canFlag;
    // A bottle of polish is there or it is not: "half" is for tubs, bags and packs.
    const signs = SIGNS.filter((s) => (s === "half" ? item.kind !== "polish" : s === "missing" ? cantFind : true));
    const current: Sign | undefined = flag ? (flag.missing ? "missing" : flag.level) : undefined;
    const tap = (sign: Sign) => {
        if (sign === current) onFlag(undefined);
        else if (sign === "missing") onFlag("out", true);
        else onFlag(sign);
    };
    // A bottle is fetched when its color is low on the wall, so the line waits for a flag. Found by name or scanned, it is there straight away.
    const boxes = canMove && week && (flag || where === "scan" || where === "find") ? boxLinesOf(location, item.id) : [];
    return (
        <li className={cx("border-b border-secondary px-4 last:border-b-0", under ? "pt-3 pb-2" : "py-3")}>
            <div className="flex items-center gap-3">
                <ItemThumb item={item} size="md" />
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-md font-medium">{titleOf(item)}</p>
                    {flag && current ? (
                        <p className="flex items-center gap-1.5 text-sm text-tertiary">
                            {!canFlag && <LevelSign sign={current} className="h-4 w-3 text-fg-secondary" />}
                            <span className="truncate">
                                {!under && (
                                    <>
                                        <span
                                            className={cx(
                                                "font-semibold",
                                                current === "half" || current === "low" ? "text-warning-primary" : "text-error-primary",
                                            )}
                                        >
                                            {SIGN_LABEL[current]}
                                        </span>{" "}
                                        ·{" "}
                                    </>
                                )}
                                {whoOf(flag.by)} · {whenOf(flag.at)}
                            </span>
                        </p>
                    ) : (
                        sub && <p className="truncate text-sm text-tertiary">{sub}</p>
                    )}
                    {flag && where === "flagged" && sub && <p className="truncate text-sm text-tertiary">{sub}</p>}
                </div>
                {onRemove && <RemoveButton name={item.name} onPress={onRemove} />}
            </div>
            {(canFlag || boxes.length > 0) && (
                <div className="mt-2.5 pl-13">
                    {canFlag && (
                        <div role="group" aria-label={`Flag ${item.name}`} className={bar}>
                            {signs.map((sign) => (
                                <AriaButton
                                    key={sign}
                                    aria-label={SIGN_LABEL[sign]}
                                    aria-pressed={sign === current}
                                    onPress={() => tap(sign)}
                                    className={cx(
                                        part,
                                        "flex flex-1 items-center justify-center border-l border-secondary first:border-l-0",
                                        sign === current ? signOn[sign] : "text-fg-tertiary hover:bg-primary_hover hover:text-fg-secondary",
                                    )}
                                >
                                    <LevelSign sign={sign} className="h-5 w-3.5" />
                                </AriaButton>
                            ))}
                        </div>
                    )}
                    {under && <SignName signs={signs} current={current} />}
                    {week &&
                        [...new Set(boxes.map((l) => l.box))].map((box) => {
                            const inBox = boxes.filter((l) => l.box === box);
                            return (
                                <Fragment key={box}>
                                    <BoxNote box={box} lines={inBox} moves={week.log.moves ?? []} />
                                    {inBox.map((line) => (
                                        <MoveLine
                                            key={line.key}
                                            line={line}
                                            week={week}
                                            by={by}
                                            showFinish={boxes.length > 1 || line.variant.id !== "regular"}
                                        />
                                    ))}
                                </Fragment>
                            );
                        })}
                </div>
            )}
        </li>
    );
};

/** The row for somebody who checks and moves. */
export const QuietRow = (props: FlagRowProps) => <Row {...props} canFlag canMove />;
/** The row for somebody who only checks: the signs, and no line for moving. */
export const QuietRowCheckOnly = (props: FlagRowProps) => <Row {...props} canFlag canMove={false} />;
/** The row for somebody who only moves: what was flagged, read only, and the line for moving. */
export const QuietRowMoveOnly = (props: FlagRowProps) => <Row {...props} canFlag={false} canMove />;

/** The bottles moved this week, newest first, each with a way to take it back. It goes under the flagged list. */
export const MovedThisWeek = ({ week, by, location }: { week: Week; by: string; location: LocationId }) => {
    const moves = week.log.moves ?? [];
    const fills = week.log.fills ?? {};
    if (moves.length === 0) return null;
    const movedCountAll = moves.filter((m) => m.result === "moved").length;
    const undo = (m: Move) => {
        week.unmove(m.id);
        const others = moves.filter((x) => x.id !== m.id && x.itemId === m.itemId);
        if (others.length === 0 && fills[m.itemId]?.by === m.by) week.fill(m.itemId, undefined, by);
    };
    return (
        <section aria-label="Moved this week">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
                <SwitchHorizontal01 className="size-4 text-fg-secondary" aria-hidden="true" />
                Moved this week
                <span className="font-medium text-tertiary tabular-nums">
                    {movedCountAll}
                    {moves.length > movedCountAll && ` · ${moves.length - movedCountAll} box${moves.length - movedCountAll === 1 ? "" : "es"} empty`}
                </span>
            </h3>
            <ul className={card}>
                {[...moves].reverse().map((m) => {
                    const line = boxLinesOf(location, m.itemId).find((l) => l.variant.id === m.variant);
                    if (!line) return null;
                    return (
                        <li key={m.id} className="flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0">
                            <ItemThumb item={line.item} size="md" />
                            <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-md font-medium">{titleOf(line.item)}</p>
                                <p className={cx("truncate text-sm", m.result === "none" ? "font-medium text-error-primary" : "text-tertiary")}>
                                    {m.result === "moved" ? `1 ${line.variant.label.toLowerCase()} from ${m.box}` : `None in ${m.box}`} · {whoOf(m.by)} ·{" "}
                                    {whenOf(m.at)}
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
    );
};
