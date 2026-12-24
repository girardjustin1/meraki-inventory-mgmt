"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Toggle } from "@/components/base/toggle/toggle";
import { SampleDataNote } from "@/components/meraki/app-shell";
import { ROLE_LABEL, locations } from "@/data/inventory";
import type { LocationId, User } from "@/data/types";
import { isAdmin } from "@/engine/permissions";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { JOBS, holdsSeveral, inOrder, jobInfo, setsJobs } from "./jobs";
import type { Job } from "./jobs";
import { TopBar, card } from "./parts";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * Where the jobs are set. Only two people open this page: the owner, and one manager the owner
 * names. Staff hold exactly one job, so theirs is a pick-one list. A manager or the owner can
 * hold several, so theirs are switches. The named manager sets the staff's jobs; the owner sets
 * everybody's, and decides which manager is named.
 */

const NONE = "none";

export interface PeopleJobsProps {
    location: LocationId;
    /** Who is holding the phone. */
    viewer: User;
    /** Everybody at this location. */
    people: User[];
    jobsOf: (user: User) => Job[];
    onJobs: (userId: string, jobs: Job[]) => void;
    /** The one manager who sets jobs beside the owner. */
    adminManager: string | null;
    onAdminManager: (userId: string | null) => void;
    /** Open with this person's row unfolded. */
    initialOpen?: string;
    onMenu?: () => void;
}

export const PeopleJobs = ({ location, viewer, people, jobsOf, onJobs, adminManager, onAdminManager, initialOpen, onMenu }: PeopleJobsProps) => {
    const place = locations.find((l) => l.id === location) ?? locations[0];
    const [open, setOpen] = useState<string | null>(initialOpen ?? null);
    const owner = isAdmin(viewer);
    const holders = (job: Job) => people.filter((p) => jobsOf(p).includes(job));
    const empty = JOBS.filter((j) => holders(j.id).length === 0);
    const without = people.filter((p) => jobsOf(p).length === 0);

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar title="People and jobs" sub={`${place?.shortName} · ${people.length} people`} user={viewer} onMenu={onMenu} />

            <div className="bg-primary px-4 pt-4 pb-4">
                <p className="text-md text-secondary">Each person’s phone shows only their job. Staff hold one job. A manager or the owner can hold several.</p>
                <ul aria-label="Who holds each job" className="mt-3 grid grid-cols-2 gap-2">
                    {JOBS.map((job) => {
                        const n = holders(job.id).length;
                        return (
                            <li key={job.id} className="flex items-center gap-2.5 rounded-xl bg-secondary px-3 py-2.5">
                                <job.icon className={cx("size-5 shrink-0", n === 0 ? "text-fg-warning-primary" : "text-fg-brand-primary")} aria-hidden="true" />
                                <span className="min-w-0 flex-1 text-md font-semibold">{job.label}</span>
                                <span className="text-md font-semibold text-secondary tabular-nums">{n}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <main className="flex flex-1 flex-col gap-4 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {(empty.length > 0 || without.length > 0) && (
                    <div className="border-warning-200 flex items-start gap-3 rounded-2xl border bg-warning-primary px-4 py-3">
                        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-fg-warning-primary" aria-hidden="true" />
                        <div className="flex flex-col gap-1 text-md text-secondary">
                            {empty.length > 0 && (
                                <p>
                                    Nobody holds {empty.map((j) => j.label.toLowerCase()).join(" or ")}. Until somebody does, that step of the week is not done
                                    on a phone.
                                </p>
                            )}
                            {without.length > 0 && (
                                <p>
                                    {without.map((p) => p.name.split(" ")[0]).join(" and ")} {without.length === 1 ? "has" : "have"} no job, so their phone
                                    shows nothing.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                <ul className={card}>
                    {people.map((p) => {
                        const theirs = jobsOf(p);
                        const several = holdsSeveral(p, location);
                        const isOpen = open === p.id;
                        // The owner sets everybody. The named manager sets the staff, not the owner and not themselves.
                        const mayEdit = owner || (setsJobs(viewer, adminManager) && !several);
                        const first = p.name.split(" ")[0];
                        return (
                            <li key={p.id} className="border-b border-secondary last:border-b-0">
                                <AriaButton
                                    onPress={() => setOpen(isOpen ? null : p.id)}
                                    aria-expanded={isOpen}
                                    className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                >
                                    <Avatar size="md" initials={initialsOf(p.name)} alt="" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-md font-semibold">
                                            {p.name}
                                            {p.id === viewer.id && <span className="font-normal text-tertiary"> (you)</span>}
                                        </span>
                                        <span className="block truncate text-sm text-tertiary">
                                            {ROLE_LABEL[p.role]}
                                            {(isAdmin(p) || p.id === adminManager) && " · sets jobs"}
                                        </span>
                                        <span className={cx("block text-sm font-medium", theirs.length > 0 ? "text-brand-secondary" : "text-warning-primary")}>
                                            {theirs.length > 0 ? theirs.map((j) => jobInfo(j).label).join(" · ") : "No job"}
                                        </span>
                                    </span>
                                    <ChevronDown
                                        className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", isOpen && "rotate-180")}
                                        aria-hidden="true"
                                    />
                                </AriaButton>

                                {isOpen && (
                                    <div className="bg-secondary_subtle flex flex-col gap-4 border-t border-secondary px-4 py-4">
                                        {!mayEdit ? (
                                            <p className="text-md text-secondary">
                                                {p.id === viewer.id ? "Your own jobs are set by the owner." : `${first}’s jobs are set by the owner.`}
                                            </p>
                                        ) : several ? (
                                            <>
                                                <p className="text-sm text-tertiary">
                                                    {ROLE_LABEL[p.role]}: can hold several jobs. {first}’s phone opens on a home page with a card for each.
                                                </p>
                                                <ul className="flex flex-col gap-4">
                                                    {JOBS.map((job) => (
                                                        <li key={job.id}>
                                                            <Toggle
                                                                size="md"
                                                                isSelected={theirs.includes(job.id)}
                                                                onChange={(on) =>
                                                                    onJobs(p.id, inOrder(on ? [...theirs, job.id] : theirs.filter((j) => j !== job.id)))
                                                                }
                                                                label={job.label}
                                                                hint={job.does}
                                                            />
                                                        </li>
                                                    ))}
                                                </ul>
                                            </>
                                        ) : (
                                            <RadioGroup
                                                size="md"
                                                aria-label={`${p.name}’s job`}
                                                value={theirs[0] ?? NONE}
                                                onChange={(value) => onJobs(p.id, value === NONE ? [] : [value as Job])}
                                            >
                                                <p className="text-sm text-tertiary">
                                                    {ROLE_LABEL[p.role]}: one job. {first}’s phone opens straight on it.
                                                </p>
                                                {JOBS.map((job) => (
                                                    <RadioButton key={job.id} value={job.id} label={job.label} hint={job.does} />
                                                ))}
                                                <RadioButton value={NONE} label="No job" hint="The phone shows nothing until a job is chosen" />
                                            </RadioGroup>
                                        )}

                                        {owner && several && !isAdmin(p) && (
                                            <div className="border-t border-secondary pt-4">
                                                <Toggle
                                                    size="md"
                                                    isSelected={adminManager === p.id}
                                                    onChange={(on) => onAdminManager(on ? p.id : null)}
                                                    label="May set people’s jobs"
                                                    hint="One manager at a time, beside the owner. They set the staff’s jobs, not their own."
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. The people are sample people, not Meraki staff, and the jobs chosen here last until the page is
                    reloaded.
                </SampleDataNote>
            </main>
        </div>
    );
};
