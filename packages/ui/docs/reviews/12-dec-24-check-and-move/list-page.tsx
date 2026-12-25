"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, SearchLg, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import type { Item } from "@/data/types";
import { cx } from "@/utils/cx";
import { card } from "../09-dec-24-four-jobs/parts";
import { heading } from "./move-parts";

/**
 * An exploration for the "Check and move" round of Dec 24, not a component of the app.
 *
 * A long choice as a page of its own, in place of the phone's or the browser's drop-down: a field
 * that finds by name, headings, a count on every row, and more than one way to sort it. Tapping a
 * row chooses it and goes back.
 */

export interface ListOption {
    id: string;
    label: string;
    /** How many things it would leave in the list. */
    count: number;
}
export interface ListView {
    id: string;
    /** The name of this way to sort, on the switch. */
    label: string;
    groups: { label: string; options: ListOption[] }[];
}

/** Letters only, no accents, lower case: "apres" finds "Aprés". */
export const plain = (text: string) =>
    text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

/** What kind of beauty product a thing is, in words a person would use. The catalog's own categories are finer and uneven. */
const TYPE_OF: Record<string, string> = {
    "Natural Nail Care": "Nail care",
    "Natural Nail Care - Pedicure": "Nail care",
    "Nail Enhancements": "Nail enhancements",
    "Nail Liquid Essentials": "Nail liquids",
    "Nail Art & Design": "Nail art",
    "Waxing Supplies": "Waxing",
    "Essential Oils": "Spa and beauty",
    "Seasonal Spa Treatments": "Spa and beauty",
    "Spa Add Ons": "Spa and beauty",
    "Beauty Supplies": "Spa and beauty",
    "Cleaning Supplies": "Cleaning",
};
/** The order of the types: what the salon has most of and reaches for first. "No type yet" is what the catalog has not filed. */
export const TYPES = [
    "Polish",
    "Dip powder",
    "Nail tips",
    "Nail care",
    "Nail enhancements",
    "Nail liquids",
    "Nail art",
    "Waxing",
    "Spa and beauty",
    "Cleaning",
    "No type yet",
] as const;
export const typeOf = (item: Item): string => {
    if (item.kind === "tips") return "Nail tips";
    if (item.kind === "polish") return /dip/i.test(item.category) ? "Dip powder" : "Polish";
    return TYPE_OF[item.category] ?? "No type yet";
};

/** The field that opens the page: it reads like the drop-down it replaces, with an arrow that says it leads somewhere. */
export const ListField = ({ label, value, onPress }: { label: string; value: string; onPress: () => void }) => (
    <div>
        <h3 className={heading}>{label}</h3>
        <AriaButton
            aria-label={`${label}: ${value}`}
            onPress={onPress}
            className="mt-2 flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl bg-primary pr-3 pl-3.5 text-left text-md text-primary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
        >
            <span className="min-w-0 flex-1 truncate">{value}</span>
            <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
        </AriaButton>
    </div>
);

export interface ListPageProps {
    title: string;
    /** The placeholder of the field at the top. */
    find: string;
    /** The first row, which takes the choice off: "All brands". */
    all: ListOption;
    /** One way to sort, or more: more than one puts a switch under the field. */
    views: ListView[];
    /** The way to sort it opens on. */
    initialView?: string;
    value: string;
    onPick: (id: string) => void;
    onClose: () => void;
}

