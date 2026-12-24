"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, Copy01, Mail01, MessageTextSquare01, Minus, Plus, Printer } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { users } from "@/data/inventory";
import type { LocationId, PurchaseOrderLine } from "@/data/types";
import { MAILTO_LIMIT, draftVendorMessage, smsLink } from "@/engine/order-send";
import { cx } from "@/utils/cx";
import { Segmented, TopBar, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { SALONS, SALON_LABEL } from "./people";
import { sampleSuppliers } from "./suppliers";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * The order, written the way a vendor reads it. Four things the owner asked for:
 *
 * - The vendor's own code leads each line (OPI's "H22"), because that is what they pull by. The
 *   salon's code ("WH02") follows in brackets, for whoever checks the bag when it comes back.
 * - A list can be sent as a text, not only as an email. The shop nearby takes orders by text.
 * - One message covers both salons, with a labeled list for each, so the bags come back apart.
 * - The one "nail supply store" is two vendors, and each gets its own message.
 *
 * Nothing is sent from here. "Text this list" opens the phone's own Messages app with the words
 * written and nobody chosen; "Email it" does the same in the mail app. The wording comes from
 * `draftVendorMessage` in engine/order-send.ts, the same place the app's emailed orders are written.
 */

const stepper =
    "flex size-11 cursor-pointer items-center justify-center rounded-lg text-fg-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50";

type Sent = "text" | "email" | "copy";

export interface VendorListsProps {
    /** Who is ordering: the id of a sample person. Their first name signs the message. */
    person?: string;
    /** The salons this person orders for. A salon they do not have is left out of the message. */
    salons?: LocationId[];
    /** Open on this vendor. */
    initialSupplier?: string;
    /** Open as if this had just been pressed. */
    initialSent?: Sent;
    /** Shown inside the page that holds all the jobs: the hamburger calls this. */
    onMenu?: () => void;
}

