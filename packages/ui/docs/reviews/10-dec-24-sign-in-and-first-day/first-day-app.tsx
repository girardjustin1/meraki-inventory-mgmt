"use client";

import { useState } from "react";
import { ArrowLeft } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { users } from "@/data/inventory";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { jobInfo } from "../09-dec-24-four-jobs/jobs";
import type { Job } from "../09-dec-24-four-jobs/jobs";
import { JobsApp } from "../09-dec-24-four-jobs/jobs-app";
import { card } from "../09-dec-24-four-jobs/parts";
import { sampleSeats } from "./access";
import type { Seat } from "./access";
import { FirstDay } from "./first-day";
import { SignInPage } from "./sign-in";
import type { SignInState } from "./sign-in";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * The whole first day in one piece: the sign-in page, the tutorial for the job that was set, and
 * then the job itself. Nothing is connected to Google, so where Google's own page would open,
 * this asks which sample person is signing in. That one page is the only part that would not
 * exist in the app.
 */

type Stage = "door" | "who" | "lesson" | "app";

interface Learner {
    name: string;
    jobs: Job[];
    setsJobs: boolean;
}

const AT_THE_DOOR: { state: SignInState; label: string; sub: string; email?: string }[] = [
    { state: "not-on-list", label: "A Google account that is not on the list", sub: "sam.personal@example.com", email: "sam.personal@example.com" },
    { state: "no-job", label: "Somebody on the list with no job set", sub: "tech3@example.com", email: "tech3@example.com" },
    { state: "cancelled", label: "Close Google without finishing", sub: "Nothing is chosen" },
];

export const FirstDayApp = () => {
    const [stage, setStage] = useState<Stage>("door");
    const [door, setDoor] = useState<{ state: SignInState; email?: string }>({ state: "default" });
    const [seat, setSeat] = useState<Seat | null>(null);
    // Who has already been through their first day in this visit: they go straight to the job.
    const [seen, setSeen] = useState<string[]>([]);
    // Somebody who opened "Show me how" from the menu.
    const [again, setAgain] = useState<Learner | null>(null);
    const seats = sampleSeats();

    if (stage === "who")
        return (
            <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
                <header className="flex items-center gap-1 border-b border-secondary bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-4 pb-2 pl-1.5">
                    <AriaButton
                        aria-label="Back to the sign-in page"
                        onPress={() => setStage("door")}
                        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring hover:bg-secondary_hover focus-visible:outline-2"
                    >
                        <ArrowLeft className="size-6" aria-hidden="true" />
                    </AriaButton>
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate text-lg font-semibold">Who is signing in?</h1>
                        <p className="truncate text-sm text-tertiary">Prototype: this stands in for Google’s page</p>
                    </div>
                </header>
                <main className="flex flex-1 flex-col gap-4 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                    <p className="text-md text-secondary">
                        Sign-in is not connected, so pick a sample person. Each sees the tutorial for the job set beside their name, then the job itself.
                    </p>
                    <ul className={card}>
                        {seats.map((s) => (
                            <li key={s.email} className="border-b border-secondary last:border-b-0">
                                <AriaButton
                                    onPress={() => {
                                        setSeat(s);
                                        setAgain(null);
                                        setStage(seen.includes(s.email) ? "app" : "lesson");
                                    }}
                                    className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                >
                                    <Avatar size="md" initials={initialsOf(s.name)} alt="" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-md font-semibold">{s.name}</span>
                                        <span className="block truncate text-sm text-tertiary">{s.email}</span>
                                        <span className="block text-sm font-medium text-brand-secondary">
                                            {s.jobs.map((j) => jobInfo(j).label).join(" · ")}
                                            {seen.includes(s.email) && <span className="font-normal text-tertiary"> · has been through the first day</span>}
                                        </span>
                                    </span>
                                </AriaButton>
                            </li>
                        ))}
                    </ul>
                    <h2 className="text-sm font-semibold text-secondary">Or see what goes wrong at the door</h2>
                    <ul className={card}>
                        {AT_THE_DOOR.map((d) => (
                            <li key={d.state} className="border-b border-secondary last:border-b-0">
                                <AriaButton
                                    onPress={() => {
                                        setDoor({ state: d.state, email: d.email });
                                        setStage("door");
                                    }}
                                    className="flex min-h-14 w-full cursor-pointer flex-col justify-center px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                >
                                    <span className="text-md font-semibold">{d.label}</span>
                                    <span className="text-sm text-tertiary">{d.sub}</span>
                                </AriaButton>
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-tertiary">Sample people and sample addresses, not Meraki staff.</p>
                </main>
            </div>
        );

    if (stage === "lesson" && (again || seat)) {
        const learner: Learner = again ?? {
            name: (seat as Seat).name,
            jobs: (seat as Seat).jobs,
            setsJobs: Boolean((seat as Seat).owner || (seat as Seat).setsJobs),
        };
        return (
            <FirstDay
                key={`${learner.name}/${again ? "again" : "first"}`}
                name={learner.name.split(" ")[0] ?? learner.name}
                jobs={learner.jobs}
                setsJobs={learner.setsJobs}
                returning={Boolean(again)}
                onFinish={() => {
                    if (seat && !seen.includes(seat.email)) setSeen([...seen, seat.email]);
                    setAgain(null);
                    setStage("app");
                    window.scrollTo({ top: 0 });
                }}
            />
        );
    }

    if (stage === "app" && seat)
        return (
            <JobsApp
                key={seat.email}
                person={seat.userId}
                jobs={seat.jobs}
                onShowHow={(person, jobs, setsJobs) => {
                    setAgain({ name: users.find((u) => u.id === person)?.name ?? seat.name, jobs, setsJobs });
                    setStage("lesson");
                    window.scrollTo({ top: 0 });
                }}
                onSignOut={() => {
                    setDoor({ state: "signed-out" });
                    setStage("door");
                    window.scrollTo({ top: 0 });
                }}
            />
        );

    return <SignInPage key={`${door.state}/${door.email ?? ""}`} state={door.state} attemptedEmail={door.email} onContinue={() => setStage("who")} />;
};
