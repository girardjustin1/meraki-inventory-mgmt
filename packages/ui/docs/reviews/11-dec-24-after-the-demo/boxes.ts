import { getItem, stock } from "@/data/inventory";
import type { Item, LocationId, StockLevel, StockVariant } from "@/data/types";
import { sampleLogRestocked } from "../08-dec-23-count-by-room/weekly-log";
import type { Move, WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";

/**
 * The back-stock boxes, read from the data. An exploration for the round after the Dec 24 demo.
 *
 * Meraki's polish sheet writes a box code beside a color's spare bottles ("PK1", "WH2"): the box
 * on the back-stock shelf the spares are kept in. A box holds several colors. One line here is
 * one finish of one color in one box, with how many spares the last count put there.
 */
export interface BoxLine {
    /** Item and finish: unique in a salon. */
    key: string;
    item: Item;
    level: StockLevel;
    variant: StockVariant;
    box: string;
}

export const buildBoxLines = (location: LocationId): BoxLine[] =>
    stock.flatMap((level) => {
        if (level.locationId !== location) return [];
        const item = getItem(level.itemId);
        if (!item || item.discontinued) return [];
        return (level.variants ?? []).flatMap((variant) => (variant.box ? [{ key: `${item.id}/${variant.id}`, item, level, variant, box: variant.box }] : []));
    });

/** Letters first, then the number as a number: PK2 before PK10. */
export const byBoxName = (a: string, b: string) => a.localeCompare(b, "en-US", { numeric: true });

const movesOf = (line: BoxLine, moves: Move[]) => moves.filter((m) => m.itemId === line.item.id && m.variant === line.variant.id);

/** Bottles taken out of the box this week. */
export const movedCount = (line: BoxLine, moves: Move[]) => movesOf(line, moves).filter((m) => m.result === "moved").length;

/** Spares the box should still hold: what the last count put there, less what was moved since. Never below none. */
export const sparesLeft = (line: BoxLine, moves: Move[]) => Math.max(0, line.variant.backstock - movedCount(line, moves));

/** Somebody went to the box this week and found none of this color. */
export const foundNone = (line: BoxLine, moves: Move[]) => movesOf(line, moves).some((m) => m.result === "none");

/** A color that needs ordering as far as its box goes: the box was found empty, or the count says nothing is left in it. */
export const boxIsOut = (line: BoxLine, moves: Move[]) => foundNone(line, moves) || sparesLeft(line, moves) === 0;

/**
 * A week under way with the polish wall in it, for the fixed stories and for "Load a sample week":
 * the sample week from the rounds before, four colors flagged on the wall (one of them could not
 * be found), one of those already answered by a bottle moved from its box, and one box found empty.
 */
export const sampleLogWithMoves = (checker = "u-fd-lyn", mover = "u-tech-1"): WeeklyLog => {
    const log = sampleLogRestocked(checker);
    const start = new Date();
    start.setHours(9, 20, 0, 0);
    const at = (minutes: number) => new Date(start.getTime() + minutes * 60_000).toISOString();
    const move = (itemId: string, variant: string, box: string, result: Move["result"], minutes: number): Move => ({
        id: `${at(minutes)}/${itemId}/${variant}`,
        itemId,
        variant,
        box,
        result,
        by: mover,
        at: at(minutes),
    });
    return {
        ...log,
        flags: {
            ...log.flags,
            "pol-opi-wh01": { level: "low", by: checker, at: at(-1) },
            "pol-opi-pk01": { level: "out", by: checker, at: at(0) },
            "pol-opi-wh02": { level: "low", by: checker, at: at(1) },
            "pol-opi-wh04": { level: "out", missing: true, by: checker, at: at(2) },
        },
        fills: { ...log.fills, "pol-opi-wh01": { result: "filled", from: "spares", by: mover, at: at(40) } },
        moves: [move("pol-opi-wh01", "regular", "WH1", "moved", 40), move("pol-opi-pk02", "regular", "PK1", "none", 44)],
    };
};