export const VendorLists = ({ person = "u-mgr-lyn", salons = SALONS, initialSupplier, initialSent, onMenu }: VendorListsProps) => {
    const user = users.find((u) => u.id === person);
    const suppliers = useMemo(() => sampleSuppliers(), []);
    const [supplierId, setSupplierId] = useState(initialSupplier ?? suppliers[0]?.id ?? "");
    // How many of each line, by line id. A line set to none is left off the message.
    const [qty, setQty] = useState<Record<string, number>>({});
    const [sent, setSent] = useState<Record<string, Sent>>(initialSent ? { [initialSupplier ?? suppliers[0]?.id ?? ""]: initialSent } : {});

    const supplier = suppliers.find((s) => s.id === supplierId) ?? suppliers[0];
    if (!supplier) return null;

    const qtyOf = (line: PurchaseOrderLine) => qty[line.id] ?? line.qtyOrdered;
    const lists = supplier.lists.filter((l) => salons.includes(l.location));
    const sections = lists.map((l) => ({
        locationName: SALON_LABEL[l.location],
        lines: l.lines.map((line) => ({ ...line, qtyOrdered: qtyOf(line) })),
    }));
    const message = draftVendorMessage({ sections, senderName: user?.name.split(" ")[0] ?? "the salon" });
    const noCode = new Set(message.withoutVendorCode.map((l) => l.id));
    const empty = message.lineCount === 0;
    const mailto = `mailto:?subject=${encodeURIComponent(`Meraki Spa order for ${supplier.name}`)}&body=${encodeURIComponent(message.text)}`;
    const tooLongForMail = mailto.length > MAILTO_LIMIT;
    const did = sent[supplier.id];
    const mark = (how: Sent) => setSent({ ...sent, [supplier.id]: how });

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(message.text);
        } catch {
            // A page that may not use the clipboard: the message is on the screen to select by hand.
        }
        mark("copy");
    };

    const textButton = (
        <a
            href={empty ? undefined : smsLink(message.text)}
            onClick={() => !empty && mark("text")}
            aria-disabled={empty}
            className={cx(supplier.prefers === "text" ? primaryButton : quietButton, "no-underline", empty && "pointer-events-none opacity-50")}
        >
            <MessageTextSquare01 className="size-5" aria-hidden="true" />
            Text this list
        </a>
    );
    const emailButton = (
        <a
            href={empty || tooLongForMail ? undefined : mailto}
            onClick={() => !empty && !tooLongForMail && mark("email")}
            aria-disabled={empty || tooLongForMail}
            className={cx(
                supplier.prefers === "email" ? primaryButton : quietButton,
                "no-underline",
                (empty || tooLongForMail) && "pointer-events-none opacity-50",
            )}
        >
            <Mail01 className="size-5" aria-hidden="true" />
            Email it
        </a>
    );

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <div className="print:hidden">
                <TopBar title="Lists for vendors" sub="One message a vendor · a list for each salon" user={user} onMenu={onMenu} />
            </div>

            <div className="flex flex-col gap-3 bg-primary px-4 pt-4 pb-4 print:hidden">
                <Segmented
                    label="Vendor"
                    value={supplier.id}
                    onChange={setSupplierId}
                    options={suppliers.map((s) => ({ id: s.id, label: s.name.replace(/\s*\(.*\)$/, "") }))}
                />
                <div>
                    <p className="text-md font-semibold">{supplier.name}</p>
                    <p className="text-sm text-secondary">{supplier.what}</p>
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {lists.map((list) => {
                    const units = list.lines.reduce((n, l) => n + qtyOf(l), 0);
                    return (
                        <section key={list.location} aria-label={SALON_LABEL[list.location]} className="print:hidden">
                            <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold">
                                {SALON_LABEL[list.location]}
                                <span className="text-sm font-medium text-tertiary tabular-nums">
                                    {list.lines.length === 0
                                        ? "Nothing this time"
                                        : `${list.lines.filter((l) => qtyOf(l) > 0).length} lines · ${units} bottles`}
                                </span>
                            </h2>
                            {list.lines.length === 0 ? (
                                <p className={cx(card, "px-4 py-3 text-md text-secondary")}>
                                    Nothing for this vendor from {SALON_LABEL[list.location]} this time. Its list is left out of the message.
                                </p>
                            ) : (
                                <ul className={card}>
                                    {list.lines.map((line) => {
                                        const n = qtyOf(line);
                                        return (
                                            <li
                                                key={line.id}
                                                className={cx(
                                                    "flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0",
                                                    n === 0 && "opacity-60",
                                                )}
                                            >
                                                <span
                                                    data-vendor-code
                                                    className={cx(
                                                        "flex h-10 min-w-14 shrink-0 items-center justify-center rounded-lg px-2 text-md font-semibold tabular-nums ring-1 ring-inset",
                                                        line.sku
                                                            ? "bg-brand-primary text-brand-secondary ring-brand_alt"
                                                            : "ring-warning-200 bg-warning-primary text-warning-primary",
                                                    )}
                                                >
                                                    {line.sku ?? "?"}
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <p className={cx("line-clamp-2 text-md font-medium", n === 0 && "line-through")}>{line.name}</p>
                                                    <p className="text-sm text-tertiary">
                                                        {[line.colorCode && `Ours ${line.colorCode}`, line.variant].filter(Boolean).join(" · ") ||
                                                            "No salon code"}
                                                    </p>
                                                    {noCode.has(line.id) && <p className="text-sm font-medium text-warning-primary">No vendor code on file</p>}
                                                </div>
                                                <div role="group" aria-label={`How many of ${line.name}`} className="flex shrink-0 items-center gap-1.5">
                                                    <AriaButton
                                                        aria-label="One fewer"
                                                        isDisabled={n === 0}
                                                        onPress={() => setQty({ ...qty, [line.id]: Math.max(0, n - 1) })}
                                                        className={stepper}
                                                    >
                                                        <Minus className="size-5" aria-hidden="true" />
                                                    </AriaButton>
                                                    <span className="w-6 text-center text-lg font-semibold tabular-nums">{n}</span>
                                                    <AriaButton aria-label="One more" onPress={() => setQty({ ...qty, [line.id]: n + 1 })} className={stepper}>
                                                        <Plus className="size-5" aria-hidden="true" />
                                                    </AriaButton>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    );
                })}

                {message.withoutVendorCode.length > 0 && (
                    <div role="note" className="ring-warning-200 flex gap-3 rounded-2xl bg-warning-primary px-4 py-3 ring-1 ring-inset print:hidden">
                        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-fg-warning-primary" aria-hidden="true" />
                        <p className="text-sm text-secondary">
                            <span className="font-semibold text-primary">
                                {message.withoutVendorCode.length} line{message.withoutVendorCode.length === 1 ? " goes" : "s go"} out by name only.
                            </span>{" "}
                            No vendor code is on file for {message.withoutVendorCode.length === 1 ? "it" : "them"}, so the vendor has to find{" "}
                            {message.withoutVendorCode.length === 1 ? "it" : "them"} by name. Add the vendor’s code to the color once and it leads the line from
                            then on.
                        </p>
                    </div>
                )}

                <section aria-label="The message">
                    <h2 className="mb-2 flex items-baseline justify-between gap-2 text-lg font-semibold print:hidden">
                        The message
                        <span className="text-sm font-medium text-tertiary tabular-nums">
                            {message.lineCount} lines · {message.unitCount} bottles
                        </span>
                    </h2>
                    {empty ? (
                        <p className={cx(card, "px-4 py-3 text-md text-secondary")}>Every line is set to none, so there is nothing to send to this vendor.</p>
                    ) : (
                        <pre
                            data-message
                            className={cx(card, "px-4 py-3 font-body text-sm whitespace-pre-wrap text-primary print:border-0 print:p-0 print:text-md")}
                        >
                            {message.text}
                        </pre>
                    )}
                </section>

                <div className="flex flex-col gap-2 print:hidden">
                    <div className="grid grid-cols-2 gap-2">
                        {supplier.prefers === "text" ? textButton : emailButton}
                        {supplier.prefers === "text" ? emailButton : textButton}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <AriaButton onPress={copy} isDisabled={empty} className={cx(quietButton, "disabled:cursor-not-allowed disabled:opacity-50")}>
                            <Copy01 className="size-5" aria-hidden="true" />
                            Copy
                        </AriaButton>
                        <AriaButton
                            onPress={() => window.print()}
                            isDisabled={empty}
                            className={cx(quietButton, "disabled:cursor-not-allowed disabled:opacity-50")}
                        >
                            <Printer className="size-5" aria-hidden="true" />
                            Print
                        </AriaButton>
                    </div>
                    {tooLongForMail && !empty && (
                        <p className="text-sm text-tertiary">This list is too long for a mail link on some phones. Use Copy, and paste it into a new email.</p>
                    )}
                    <p aria-live="polite" className="min-h-5 text-sm text-secondary">
                        {did && (
                            <span className="flex items-start gap-2">
                                <Check className="mt-0.5 size-4 shrink-0 text-fg-success-secondary" aria-hidden="true" />
                                {did === "text" && "Opened in Messages with the list written. Pick who it goes to and press send there: nothing has gone yet."}
                                {did === "email" && "Opened in your mail app as a draft. Add the vendor’s address and press send there: nothing has gone yet."}
                                {did === "copy" && "Copied. Paste it wherever you talk to this vendor."}
                            </span>
                        )}
                    </p>
                </div>

                <SampleDataNote className="mt-auto print:hidden">
                    An exploration, not a screen of the app. The two vendors and which line goes to which are sample choices. The lines are real ones from
                    Meraki’s 2026 polish orders, standing in for this week’s order. No vendor number or address is on file, and nothing is sent from this page.
                </SampleDataNote>
            </div>
        </div>
    );
};
