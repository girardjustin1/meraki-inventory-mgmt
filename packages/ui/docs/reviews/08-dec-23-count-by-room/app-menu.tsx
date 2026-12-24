"use client";

import { useState } from "react";
import type { FC } from "react";
import {
    Archive,
    ArrowUpRight,
    CalendarCheck01,
    Check,
    ChevronDown,
    ClipboardCheck,
    Flag01,
    Package,
    Scan,
    Settings01,
    ShoppingCart01,
    Truck01,
    Users01,
    XClose,
} from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { ROLE_LABEL } from "@/data/inventory";
import type { User } from "@/data/types";
import { can } from "@/engine/permissions";
import type { Permission } from "@/engine/permissions";
import { cx } from "@/utils/cx";
import { storyHref } from "./weekly-log";

/**
 * An exploration for the Dec 23 review, not a component of the app.
 *
 * The menu behind the hamburger: it slides in from the left with the person at the top and,
 * under them, the app's sections in the order of a week. "This week" is the job on this page;
 * "Inventory" and "Ordering" follow the app's own navigation (`buildNav` in app-shell.tsx) with
 * fewer entries and plainer names, and each entry shows only to a person whose role allows it,
 * by the app's own rule (`can`). Entries outside this page open the prototype's own screen.
 */

export type MenuPlace = "rooms" | "flagged" | "scan";

interface Entry {
    label: string;
    hint: string;
    icon: FC<{ className?: string }>;
    /** A part of this page. */
    go?: MenuPlace;
    /** A page of its own: the id of its story. */
    story?: string;
    /** Shown only to a person who may do this. */
    needs?: Permission;
    count?: number;
}

