"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle, Copy01, Mail01, Menu01, Plus, Printer, RefreshCcw01, SearchLg } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { QuantityStepper, unitWord } from "@/components/meraki/quantity-stepper";
import { locations, orderTotal, stockRows, vendors } from "@/data/inventory";
import { ORDER_CHANNEL_LABEL } from "@/data/labels";
import type { LocationId, PurchaseOrder, Vendor } from "@/data/types";
import { draftOrderEmail, draftPickList, sendOptions } from "@/engine/order-send";
import type { SendMethod } from "@/engine/order-send";
import { search } from "@/engine/search";
import type { SearchDoc } from "@/engine/search";
import { formatCount, formatCurrency } from "@/engine/stock";
import { cx } from "@/utils/cx";
import { useViewer } from "@/utils/viewer";
import { addDays, needOf, planOrderDay } from "./order-day";
import type { OrderLine } from "./order-day";
import { OrderDayReview } from "./order-day-review";
import { RoomWalk, Tag } from "./room-walk";
import type { CountEntry } from "./room-walk";
import { sampleLog, useWeeklyLog } from "./weekly-log";
import type { WeeklyLog } from "./weekly-log";

/**
 * An exploration for the Dec 23 review, not a screen of the app.
 *
 * The app already has a count, a reorder list, purchase orders and a send step, each on its own
 * screen with its own sample data. This page joins them so one person can go from the shelf to a
 * sent order without leaving it, and what is entered in one step is what the next step uses:
 *
 *   count  ->  list  ->  one order per vendor  ->  prices  ->  send
 *
 * The reorder rule, the email and the pick list are the app's own (engine/forecast.ts and
 * engine/order-send.ts). Nothing leaves this page: "Mark as sent" only records it here.
 */

export const RUN_STEPS = [
    {
        id: "count",
        label: "Count",
        help: "Walk the rooms and check what is there. Count as much or as little as you like: anything you skip keeps its last count.",
    },
    {
        id: "list",
        label: "List",
        help: "Everything that needs ordering, from today’s count and the last one. Untick what you do not want, change a quantity, or add something.",
    },
    { id: "orders", label: "Orders", help: "An order goes to one vendor, so the list is split into one order for each." },
    {
        id: "prices",
        label: "Prices",
        help: "The gray prices are placeholders: no vendor price is on file yet. Type the real price over one when you have it.",
    },
    { id: "send", label: "Send", help: "Each vendor takes an order its own way. This page prepares it; you send it." },
] as const;

/**
 * The manager's order day: the same last four steps, started from a review of what was flagged
 * this week and what the order history says will run low, in place of a count.
 */
export const ORDER_DAY_STEPS = [
    {
        id: "review",
        label: "Review",
        help: "Pick the order day, then go through what might need ordering: what was flagged this week first, then what the order history says will run low.",
    },
    { id: "list", label: "List", help: "Everything going on the order. Change a quantity, untick a line, or add something." },
    RUN_STEPS[2],
    RUN_STEPS[3],
    RUN_STEPS[4],
] as const;
export type RunStep = (typeof RUN_STEPS)[number]["id"] | "review";
const ALL_STEPS: readonly { id: RunStep }[] = [...RUN_STEPS, ...ORDER_DAY_STEPS];

interface Saved {
    step: RunStep;
    /** What was counted today, by item. */
    entries: Record<string, CountEntry>;
    listName: string;
    /** Changes made to the list by hand: a line switched off, or its quantity changed. */
    picks: Record<string, { on?: boolean; qty?: number }>;
    /** Things added to the list that the reorder rule did not ask for. */
    added: string[];
    /** A price typed over the placeholder, as typed. */
    prices: Record<string, string>;
    /** How each vendor's order is going out. */
    method: Record<string, SendMethod>;
    sent: Record<string, { method: SendMethod; at: string }>;
    /** The day the bulk order goes in (order-day mode). */
    orderDay: string;
}

const LOC_CODE: Record<LocationId, string> = { lynnfield: "LYN", newburyport: "NBP" };
const pad = (n: number) => String(n).padStart(2, "0");
const localToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const monthName = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long" });

const load = (key: string): Partial<Saved> | null => {
    try {
        const raw = window.localStorage.getItem(key);
        const saved = raw ? (JSON.parse(raw) as Partial<Saved>) : null;
        return saved && ALL_STEPS.some((s) => s.id === saved.step) ? saved : null;
    } catch {
        return null;
    }
};

/** A price typed over a placeholder, or nothing when the field is empty or not a number. */
const parsePrice = (text: string | undefined) => {
    if (!text?.trim()) return undefined;
    const n = Number(text);
    return Number.isFinite(n) && n >= 0 ? n : undefined;
};