const Body = ({ title, find, all, views, initialView, value, onPick, onClose }: ListPageProps) => {
    const [viewId, setViewId] = useState(initialView ?? views[0]?.id);
    const [query, setQuery] = useState("");
    const view = views.find((v) => v.id === viewId) ?? views[0];
    const q = plain(query);
    const groups = (view?.groups ?? [])
        // Typing a heading ("waxing") shows all of it. A single letter is a letter of a name, not a heading.
        .map((g) => ({ ...g, options: g.options.filter((o) => plain(o.label).includes(q) || (q.length > 1 && plain(g.label).includes(q))) }))
        .filter((g) => g.options.length > 0);

    const row = (o: ListOption) => {
        const on = o.id === value;
        return (
            <li key={o.id} className="border-b border-secondary last:border-b-0">
                <AriaButton
                    aria-pressed={on}
                    onPress={() => onPick(o.id)}
                    className={cx(
                        "flex min-h-13 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:-outline-offset-2",
                        on ? "bg-brand-primary" : "hover:bg-primary_hover",
                    )}
                >
                    <span className={cx("min-w-0 flex-1 text-md", on ? "font-semibold" : "font-medium")}>{o.label}</span>
                    {on && <Check className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                    <span className="shrink-0 text-sm text-tertiary tabular-nums">{o.count.toLocaleString("en-US")}</span>
                </AriaButton>
            </li>
        );
    };

    return (
        <>
            <header className="shrink-0 border-b border-secondary bg-primary pt-[calc(0.5rem+var(--safe-top))] pb-3">
                <div className="mx-auto w-full max-w-2xl">
                    <div className="flex items-center gap-1 pr-4 pl-1.5">
                        <AriaButton
                            aria-label="Back to the filters"
                            onPress={onClose}
                            className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
                        >
                            <ChevronLeft className="size-6" aria-hidden="true" />
                        </AriaButton>
                        <h2 className="text-lg font-semibold">{title}</h2>
                    </div>
                    <div className="flex flex-col gap-3 px-4 pt-1">
                        <label className="flex min-h-11 items-center rounded-full bg-primary ring-1 ring-primary ring-inset focus-within:ring-2 focus-within:ring-brand">
                            <span className="sr-only">{find}</span>
                            <SearchLg className="ml-3.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                            <input
                                type="text"
                                inputMode="search"
                                enterKeyHint="search"
                                autoComplete="off"
                                placeholder={find}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-md text-primary outline-hidden placeholder:text-placeholder"
                            />
                            {query !== "" && (
                                <AriaButton
                                    aria-label="Clear"
                                    onPress={() => setQuery("")}
                                    className="mr-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                                >
                                    <XClose className="size-5" aria-hidden="true" />
                                </AriaButton>
                            )}
                        </label>
                        {views.length > 1 && (
                            <div
                                role="group"
                                aria-label="Sort by"
                                className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-secondary p-1 ring-1 ring-secondary ring-inset"
                            >
                                {views.map((v) => (
                                    <AriaButton
                                        key={v.id}
                                        aria-pressed={v.id === view?.id}
                                        onPress={() => setViewId(v.id)}
                                        className={cx(
                                            "flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-2 text-md font-semibold whitespace-nowrap outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                                            v.id === view?.id
                                                ? "bg-primary text-primary shadow-xs ring-1 ring-secondary ring-inset"
                                                : "text-tertiary hover:text-secondary",
                                        )}
                                    >
                                        {v.label}
                                    </AriaButton>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </header>
            {/* A new view starts at its top. */}
            <div key={view?.id} className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                    {q === "" && <ul className={card}>{row(all)}</ul>}
                    {groups.map((g) => (
                        <section key={g.label} aria-label={g.label}>
                            {g.label && <h3 className={cx(heading, "mb-2")}>{g.label}</h3>}
                            <ul className={card}>{g.options.map(row)}</ul>
                        </section>
                    ))}
                    {groups.length === 0 && (
                        <p className={cx(card, "px-4 py-4 text-md text-secondary")}>Nothing matches “{query.trim()}”. Try fewer letters.</p>
                    )}
                </div>
            </div>
        </>
    );
};

/** The page itself, over everything. It starts fresh each time it opens. */
export const ListPage = ({ isOpen, ...props }: ListPageProps & { isOpen: boolean }) => (
    <AriaModalOverlay isOpen={isOpen} onOpenChange={(open) => !open && props.onClose()} className="fixed inset-0 z-60 flex">
        <AriaModal className="flex size-full bg-secondary font-body text-primary">
            <AriaDialog aria-label={props.title} className="flex min-h-0 flex-1 flex-col outline-hidden">
                <Body {...props} />
            </AriaDialog>
        </AriaModal>
    </AriaModalOverlay>
);