export const initialsOf = (name: string) =>
    name
        .split(" ")
        .map((part) => part[0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase();

export interface AppMenuProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    /** Where the person is working, for the line under their name. */
    place: string;
    /** The sample people who can be switched to. In the app this is the sign-in, not a list. */
    people: User[];
    onSwitch: (userId: string) => void;
    /** The part of the page that is showing. */
    current: MenuPlace;
    onGo: (place: MenuPlace) => void;
    /** How many things are flagged this week. */
    flagged: number;
}

export const AppMenu = ({ isOpen, onClose, user, place, people, onSwitch, current, onGo, flagged }: AppMenuProps) => {
    const [switching, setSwitching] = useState(false);

    const groups: { label: string; entries: Entry[] }[] = [
        {
            label: "This week",
            entries: [
                { label: "Rooms", hint: "Look around and flag what is low", icon: Archive, go: "rooms" },
                { label: "Flagged this week", hint: "What is on its way to the order", icon: Flag01, go: "flagged", count: flagged },
                { label: "Scan a thing", hint: "Name it from its barcode, then say how it is", icon: Scan, go: "scan" },
            ],
        },
        {
            label: "Inventory",
            entries: [
                {
                    label: "Everything in stock",
                    hint: "Supplies, colors and tips, and where each is kept",
                    icon: Package,
                    story: "screens-stock-stock-list--mobile",
                },
                {
                    label: "Full count",
                    hint: "Count every shelf, a few times a year",
                    icon: ClipboardCheck,
                    story: "screens-counts-counts--mobile",
                    needs: "stock.count",
                },
            ],
        },
        {
            label: "Ordering",
            entries: [
                {
                    label: "Order day",
                    hint: "Go through the flags and build the order",
                    icon: CalendarCheck01,
                    story: "reviews-dec-23-·-count-by-room-manager-·-order-day--try-it",
                    needs: "orders.create",
                    count: flagged,
                },
                {
                    label: "Orders",
                    hint: "What has been ordered and what is on its way",
                    icon: ShoppingCart01,
                    story: "screens-orders-orders--mobile",
                    needs: "orders.view",
                },
                {
                    label: "Receive a delivery",
                    hint: "Check a box in against its order",
                    icon: Truck01,
                    story: "screens-receiving-receive-delivery--mobile",
                    needs: "orders.receive",
                },
            ],
        },
        {
            label: "Salon",
            entries: [
                { label: "Team", hint: "Who works here and what each can do", icon: Users01, story: "screens-settings-team--mobile" },
                {
                    label: "Settings",
                    hint: "Vendors, rooms and shelves, rules",
                    icon: Settings01,
                    story: "screens-settings-settings--mobile",
                    needs: "settings.manage",
                },
            ],
        },
    ];

    const row =
        "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2";

    const body = (e: Entry, active: boolean) => (
        <>
            <e.icon className={cx("size-6 shrink-0", active ? "text-fg-brand-primary" : "text-fg-quaternary")} aria-hidden="true" />
            <span className="min-w-0 flex-1">
                <span className="block text-md font-semibold">{e.label}</span>
                <span className="block text-sm text-tertiary">{e.hint}</span>
            </span>
            {e.count !== undefined && e.count > 0 && (
                <span className="rounded-full bg-warning-solid px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">{e.count}</span>
            )}
            {e.story && <ArrowUpRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />}
        </>
    );

    return (
        <AriaModalOverlay
            isOpen={isOpen}
            onOpenChange={(open) => !open && onClose()}
            isDismissable
            className="fixed inset-0 z-50 flex justify-start bg-overlay/70 data-entering:duration-200 data-entering:animate-in data-entering:fade-in data-exiting:duration-150 data-exiting:animate-out data-exiting:fade-out motion-reduce:animate-none"
        >
            <AriaModal className="h-dvh w-84 max-w-[88vw] bg-primary font-body text-primary shadow-xl data-entering:duration-200 data-entering:ease-out data-entering:animate-in data-entering:slide-in-from-left data-exiting:duration-150 data-exiting:ease-in data-exiting:animate-out data-exiting:slide-out-to-left motion-reduce:animate-none">
                <AriaDialog aria-label="Menu" className="flex h-full flex-col overflow-y-auto pt-[var(--safe-top)] outline-hidden">
                    {/* The person. */}
                    <div className="border-b border-secondary px-4 pt-4 pb-3">
                        <div className="flex items-center gap-3">
                            <Avatar size="lg" initials={initialsOf(user.name)} alt={user.name} />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-lg font-semibold">{user.name}</p>
                                <p className="truncate text-sm text-tertiary">
                                    {ROLE_LABEL[user.role]} · {place}
                                </p>
                            </div>
                            <AriaButton
                                aria-label="Close the menu"
                                onPress={onClose}
                                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                            >
                                <XClose className="size-6" aria-hidden="true" />
                            </AriaButton>
                        </div>
                        <AriaButton
                            onPress={() => setSwitching(!switching)}
                            aria-expanded={switching}
                            className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-1 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                        >
                            Not {user.name.split(" ")[0]}? Switch person
                            <ChevronDown className={cx("size-5 transition duration-100 ease-linear", switching && "rotate-180")} aria-hidden="true" />
                        </AriaButton>
                        {switching && (
                            <>
                                <ul className="mt-1 flex flex-col">
                                    {people.map((p) => (
                                        <li key={p.id}>
                                            <AriaButton
                                                onPress={() => {
                                                    onSwitch(p.id);
                                                    setSwitching(false);
                                                }}
                                                aria-current={p.id === user.id ? "true" : undefined}
                                                className={cx(row, "min-h-12")}
                                            >
                                                <Avatar size="sm" initials={initialsOf(p.name)} alt="" />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-md font-medium">{p.name}</span>
                                                    <span className="block text-sm text-tertiary">{ROLE_LABEL[p.role]}</span>
                                                </span>
                                                {p.id === user.id && <Check className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                                            </AriaButton>
                                        </li>
                                    ))}
                                </ul>
                                <p className="mt-1 px-1 text-xs text-tertiary">Sample people, not Meraki staff. In the app this is whoever signed in.</p>
                            </>
                        )}
                    </div>

                    {/* The sections, in the order of a week. */}
                    <nav aria-label="Sections" className="flex flex-1 flex-col gap-4 px-2 py-4">
                        {groups.map((group) => {
                            const entries = group.entries.filter((e) => !e.needs || can(user, e.needs));
                            if (entries.length === 0) return null;
                            return (
                                <section key={group.label} aria-label={group.label}>
                                    <h3 className="px-3 pb-1 text-xs font-semibold tracking-wide text-quaternary uppercase">{group.label}</h3>
                                    <ul>
                                        {entries.map((e) => {
                                            const active = e.go !== undefined && e.go === current;
                                            return (
                                                <li key={e.label}>
                                                    {e.go ? (
                                                        <AriaButton
                                                            onPress={() => {
                                                                onClose();
                                                                if (e.go) onGo(e.go);
                                                            }}
                                                            aria-current={active ? "page" : undefined}
                                                            className={cx(row, active && "bg-brand-primary")}
                                                        >
                                                            {body(e, active)}
                                                        </AriaButton>
                                                    ) : (
                                                        <a href={storyHref(e.story ?? "")} target="_blank" rel="noreferrer" className={row}>
                                                            {body(e, false)}
                                                        </a>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            );
                        })}
                    </nav>
                    <p className="border-t border-secondary px-5 pt-3 pb-[calc(0.75rem+var(--safe-bottom))] text-xs text-tertiary">
                        An exploration. Entries with an arrow open the prototype’s own screen in a new window.
                    </p>
                </AriaDialog>
            </AriaModal>
        </AriaModalOverlay>
    );
};
