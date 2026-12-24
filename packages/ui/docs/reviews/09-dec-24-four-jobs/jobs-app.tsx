"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, HelpCircle, Home05, Lock01, LogOut01, Scan, Users01, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { ROLE_LABEL, locations, users } from "@/data/inventory";
import type { LocationId, User } from "@/data/types";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { FlagLow } from "../08-dec-23-count-by-room/flag-low";
import { dayLabel } from "../08-dec-23-count-by-room/order-day";
import { RunThrough } from "../08-dec-23-count-by-room/run-through";
import { useWeeklyLog, weekOf } from "../08-dec-23-count-by-room/weekly-log";
import type { WeeklyLog } from "../08-dec-23-count-by-room/weekly-log";
import { Insights } from "./insights";
import type { InsightsTab } from "./insights";
import { buildInsights, localToday, orderDayFor } from "./insights-data";
import { defaultJobs, inOrder, jobInfo, setsJobs } from "./jobs";
import type { Job } from "./jobs";
import { TopBar, card, primaryButton, quietButton } from "./parts";
import { PeopleJobs } from "./people-jobs";
import { Restock } from "./restock";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * One phone app, four jobs: check, restock, insights, order. What a person sees is decided by
 * the jobs they hold and by nothing else. Staff hold one job: the phone opens straight on it and
 * there is nowhere else to go. A manager or the owner can hold several: the phone opens on a
 * home page that has one card per job. A job a person does not hold is not shown at all.
 *
 * The jobs are set on the "People and jobs" page, which only the owner and one named manager
 * can open. The menu behind the hamburger holds the person and the jobs they hold, and (for this
 * review only) a way to become another sample person.
 */

type Place = Job | "home" | "people";

export interface JobsAppProps {
    location?: LocationId;
    /** Keep the week in this browser, shared by the four jobs. Turned off in the fixed stories. */
    persist?: boolean;
    /** The week to start from when `persist` is off. */
    initialLog?: WeeklyLog;
    /** Who is holding the phone: the id of a sample person. */
    person?: string;
    /** The jobs switched on for that person. Left out, they are whatever the app's permissions already allow. */
    jobs?: Job[];
    /** Open on this job, or on the home page. */
    open?: Place;
    /** Open the check or restock job with its scanner showing. Left out: the check opens on its scanner, restock on its list. */
    initialScan?: boolean;
    /** The one manager who sets jobs beside the owner. */
    adminManager?: string | null;
    /** Open the "People and jobs" page with this person's row unfolded. */
    initialPerson?: string;
    /** Open the insights job on this part. */
    initialInsightsTab?: InsightsTab;
    /** Open with the menu showing. */
    initialMenu?: boolean;
    /** Open the menu with the list of people showing. */
    initialSwitching?: boolean;
    /** Adds "Show me how" to the menu: the first-day tutorial for the jobs this person holds. */
    onShowHow?: (person: string, jobs: Job[], setsJobs: boolean) => void;
    /** Adds "Sign out" to the menu. */
    onSignOut?: () => void;
}