const card = "overflow-hidden rounded-2xl border border-secondary bg-primary";
const button =
    "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-md font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50";
const primary = cx(button, "bg-brand-400 text-ink hover:bg-brand-300");
const secondary = cx(button, "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover");

export interface RunThroughProps {
    location?: LocationId;
    /**
     * "count" starts from a walk of the rooms. "order-day" is the manager's page: it starts from a review of what
     * the checker flagged this week and what the order history says will run low by the order day.
     */
    mode?: "count" | "order-day";
    /** Open on this step. The first step of the mode when left out. */
    initialStep?: RunStep;
    /** Order-day mode with `persist` off: the week's flags to start from. */
    initialLog?: WeeklyLog;
    /** Counts already entered, as if the walk were under way. */
    initialEntries?: Record<string, CountEntry>;
    /** Keep progress in this browser so a reload does not lose it. Turned off in the fixed stories. */
    persist?: boolean;
    /** Shown inside a page with a menu of its own (the "Four jobs" round): adds a hamburger that calls this. */
    onMenu?: () => void;
}

export const RunThrough = ({ location = "lynnfield", mode = "count", initialStep, initialEntries, initialLog, persist = true, onMenu }: RunThroughProps) => {
    const orderDayMode = mode === "order-day";
    const steps: readonly { id: RunStep; label: string; help: string }[] = orderDayMode ? ORDER_DAY_STEPS : RUN_STEPS;
    const firstStep = steps[0]?.id ?? "count";
    const viewer = useViewer();
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const [today] = useState(localToday);
    const storageKey = `meraki:${orderDayMode ? "order-day" : "run-through"}:v1:${location}`;
    const weekly = useWeeklyLog(location, persist && orderDayMode, initialLog);
    const log = weekly.log;

    const fresh = (): Saved => ({
        step: initialStep ?? firstStep,
        entries: initialEntries ?? {},
        orderDay: addDays(today, 7),
        listName: `${monthName(today)} order · ${place?.shortName ?? ""}`,
        picks: {},
        added: [],
        prices: {},
        method: {},
        sent: {},
    });
    const [s, setS] = useState<Saved>(() => ({ ...fresh(), ...(persist && typeof window !== "undefined" ? load(storageKey) : null) }));
    /** A change that builds on what is already kept is passed as a function, so two quick taps cannot overwrite each other. */
    const patch = (change: Partial<Saved> | ((all: Saved) => Partial<Saved>)) =>
        setS((all) => ({ ...all, ...(typeof change === "function" ? change(all) : change) }));
    const [query, setQuery] = useState("");
    const [copied, setCopied] = useState<string | null>(null);
    const [confirmReset, setConfirmReset] = useState(false);

    useEffect(() => {
        if (!persist) return;
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(s));
        } catch {
            // Private windows can refuse storage. The run-through still works; it just starts again after a reload.
        }
    }, [persist, storageKey, s]);

    const rows = useMemo(() => stockRows(location, "supply").filter((r) => !r.item.discontinued), [location]);

    const lines = useMemo((): OrderLine[] => {
        const rank: Record<string, number> = { out: 0, low: 1 };
        const plan = orderDayMode ? planOrderDay({ rows, log, today, orderDay: s.orderDay }) : [];
        const planned = new Set(plan.map((p) => p.row.item.id));
        // Count mode: whatever the reorder rule asks for, with today's count. Order-day mode: the plan, plus anything added by hand.
        const base = orderDayMode
            ? [
                  ...plan.map((p) => ({ row: p.row, need: p.need, plan: p })),
                  ...rows
                      .filter((row) => s.added.includes(row.item.id) && !planned.has(row.item.id))
                      .map((row) => ({ row, need: { ...needOf(row, undefined), include: false }, plan: undefined })),
              ]
            : rows
                  .map((row) => ({ row, need: needOf(row, s.entries[row.item.id]), plan: undefined }))
                  .filter((l) => l.need.include || s.added.includes(l.row.item.id));
        return base
            .map((l) => {
                const pick = s.picks[l.row.item.id];
                // Adding a thing by hand that the plan had left off turns it on.
                const on = pick?.on ?? (l.plan ? l.plan.on || s.added.includes(l.row.item.id) : true);
                return { ...l, id: l.row.item.id, on, qty: pick?.qty ?? (l.need.include ? l.need.qty : 1), byHand: !l.need.include };
            })
            .sort((a, b) => (rank[a.need.status] ?? 2) - (rank[b.need.status] ?? 2) || a.row.item.name.localeCompare(b.row.item.name, "en-US"));
    }, [rows, s.entries, s.added, s.picks, s.orderDay, orderDayMode, log, today]);
    type ListLine = OrderLine;
    /** The list step shows every line in count mode. In order-day mode it leaves out what the review never ticked. */
    const listed = orderDayMode ? lines.filter((l) => l.on || s.picks[l.id] !== undefined) : lines;

    const typedPrice = (id: string) => parsePrice(s.prices[id]);

    const orders = useMemo(() => {
        const byVendor = new Map<string, ListLine[]>();
        for (const l of lines) if (l.on && l.qty > 0) byVendor.set(l.row.vendor.id, [...(byVendor.get(l.row.vendor.id) ?? []), l]);
        return vendors
            .filter((v) => byVendor.has(v.id))
            .map((vendor, i) => {
                const own = byVendor.get(vendor.id) ?? [];
                const po: PurchaseOrder = {
                    id: `run-${location}-${vendor.id}`,
                    number: `PO-${LOC_CODE[location]}-${today.slice(2, 4)}${today.slice(5, 7)}-S${i + 1}`,
                    locationId: location,
                    vendorId: vendor.id,
                    kind: "supply",
                    status: "draft",
                    cycle: today.slice(0, 7),
                    createdAt: today,
                    createdBy: viewer.id,
                    lines: own.map((l, n) => ({
                        id: `l${n + 1}`,
                        itemId: l.id,
                        name: l.row.item.name,
                        sku: l.row.item.sku,
                        qtyOrdered: l.qty,
                        qtyReceived: 0,
                        unitCost: parsePrice(s.prices[l.id]) ?? l.row.item.unitCost,
                    })),
                    imported: false,
                };
                return { vendor, po, lines: own, units: own.reduce((n, l) => n + l.qty, 0), total: orderTotal(po) };
            });
    }, [lines, s.prices, location, today, viewer.id]);

    const onList = lines.filter((l) => l.on && l.qty > 0);
    const units = onList.reduce((n, l) => n + l.qty, 0);
    const total = orders.reduce((n, o) => n + o.total, 0);
    const typedCount = onList.filter((l) => typedPrice(l.id) !== undefined).length;
    const sentCount = orders.filter((o) => s.sent[o.vendor.id]).length;
    const allSent = orders.length > 0 && sentCount === orders.length;
    const countedCount = Object.keys(s.entries).length;

    const stepIndex = Math.max(
        0,
        steps.findIndex((x) => x.id === s.step),
    );
    const step = steps[stepIndex] ?? RUN_STEPS[0];
    const current = step.id;
    const go = (id: RunStep) => {
        patch({ step: id });
        window.scrollTo({ top: 0 });
    };
    const reset = () => {
        setS({ ...fresh(), step: firstStep, entries: {} });
        setQuery("");
        setConfirmReset(false);
        window.scrollTo({ top: 0 });
    };

    const setPick = (id: string, change: { on?: boolean; qty?: number }) =>
        patch((all) => ({ picks: { ...all.picks, [id]: { ...all.picks[id], ...change } } }));

    const addable = useMemo(() => {
        const taken = new Set(listed.map((l) => l.id));
        const docs: SearchDoc[] = rows
            .filter((r) => !taken.has(r.item.id))
            .map((r) => ({
                id: r.item.id,
                kind: "supply",
                title: r.item.name,
                subtitle: r.item.brand,
                keywords: `${r.item.category} ${r.vendor.name}`,
                codes: [r.item.sku, r.item.upc].filter((c): c is string => Boolean(c)),
                href: "",
            }));
        const byId = new Map(rows.map((r) => [r.item.id, r]));
        return (search(docs, query, 6).supply ?? []).flatMap((h) => byId.get(h.doc.id) ?? []);
    }, [rows, listed, query]);

    const copy = async (key: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(key);
        } catch {
            setCopied(`${key}:failed`);
        }
        window.setTimeout(() => setCopied(null), 2500);
    };

    /** A pick list goes on paper: open it alone in a small window and print that, not this whole page. */
    const printText = (title: string, text: string) => {
        const sheet = window.open("", "_blank", "width=720,height=900");
        if (!sheet) return;
        sheet.document.title = title;
        const pre = sheet.document.createElement("pre");
        pre.textContent = text;
        pre.style.font = "14px/1.6 ui-monospace, Menlo, monospace";
        pre.style.whiteSpace = "pre-wrap";
        sheet.document.body.appendChild(pre);
        sheet.focus();
        sheet.print();
    };

    const next: Record<RunStep, { to?: RunStep; label?: string; status: string; ready: boolean }> = {
        count: {
            to: "list",
            label: "Build the list",
            status: countedCount === 0 ? "Nothing counted yet: the list will use the last count." : `${countedCount} counted today`,
            ready: true,
        },
        review: {
            to: "list",
            label: "Build the list",
            status: `${onList.length} ticked for the order`,
            ready: true,
        },
        list: {
            to: "orders",
            label: "Split into orders",
            status: `${onList.length} ${onList.length === 1 ? "thing" : "things"}, ${units} ${units === 1 ? "unit" : "units"}`,
            ready: onList.length > 0,
        },
        orders: { to: "prices", label: "See the prices", status: `${orders.length} ${orders.length === 1 ? "order" : "orders"}`, ready: orders.length > 0 },
        prices: { to: "send", label: "Send the orders", status: `About ${formatCurrency(total, true)}`, ready: orders.length > 0 },
        send: { status: `${sentCount} of ${orders.length} sent`, ready: false },
    };
    const bar = next[current];

    const nothing = (
        <div className={cx(card, "px-5 py-8 text-center")}>
            <p className="text-lg font-semibold">Nothing is on the list</p>
            <p className="mt-1 text-md text-secondary">Go back to the list and tick at least one thing to order.</p>
            <AriaButton onPress={() => go("list")} className={cx(secondary, "mx-auto mt-4")}>
                Back to the list
            </AriaButton>
        </div>
    );

    const note = (
        <SampleDataNote>
            An exploration, not a screen of the app. The catalog, the rooms, the vendors and the reorder rule are the prototype’s own.{" "}
            {orderDayMode && "The flags are whatever was tapped on the checker’s page in this browser, by sample people. "}The quantities and every price are
            sample values, and the one vendor email address is a placeholder. Nothing is sent from this page: “Open in my email app” opens a draft in your own
            mail app, and “Mark as sent” only records it here. Progress is kept in this browser until you start over.
        </SampleDataNote>
    );

    return (
        <div className="flex min-h-dvh flex-col bg-secondary font-body text-primary">
            <header className="border-b border-secondary bg-primary px-4 pt-[calc(1rem+var(--safe-top))] pb-3 lg:px-6">
                <div className="flex items-start justify-between gap-3">
                    {onMenu && (
                        <AriaButton
                            aria-label="Open the menu"
                            onPress={onMenu}
                            className="-mt-1 -ml-2.5 flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
                        >
                            <Menu01 className="size-6" aria-hidden="true" />
                        </AriaButton>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-tertiary">
                            {place?.shortName} · {orderDayMode ? "manager" : "run-through"}
                        </p>
                        <h1 className="text-display-xs font-semibold">{orderDayMode ? "Order day" : "From the count to the order"}</h1>
                    </div>
                    <AriaButton
                        onPress={() => (confirmReset ? reset() : setConfirmReset(true))}
                        onBlur={() => setConfirmReset(false)}
                        className={cx(
                            "flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                            confirmReset ? "bg-error-primary text-error-primary" : "text-tertiary hover:bg-primary_hover",
                        )}
                    >
                        <RefreshCcw01 className="size-4" aria-hidden="true" />
                        {confirmReset ? "Tap again to clear it all" : "Start over"}
                    </AriaButton>
                </div>

                <nav aria-label="Steps" className="mt-3">
                    <ol className="grid grid-cols-5 gap-1.5">
                        {steps.map((x, i) => (
                            <li key={x.id}>
                                <AriaButton
                                    onPress={() => go(x.id)}
                                    aria-current={x.id === current ? "step" : undefined}
                                    className="group flex w-full cursor-pointer flex-col gap-1.5 rounded-lg pb-1 text-left outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <span
                                        className={cx(
                                            "block h-1.5 w-full rounded-full transition duration-100 ease-linear",
                                            i < stepIndex ? "bg-brand-solid" : i === stepIndex ? "bg-brand-400" : "bg-quaternary group-hover:bg-tertiary",
                                        )}
                                    />
                                    <span
                                        className={cx(
                                            "flex items-center gap-1 text-xs font-semibold sm:text-sm",
                                            i === stepIndex ? "text-primary" : "text-tertiary group-hover:text-secondary",
                                        )}
                                    >
                                        {i < stepIndex ? (
                                            <Check className="size-3.5 shrink-0" aria-hidden="true" />
                                        ) : (
                                            <span className="tabular-nums">{i + 1}</span>
                                        )}
                                        <span className="truncate">{x.label}</span>
                                    </span>
                                </AriaButton>
                            </li>
                        ))}
                    </ol>
                </nav>
                <p className="mt-2 max-w-3xl text-sm text-secondary">{step.help}</p>
            </header>

            <main aria-label={step.label} className="flex flex-1 flex-col">
                {current === "review" && (
                    <>
                        <OrderDayReview
                            lines={lines}
                            log={log}
                            today={today}
                            orderDay={s.orderDay}
                            onOrderDay={(orderDay) => patch({ orderDay })}
                            onToggle={(id, on) => setPick(id, { on })}
                            supplyCount={rows.length}
                            historyCount={rows.filter((r) => (r.forecast?.dailyUsage ?? 0) > 0).length}
                            onLoadSample={() => weekly.replace(sampleLog())}
                        />
                        <div className="mx-auto w-full max-w-3xl px-4 pb-4 lg:px-6 lg:pb-6">{note}</div>
                    </>
                )}

                {current === "count" && (
                    <RoomWalk
                        embedded
                        location={location}
                        kinds={["supply"]}
                        eyebrow={`${place?.shortName} · supplies`}
                        entries={s.entries}
                        onEntriesChange={(entries) => patch({ entries })}
                    />
                )}

                {current === "list" && (
                    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 lg:p-6">
                        <Input label="Name of this list" size="md" value={s.listName} onChange={(listName) => patch({ listName })} />

                        {listed.length === 0 ? (
                            <div className={cx(card, "px-5 py-8 text-center")}>
                                <p className="text-lg font-semibold">{orderDayMode ? "Nothing is ticked for the order" : "Nothing needs ordering"}</p>
                                <p className="mt-1 text-md text-secondary">
                                    {orderDayMode
                                        ? "Go back to the review and tick what to order, or add something below."
                                        : "Everything is above its reorder point. Add something below if you want it anyway."}
                                </p>
                            </div>
                        ) : (
                            <ul className={card}>
                                {listed.map((l) => (
                                    <li key={l.id} className={cx("border-b border-secondary px-4 py-3 last:border-b-0", !l.on && "bg-secondary")}>
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                                <Checkbox
                                                    size="md"
                                                    aria-label={`Order ${l.row.item.name}`}
                                                    isSelected={l.on}
                                                    onChange={(on) => setPick(l.id, { on })}
                                                />
                                                <ItemThumb item={l.row.item} size="md" />
                                                <div className={cx("min-w-0 flex-1", !l.on && "opacity-60")}>
                                                    <p className="line-clamp-2 text-md font-medium">{l.row.item.name}</p>
                                                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
                                                        <span>
                                                            {l.row.vendor.name} · {l.need.onHandText}
                                                        </span>
                                                        {l.need.status === "out" && <Tag tone="error">Out</Tag>}
                                                        {l.need.status === "low" && <Tag tone="warning">Low</Tag>}
                                                        {l.need.counted && <Tag tone="success">Counted today</Tag>}
                                                        {(l.byHand || (l.plan?.source === "last-count" && s.added.includes(l.id))) && (
                                                            <span className="font-medium text-secondary">Added by you</span>
                                                        )}
                                                        {!l.byHand &&
                                                            !l.plan &&
                                                            l.row.level.reorderRequested &&
                                                            l.need.status !== "out" &&
                                                            l.need.status !== "low" && <span className="font-medium text-secondary">Ticked on the sheet</span>}
                                                    </p>
                                                </div>
                                            </div>
                                            <QuantityStepper
                                                label={`How many ${l.row.item.name} to order`}
                                                value={l.qty}
                                                min={1}
                                                unit={unitWord(l.qty, l.row.item.unit)}
                                                isDisabled={!l.on}
                                                onChange={(qty) => setPick(l.id, { qty })}
                                                className="max-sm:ml-9 sm:w-44 sm:shrink-0"
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <section aria-label="Add something else" className="flex flex-col gap-2">
                            <Input label="Add something else" size="md" icon={SearchLg} placeholder="Name of a supply" value={query} onChange={setQuery} />
                            {query.trim() !== "" && (
                                <div className={card} aria-live="polite">
                                    {addable.length === 0 ? (
                                        <p className="px-4 py-4 text-md text-secondary">No supply matches “{query.trim()}” that is not already on the list.</p>
                                    ) : (
                                        <ul>
                                            {addable.map((r) => (
                                                <li key={r.item.id} className="flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0">
                                                    <ItemThumb item={r.item} size="md" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="line-clamp-2 text-md font-medium">{r.item.name}</p>
                                                        <p className="truncate text-sm text-tertiary">
                                                            {r.vendor.name} · {needOf(r, s.entries[r.item.id]).onHandText}
                                                        </p>
                                                    </div>
                                                    <AriaButton
                                                        aria-label={`Add ${r.item.name}`}
                                                        onPress={() => {
                                                            patch((all) => ({ added: [...all.added, r.item.id] }));
                                                            setQuery("");
                                                        }}
                                                        className={cx(secondary, "min-h-11 shrink-0 px-3.5")}
                                                    >
                                                        <Plus className="size-5" aria-hidden="true" />
                                                        Add
                                                    </AriaButton>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </section>
                        {note}
                    </div>
                )}

                {current === "orders" && (
                    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 lg:p-6">
                        <p className="text-md text-secondary">
                            <span className="font-semibold text-primary">{s.listName.trim() || "This list"}</span> makes {orders.length}{" "}
                            {orders.length === 1 ? "order" : "orders"}.
                        </p>
                        {orders.length === 0 && nothing}
                        {orders.map((o) => (
                            <section key={o.vendor.id} aria-label={o.vendor.name} className={card}>
                                <OrderHead vendor={o.vendor} number={o.po.number} lines={o.lines.length} units={o.units} />
                                <ul>
                                    {o.lines.map((l) => (
                                        <li key={l.id} className="flex items-center gap-3 border-b border-secondary px-4 py-2.5 last:border-b-0">
                                            <ItemThumb item={l.row.item} size="sm" />
                                            <p className="line-clamp-2 min-w-0 flex-1 text-md">{l.row.item.name}</p>
                                            <p className="shrink-0 text-md font-semibold tabular-nums">{formatCount(l.qty, l.row.item.unit)}</p>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                        {note}
                    </div>
                )}

                {current === "prices" && (
                    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 lg:p-6">
                        {orders.length === 0 ? (
                            nothing
                        ) : (
                            <div className={cx(card, "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-4")}>
                                <div>
                                    <p className="text-sm font-medium text-tertiary">All {orders.length === 1 ? "of this order" : `${orders.length} orders`}</p>
                                    <p className="text-display-sm font-semibold tabular-nums">{formatCurrency(total, true)}</p>
                                </div>
                                <p className="text-sm text-secondary">
                                    {typedCount === 0
                                        ? "Every price is a placeholder so far."
                                        : `${typedCount} of ${onList.length} prices typed in. The rest are placeholders.`}
                                </p>
                            </div>
                        )}
                        {orders.map((o) => (
                            <section key={o.vendor.id} aria-label={o.vendor.name} className={card}>
                                <OrderHead vendor={o.vendor} number={o.po.number} lines={o.lines.length} units={o.units} />
                                <ul>
                                    {o.lines.map((l) => {
                                        const typed = typedPrice(l.id);
                                        const price = typed ?? l.row.item.unitCost ?? 0;
                                        return (
                                            <li
                                                key={l.id}
                                                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-secondary px-4 py-3 last:border-b-0"
                                            >
                                                <div className="min-w-0 flex-1 basis-56">
                                                    <p className="line-clamp-2 text-md font-medium">{l.row.item.name}</p>
                                                    <p className="text-sm text-tertiary">
                                                        {formatCount(l.qty, l.row.item.unit)}
                                                        {typed !== undefined && <span className="font-medium text-secondary"> · your price</span>}
                                                    </p>
                                                </div>
                                                <label className="flex items-center gap-1.5 text-sm text-tertiary">
                                                    <span className="sr-only">Price for one {l.row.item.name}, in dollars</span>
                                                    <span aria-hidden="true">$</span>
                                                    <input
                                                        inputMode="decimal"
                                                        value={s.prices[l.id] ?? ""}
                                                        placeholder={(l.row.item.unitCost ?? 0).toFixed(2)}
                                                        onChange={(e) => {
                                                            const value = e.target.value.replace(/[^0-9.]/g, "");
                                                            patch((all) => ({ prices: { ...all.prices, [l.id]: value } }));
                                                        }}
                                                        className="h-11 w-24 rounded-lg bg-primary px-3 text-right text-md font-medium text-primary tabular-nums ring-1 ring-primary outline-focus-ring ring-inset placeholder:text-placeholder focus:outline-2"
                                                    />
                                                    <span aria-hidden="true">each</span>
                                                </label>
                                                <p className="w-24 shrink-0 text-right text-md font-semibold tabular-nums">
                                                    {formatCurrency(l.qty * price, true)}
                                                </p>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <p className="flex items-baseline justify-between gap-3 border-t border-secondary bg-secondary px-4 py-3 text-md font-semibold">
                                    <span>{o.vendor.name} total</span>
                                    <span className="tabular-nums">{formatCurrency(o.total, true)}</span>
                                </p>
                            </section>
                        ))}
                        {note}
                    </div>
                )}

                {current === "send" && (
                    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 lg:p-6">
                        {orders.length === 0 && nothing}
                        {allSent && (
                            <div className={cx(card, "flex flex-col items-center gap-2 px-5 py-8 text-center")}>
                                <CheckCircle className="size-10 text-fg-success-primary" aria-hidden="true" />
                                <p className="text-display-xs font-semibold">
                                    {orders.length === 1 ? "The order is out" : `All ${orders.length} orders are out`}
                                </p>
                                <p className="text-md text-secondary">
                                    {onList.length} {onList.length === 1 ? "thing" : "things"}, {units} {units === 1 ? "unit" : "units"}, about{" "}
                                    {formatCurrency(total, true)}. In the app these would now show as on their way, and be ticked off as they arrive.
                                </p>
                                <AriaButton onPress={reset} className={cx(secondary, "mt-2")}>
                                    <RefreshCcw01 className="size-5" aria-hidden="true" />
                                    Start over
                                </AriaButton>
                            </div>
                        )}
                        {orders.map((o) => {
                            const options = sendOptions(o.vendor);
                            const wanted = s.method[o.vendor.id];
                            const chosen = options.find((x) => x.method === wanted && x.available) ?? options.find((x) => x.available);
                            const record = s.sent[o.vendor.id];
                            const draft = draftOrderEmail({ po: o.po, vendor: o.vendor, locationName: place?.name ?? "", senderName: viewer.name });
                            const pickList = draftPickList(o.po, o.vendor, place?.name ?? "");
                            const text =
                                chosen?.method === "email" ? `Subject: ${draft.subject}\n\n${draft.body}` : chosen?.method === "pick-list" ? pickList : null;
                            const key = `${o.vendor.id}:${chosen?.method}`;
                            return (
                                <section key={o.vendor.id} aria-label={o.vendor.name} className={card}>
                                    <OrderHead vendor={o.vendor} number={o.po.number} lines={o.lines.length} units={o.units} total={o.total}>
                                        {record ? <Tag tone="success">Sent</Tag> : <Tag tone="warning">To send</Tag>}
                                    </OrderHead>

                                    <div role="group" aria-label={`How to send the ${o.vendor.name} order`} className="flex flex-col gap-2 px-4 py-3">
                                        {options.map((x) => (
                                            <AriaButton
                                                key={x.method}
                                                isDisabled={!x.available || Boolean(record)}
                                                aria-pressed={chosen?.method === x.method}
                                                onPress={() => patch((all) => ({ method: { ...all.method, [o.vendor.id]: x.method } }))}
                                                className={cx(
                                                    "flex w-full cursor-pointer items-start gap-3 rounded-xl px-3.5 py-3 text-left outline-focus-ring transition duration-100 ease-linear ring-inset focus-visible:outline-2 disabled:cursor-not-allowed",
                                                    chosen?.method === x.method
                                                        ? "bg-brand-primary ring-2 ring-brand"
                                                        : "ring-1 ring-secondary hover:bg-primary_hover",
                                                    !x.available && "opacity-60",
                                                )}
                                            >
                                                <span
                                                    className={cx(
                                                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ring-inset",
                                                        chosen?.method === x.method ? "bg-brand-solid text-white" : "ring-1 ring-primary",
                                                    )}
                                                    aria-hidden="true"
                                                >
                                                    {chosen?.method === x.method && <Check className="size-3.5" />}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-md font-semibold">{x.label}</span>
                                                    <span className="block text-sm text-secondary">{x.description}</span>
                                                    {x.note && <span className="mt-0.5 block text-sm text-tertiary">{x.note}</span>}
                                                </span>
                                            </AriaButton>
                                        ))}
                                    </div>

                                    {text && !record && (
                                        <div className="border-t border-secondary px-4 py-3">
                                            {chosen?.method === "email" && (
                                                <p className="mb-2 text-sm text-secondary">
                                                    <span className="font-semibold">To:</span>{" "}
                                                    {draft.to ?? "no address on file for this vendor: add it in your email app"}
                                                </p>
                                            )}
                                            <pre className="max-h-72 overflow-auto rounded-xl bg-secondary p-3 font-mono text-xs whitespace-pre-wrap text-secondary ring-1 ring-secondary ring-inset">
                                                {text}
                                            </pre>
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-2 border-t border-secondary px-4 py-3">
                                        {record ? (
                                            <>
                                                <p className="min-w-0 flex-1 text-md text-secondary">
                                                    Marked as sent at {new Date(record.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}:{" "}
                                                    {options.find((x) => x.method === record.method)?.label.toLowerCase()}.
                                                </p>
                                                <AriaButton
                                                    onPress={() =>
                                                        patch((all) => ({
                                                            sent: Object.fromEntries(Object.entries(all.sent).filter(([id]) => id !== o.vendor.id)),
                                                        }))
                                                    }
                                                    className={cx(secondary, "min-h-11")}
                                                >
                                                    Undo
                                                </AriaButton>
                                            </>
                                        ) : (
                                            <>
                                                {chosen?.method === "email" && draft.mailto && (
                                                    <a href={draft.mailto} className={cx(secondary, "max-sm:w-full")}>
                                                        <Mail01 className="size-5" aria-hidden="true" />
                                                        Open in my email app
                                                    </a>
                                                )}
                                                {text && chosen?.method === "pick-list" && (
                                                    <AriaButton
                                                        onPress={() => printText(`${o.vendor.name} pick list`, text)}
                                                        className={cx(secondary, "max-sm:w-full")}
                                                    >
                                                        <Printer className="size-5" aria-hidden="true" />
                                                        Print
                                                    </AriaButton>
                                                )}
                                                {text && (
                                                    <AriaButton onPress={() => copy(key, text)} className={cx(secondary, "max-sm:w-full")}>
                                                        <Copy01 className="size-5" aria-hidden="true" />
                                                        {copied === key
                                                            ? "Copied"
                                                            : copied === `${key}:failed`
                                                              ? "Select the text to copy it"
                                                              : chosen?.method === "email"
                                                                ? "Copy the email"
                                                                : "Copy the pick list"}
                                                    </AriaButton>
                                                )}
                                                <AriaButton
                                                    isDisabled={!chosen}
                                                    onPress={() =>
                                                        chosen &&
                                                        patch((all) => ({
                                                            sent: { ...all.sent, [o.vendor.id]: { method: chosen.method, at: new Date().toISOString() } },
                                                        }))
                                                    }
                                                    className={cx(primary, "max-sm:w-full sm:ml-auto")}
                                                >
                                                    <Check className="size-5" aria-hidden="true" />
                                                    Mark as sent
                                                </AriaButton>
                                            </>
                                        )}
                                    </div>
                                    {chosen?.method === "email" && !draft.mailto && !record && (
                                        <p className="border-t border-secondary px-4 py-3 text-sm text-tertiary">
                                            This order is too long for a link that opens your email app. Copy the email and paste it into a new message.
                                        </p>
                                    )}
                                </section>
                            );
                        })}
                        {note}
                    </div>
                )}
            </main>

            <footer className="sticky bottom-0 z-20 border-t border-secondary bg-primary px-4 pt-3 pb-[calc(0.75rem+var(--safe-bottom))] lg:px-6">
                <div className="mx-auto flex w-full max-w-3xl items-center gap-3">
                    {stepIndex > 0 && (
                        <AriaButton onPress={() => go(steps[stepIndex - 1]?.id ?? firstStep)} aria-label="Back one step" className={cx(secondary, "px-3.5")}>
                            <ArrowLeft className="size-5" aria-hidden="true" />
                            <span className="max-sm:hidden">Back</span>
                        </AriaButton>
                    )}
                    <p className="min-w-0 flex-1 text-sm font-medium text-secondary tabular-nums" aria-live="polite">
                        {bar.status}
                    </p>
                    {bar.to && (
                        <AriaButton isDisabled={!bar.ready} onPress={() => bar.to && go(bar.to)} className={cx(primary, "shrink-0")}>
                            {bar.label}
                            <ArrowRight className="size-5" aria-hidden="true" />
                        </AriaButton>
                    )}
                </div>
            </footer>
        </div>
    );
};

const OrderHead = ({
    vendor,
    number,
    lines,
    units,
    total,
    children,
}: {
    vendor: Vendor;
    number: string;
    lines: number;
    units: number;
    total?: number;
    children?: ReactNode;
}) => (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 border-b border-secondary px-4 py-3">
        <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                {vendor.name}
                {children}
            </h2>
            <p className="text-sm text-tertiary">
                {number} · {ORDER_CHANNEL_LABEL[vendor.channel]} · about {vendor.leadTimeDays} days to arrive
                {vendor.leadTimeIsEstimate ? " (an estimate)" : ""}
            </p>
        </div>
        <p className="shrink-0 text-sm font-medium text-secondary tabular-nums">
            {lines} {lines === 1 ? "line" : "lines"} · {units} {units === 1 ? "unit" : "units"}
            {total !== undefined && ` · ${formatCurrency(total, true)}`}
        </p>
    </header>
);
