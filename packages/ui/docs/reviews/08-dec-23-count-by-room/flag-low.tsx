"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Flag01, Menu01, Scan, SearchLg, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { BarcodeScanner } from "@/components/meraki/barcode-scanner";
import { ItemThumb } from "@/components/meraki/item-thumb";
import { DEMO_CODES, describeCode, lookupCode } from "@/components/meraki/scan-lookup";
import { locations, users } from "@/data/inventory";
import type { Item, LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { AppMenu, initialsOf } from "./app-menu";
import { buildRows, findTyped, lineOf, titleOf, whereOf } from "./look-up";
import { Tag, buildRooms } from "./room-walk";
import type { WalkRoom } from "./room-walk";
import { FLAG_LABEL, FLAG_LEVELS, flagLabel, sampleLog, storyHref, useWeeklyLog, weekOf, whenOf, whoOf } from "./weekly-log";
import type { Flag, FlagLevel, WeeklyLog } from "./weekly-log";

/**
 * An exploration for the Dec 23 review, not a screen of the app.
 *
 * One idea: nobody counts. The checker looks at a room and taps only what is running low: half,
 * low or out. Everything left alone is taken as fine. One field finds a single thing: type its
 * name or the code on its label, or tap the scan icon at the end of the field, which opens the
 * scanner as its own screen, names the thing and asks how it is. Each flag and each room looked at records who
 * and when (the person comes from the menu behind the hamburger, which stands in for the
 * sign-in), and the flags go to whoever builds the order (the "Manager · Order day" exploration
 * reads the same log).
 */

const LEVEL_ORDER: FlagLevel[] = ["out", "low", "half"];
const LEVEL_HEADING: Record<FlagLevel, string> = { out: "Out", low: "Low", half: "About half left" };

const flagOn: Record<FlagLevel, string> = {
    half: "bg-warning-secondary text-warning-primary ring-2 ring-warning-300 ring-inset",
    low: "bg-warning-solid text-ink",
    out: "bg-error-solid text-white",
};

const FlagRow = ({
    item,
    sub,
    flag,
    onFlag,
    cantFind,
}: {
    item: Item;
    sub?: string;
    flag?: Flag;
    onFlag: (level: FlagLevel | undefined, missing?: boolean) => void;
    /** Offer "Can't find it" under the levels. */
    cantFind?: boolean;
}) => {
    // A bottle of polish is there or it is not: "half" is for tubs, bags and packs.
    const levels = item.kind === "polish" ? FLAG_LEVELS.filter((l) => l !== "half") : FLAG_LEVELS;
    return (
        <li
            className={cx(
                "border-b border-secondary px-4 py-3 last:border-b-0",
                flag && (flag.level === "out" ? "bg-error-primary/60" : "bg-warning-primary/60"),
            )}
        >
            <div className="flex items-center gap-3">
                <ItemThumb item={item} size="md" />
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-md font-medium">{titleOf(item)}</p>
                    {(flag || sub) && (
                        <p className="truncate text-sm text-tertiary">
                            {flag
                                ? `${flag.missing ? "Could not be found" : `Flagged ${FLAG_LABEL[flag.level].toLowerCase()}`} by ${whoOf(flag.by)} · ${whenOf(flag.at)}`
                                : sub}
                        </p>
                    )}
                </div>
            </div>
            <div role="group" aria-label={`Flag ${item.name}`} className={cx("mt-3 grid gap-2 pl-13", levels.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
                {levels.map((level) => (
                    <AriaButton
                        key={level}
                        aria-pressed={flag?.level === level && !flag.missing}
                        onPress={() => onFlag(flag?.level === level && !flag.missing ? undefined : level)}
                        className={cx(
                            "min-h-11 cursor-pointer rounded-xl px-2 text-md font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                            flag?.level === level && !flag.missing
                                ? flagOn[level]
                                : "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover",
                        )}
                    >
                        {FLAG_LABEL[level]}
                    </AriaButton>
                ))}
                {cantFind && (
                    // Not a level: the thing should be here and is not. It goes to the order as out, and to people as a thing to look for.
                    <AriaButton
                        aria-pressed={Boolean(flag?.missing)}
                        onPress={() => (flag?.missing ? onFlag(undefined) : onFlag("out", true))}
                        className={cx(
                            "col-span-full flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-2 text-md font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                            flag?.missing ? "bg-primary-solid text-white" : "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover",
                        )}
                    >
                        <SearchLg className="size-5" aria-hidden="true" />
                        Can’t find it
                    </AriaButton>
                )}
            </div>
        </li>
    );
};

const listCard = "overflow-hidden rounded-2xl border border-secondary bg-primary";

export interface FlagLowProps {
    location?: LocationId;
    /** Keep the week's flags in this browser and share them with the manager's page. Turned off in the fixed stories. */
    persist?: boolean;
    /** Flags to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is checking: the id of a sample person. */
    checker?: string;
    /** Open on this room (its area name in the data). */
    initialRoom?: string;
    /** Open on this container of that room. */
    initialContainer?: string;
    /** Text already typed in "Find a thing". */
    initialQuery?: string;
    /** Open with the scanner showing. */
    initialScan?: boolean;
    /** Open on the list of what has been flagged (a phone shows one part at a time). */
    initialTab?: "rooms" | "flagged";
    /** Use the device camera in the scanner. Off, the scanner offers sample codes to tap. */
    camera?: boolean;
    /** Open with the menu showing. */
    initialMenu?: boolean;
    /** Offer "Can't find it" beside the levels (added after the Dec 24 demo). Off, the page is as it was. */
    cantFind?: boolean;
    /**
     * Shown inside another page that has its own menu and its own person (the "Four jobs" round):
     * the hamburger calls this, and this page's menu and its link to the manager's page are left out.
     */
    onMenu?: () => void;
}

export const FlagLow = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    checker: initialChecker = "u-fd-lyn",
    initialRoom,
    initialContainer,
    initialQuery = "",
    initialScan = false,
    initialTab = "rooms",
    camera: initialCamera = false,
    initialMenu = false,
    cantFind = false,
    onMenu,
}: FlagLowProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const people = useMemo(() => users.filter((u) => u.locations.includes(location)), [location]);
    const rooms = useMemo(() => buildRooms(location), [location]);
    const rows = useMemo(() => buildRows(location), [location]);
    const byId = useMemo(() => new Map(rows.map((r) => [r.item.id, r])), [rows]);

    const { log, flag, looked, replace } = useWeeklyLog(location, persist, initialLog);
    const [week] = useState(() => weekOf());
    const [checker, setChecker] = useState(initialChecker);
    const [tab, setTab] = useState(initialTab);
    const [roomId, setRoomId] = useState<string | null>(initialRoom ?? null);
    const [openId, setOpenId] = useState<string | null>(() => {
        if (!initialRoom) return null;
        return initialContainer ? `${initialRoom}/${initialContainer}` : (rooms.find((r) => r.id === initialRoom)?.containers[0]?.id ?? null);
    });
    const [query, setQuery] = useState(initialQuery);
    const [scan, setScan] = useState<{ open: boolean; ids: string[]; note?: string }>({ open: initialScan, ids: [] });
    const [camera, setCamera] = useState(initialCamera);
    const [menu, setMenu] = useState(initialMenu);
    // A person given a second salon by a later round is not in this salon's sample list: they are still themselves.
    const user = people.find((u) => u.id === checker) ?? users.find((u) => u.id === checker) ?? people[0];
    const fieldId = useId();
    const fieldRef = useRef<HTMLInputElement>(null);
    const closeScan = () => setScan({ open: false, ids: [] });
    const openMenu = onMenu ?? (() => setMenu(true));

    const room = rooms.find((r) => r.id === roomId) ?? null;
    const flagged = Object.keys(log.flags).length;
    const lookedCount = rooms.filter((r) => log.rooms[r.id]).length;
    const flagsIn = (ids: string[]) => ids.filter((id) => log.flags[id]).length;
    const results = useMemo(() => (query.trim() ? findTyped(rows, byId, query, 8) : []), [rows, byId, query]);
    const weekLabel = new Date(`${week}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const openRoom = (r: WalkRoom, containerId?: string) => {
        setRoomId(r.id);
        setOpenId(containerId ?? r.containers[0]?.id ?? null);
        setTab("rooms");
        window.scrollTo({ top: 0 });
    };

    const onScan = (code: string) => {
        const result = lookupCode(code, location);
        if (result.kind === "item") {
            setScan(
                byId.has(result.item.id)
                    ? { open: true, ids: [result.item.id] }
                    : { open: true, ids: [], note: `${result.item.name} is not kept at ${place?.shortName ?? "this location"}.` },
            );
        } else if (result.kind === "shelf") {
            const r = rooms.find((x) => x.id === result.area);
            const label = /^\d/.test(result.shelf) ? `Shelf ${result.shelf}` : result.shelf;
            if (r) openRoom(r, (r.containers.find((c) => c.label === label) ?? r.containers[0])?.id);
            setScan({ open: false, ids: [] });
        } else {
            setScan({ open: true, ids: [], note: `Nothing in the catalog carries the code ${code}. Close the scanner and type its name.` });
        }
    };

    // A phone shows one part at a time; a desk shows all three side by side.
    const phone = tab === "flagged" ? "flagged" : room ? "room" : "rooms";

    return (
        <div className="flex min-h-dvh flex-col bg-secondary font-body text-primary">
            {/* The top bar: the menu on the left, the person on the right. A room on a phone has its own bar with a way back. */}
            <header
                className={cx(
                    "flex items-center gap-1 border-b border-secondary bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-3 pb-2 pl-1.5",
                    phone === "room" && "max-lg:hidden",
                )}
            >
                <AriaButton
                    aria-label="Open the menu"
                    onPress={openMenu}
                    className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
                >
                    <Menu01 className="size-6" aria-hidden="true" />
                </AriaButton>
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-lg font-semibold">Flag what is low</h1>
                    <p className="truncate text-sm text-tertiary">
                        {place?.shortName} · week of {weekLabel}
                    </p>
                </div>
                {user && (
                    <AriaButton
                        aria-label={`Checking as ${user.name}. Open the menu`}
                        onPress={openMenu}
                        className="shrink-0 cursor-pointer rounded-full outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <Avatar size="md" initials={initialsOf(user.name)} alt="" />
                    </AriaButton>
                )}
            </header>

            <div className="flex min-h-0 flex-1">
                {/* Start: a way to find one thing, and the rooms. */}
                <section
                    aria-label="Rooms"
                    className={cx(
                        "flex w-full flex-col max-lg:pb-[calc(5rem+var(--safe-bottom))] lg:w-96 lg:shrink-0 lg:border-r lg:border-secondary lg:bg-primary",
                        phone !== "rooms" && "max-lg:hidden",
                    )}
                >
                    <p className="bg-primary px-4 py-4 text-md text-secondary lg:px-5">
                        Look around. Tap only what is running low. Anything you leave alone counts as fine.
                    </p>

                    {/* One field: type to find a thing, or tap the icon at its end to scan it. */}
                    <div className="px-4 pt-4 lg:px-5">
                        <label htmlFor={fieldId} className="text-sm font-medium text-secondary">
                            Find a thing
                        </label>
                        <div className="mt-1.5 flex min-h-13 items-center rounded-xl bg-primary ring-1 ring-primary ring-inset focus-within:ring-2 focus-within:ring-brand">
                            <SearchLg className="ml-3.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                            <input
                                id={fieldId}
                                ref={fieldRef}
                                type="text"
                                inputMode="search"
                                enterKeyHint="search"
                                autoComplete="off"
                                placeholder="Type a name or code, or scan"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className="min-w-0 flex-1 bg-transparent px-2.5 py-3 text-md text-primary outline-hidden placeholder:text-placeholder"
                            />
                            {query !== "" && (
                                <AriaButton
                                    aria-label="Clear"
                                    onPress={() => {
                                        setQuery("");
                                        fieldRef.current?.focus();
                                    }}
                                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                                >
                                    <XClose className="size-5" aria-hidden="true" />
                                </AriaButton>
                            )}
                            <span className="h-7 shrink-0 border-l border-secondary" aria-hidden="true" />
                            <AriaButton
                                aria-label="Scan a barcode"
                                onPress={() => setScan({ open: true, ids: [] })}
                                className="m-1 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-brand-primary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
                            >
                                <Scan className="size-6" aria-hidden="true" />
                            </AriaButton>
                        </div>
                    </div>

                    {query.trim() !== "" && (
                        <div className="p-4 lg:px-5" aria-live="polite">
                            {results.length === 0 ? (
                                <p className={cx(listCard, "px-4 py-4 text-md text-secondary")}>
                                    Nothing matches “{query.trim()}”. Try fewer letters, or the code alone.
                                </p>
                            ) : (
                                <ul className={listCard}>
                                    {results.map((r) => (
                                        <FlagRow
                                            key={r.item.id}
                                            item={r.item}
                                            sub={[lineOf(r.item), whereOf(r)].filter(Boolean).join(" · ")}
                                            flag={log.flags[r.item.id]}
                                            cantFind={cantFind}
                                            onFlag={(level, missing) => flag(r.item.id, level, checker, missing)}
                                        />
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {query.trim() === "" && (
                        <>
                            <p className="px-4 pt-4 text-sm font-medium text-secondary tabular-nums lg:px-5">
                                {lookedCount} of {rooms.length} rooms looked at · {flagged} flagged
                            </p>
                            <ul className="flex flex-col gap-3 p-4 lg:px-5">
                                {rooms.map((r) => {
                                    const check = log.rooms[r.id];
                                    const n = flagsIn(r.containers.flatMap((c) => c.lines.map((l) => l.key)));
                                    return (
                                        <li key={r.id}>
                                            <AriaButton
                                                onPress={() => openRoom(r)}
                                                aria-current={r.id === roomId ? "true" : undefined}
                                                className={cx(
                                                    "flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-secondary bg-primary p-4 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2",
                                                    r.id === roomId && "lg:border-brand lg:ring-1 lg:ring-brand",
                                                )}
                                            >
                                                <span
                                                    className={cx(
                                                        "flex size-12 shrink-0 items-center justify-center rounded-xl",
                                                        check ? "bg-success-secondary text-fg-success-primary" : "bg-brand-secondary text-fg-brand-primary",
                                                    )}
                                                >
                                                    {check ? <Check className="size-6" aria-hidden="true" /> : <r.icon className="size-6" aria-hidden="true" />}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-lg font-semibold">{r.label}</span>
                                                    <span className="block truncate text-sm text-tertiary">
                                                        {check ? `Looked at by ${whoOf(check.by)} · ${whenOf(check.at)}` : "Not looked at this week"}
                                                    </span>
                                                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                                        {n > 0 ? <Tag tone="warning">{`${n} flagged`}</Tag> : check && <Tag tone="success">Nothing low</Tag>}
                                                    </span>
                                                </span>
                                                <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                            </AriaButton>
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    )}

                    <SampleDataNote className="mx-4 mt-auto mb-6 lg:mx-5">
                        An exploration, not a screen of the app. Rooms, shelves and items come from Meraki’s spreadsheets. The people in “Checking as” are
                        sample people, and the flags are kept in this browser only.
                    </SampleDataNote>
                </section>

                {/* One room: its shelves and bins, one open at a time. */}
                <section aria-label={room ? room.label : "Room"} className={cx("flex min-w-0 flex-1 flex-col", phone !== "room" && "max-lg:hidden")}>
                    {!room && (
                        <div className="m-auto max-w-xs p-8 text-center">
                            <p className="text-lg font-semibold">Pick a room</p>
                            <p className="mt-1 text-sm text-tertiary">Each room lists its shelves and bins. Open one and tap what is running low.</p>
                        </div>
                    )}
                    {room && (
                        <>
                            <header className="sticky top-0 z-10 border-b border-secondary bg-primary px-4 pt-[calc(0.75rem+var(--safe-top))] pb-3 lg:px-6">
                                <AriaButton
                                    onPress={() => setRoomId(null)}
                                    className="-ml-1.5 flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2 lg:hidden"
                                >
                                    <ChevronLeft className="size-5" aria-hidden="true" />
                                    Rooms
                                </AriaButton>
                                <h2 className="text-display-xs font-semibold">{room.label}</h2>
                                <p className="text-sm text-tertiary">Tap only what is running low. Tap it again to take the flag off.</p>
                            </header>

                            <ul className="mx-auto flex w-full max-w-2xl flex-col gap-3 p-4 lg:p-6">
                                {room.containers.map((c) => {
                                    const open = c.id === openId;
                                    const n = flagsIn(c.lines.map((l) => l.key));
                                    return (
                                        <li key={c.id} className={listCard}>
                                            <AriaButton
                                                onPress={() => setOpenId(open ? null : c.id)}
                                                aria-expanded={open}
                                                className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                            >
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-md font-semibold">{c.label}</span>
                                                    <span className="block text-sm text-tertiary tabular-nums">
                                                        {c.lines.length} {c.lines.length === 1 ? "thing" : "things"}
                                                    </span>
                                                </span>
                                                {n > 0 && <Tag tone="warning">{`${n} flagged`}</Tag>}
                                                <ChevronDown
                                                    className={cx(
                                                        "size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear",
                                                        open && "rotate-180",
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </AriaButton>
                                            {open && (
                                                <ul className="border-t border-secondary">
                                                    {c.lines.map((l) => (
                                                        <FlagRow
                                                            key={l.key}
                                                            item={l.item}
                                                            sub={lineOf(l.item)}
                                                            flag={log.flags[l.key]}
                                                            cantFind={cantFind}
                                                            onFlag={(level, missing) => flag(l.key, level, checker, missing)}
                                                        />
                                                    ))}
                                                </ul>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>

                            <footer className="sticky bottom-0 mt-auto border-t border-secondary bg-primary px-4 pt-3 pb-[calc(0.75rem+var(--safe-bottom))] lg:px-6">
                                <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-sm text-secondary" aria-live="polite">
                                        {log.rooms[room.id]
                                            ? `Looked at by ${whoOf(log.rooms[room.id]?.by ?? "")} · ${whenOf(log.rooms[room.id]?.at ?? "")}`
                                            : `${flagsIn(room.containers.flatMap((c) => c.lines.map((l) => l.key)))} flagged in this room`}
                                    </p>
                                    <AriaButton
                                        onPress={() => {
                                            looked(room.id, checker);
                                            setRoomId(null);
                                            window.scrollTo({ top: 0 });
                                        }}
                                        className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-400 px-5 text-md font-semibold text-ink outline-focus-ring transition duration-100 ease-linear hover:bg-brand-300 focus-visible:outline-2"
                                    >
                                        <Check className="size-5" aria-hidden="true" />
                                        {log.rooms[room.id] ? "I looked again · the rest is fine" : "I looked · the rest is fine"}
                                    </AriaButton>
                                </div>
                            </footer>
                        </>
                    )}
                </section>

                {/* What has been flagged, who by, and which rooms have been looked at. */}
                <aside
                    aria-label="Flagged this week"
                    className={cx(
                        "flex w-full flex-col max-lg:pb-[calc(5rem+var(--safe-bottom))] lg:w-88 lg:shrink-0 lg:border-l lg:border-secondary lg:bg-primary",
                        phone !== "flagged" && "max-lg:hidden",
                    )}
                >
                    <header className="bg-primary px-4 pt-[calc(1rem+var(--safe-top))] pb-4 lg:px-5">
                        <h2 className="text-display-xs font-semibold">Flagged this week</h2>
                        <p className="mt-1 text-md text-secondary">This list goes to whoever builds the order.</p>
                    </header>

                    <div className="flex flex-col gap-4 p-4 lg:px-5">
                        {flagged === 0 && (
                            <div className={cx(listCard, "px-5 py-6 text-center")}>
                                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                                    <Flag01 className="size-6" aria-hidden="true" />
                                </span>
                                <p className="mt-3 text-md font-semibold">Nothing flagged yet</p>
                                <p className="mt-1 text-sm text-tertiary">Open a room and tap what is running low.</p>
                                <AriaButton
                                    onPress={() => replace(sampleLog(checker))}
                                    className="mx-auto mt-4 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                >
                                    Load a sample week
                                </AriaButton>
                            </div>
                        )}

                        {(["missing", ...LEVEL_ORDER] as const).map((level) => {
                            // What could not be found is its own group, first: somebody has to go and look.
                            const ids = Object.keys(log.flags).filter((id) =>
                                level === "missing" ? log.flags[id]?.missing : log.flags[id]?.level === level && !log.flags[id]?.missing,
                            );
                            if (ids.length === 0) return null;
                            const heading = level === "missing" ? flagLabel({ level: "out", missing: true }) : LEVEL_HEADING[level];
                            return (
                                <section key={level} aria-label={heading}>
                                    <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
                                        <Tag tone={level === "out" || level === "missing" ? "error" : "warning"}>{heading}</Tag>
                                        <span className="tabular-nums">{ids.length}</span>
                                    </h3>
                                    <ul className={listCard}>
                                        {ids.map((id) => {
                                            const r = byId.get(id);
                                            const f = log.flags[id];
                                            if (!r || !f) return null;
                                            return (
                                                <li key={id} className="flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0">
                                                    <ItemThumb item={r.item} size="md" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="line-clamp-2 text-md font-medium">{titleOf(r.item)}</p>
                                                        <p className="truncate text-sm text-tertiary">{whereOf(r)}</p>
                                                        <p className="truncate text-sm text-tertiary">
                                                            {whoOf(f.by)} · {whenOf(f.at)}
                                                        </p>
                                                    </div>
                                                    <AriaButton
                                                        aria-label={`Take the flag off ${r.item.name}`}
                                                        onPress={() => flag(id, undefined, checker)}
                                                        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover hover:text-fg-secondary focus-visible:outline-2"
                                                    >
                                                        <XClose className="size-5" aria-hidden="true" />
                                                    </AriaButton>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            );
                        })}

                        <section aria-label="Rooms looked at">
                            <h3 className="mb-2 text-sm font-semibold text-secondary">Rooms looked at</h3>
                            <ul className={listCard}>
                                {rooms.map((r) => {
                                    const check = log.rooms[r.id];
                                    return (
                                        <li key={r.id} className="flex items-center gap-3 border-b border-secondary px-4 py-3 last:border-b-0">
                                            <span
                                                className={cx(
                                                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                                                    check ? "bg-success-solid text-white" : "bg-secondary ring-1 ring-secondary ring-inset",
                                                )}
                                            >
                                                {check && <Check className="size-4" aria-hidden="true" />}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-md font-medium">{r.label}</p>
                                                <p className="truncate text-sm text-tertiary">
                                                    {check ? `${whoOf(check.by)} · ${whenOf(check.at)}` : "Not yet"}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>

                        {!onMenu && (
                            <a
                                href={storyHref("reviews-dec-23-·-count-by-room-manager-·-order-day--try-it")}
                                target="_blank"
                                rel="noreferrer"
                                className="flex min-h-11 items-center gap-1.5 self-start rounded-lg px-1 text-md font-semibold text-brand-secondary outline-focus-ring hover:underline focus-visible:outline-2"
                            >
                                See what the manager gets
                                <ArrowUpRight className="size-5" aria-hidden="true" />
                            </a>
                        )}
                    </div>
                </aside>
            </div>

            {user && !onMenu && (
                <AppMenu
                    isOpen={menu}
                    onClose={() => setMenu(false)}
                    user={user}
                    place={place?.name ?? ""}
                    people={people}
                    onSwitch={setChecker}
                    current={scan.open ? "scan" : tab}
                    flagged={flagged}
                    onGo={(to) => {
                        if (to === "scan") setScan({ open: true, ids: [] });
                        else {
                            setTab(to);
                            if (to === "rooms") setRoomId(null);
                            window.scrollTo({ top: 0 });
                        }
                    }}
                />
            )}

            {/* The scanner, as its own screen: read a code, name the thing, ask how it is. */}
            <AriaModalOverlay
                isOpen={scan.open}
                onOpenChange={(open) => !open && closeScan()}
                isDismissable
                className="fixed inset-0 z-50 flex bg-overlay/70 lg:items-center lg:justify-center lg:p-6"
            >
                <AriaModal className="flex size-full flex-col bg-secondary font-body text-primary lg:h-auto lg:max-h-full lg:max-w-md lg:overflow-hidden lg:rounded-2xl lg:shadow-xl">
                    <AriaDialog aria-label="Scan" className="flex min-h-0 flex-1 flex-col overflow-y-auto outline-hidden">
                        <header className="flex items-center justify-between gap-3 bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-2 pb-2 pl-4">
                            <h2 className="text-lg font-semibold">Scan</h2>
                            <AriaButton
                                aria-label="Close the scanner"
                                onPress={closeScan}
                                className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                            >
                                <XClose className="size-6" aria-hidden="true" />
                            </AriaButton>
                        </header>
                        <BarcodeScanner
                            onDetect={onScan}
                            paused={scan.ids.length > 0}
                            simulate={camera ? undefined : { codes: DEMO_CODES, label: (code) => describeCode(code, location) }}
                            hint="Point at the barcode on a bottle or box, or at a shelf label"
                            className="shrink-0"
                        />
                        <div className="flex flex-col gap-3 p-4 pb-[calc(1rem+var(--safe-bottom))]" aria-live="polite">
                            {scan.ids.length === 0 && !scan.note && (
                                <p className="text-md text-secondary">When a code is read, the thing is named here and you say how it is: half, low or out.</p>
                            )}
                            {scan.ids.length === 0 && (
                                <AriaButton
                                    onPress={closeScan}
                                    className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
                                >
                                    No label to scan? Find it by room
                                </AriaButton>
                            )}
                            {scan.note && <p className={cx(listCard, "px-4 py-3 text-md text-secondary")}>{scan.note}</p>}
                            {scan.ids.flatMap((id) => {
                                const r = byId.get(id);
                                if (!r) return [];
                                const f = log.flags[id];
                                return (
                                    <section key={id} aria-label={r.item.name} className="flex flex-col gap-3">
                                        <h3 className="text-lg font-semibold">How is it?</h3>
                                        <ul className={listCard}>
                                            <FlagRow
                                                item={r.item}
                                                sub={whereOf(r)}
                                                flag={f}
                                                cantFind={cantFind}
                                                onFlag={(level, missing) => flag(id, level, checker, missing)}
                                            />
                                        </ul>
                                        <p className="text-sm text-tertiary">
                                            {f ? "Flagged. It is on the list for whoever builds the order." : "If it is fine, leave it and scan the next one."}
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <AriaButton
                                                onPress={() => setScan({ open: true, ids: [] })}
                                                className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
                                            >
                                                <Scan className="size-5" aria-hidden="true" />
                                                Scan another
                                            </AriaButton>
                                            <AriaButton
                                                onPress={closeScan}
                                                className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-400 px-4 text-md font-semibold text-ink outline-focus-ring transition duration-100 ease-linear hover:bg-brand-300 focus-visible:outline-2"
                                            >
                                                <Check className="size-5" aria-hidden="true" />
                                                Done
                                            </AriaButton>
                                        </div>
                                    </section>
                                );
                            })}
                            <AriaButton
                                onPress={() => setCamera(!camera)}
                                className="min-h-11 cursor-pointer self-start rounded-lg px-1 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                            >
                                {camera ? "Use sample codes instead of the camera" : "Use this device’s camera"}
                            </AriaButton>
                        </div>
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>

            {/* Phone: two places to be. Hidden inside a room, where the room's own button takes the bottom of the page. */}
            {phone !== "room" && (
                <nav
                    aria-label="Parts"
                    className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-secondary bg-primary pb-[var(--safe-bottom)] lg:hidden"
                >
                    {(["rooms", "flagged"] as const).map((id) => (
                        <AriaButton
                            key={id}
                            onPress={() => {
                                setTab(id);
                                window.scrollTo({ top: 0 });
                            }}
                            aria-current={tab === id ? "page" : undefined}
                            className={cx(
                                "flex min-h-16 cursor-pointer items-center justify-center gap-2 text-md font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2",
                                tab === id ? "text-brand-secondary" : "text-tertiary",
                            )}
                        >
                            {id === "rooms" ? "Rooms" : "Flagged"}
                            {id === "flagged" && flagged > 0 && (
                                <span className="rounded-full bg-warning-solid px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">{flagged}</span>
                            )}
                        </AriaButton>
                    ))}
                </nav>
            )}
        </div>
    );
};