export const JobsApp = ({
    location = "lynnfield",
    persist = true,
    initialLog,
    person = "u-mgr-lyn",
    jobs,
    open = "home",
    initialScan,
    adminManager: firstAdminManager = "u-mgr-lyn",
    initialPerson,
    initialInsightsTab,
    initialMenu = false,
    initialSwitching = false,
    onShowHow,
    onSignOut,
}: JobsAppProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const people = useMemo(() => users.filter((u) => u.locations.includes(location)), [location]);
    const [personId, setPersonId] = useState(person);
    const [grants, setGrants] = useState<Record<string, Job[]>>(jobs ? { [person]: jobs } : {});
    const [at, setAt] = useState<Place>(open);
    const [scanFirst, setScanFirst] = useState<boolean | undefined>(initialScan);
    const [adminManager, setAdminManager] = useState<string | null>(firstAdminManager);
    const [menu, setMenu] = useState(initialMenu);
    const [switching, setSwitching] = useState(initialSwitching);

    const user = people.find((u) => u.id === personId) ?? (people[0] as User);
    const jobsOf = (u: User) => inOrder(grants[u.id] ?? defaultJobs(u, location));
    const held = jobsOf(user);
    const admin = setsJobs(user, adminManager);
    // The people page, for those who set jobs. Otherwise, one job: the phone is that job. Several: wherever the person went, as long as they still hold it.
    const showing: Place | "none" =
        at === "people" && admin
            ? "people"
            : held.length === 0
              ? "none"
              : held.length === 1
                ? (held[0] as Job)
                : at !== "home" && at !== "people" && held.includes(at)
                  ? at
                  : "home";

    const { log } = useWeeklyLog(location, persist, initialLog);
    const [today] = useState(localToday);
    const [orderDay] = useState(() => orderDayFor(location, persist));
    const data = useMemo(() => buildInsights({ location, log, today, orderDay }), [location, log, today, orderDay]);
    const waiting = Object.keys(log.flags).filter((id) => !log.fills?.[id]).length;
    const weekLabel = new Date(`${weekOf()}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const status: Record<Job, string> = {
        check: `${data.totals.looked} of ${data.totals.rooms} rooms looked at · ${data.totals.flagged} flagged`,
        restock:
            waiting > 0
                ? `${waiting} to fill · ${data.totals.filled} filled`
                : data.totals.flagged > 0
                  ? "Everything flagged has an answer"
                  : "Nothing is waiting",
        insights: `${data.totals.out} out · ${data.ahead.urgent.length} run out before the next order arrives`,
        order: `Order day ${dayLabel(orderDay)} · ${data.ahead.lined} things lined up`,
    };
    const count: Partial<Record<Job, number>> = { check: data.totals.flagged, restock: waiting };

    const without = people.filter((p) => jobsOf(p).length === 0).length;

    const go = (to: Place, scan?: boolean) => {
        setScanFirst(scan);
        setAt(to);
        setMenu(false);
        window.scrollTo({ top: 0 });
    };
    const openMenu = () => setMenu(true);
    const shared = { location, persist, initialLog, onMenu: openMenu };

    const row =
        "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2";

    return (
        <>
            {/* The check is the scanner first: the room list is what is behind it, for a thing with no label to read. */}
            {showing === "check" && <FlagLow key={`check/${user.id}/${scanFirst}`} {...shared} checker={user.id} initialScan={scanFirst ?? true} />}
            {showing === "restock" && <Restock key={`restock/${user.id}/${scanFirst}`} {...shared} person={user.id} initialScan={scanFirst ?? false} />}
            {showing === "insights" && (
                <Insights
                    key={`insights/${user.id}`}
                    {...shared}
                    person={user.id}
                    initialTab={initialInsightsTab}
                    onOrder={held.includes("order") ? () => go("order") : undefined}
                />
            )}
            {showing === "order" && <RunThrough key={`order/${user.id}`} {...shared} mode="order-day" />}
            {showing === "people" && (
                <PeopleJobs
                    location={location}
                    viewer={user}
                    people={people}
                    jobsOf={jobsOf}
                    onJobs={(id, next) => setGrants({ ...grants, [id]: next })}
                    adminManager={adminManager}
                    onAdminManager={setAdminManager}
                    initialOpen={initialPerson}
                    onMenu={openMenu}
                />
            )}

            {(showing === "home" || showing === "none") && (
                <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
                    <TopBar title={`Hello, ${user.name.split(" ")[0]}`} sub={`${place?.shortName} · week of ${weekLabel}`} user={user} onMenu={openMenu} />
                    <main className="flex flex-1 flex-col gap-3 p-4 pb-[calc(1rem+var(--safe-bottom))]">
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
                                <h2 className="text-sm font-semibold text-secondary">Your jobs</h2>
                                {held.map((id) => {
                                    const job = jobInfo(id);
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
                                            {id === "check" || id === "restock" ? (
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
                        {admin && (
                            <section aria-label="People and jobs" className={cx(card, "flex flex-col gap-3 p-4")}>
                                <div className="flex items-center gap-3">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-fg-secondary">
                                        <Users01 className="size-6" aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-lg font-semibold">People and jobs</h3>
                                        <p className="text-sm text-tertiary">Set what each person’s phone shows</p>
                                    </div>
                                </div>
                                <p className="text-md font-medium text-secondary tabular-nums">
                                    {people.length} people{without > 0 ? ` · ${without} with no job` : " · everybody has a job"}
                                </p>
                                <AriaButton onPress={() => go("people")} className={quietButton}>
                                    Set who does what
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </AriaButton>
                            </section>
                        )}
                        <SampleDataNote className="mt-auto pt-3">
                            An exploration, not a screen of the app. The people are sample people, and the jobs each holds are set on the People and jobs page.
                            Items and rooms come from Meraki’s spreadsheets; flags are kept in this browser only.
                        </SampleDataNote>
                    </main>
                </div>
            )}

            {/* The menu: the person, the jobs they hold, and, for the two who set jobs, the way to that page. */}
            <AriaModalOverlay
                isOpen={menu}
                onOpenChange={(isOpen) => !isOpen && setMenu(false)}
                isDismissable
                className="fixed inset-0 z-50 flex justify-start bg-overlay/70 data-entering:duration-200 data-entering:animate-in data-entering:fade-in data-exiting:duration-150 data-exiting:animate-out data-exiting:fade-out motion-reduce:animate-none"
            >
                <AriaModal className="h-dvh w-84 max-w-[88vw] bg-primary font-body text-primary shadow-xl data-entering:duration-200 data-entering:ease-out data-entering:animate-in data-entering:slide-in-from-left data-exiting:duration-150 data-exiting:ease-in data-exiting:animate-out data-exiting:slide-out-to-left motion-reduce:animate-none">
                    <AriaDialog aria-label="Menu" className="flex h-full flex-col overflow-y-auto pt-[var(--safe-top)] pb-[var(--safe-bottom)] outline-hidden">
                        <div className="border-b border-secondary px-4 pt-4 pb-3">
                            <div className="flex items-center gap-3">
                                <Avatar size="lg" initials={initialsOf(user.name)} alt={user.name} />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-lg font-semibold">{user.name}</p>
                                    <p className="truncate text-sm text-tertiary">
                                        {ROLE_LABEL[user.role]} · {place?.name}
                                    </p>
                                </div>
                                <AriaButton
                                    aria-label="Close the menu"
                                    onPress={() => setMenu(false)}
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
                                        {people.map((p) => {
                                            const theirs = jobsOf(p);
                                            return (
                                                <li key={p.id}>
                                                    <AriaButton
                                                        onPress={() => {
                                                            setPersonId(p.id);
                                                            setAt("home");
                                                            setScanFirst(undefined);
                                                            setSwitching(false);
                                                        }}
                                                        aria-current={p.id === user.id ? "true" : undefined}
                                                        className={cx(row, "min-h-12")}
                                                    >
                                                        <Avatar size="sm" initials={initialsOf(p.name)} alt="" />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate text-md font-medium">{p.name}</span>
                                                            <span className="block text-sm text-tertiary">
                                                                {theirs.length > 0 ? theirs.map((j) => jobInfo(j).label).join(" · ") : "No job"}
                                                            </span>
                                                        </span>
                                                        {p.id === user.id && <Check className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                                                    </AriaButton>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    <p className="mt-1 px-1 text-xs text-tertiary">Sample people, not Meraki staff. In the app this is whoever signed in.</p>
                                </>
                            )}
                        </div>

                        {held.length > 0 && (
                            <nav aria-label="Your jobs" className="px-2 pt-4">
                                <h3 className="px-3 pb-1 text-xs font-semibold tracking-wide text-quaternary uppercase">Your jobs</h3>
                                <ul>
                                    {held.length > 1 && (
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
                                        const job = jobInfo(id);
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

                        {admin && (
                            <nav aria-label="Set up" className="mt-4 border-t border-secondary px-2 pt-4 pb-5">
                                <h3 className="px-3 pb-1 text-xs font-semibold tracking-wide text-quaternary uppercase">Set up</h3>
                                <AriaButton
                                    onPress={() => go("people")}
                                    aria-current={showing === "people" ? "page" : undefined}
                                    className={cx(row, showing === "people" && "bg-brand-primary")}
                                >
                                    <Users01
                                        className={cx("size-6 shrink-0", showing === "people" ? "text-fg-brand-primary" : "text-fg-quaternary")}
                                        aria-hidden="true"
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-md font-semibold">People and jobs</span>
                                        <span className="block text-sm text-tertiary">Set what each person’s phone shows</span>
                                    </span>
                                    {without > 0 && (
                                        <span className="rounded-full bg-warning-solid px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">{without}</span>
                                    )}
                                </AriaButton>
                            </nav>
                        )}

                        {(onShowHow || onSignOut) && (
                            <nav aria-label="Help" className="mt-auto border-t border-secondary px-2 pt-3 pb-2">
                                {onShowHow && (
                                    <AriaButton
                                        onPress={() => {
                                            setMenu(false);
                                            onShowHow(user.id, held, admin);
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
