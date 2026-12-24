import { purchaseOrders } from "@/data/inventory";
import type { LocationId, PurchaseOrderLine } from "@/data/types";

/**
 * Who the polish is bought from, as lists. An exploration for the round after the Dec 24 demo.
 *
 * The app keeps one "Nail Supply Store". In practice it is two: a wholesaler in California that
 * ships, and a shop nearby that somebody drives to. Each gets one message that covers both
 * salons, with a list for each salon so the bags come back apart.
 *
 * The two suppliers here, their names and which line goes to which are sample choices made for
 * this round: nothing about a vendor was added to the app's data. The lines themselves are real
 * ones, lifted from Meraki's 2026 polish orders as they were imported, to stand in for a week's
 * order. No vendor phone number or address is on file, so a message opens with nobody chosen.
 */
export interface Supplier {
    id: string;
    name: string;
    /** What they sell and how the order reaches them, in a sentence. */
    what: string;
    /** How they like to get an order. Both are always offered; this one is put first. */
    prefers: "text" | "email";
    /** The lines for each salon, in the order the salons are read. */
    lists: { location: LocationId; lines: PurchaseOrderLine[] }[];
}

/** Lines from an imported order, by the order's number and the lines' ids, given ids that are unique across the message. */
const linesOf = (number: string, ids: string[]): PurchaseOrderLine[] => {
    const po = purchaseOrders.find((p) => p.number === number);
    if (!po) return [];
    return ids.flatMap((id) => {
        const line = po.lines.find((l) => l.id === id);
        return line ? [{ ...line, id: `${number}/${id}`, qtyOrdered: Math.max(1, line.qtyOrdered), qtyReceived: 0 }] : [];
    });
};

export const sampleSuppliers = (): Supplier[] => [
    {
        id: "wholesaler",
        name: "Nail wholesaler (California)",
        what: "Sells the OPI colors and ships them. Pulls an order by OPI’s own code, so that code leads every line.",
        prefers: "email",
        lists: [
            { location: "lynnfield", lines: linesOf("PO-LYN-2604-P1", ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"]) },
            { location: "newburyport", lines: linesOf("PO-NBP-2608-P1", ["l1", "l2", "l3", "l4"]) },
        ],
    },
    {
        id: "local-shop",
        name: "Nail supply shop (nearby)",
        what: "Sells the DND colors over the counter. Takes the list by text and has it bagged for whoever picks it up.",
        prefers: "text",
        lists: [
            { location: "lynnfield", lines: linesOf("PO-LYN-2601-P1", ["l1", "l2", "l3", "l4", "l5"]) },
            { location: "newburyport", lines: [] },
        ],
    },
];
