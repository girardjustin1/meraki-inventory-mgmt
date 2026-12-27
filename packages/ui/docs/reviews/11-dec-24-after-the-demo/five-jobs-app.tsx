"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import type { FC, ReactNode } from "react";
import { ArrowRight, ClockRewind, HelpCircle, Home05, Lock01, LogOut01, MessageTextSquare01, Scan, Users01, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { locations, users } from "@/data/inventory";
import type { LocationId, User } from "@/data/types";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { FlagLow } from "../08-dec-23-count-by-room/flag-low";
import { dayLabel } from "../08-dec-23-count-by-room/order-day";
import { RunThrough } from "../08-dec-23-count-by-room/run-through";
import { useWeeklyLog, weekOf } from "../08-dec-23-count-by-room/weekly-log";
import type { WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { Insights } from "../09-dec-24-four-jobs/insights";
import { buildInsights, localToday, orderDayFor } from "../09-dec-24-four-jobs/insights-data";
import { Segmented, TopBar, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { Restock } from "../09-dec-24-four-jobs/restock";
import { buildBoxLines } from "./boxes";
import { inOrder, jobInfo } from "./jobs";
import type { Job, JobInfo } from "./jobs";
import { MoveStock } from "./move-stock";
import { SALON_LABEL, formatPhone, roleWords, samplePeople } from "./people";
import type { Person } from "./people";
import { PeopleList } from "./people-list";
import { VendorLists } from "./vendor-lists";
import { WhoDidWhat } from "./who-did-what";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * The phone app with what the demo changed. It is still decided by the jobs a person holds and
 * by nothing else, but:
 *
 * - There are five jobs. "Move stock" sits between checking and restocking.
 * - A person is whoever signed in with a number on the list, so the "switch person" row the
 *   earlier rounds had in the menu is gone. To be somebody else, sign out.
 * - A person has a salon. Somebody with both picks the one they are standing in, on the home
 *   page or in the menu, and every job follows.
 * - Whoever reads the numbers, orders, or sets jobs also gets "Who did what".
 * - Whoever orders also gets "Lists for vendors".
 *
 * The job screens themselves are the earlier rounds' own, shown inside this shell.
 */

export type Place = Job | "home" | "people" | "timeline" | "lists";

/** What the shell hands to a check screen from a later round. */
export interface CheckScreenProps {
    location: LocationId;
    persist: boolean;
    initialLog?: WeeklyLog;
    onMenu: () => void;
    /** The sample person in the data this seat stands for. */
    checker: string;
    initialScan: boolean;
    /** The person may say what level a thing is at: they hold the check job or, with the two merged, the move job. */
    canFlag: boolean;
    /** The person holds the move job. */
    canMove: boolean;
    /** The person may refill from this screen: with the two merged, anybody who holds the move or the restock job. */
    canFill: boolean;
    /** Go to the order job. Only for a person who holds it. */
    onOrder?: () => void;
}

export interface FiveJobsAppProps {
    /** Keep the week in this browser, shared by the jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Everybody on the list. Left out: the sample list. */
    people?: Person[];
    /** Who is holding the phone: their number on the list. */
    phone?: string;
    /** The salon they are standing in, when they have both. Left out: their first. */
    salon?: LocationId;
    /** Open on this job or page, or on the home page. */
    open?: Place;
    /** Open the check, move or restock job with its scanner showing. Left out: the check opens on its scanner, the others on their lists. */
    initialScan?: boolean;
    /** Open with the menu showing. */
    initialMenu?: boolean;
    /** Called with the list when the People page changes it. */
    onPeople?: (people: Person[]) => void;
    /** Adds "Show me how" to the menu: the first-day lessons for this person's jobs. */
    onShowHow?: (person: Person) => void;
    /** Adds "Sign out" to the menu. */
    onSignOut?: () => void;
    /**
     * Checking and moving stock as one entry on the home page and in the menu (the Dec 24 "Check
     * and move" round). They stay two jobs a person can hold: the one screen shows what each allows.
     * Off, the app is as it was.
     */
    mergeMove?: boolean;
    /** The screen for that entry, in place of the earlier rounds' check. */
    checkScreen?: (props: CheckScreenProps) => ReactNode;
    /**
     * Told which page was asked for, which one is showing (somebody with one job is always in it) and
     * whether the menu is open, each time one changes, for a page that keeps it in its address (a deep link).
     */
    onView?: (view: { open: Place; showing: Place | "none"; menu: boolean }) => void;
}

export const FiveJobsApp = ({
    persist = true,
    initialLog,
    people: firstPeople,
    phone = "19785550102",
    salon: firstSalon,
    open = "home",
    initialScan,
    initialMenu = false,
    onPeople,
    onShowHow,
    onSignOut,
    mergeMove = false,
    checkScreen,
    onView,
}: FiveJobsAppProps) => {
    const [people, setPeopleState] = useState<Person[]>(() => firstPeople ?? samplePeople());
    const setPeople = (next: Person[]) => {
        setPeopleState(next);
        onPeople?.(next);
    };
    const me = people.find((p) => p.phone === phone) ?? (people[0] as Person);
    const [chosenSalon, setChosenSalon] = useState<LocationId | undefined>(firstSalon);
    const location: LocationId = chosenSalon && me.salons.includes(chosenSalon) ? chosenSalon : (me.salons[0] ?? "lynnfield");
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const [at, setAt] = useState<Place>(open);
    const [scanFirst, setScanFirst] = useState<boolean | undefined>(initialScan);
    const [menu, setMenu] = useState(initialMenu);

    // The sample person in the data this seat stands for: the job screens write their id beside each mark.
    const userId = me.userId ?? "u-fd-lyn";
    const user = users.find((u) => u.id === me.userId) ?? ({ name: me.name } as User);
    const first = me.name.split(" ")[0] ?? me.name;
    const all = inOrder(me.jobs);
    const canMove = all.includes("move");
    // Merged, whoever moves stock also says what level it is at: nobody has a move screen with no signs.
    const canFlag = all.includes("check") || (mergeMove && canMove);
    // Merged, whoever takes stock to a shelf can also say they filled it: the check screen has a "Refill" side for them.
    const canFill = mergeMove && (canMove || all.includes("restock"));
    // Merged, moving has no entry of its own: it opens the check's, also for somebody whose only job is moving.
    const held: Job[] = mergeMove ? all.map((j): Job => (j === "move" ? "check" : j)).filter((j, i, list) => list.indexOf(j) === i) : all;
    const info = (id: Job): JobInfo =>
        mergeMove && id === "check" && canMove
            ? { ...jobInfo("check"), label: "Check and move", does: "Flag what is low, move stock and refill" }
            : jobInfo(id);
    const admin = Boolean(me.owner || me.setsJobs);
    const reads = held.includes("insights") || held.includes("order") || admin;
    const orders = held.includes("order");

    // One job and nothing else to open: the phone is that job. Otherwise wherever the person went, as long as it is still theirs.
    const extras = admin || reads || orders;
    const want: Place = mergeMove && at === "move" ? "check" : at;
    const showing: Place | "none" =
        at === "people" && admin
            ? "people"
            : at === "timeline" && reads
              ? "timeline"
              : at === "lists" && orders
                ? "lists"
                : held.length === 0
                  ? admin
                      ? "home"
                      : "none"
                  : held.length === 1 && !extras
                    ? (held[0] as Job)
                    : want !== "home" && want !== "people" && want !== "timeline" && want !== "lists" && held.includes(want)
                      ? want
                      : "home";

    useEffect(() => {
        onView?.({ open: at, showing, menu });
    }, [onView, at, showing, menu]);

    const { log } = useWeeklyLog(location, persist, initialLog);
    const [today] = useState(localToday);
    const orderDay = useMemo(() => orderDayFor(location, persist), [location, persist]);
    const data = useMemo(() => buildInsights({ location, log, today, orderDay }), [location, log, today, orderDay]);
    const boxed = useMemo(() => new Set(buildBoxLines(location).map((l) => l.item.id)), [location]);
    const waiting = Object.keys(log.flags).filter((id) => !log.fills?.[id]).length;
    const toMove = Object.keys(log.flags).filter((id) => boxed.has(id) && !log.fills?.[id]).length;
    const moved = (log.moves ?? []).filter((m) => m.result === "moved").length;
    const cantFind = Object.values(log.flags).filter((f) => f.missing).length;
    const done = Object.keys(log.flags).length + Object.keys(log.rooms).length + Object.keys(log.fills ?? {}).length + (log.moves ?? []).length;
    const weekLabel = new Date(`${weekOf()}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const status: Record<Job, string> = {
        check:
            mergeMove && canMove
                ? `${data.totals.looked} of ${data.totals.rooms} rooms looked at · ${data.totals.flagged} flagged · ${toMove} waiting for a bottle`
                : `${data.totals.looked} of ${data.totals.rooms} rooms looked at · ${data.totals.flagged} flagged${cantFind > 0 ? ` · ${cantFind} can’t be found` : ""}`,
        move:
            boxed.size === 0
                ? "No boxes are on the list for this salon yet"
                : toMove > 0
                  ? `${toMove} waiting for a bottle · ${moved} moved`
                  : `No color is waiting · ${moved} moved`,
        restock:
            waiting > 0
                ? `${waiting} to fill · ${data.totals.filled} filled`
                : data.totals.flagged > 0
                  ? "Everything flagged has an answer"
                  : "Nothing is waiting",
        insights: `${data.totals.out} out · ${data.ahead.urgent.length} run out before the next order arrives`,
        order: `Order day ${dayLabel(orderDay)} · ${data.ahead.lined} things lined up`,
    };
    const count: Partial<Record<Job, number>> = { check: data.totals.flagged, move: toMove, restock: waiting };
    const without = people.filter((p) => p.jobs.length === 0).length;

    const go = (to: Place, scan?: boolean) => {
        setScanFirst(scan);
        setAt(to);
        setMenu(false);
        window.scrollTo({ top: 0 });
    };
    const openMenu = () => setMenu(true);
    const shared = { location, persist, initialLog, onMenu: openMenu };
    const key = `${me.phone}/${location}`;

    const row =
        "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2";
    const salonSwitch = me.salons.length > 1 && (
        <Segmented label="Salon" value={location} onChange={setChosenSalon} options={me.salons.map((s) => ({ id: s, label: SALON_LABEL[s] }))} />
    );
    const pages: { id: "timeline" | "lists" | "people"; show: boolean; icon: FC<{ className?: string }>; label: string; does: string; badge?: number }[] = [
        { id: "timeline", show: reads, icon: ClockRewind, label: "Who did what", does: "Every check, move and restock this week" },
        { id: "lists", show: orders, icon: MessageTextSquare01, label: "Lists for vendors", does: "One message a vendor, to text or email" },
        { id: "people", show: admin, icon: Users01, label: "People", does: "Who can sign in, their salon and their job", badge: without },
    ];

    return (
        <>
            {showing === "check" &&
                (checkScreen ? (
                    <Fragment key={`check/${key}/${scanFirst}`}>
                        {checkScreen({
                            ...shared,
                            checker: userId,
                            initialScan: scanFirst ?? true,
                            canFlag,
                            canMove,
                            canFill,
                            onOrder: orders ? () => go("order") : undefined,
                        })}
                    </Fragment>
                ) : (
                    <FlagLow key={`check/${key}/${scanFirst}`} {...shared} checker={userId} initialScan={scanFirst ?? true} cantFind />
                ))}
            {showing === "move" && <MoveStock key={`move/${key}/${scanFirst}`} {...shared} person={userId} initialScan={scanFirst ?? false} />}
            {showing === "restock" && <Restock key={`restock/${key}/${scanFirst}`} {...shared} person={userId} initialScan={scanFirst ?? false} />}
            {showing === "insights" && <Insights key={`insights/${key}`} {...shared} person={userId} onOrder={orders ? () => go("order") : undefined} />}
            {showing === "order" && <RunThrough key={`order/${key}`} {...shared} mode="order-day" />}
            {showing === "timeline" && <WhoDidWhat key={`timeline/${key}`} {...shared} person={userId} />}
            {showing === "lists" && <VendorLists key={`lists/${me.phone}`} person={userId} salons={me.salons} onMenu={openMenu} />}
            {showing === "people" && (
                <PeopleList key={`people/${me.phone}`} viewer={me.owner ? "owner" : "manager"} people={people} onChange={setPeople} onMenu={openMenu} />
            )}

            {(showing === "home" || showing === "none") && (
                <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
                    <TopBar title={`Hello, ${first}`} sub={`${place?.shortName} · week of ${weekLabel}`} user={user} onMenu={openMenu} />
                    <main className="flex flex-1 flex-col gap-3 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                        {salonSwitch && <div className={cx(card, "p-4")}>{salonSwitch}</div>}
                        {showing === "none" ? (
                            <div className={cx(card, "px-5 py-8 text-center")}>
                                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-fg-quaternary">
                                    <Lock01 className="size-6" aria-hidden="true" />
                                </span>
                                <h2 className="mt-3 text-lg font-semibold">You have no job yet</h2>
                                <p className="mt-1 text-md text-secondary">Ask the owner or your manager to give you one. It will show up here.</p>
                            </div>
                        ) : (
                            <>
                                {held.length > 0 && <h2 className="text-sm font-semibold text-secondary">Your jobs</h2>}
                                {held.map((id) => {
                                    const job = info(id);
                                    const scans = id === "check" || id === "move" || id === "restock";
                                    return (
                                        <section key={id} aria-label={job.label} className={cx(card, "flex flex-col gap-3 p-4")}>
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-secondary text-fg-brand-primary">
                                                    <job.icon className="size-6" aria-hidden="true" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="text-lg font-semibold">{job.label}</h3>
                                                    <p className="text-sm text-tertiary">{job.does}</p>
                                                </div>
                                            </div>
                                            <p className="text-md font-medium text-secondary tabular-nums">{status[id]}</p>
                                            {scans ? (
                                                <div className="grid grid-cols-2 gap-2">
                                                    <AriaButton onPress={() => go(id, true)} className={primaryButton}>
                                                        <Scan className="size-5" aria-hidden="true" />
                                                        Scan
                                                    </AriaButton>
                                                    <AriaButton onPress={() => go(id, false)} className={quietButton}>
                                                        {id === "check" ? "Room by room" : "See the list"}
                                                    </AriaButton>
                                                </div>
                                            ) : (
                                                <AriaButton onPress={() => go(id)} className={quietButton}>
                                                    {id === "insights" ? "Open the dashboard" : "Go to the order"}
                                                    <ArrowRight className="size-5" aria-hidden="true" />
                                                </AriaButton>
                                            )}
                                        </section>
                                    );
                                })}
                            </>
                        )}

                        {pages.some((p) => p.show) && (
                            <>
                                <h2 className="mt-2 text-sm font-semibold text-secondary">Also yours</h2>
                                <ul className={card}>
                                    {pages
                                        .filter((p) => p.show)
                                        .map((p) => (
                                            <li key={p.id} className="border-b border-secondary last:border-b-0">
                                                <AriaButton
                                                    onPress={() => go(p.id)}
                                                    className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                                >
                                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-fg-secondary">
                                                        <p.icon className="size-5" aria-hidden="true" />
                                                    </span>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-md font-semibold">{p.label}</span>
                                                        <span className="block text-sm text-tertiary">
                                                            {p.id === "timeline"
                                                                ? done > 0
                                                                    ? `${done} things done at ${place?.shortName} this week`
                                                                    : "Nothing done yet this week"
                                                                : p.id === "people"
                                                                  ? `${people.length} on the list${without > 0 ? ` · ${without} with no job` : ""}`
                                                                  : p.does}
                                                        </span>
                                                    </span>
                                                    <ArrowRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                                </AriaButton>
                                            </li>
                                        ))}
                                </ul>
                            </>
                        )}

                        <SampleDataNote className="mt-auto pt-3">
                            An exploration, not a screen of the app. The people and their numbers are sample ones. Items and rooms come from Meraki’s
                            spreadsheets; flags and moves are kept in this browser only.
                        </SampleDataNote>
                    </main>
                </div>
            )}

            {/* The menu: the person, their salon, their jobs, and the pages that come with those jobs. */}
            <AriaModalOverlay
                isOpen={menu}
                onOpenChange={(isOpen) => !isOpen && setMenu(false)}
                isDismissable
                className="fixed inset-0 z-50 flex justify-start bg-overlay/70 data-entering:duration-200 data-entering:animate-in data-entering:fade-in data-exiting:duration-150 data-exiting:animate-out data-exiting:fade-out motion-reduce:animate-none"
            >
                <AriaModal className="h-dvh w-84 max-w-[88vw] bg-primary font-body text-primary shadow-xl data-entering:duration-200 data-entering:ease-out data-entering:animate-in data-entering:slide-in-from-left data-exiting:duration-150 data-exiting:ease-in data-exiting:animate-out data-exiting:slide-out-to-left motion-reduce:animate-none">
                    <AriaDialog aria-label="Menu" className="flex h-full flex-col overflow-y-auto pt-[var(--safe-top)] pb-[var(--safe-bottom)] outline-hidden">
                        <div className="flex flex-col gap-3 border-b border-secondary px-4 pt-4 pb-4">
                            <div className="flex items-center gap-3">
                                <Avatar size="lg" initials={initialsOf(me.name)} alt={me.name} />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-lg font-semibold">{me.name}</p>
                                    <p className="truncate text-sm text-tertiary">{roleWords(me)}</p>
                                    <p className="truncate text-sm text-tertiary tabular-nums">{formatPhone(me.phone)}</p>
                                </div>
                                <AriaButton
                                    aria-label="Close the menu"
                                    onPress={() => setMenu(false)}
                                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                                >
                                    <XClose className="size-6" aria-hidden="true" />
                                </AriaButton>
                            </div>
                            {salonSwitch}
                        </div>

                        {(held.length > 0 || showing === "home") && (
                            <nav aria-label="Your jobs" className="px-2 pt-4">
                                <h3 className="px-3 pb-1 text-xs font-semibold tracking-wide text-quaternary uppercase">Your jobs</h3>
                                <ul>
                                    {(held.length > 1 || extras) && (
                                        <li>
                                            <AriaButton
                                                onPress={() => go("home")}
                                                aria-current={showing === "home" ? "page" : undefined}
                                                className={cx(row, showing === "home" && "bg-brand-primary")}
                                            >
                                                <Home05
                                                    className={cx("size-6 shrink-0", showing === "home" ? "text-fg-brand-primary" : "text-fg-quaternary")}
                                                    aria-hidden="true"
                                                />
                                                <span className="min-w-0 flex-1 text-md font-semibold">Home</span>
                                            </AriaButton>
                                        </li>
                                    )}
                                    {held.map((id) => {
                                        const job = info(id);
                                        const active = showing === id;
                                        return (
                                            <li key={id}>
                                                <AriaButton
                                                    onPress={() => go(id)}
                                                    aria-current={active ? "page" : undefined}
                                                    className={cx(row, active && "bg-brand-primary")}
                                                >
                                                    <job.icon
                                                        className={cx("size-6 shrink-0", active ? "text-fg-brand-primary" : "text-fg-quaternary")}
                                                        aria-hidden="true"
                                                    />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-md font-semibold">{job.label}</span>
                                                        <span className="block text-sm text-tertiary">{job.does}</span>
                                                    </span>
                                                    {(count[id] ?? 0) > 0 && (
                                                        <span className="rounded-full bg-warning-solid px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
                                                            {count[id]}
                                                        </span>
                                                    )}
                                                </AriaButton>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </nav>
                        )}

                        {pages.some((p) => p.show) && (
                            <nav aria-label="Also yours" className="mt-4 border-t border-secondary px-2 pt-4 pb-5">
                                <h3 className="px-3 pb-1 text-xs font-semibold tracking-wide text-quaternary uppercase">Also yours</h3>
                                <ul>
                                    {pages
                                        .filter((p) => p.show)
                                        .map((p) => {
                                            const active = showing === p.id;
                                            return (
                                                <li key={p.id}>
                                                    <AriaButton
                                                        onPress={() => go(p.id)}
                                                        aria-current={active ? "page" : undefined}
                                                        className={cx(row, active && "bg-brand-primary")}
                                                    >
                                                        <p.icon
                                                            className={cx("size-6 shrink-0", active ? "text-fg-brand-primary" : "text-fg-quaternary")}
                                                            aria-hidden="true"
                                                        />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block text-md font-semibold">{p.label}</span>
                                                            <span className="block text-sm text-tertiary">{p.does}</span>
                                                        </span>
                                                        {(p.badge ?? 0) > 0 && (
                                                            <span className="rounded-full bg-warning-solid px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
                                                                {p.badge}
                                                            </span>
                                                        )}
                                                    </AriaButton>
                                                </li>
                                            );
                                        })}
                                </ul>
                            </nav>
                        )}

                        {(onShowHow || onSignOut) && (
                            <nav aria-label="Help" className="mt-auto border-t border-secondary px-2 pt-3 pb-2">
                                {onShowHow && (
                                    <AriaButton
                                        onPress={() => {
                                            setMenu(false);
                                            onShowHow(me);
                                        }}
                                        className={row}
                                    >
                                        <HelpCircle className="size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-md font-semibold">Show me how</span>
                                            <span className="block text-sm text-tertiary">The lessons from your first day, any time</span>
                                        </span>
                                    </AriaButton>
                                )}
                                {onSignOut && (
                                    <AriaButton
                                        onPress={() => {
                                            setMenu(false);
                                            onSignOut();
                                        }}
                                        className={row}
                                    >
                                        <LogOut01 className="size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                        <span className="min-w-0 flex-1 text-md font-semibold">Sign out</span>
                                    </AriaButton>
                                )}
                            </nav>
                        )}
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>
        </>
    );
};
