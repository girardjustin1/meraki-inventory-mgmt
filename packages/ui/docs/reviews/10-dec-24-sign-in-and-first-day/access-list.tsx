"use client";

import { useState } from "react";
import { ChevronDown, Plus, Trash01, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Toggle } from "@/components/base/toggle/toggle";
import { SampleDataNote } from "@/components/meraki/app-shell";
import type { User } from "@/data/types";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { JOBS, inOrder, jobInfo } from "../09-dec-24-four-jobs/jobs";
import type { Job } from "../09-dec-24-four-jobs/jobs";
import { Segmented, TopBar, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { STATUS_LABEL, looksLikeEmail, nameFromEmail, sampleDirectory, sampleSeats } from "./access";
import type { Seat, SeatStatus } from "./access";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * The list of who can sign in, and the job each one's phone shows. It is the "People and jobs"
 * page from the round before with the door added: a person is put on the list by their Google
 * address, given a job before they ever sign in, and followed from "has not signed in yet" to
 * "ready". Taking somebody off the list is how access is taken away.
 *
 * Two people open this page: the owner, and the one manager the owner names. The manager adds
 * and sets staff; only the owner changes a manager.
 */

const NONE = "none";

const DOT: Record<SeatStatus, string> = { listed: "bg-fg-quaternary", "signed-in": "bg-fg-warning-secondary", ready: "bg-fg-success-secondary" };

export interface AccessListProps {
    /** Who is holding the phone. */
    viewer?: "owner" | "manager";
    seats?: Seat[];
    /** Open with this person's row unfolded (their address). */
    initialOpen?: string;
    /** Open with the "Add people" sheet showing, on this side of it. */
    initialAdd?: "google" | "typed";
    /** Start the sheet with these sample accounts ticked. */
    initialPicked?: string[];
    /** Start the typed side with this in the box. */
    initialTyped?: string;
    /** Open a row with "Take off the list" already asked. */
    initialRemoving?: boolean;
    onMenu?: () => void;
}

export const AccessList = ({
    viewer = "owner",
    seats: firstSeats,
    initialOpen,
    initialAdd,
    initialPicked = [],
    initialTyped = "",
    initialRemoving = false,
    onMenu,
}: AccessListProps) => {
    const [seats, setSeats] = useState<Seat[]>(() => firstSeats ?? sampleSeats());
    const [open, setOpen] = useState<string | null>(initialOpen ?? null);
    const [removing, setRemoving] = useState<string | null>(initialRemoving ? (initialOpen ?? null) : null);
    const [adding, setAdding] = useState<"google" | "typed" | null>(initialAdd ?? null);
    const [picked, setPicked] = useState<string[]>(initialPicked);
    const [typed, setTyped] = useState(initialTyped);
    const [newJob, setNewJob] = useState<Job>("check");
    const [note, setNote] = useState<string | null>(null);

    const owner = viewer === "owner";
    const me = seats.find((s) => (owner ? s.owner : s.setsJobs));
    // The sample person shown at the top right.
    const viewerUser = me ? ({ name: me.name } as User) : undefined;
    const count = (status: SeatStatus) => seats.filter((s) => s.status === status).length;
    const directory = sampleDirectory.filter((d) => !seats.some((s) => s.email === d.email));
    const typedEmail = typed.trim().toLowerCase();
    const typedTaken = seats.some((s) => s.email === typedEmail);
    const typedOk = looksLikeEmail(typedEmail) && !typedTaken;
    const toAdd =
        adding === "google" ? directory.filter((d) => picked.includes(d.email)) : typedOk ? [{ email: typedEmail, name: nameFromEmail(typedEmail) }] : [];

    const update = (email: string, change: Partial<Seat>) => setSeats(seats.map((s) => (s.email === email ? { ...s, ...change } : s)));
    const closeSheet = () => {
        setAdding(null);
        setPicked([]);
        setTyped("");
    };
    const add = () => {
        if (toAdd.length === 0) return;
        setSeats([...seats, ...toAdd.map((p) => ({ ...p, several: false, jobs: [newJob], status: "listed" as SeatStatus }))]);
        setNote(
            `${toAdd.length === 1 ? toAdd[0]?.name : `${toAdd.length} people`} added with the ${jobInfo(newJob).label.toLowerCase()} job. They can sign in with Google now.`,
        );
        closeSheet();
    };

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar title="People" sub={`Lynnfield · ${seats.length} on the list`} user={viewerUser} onMenu={onMenu} />

            <div className="flex flex-col gap-3 bg-primary px-4 pt-4 pb-4">
                <p className="text-md text-secondary">Only people on this list can sign in. Each one signs in with Google and sees the job set here.</p>
                <ul aria-label="Where everybody has got to" className="grid grid-cols-3 gap-2">
                    {(["ready", "signed-in", "listed"] as SeatStatus[]).map((status) => (
                        <li key={status} className="flex flex-col gap-0.5 rounded-xl bg-secondary px-3 py-2.5">
                            <span className="flex items-center gap-1.5 text-xl font-semibold tabular-nums">
                                <span aria-hidden="true" className={cx("size-2 shrink-0 rounded-full", DOT[status])} />
                                {count(status)}
                            </span>
                            <span className="text-xs font-medium text-tertiary">
                                {status === "ready" ? "Ready" : status === "signed-in" ? "Part way" : "Not signed in"}
                            </span>
                        </li>
                    ))}
                </ul>
                <AriaButton onPress={() => setAdding("google")} className={primaryButton}>
                    <Plus className="size-5" aria-hidden="true" />
                    Add people
                </AriaButton>
            </div>

            <main className="flex flex-1 flex-col gap-4 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {note && (
                    <p role="status" className="rounded-2xl bg-success-primary px-4 py-3 text-md text-secondary">
                        {note}
                    </p>
                )}

                <ul className={card}>
                    {seats.map((seat) => {
                        const isOpen = open === seat.email;
                        const first = seat.name.split(" ")[0];
                        const isMe = seat === me;
                        // The owner sets everybody. The named manager sets the staff, not the owner, another manager, or themselves.
                        const mayEdit = owner || !seat.several;
                        return (
                            <li key={seat.email} className="border-b border-secondary last:border-b-0">
                                <AriaButton
                                    onPress={() => {
                                        setOpen(isOpen ? null : seat.email);
                                        setRemoving(null);
                                    }}
                                    aria-expanded={isOpen}
                                    className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                >
                                    <Avatar size="md" initials={initialsOf(seat.name)} alt="" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-md font-semibold">
                                            {seat.name}
                                            {isMe && <span className="font-normal text-tertiary"> (you)</span>}
                                        </span>
                                        <span className="block truncate text-sm text-tertiary">{seat.email}</span>
                                        <span
                                            className={cx("block text-sm font-medium", seat.jobs.length > 0 ? "text-brand-secondary" : "text-warning-primary")}
                                        >
                                            {seat.jobs.length > 0 ? seat.jobs.map((j) => jobInfo(j).label).join(" · ") : "No job"}
                                            {(seat.owner || seat.setsJobs) && <span className="font-normal text-tertiary"> · sets jobs</span>}
                                        </span>
                                        <span data-status className="mt-0.5 flex items-center gap-1.5 text-sm text-secondary">
                                            <span aria-hidden="true" className={cx("size-2 shrink-0 rounded-full", DOT[seat.status])} />
                                            {STATUS_LABEL[seat.status]}
                                        </span>
                                    </span>
                                    <ChevronDown
                                        className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", isOpen && "rotate-180")}
                                        aria-hidden="true"
                                    />
                                </AriaButton>

                                {isOpen && (
                                    <div className="bg-secondary_subtle flex flex-col gap-4 border-t border-secondary px-4 py-4">
                                        <p className="text-md text-secondary">
                                            {seat.status === "listed"
                                                ? `${first} has not signed in yet. Ask them to open the app and tap “Continue with Google” with this address.`
                                                : seat.status === "signed-in"
                                                  ? `${first} signed in (last here ${seat.seen ?? "this week"}) and stopped part way through the tutorial. It is waiting for them in the menu, under “Show me how”.`
                                                  : `${first} has finished the tutorial. Last here: ${seat.seen ?? "this week"}.`}
                                        </p>

                                        {!mayEdit ? (
                                            <p className="text-md text-secondary">
                                                {isMe ? "Your own jobs are set by the owner." : `${first}’s jobs are set by the owner.`}
                                            </p>
                                        ) : seat.several ? (
                                            <ul data-jobs className="flex flex-col gap-4">
                                                {JOBS.map((job) => (
                                                    <li key={job.id}>
                                                        <Toggle
                                                            size="md"
                                                            isSelected={seat.jobs.includes(job.id)}
                                                            onChange={(on) =>
                                                                update(seat.email, {
                                                                    jobs: inOrder(on ? [...seat.jobs, job.id] : seat.jobs.filter((j) => j !== job.id)),
                                                                })
                                                            }
                                                            label={job.label}
                                                            hint={job.does}
                                                        />
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <div data-jobs>
                                                <RadioGroup
                                                    size="md"
                                                    aria-label={`${seat.name}’s job`}
                                                    value={seat.jobs[0] ?? NONE}
                                                    onChange={(value) => update(seat.email, { jobs: value === NONE ? [] : [value as Job] })}
                                                >
                                                    <p className="text-sm text-tertiary">
                                                        One job. {first}’s phone opens straight on it, and the tutorial is for that job.
                                                    </p>
                                                    {JOBS.map((job) => (
                                                        <RadioButton key={job.id} value={job.id} label={job.label} hint={job.does} />
                                                    ))}
                                                    <RadioButton value={NONE} label="No job" hint="They can sign in, and see a page that says to ask you" />
                                                </RadioGroup>
                                            </div>
                                        )}

                                        {owner && !seat.owner && (
                                            <div className="flex flex-col gap-4 border-t border-secondary pt-4">
                                                <Toggle
                                                    size="md"
                                                    isSelected={seat.several}
                                                    onChange={(on) =>
                                                        update(seat.email, {
                                                            several: on,
                                                            jobs: on ? seat.jobs : seat.jobs.slice(0, 1),
                                                            setsJobs: on && seat.setsJobs,
                                                        })
                                                    }
                                                    label="A manager"
                                                    hint="Can hold several jobs, and gets a home page with a card for each"
                                                />
                                                {seat.several && (
                                                    <Toggle
                                                        size="md"
                                                        isSelected={Boolean(seat.setsJobs)}
                                                        onChange={(on) => setSeats(seats.map((s) => ({ ...s, setsJobs: s.email === seat.email ? on : false })))}
                                                        label="May add people and set jobs"
                                                        hint="One manager at a time, beside the owner"
                                                    />
                                                )}
                                            </div>
                                        )}

                                        {mayEdit && !seat.owner && !isMe && (
                                            <div className="border-t border-secondary pt-4">
                                                {removing === seat.email ? (
                                                    <div role="alert" className="flex flex-col gap-3">
                                                        <p className="text-md text-secondary">
                                                            Take {first} off the list? They are signed out and cannot sign in again. What they entered stays,
                                                            with their name on it. You can add them back at any time.
                                                        </p>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <AriaButton onPress={() => setRemoving(null)} className={quietButton}>
                                                                Keep {first}
                                                            </AriaButton>
                                                            <AriaButton
                                                                onPress={() => {
                                                                    setSeats(seats.filter((s) => s.email !== seat.email));
                                                                    setNote(`${seat.name} was taken off the list and can no longer sign in.`);
                                                                    setOpen(null);
                                                                    setRemoving(null);
                                                                }}
                                                                className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-error-solid px-4 text-md font-semibold text-white outline-focus-ring transition duration-100 ease-linear hover:bg-error-solid_hover focus-visible:outline-2"
                                                            >
                                                                Take off
                                                            </AriaButton>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <AriaButton
                                                        data-remove
                                                        onPress={() => setRemoving(seat.email)}
                                                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1 text-md font-semibold text-error-primary outline-focus-ring focus-visible:outline-2"
                                                    >
                                                        <Trash01 className="size-5" aria-hidden="true" />
                                                        Take off the list
                                                    </AriaButton>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. The people and the addresses are sample ones, not Meraki staff, and nothing is connected to Google:
                    the list of Google accounts is a sample list. Changes last until the page is reloaded.
                </SampleDataNote>
            </main>

            <AriaModalOverlay
                isOpen={adding !== null}
                onOpenChange={(isOpen) => !isOpen && closeSheet()}
                isDismissable
                className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/70"
            >
                <AriaModal className="flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-primary font-body text-primary shadow-xl">
                    <AriaDialog aria-label="Add people" className="flex min-h-0 flex-1 flex-col overflow-y-auto outline-hidden">
                        <header className="flex items-center justify-between gap-3 py-2 pr-2 pl-5">
                            <h2 className="text-lg font-semibold">Add people</h2>
                            <AriaButton
                                aria-label="Close"
                                onPress={closeSheet}
                                className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                            >
                                <XClose className="size-6" aria-hidden="true" />
                            </AriaButton>
                        </header>

                        <div className="flex flex-col gap-5 px-5 pb-[calc(1.25rem+var(--safe-bottom))]">
                            <Segmented
                                label="Where from"
                                value={adding ?? "google"}
                                onChange={setAdding}
                                options={[
                                    { id: "google", label: "The salon’s Google" },
                                    { id: "typed", label: "Type an address" },
                                ]}
                            />

                            {adding === "google" ? (
                                <div className="flex flex-col gap-2">
                                    <p className="text-md text-secondary">
                                        Google accounts the salon has that are not on the list yet. Tick the ones to bring in.
                                    </p>
                                    {directory.length === 0 ? (
                                        <p className="rounded-xl bg-secondary px-4 py-3 text-md text-secondary">
                                            Everybody with a salon Google account is already on the list.
                                        </p>
                                    ) : (
                                        <ul data-directory className="flex flex-col rounded-2xl border border-secondary">
                                            {directory.map((d) => (
                                                <li key={d.email} className="border-b border-secondary px-4 py-3 last:border-b-0">
                                                    <Checkbox
                                                        size="md"
                                                        isSelected={picked.includes(d.email)}
                                                        onChange={(on) => setPicked(on ? [...picked, d.email] : picked.filter((e) => e !== d.email))}
                                                        label={d.name}
                                                        hint={d.email}
                                                    />
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <p className="text-sm text-tertiary">
                                        Sample accounts. In the app this would be the salon’s own list from its Google admin.
                                    </p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    <Input
                                        size="md"
                                        type="email"
                                        label="Their Google address"
                                        placeholder="name@example.com"
                                        value={typed}
                                        onChange={setTyped}
                                        isInvalid={typed.trim() !== "" && !typedOk}
                                        hint={
                                            typedTaken
                                                ? "This address is already on the list."
                                                : typed.trim() !== "" && !typedOk
                                                  ? "That does not look like a whole address yet. It needs an @ and an ending such as .com."
                                                  : "It has to be the address they sign in to Google with. A work one or a personal one both work."
                                        }
                                    />
                                </div>
                            )}

                            <RadioGroup size="md" aria-label="Their job" value={newJob} onChange={(value) => setNewJob(value as Job)}>
                                <p className="text-sm font-medium text-secondary">Their job, to start with</p>
                                {JOBS.map((job) => (
                                    <RadioButton key={job.id} value={job.id} label={job.label} hint={job.does} />
                                ))}
                                <p className="text-sm text-tertiary">You can change it for each person afterwards, or make somebody a manager.</p>
                            </RadioGroup>

                            <AriaButton
                                onPress={add}
                                isDisabled={toAdd.length === 0}
                                className={cx(primaryButton, "disabled:cursor-not-allowed disabled:opacity-50")}
                            >
                                {toAdd.length === 0 ? "Add to the list" : toAdd.length === 1 ? "Add 1 person" : `Add ${toAdd.length} people`}
                            </AriaButton>
                        </div>
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>
        </div>
    );
};
