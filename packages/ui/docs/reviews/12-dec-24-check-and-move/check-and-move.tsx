"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flag01, Menu01, Scan, SearchLg, ShoppingCart01, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { BarcodeScanner } from "@/components/meraki/barcode-scanner";
import { DEMO_CODES, describeCode, lookupCode } from "@/components/meraki/scan-lookup";
import { locations, users } from "@/data/inventory";
import type { LocationId } from "@/data/types";
import { cx } from "@/utils/cx";
import { AppMenu, initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { buildRows, findTyped, lineOf, whereOf } from "../08-dec-23-count-by-room/look-up";
import { buildRooms } from "../08-dec-23-count-by-room/room-walk";
import type { WalkRoom } from "../08-dec-23-count-by-room/room-walk";
import { sampleLog, useWeeklyLog, weekOf, whenOf, whoOf } from "../08-dec-23-count-by-room/weekly-log";
import type { WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { FiveJobsApp } from "../11-dec-24-after-the-demo/five-jobs-app";
import type { FiveJobsAppProps } from "../11-dec-24-after-the-demo/five-jobs-app";
import { LevelKey, LevelSign, MovedThisWeek, QuietRow, QuietRowCheckOnly, QuietRowMoveOnly, SIGN_LABEL } from "./quiet-row";
import type { Sign } from "./quiet-row";

/**
 * An exploration for the "Check and move" round of Dec 24, not a screen of the app.
 *
 * The check from the rounds before, rebuilt as one page for a phone:
 *
 * - The rooms are a row of chips at the top. Pick one and its storage places (shelves, bins,
 *   groups on the polish wall) are a second row; pick a place and its things are listed.
 * - Each thing has one bar of signs in place of a button for each word, and a color with spare
 *   bottles in a back-stock box gets a "Move 1" line once it is flagged.
 * - Everything flagged goes in a cart. A bar at the foot of the page counts it by sign and opens
 *   the list; for whoever builds the order the same bar leads on to the order.
 *
 * Checking and moving are still two jobs a person can be given. Somebody who only checks sees the
 * signs and no line for moving; somebody who only moves sees what was flagged and the line.
 */
export interface CheckAndMoveProps {
    location?: LocationId;
    /** Keep the week in this browser and share it with the other jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is checking: the id of a sample person. */
    checker?: string;
    /** Open on this room (its area name in the data). Left out: the first room nobody has looked at. */
    initialRoom?: string;
    /** Open on this storage place of that room. */
    initialContainer?: string;
    /** Text already typed in "Find a thing". */
    initialQuery?: string;
    /** Open with the scanner showing. */
    initialScan?: boolean;
    /** Open with the scanner showing this thing, as if its label had just been read. */
    initialScanItem?: string;
    /** Open on the cart: the list of what has been flagged. */
    initialCart?: boolean;
    /** Use the device camera in the scanner. Off, the scanner offers sample codes to tap. */
    camera?: boolean;
    /** Open with the menu showing. */
    initialMenu?: boolean;
    /** The person holds the check job. */
    canFlag?: boolean;
    /** The person holds the move job. */
    canMove?: boolean;
    /** The person builds the order: the cart leads on to it. */
    onOrder?: () => void;
    /** Shown inside the phone app, which has its own menu and its own person. */
    onMenu?: () => void;
}

const SIGN_ORDER: Sign[] = ["missing", "out", "low", "half"];
const SIGN_HEADING: Record<Sign, string> = { missing: "Can’t find", out: "Out", low: "Low", half: "About half left" };

const chip =
    "flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-md font-semibold whitespace-nowrap outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2";
const chipRow = "relative -mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const dot = "rounded-full px-1.5 py-0.5 text-xs leading-none font-semibold tabular-nums";

export const CheckAndMove = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    checker: initialChecker = "u-fd-lyn",
    initialRoom,
    initialContainer,
    initialQuery = "",
    initialScan = false,
    initialScanItem,
    initialCart,
    camera: initialCamera = false,
    initialMenu = false,
    canFlag = true,
    canMove = true,
    onOrder,
    onMenu,
}: CheckAndMoveProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const people = useMemo(() => users.filter((u) => u.locations.includes(location)), [location]);
    const rooms = useMemo(() => buildRooms(location), [location]);
    const rows = useMemo(() => buildRows(location), [location]);
    const byId = useMemo(() => new Map(rows.map((r) => [r.item.id, r])), [rows]);

    const week = useWeeklyLog(location, persist, initialLog);
    const { log, flag, looked, replace } = week;
    const Row = canFlag ? (canMove ? QuietRow : QuietRowCheckOnly) : QuietRowMoveOnly;
    const [weekStart] = useState(() => weekOf());
    const [checker, setChecker] = useState(initialChecker);
    // Somebody who only moves starts from what was flagged.
    const [cart, setCart] = useState(initialCart ?? !canFlag);
    const [roomId, setRoomId] = useState<string>(() => initialRoom ?? (rooms.find((r) => !log.rooms[r.id]) ?? rooms[0])?.id ?? "");
    const [placeId, setPlaceId] = useState<string | null>(() => (initialRoom && initialContainer ? `${initialRoom}/${initialContainer}` : null));
    const [query, setQuery] = useState(initialQuery);
    const [scan, setScan] = useState<{ open: boolean; ids: string[]; note?: string }>({
        open: initialScan || Boolean(initialScanItem),
        ids: initialScanItem ? [initialScanItem] : [],
    });
    const [camera, setCamera] = useState(initialCamera);
    const [menu, setMenu] = useState(initialMenu);
    // A person given a second salon by the phone app is not in this salon's sample list: they are still themselves.
    const user = people.find((u) => u.id === checker) ?? users.find((u) => u.id === checker) ?? people[0];
    const fieldId = useId();
    const fieldRef = useRef<HTMLInputElement>(null);
    const closeScan = () => setScan({ open: false, ids: [] });
    const openMenu = onMenu ?? (() => setMenu(true));

    const room = rooms.find((r) => r.id === roomId) ?? rooms[0];
    const spot = room?.containers.find((c) => c.id === placeId) ?? room?.containers[0];
    const spotAt = room && spot ? room.containers.indexOf(spot) : -1;
    const nextSpot = room?.containers[spotAt + 1];
    const flagsIn = (ids: string[]) => ids.filter((id) => log.flags[id]).length;
    const results = useMemo(() => (query.trim() ? findTyped(rows, byId, query, 8) : []), [rows, byId, query]);
    const weekLabel = new Date(`${weekStart}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    // The cart: what is flagged, counted by sign, and how much of it somebody has already put back.
    const flaggedIds = Object.keys(log.flags);
    const signOf = (id: string): Sign => (log.flags[id]?.missing ? "missing" : (log.flags[id]?.level ?? "low"));
    const counts = SIGN_ORDER.map((sign) => ({ sign, n: flaggedIds.filter((id) => signOf(id) === sign).length })).filter((c) => c.n > 0);
    const refilled = flaggedIds.filter((id) => log.fills?.[id]?.result === "filled").length;
    const toOrder = flaggedIds.length - refilled;
    const lookedCount = rooms.filter((r) => log.rooms[r.id]).length;

    // The chip that is picked is brought into view: a row of chips is wider than a phone.
    const roomChips = useRef<HTMLElement>(null);
    const placeChips = useRef<HTMLElement>(null);
    const spotId = spot?.id;
    useEffect(() => {
        for (const row of [roomChips.current, placeChips.current]) {
            const on = row?.querySelector<HTMLElement>('[aria-current="true"]');
            if (row && on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 });
        }
    }, [roomId, spotId, cart, query]);

    const top = () => window.scrollTo({ top: 0 });
    const openRoom = (r: WalkRoom, containerId?: string) => {
        setRoomId(r.id);
        setPlaceId(containerId ?? null);
        setCart(false);
        setQuery("");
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

    const title = canFlag ? (canMove ? "Check and move" : "Flag what is low") : "Move stock";
    const cartSays = `${flaggedIds.length} flagged this week${counts.length ? `: ${counts.map((c) => `${c.n} ${SIGN_LABEL[c.sign].toLowerCase()}`).join(", ")}` : ""}`;

    return (
        <div className="flex min-h-dvh flex-col bg-secondary font-body text-primary">
            <header className="flex items-center gap-1 border-b border-secondary bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-3 pb-2 pl-1.5">
                <AriaButton
                    aria-label="Open the menu"
                    onPress={openMenu}
                    className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
                >
                    <Menu01 className="size-6" aria-hidden="true" />
                </AriaButton>
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-lg font-semibold">{title}</h1>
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

            {/* The rooms: pick a room, then a place in it, and tap what is running low. */}
            {!cart && (
                <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="flex flex-col gap-3 bg-primary px-4 pt-4 pb-3">
                        <p className="text-md text-secondary">
                            {canFlag
                                ? "Tap only what is low. The rest is fine."
                                : "Colors flagged on the wall are in the cart. Take a bottle from its box, put it on the wall, and tap Move 1."}
                        </p>
                        {canFlag && <LevelKey />}
                        <nav ref={roomChips} aria-label="Rooms" className={chipRow}>
                            {rooms.map((r) => {
                                const on = r.id === room?.id && query.trim() === "";
                                const n = flagsIn(r.containers.flatMap((c) => c.lines.map((l) => l.key)));
                                const done = Boolean(log.rooms[r.id]);
                                return (
                                    <AriaButton
                                        key={r.id}
                                        onPress={() => openRoom(r)}
                                        aria-current={on ? "true" : undefined}
                                        aria-label={`${r.label}${done ? ", looked at" : ""}${n ? `, ${n} flagged` : ""}`}
                                        className={cx(
                                            chip,
                                            on
                                                ? "bg-brand-solid text-white"
                                                : "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover",
                                        )}
                                    >
                                        {done ? (
                                            <Check className={cx("size-5", on ? "text-white" : "text-fg-success-primary")} aria-hidden="true" />
                                        ) : (
                                            <r.icon className={cx("size-5", on ? "text-white" : "text-fg-quaternary")} aria-hidden="true" />
                                        )}
                                        {r.label}
                                        {n > 0 && <span className={cx(dot, "bg-warning-solid text-ink")}>{n}</span>}
                                    </AriaButton>
                                );
                            })}
                        </nav>
                    </div>

                    {/* One field: type to find a thing, or tap the icon at its end to scan it. */}
                    <div className="px-4 pt-4">
                        <label htmlFor={fieldId} className="sr-only">
                            Find a thing
                        </label>
                        <div className="flex min-h-13 items-center rounded-xl bg-primary ring-1 ring-primary ring-inset focus-within:ring-2 focus-within:ring-brand">
                            <SearchLg className="ml-3.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                            <input
                                id={fieldId}
                                ref={fieldRef}
                                type="text"
                                inputMode="search"
                                enterKeyHint="search"
                                autoComplete="off"
                                placeholder="Find a thing, or scan it"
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
                        <div className="p-4" aria-live="polite">
                            {results.length === 0 ? (
                                <p className={cx(card, "px-4 py-4 text-md text-secondary")}>
                                    Nothing matches “{query.trim()}”. Try fewer letters, or the code alone.
                                </p>
                            ) : (
                                <ul className={card}>
                                    {results.map((r) => (
                                        <Row
                                            key={r.item.id}
                                            item={r.item}
                                            sub={[lineOf(r.item), whereOf(r)].filter(Boolean).join(" · ")}
                                            flag={log.flags[r.item.id]}
                                            onFlag={(level, missing) => flag(r.item.id, level, checker, missing)}
                                            where="find"
                                            week={week}
                                            by={checker}
                                            location={location}
                                        />
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {query.trim() === "" && room && (
                        <section aria-label={room.label} className="flex flex-col gap-3 p-4">
                            {/* The storage places of the room: shelves, bins, groups on the wall. */}
                            {room.containers.length > 1 && (
                                <nav ref={placeChips} aria-label={`Places in ${room.label}`} className={chipRow}>
                                    {room.containers.map((c) => {
                                        const on = c.id === spot?.id;
                                        const n = flagsIn(c.lines.map((l) => l.key));
                                        return (
                                            <AriaButton
                                                key={c.id}
                                                onPress={() => setPlaceId(c.id)}
                                                aria-current={on ? "true" : undefined}
                                                aria-label={`${c.label}${n ? `, ${n} flagged` : ""}`}
                                                className={cx(
                                                    chip,
                                                    "px-3.5 text-sm",
                                                    on
                                                        ? "bg-brand-primary text-brand-secondary ring-2 ring-brand ring-inset"
                                                        : "bg-primary text-tertiary ring-1 ring-secondary ring-inset hover:bg-primary_hover",
                                                )}
                                            >
                                                {c.label}
                                                {n > 0 && <span className={cx(dot, "bg-warning-solid text-ink")}>{n}</span>}
                                            </AriaButton>
                                        );
                                    })}
                                </nav>
                            )}

                            {spot && (
                                <>
                                    <h2 className="flex items-baseline gap-2 text-md font-semibold">
                                        {spot.label}
                                        <span className="text-sm font-medium text-tertiary tabular-nums">
                                            {spot.lines.length} {spot.lines.length === 1 ? "thing" : "things"}
                                        </span>
                                    </h2>
                                    <ul className={card}>
                                        {spot.lines.map((l) => (
                                            <Row
                                                key={l.key}
                                                item={l.item}
                                                sub={lineOf(l.item)}
                                                flag={log.flags[l.key]}
                                                onFlag={(level, missing) => flag(l.key, level, checker, missing)}
                                                where="room"
                                                week={week}
                                                by={checker}
                                                location={location}
                                            />
                                        ))}
                                    </ul>
                                </>
                            )}

                            {canFlag && (
                                <div className="flex flex-col gap-2">
                                    <p className="text-sm text-tertiary" aria-live="polite">
                                        {log.rooms[room.id]
                                            ? `${room.label} looked at by ${whoOf(log.rooms[room.id]?.by ?? "")} · ${whenOf(log.rooms[room.id]?.at ?? "")}`
                                            : `Done with ${room.label}? What you did not tap counts as fine.`}
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <AriaButton
                                            isDisabled={!nextSpot}
                                            onPress={() => {
                                                if (nextSpot) setPlaceId(nextSpot.id);
                                                top();
                                            }}
                                            className={cx(quietButton, "disabled:cursor-not-allowed disabled:opacity-50")}
                                        >
                                            Next place
                                            <ChevronRight className="size-5" aria-hidden="true" />
                                        </AriaButton>
                                        <AriaButton
                                            onPress={() => {
                                                looked(room.id, checker);
                                                const next = rooms.find((r) => r.id !== room.id && !log.rooms[r.id]);
                                                if (next) openRoom(next);
                                                top();
                                            }}
                                            className={primaryButton}
                                        >
                                            <Check className="size-5" aria-hidden="true" />
                                            Room done
                                        </AriaButton>
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    <SampleDataNote className="mx-4 mt-auto mb-4">
                        An exploration, not a screen of the app. Rooms, shelves, items, box codes and spares come from Meraki’s spreadsheets. The people are
                        sample people, and flags and moves are kept in this browser only.
                    </SampleDataNote>
                </main>
            )}

            {/* The cart: what has been flagged, who by, what was moved, and which rooms have been looked at. */}
            {cart && (
                <main aria-label="Flagged this week" className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[calc(6rem+var(--safe-bottom))]">
                    <div className="bg-primary px-4 pt-4 pb-4">
                        <h2 className="text-display-xs font-semibold">Flagged this week</h2>
                        <p className="mt-1 text-md text-secondary tabular-nums">
                            {flaggedIds.length === 0
                                ? "Nothing yet. What gets flagged goes to whoever builds the order."
                                : `${toOrder} to order${refilled ? ` · ${refilled} refilled` : ""} · ${lookedCount} of ${rooms.length} rooms looked at`}
                        </p>
                    </div>

                    <div className="flex flex-col gap-4 p-4">
                        {flaggedIds.length === 0 && (
                            <div className={cx(card, "px-5 py-6 text-center")}>
                                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                                    <Flag01 className="size-6" aria-hidden="true" />
                                </span>
                                <p className="mt-3 text-md font-semibold">Nothing flagged yet</p>
                                <p className="mt-1 text-sm text-tertiary">Pick a room and tap what is running low.</p>
                                <AriaButton
                                    onPress={() => replace(sampleLog(checker))}
                                    className="mx-auto mt-4 flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                >
                                    Load a sample week
                                </AriaButton>
                            </div>
                        )}

                        {/* What could not be found is its own group, first: somebody has to go and look. */}
                        {counts.map(({ sign, n }) => (
                            <section key={sign} aria-label={SIGN_HEADING[sign]}>
                                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
                                    <LevelSign sign={sign} className="h-4 w-3 text-fg-secondary" />
                                    {SIGN_HEADING[sign]}
                                    <span className="font-medium text-tertiary tabular-nums">{n}</span>
                                </h3>
                                <ul className={card}>
                                    {flaggedIds
                                        .filter((id) => signOf(id) === sign)
                                        .map((id) => {
                                            const r = byId.get(id);
                                            if (!r) return null;
                                            return (
                                                <Row
                                                    key={id}
                                                    item={r.item}
                                                    sub={whereOf(r)}
                                                    flag={log.flags[id]}
                                                    onFlag={(next, missing) => flag(id, next, checker, missing)}
                                                    where="flagged"
                                                    week={week}
                                                    by={checker}
                                                    location={location}
                                                />
                                            );
                                        })}
                                </ul>
                            </section>
                        ))}

                        {canMove && <MovedThisWeek week={week} by={checker} location={location} />}

                        <section aria-label="Rooms looked at">
                            <h3 className="mb-2 text-sm font-semibold text-secondary">Rooms looked at</h3>
                            <ul className={card}>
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
                    </div>
                </main>
            )}

            {/* The foot of the page. On the rooms: the cart, counted by sign. In the cart: the way back, and the order for whoever builds it. */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-secondary bg-primary px-3 pt-2 pb-[calc(0.5rem+var(--safe-bottom))]">
                <div className="mx-auto w-full max-w-2xl">
                    {!cart ? (
                        <AriaButton
                            onPress={() => {
                                setCart(true);
                                top();
                            }}
                            aria-label={`${cartSays}. ${onOrder ? "Open the cart for the order" : "See the status"}`}
                            className={cx(
                                "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl pr-3 pl-4 outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2",
                                flaggedIds.length > 0 ? "bg-primary-solid text-white" : "bg-secondary text-tertiary ring-1 ring-secondary ring-inset",
                            )}
                        >
                            <span className="flex min-w-0 flex-1 items-center gap-3.5 text-md font-semibold tabular-nums">
                                {counts.length === 0 && <span className="truncate font-medium">Nothing flagged yet</span>}
                                {counts.map(({ sign, n }) => (
                                    <span key={sign} className="flex items-center gap-1.5">
                                        <LevelSign sign={sign} className="h-5 w-3.5" />
                                        {n}
                                    </span>
                                ))}
                            </span>
                            <span className="flex shrink-0 items-center gap-2 text-md font-semibold">
                                {onOrder ? "Order" : "Status"}
                                <span className="relative flex size-10 items-center justify-center">
                                    <ShoppingCart01 className="size-6" aria-hidden="true" />
                                    {flaggedIds.length > 0 && (
                                        <span className={cx(dot, "absolute -top-0.5 -right-1 bg-brand-400 text-ink")}>{flaggedIds.length}</span>
                                    )}
                                </span>
                            </span>
                        </AriaButton>
                    ) : (
                        <div className="flex items-center gap-2">
                            <AriaButton
                                onPress={() => {
                                    setCart(false);
                                    top();
                                }}
                                className={cx(quietButton, "min-h-14 shrink-0 rounded-2xl pl-3")}
                            >
                                <ChevronLeft className="size-5" aria-hidden="true" />
                                Rooms
                            </AriaButton>
                            {onOrder ? (
                                <AriaButton onPress={onOrder} className={cx(primaryButton, "min-h-14 flex-1 rounded-2xl")}>
                                    <ShoppingCart01 className="size-5" aria-hidden="true" />
                                    Build order
                                    {toOrder > 0 && <span className={cx(dot, "bg-primary-solid text-white")}>{toOrder}</span>}
                                </AriaButton>
                            ) : (
                                <p className="min-w-0 flex-1 px-2 text-sm text-tertiary">
                                    <span className="block font-semibold text-secondary tabular-nums">
                                        {flaggedIds.length === 0 ? "Nothing flagged" : `${toOrder} to order${refilled ? ` · ${refilled} refilled` : ""}`}
                                    </span>
                                    <span className="block truncate">Sent to whoever orders</span>
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {user && !onMenu && (
                <AppMenu
                    isOpen={menu}
                    onClose={() => setMenu(false)}
                    user={user}
                    place={place?.name ?? ""}
                    people={people}
                    onSwitch={setChecker}
                    current={scan.open ? "scan" : cart ? "flagged" : "rooms"}
                    flagged={flaggedIds.length}
                    onGo={(to) => {
                        if (to === "scan") setScan({ open: true, ids: [] });
                        else {
                            setCart(to === "flagged");
                            top();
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
                                <p className="text-md text-secondary">When a code is read, the thing is named here and you tap how it is.</p>
                            )}
                            {scan.ids.length === 0 && (
                                <AriaButton onPress={closeScan} className={quietButton}>
                                    Find by room
                                </AriaButton>
                            )}
                            {scan.note && <p className={cx(card, "px-4 py-3 text-md text-secondary")}>{scan.note}</p>}
                            {scan.ids.flatMap((id) => {
                                const r = byId.get(id);
                                if (!r) return [];
                                const f = log.flags[id];
                                return (
                                    <section key={id} aria-label={r.item.name} className="flex flex-col gap-3">
                                        <h3 className="text-lg font-semibold">How is it?</h3>
                                        <ul className={card}>
                                            <Row
                                                item={r.item}
                                                sub={whereOf(r)}
                                                flag={f}
                                                onFlag={(level, missing) => flag(id, level, checker, missing)}
                                                where="scan"
                                                week={week}
                                                by={checker}
                                                location={location}
                                            />
                                        </ul>
                                        <p className="text-sm text-tertiary">
                                            {f ? "Flagged. It is in the cart." : "If it is fine, leave it and scan the next one."}
                                        </p>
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
                                );
                            })}
                            <AriaButton
                                onPress={() => setCamera(!camera)}
                                className="min-h-11 cursor-pointer self-start rounded-lg px-1 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                            >
                                {camera ? "Use sample codes" : "Use the camera"}
                            </AriaButton>
                        </div>
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>
        </div>
    );
};

/** The phone app from the round before, with checking and moving as one entry and the new page in it. */
export const CheckAndMoveApp = (props: Omit<FiveJobsAppProps, "mergeMove" | "checkScreen">) => (
    <FiveJobsApp {...props} mergeMove checkScreen={(screen) => <CheckAndMove {...screen} />} />
);
