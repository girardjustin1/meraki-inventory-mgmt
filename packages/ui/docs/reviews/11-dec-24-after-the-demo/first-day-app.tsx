"use client";

import { useState } from "react";
import { FirstDay } from "../10-dec-24-sign-in-and-first-day/first-day";
import { FiveJobsApp } from "./five-jobs-app";
import type { FiveJobsAppProps } from "./five-jobs-app";
import { fourOnly, jobInfo } from "./jobs";
import type { Job } from "./jobs";
import { LESSONS, lessonsFor } from "./lessons";
import { personByPhone, samplePeople } from "./people";
import type { Person } from "./people";
import { PhoneSignIn } from "./phone-sign-in";
import type { DoorState } from "./phone-sign-in";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * The whole way in, in one piece: type a number, type the code, take the lesson for the job that
 * was set beside the number, and land on the job. Nothing is connected, so no text is sent: the
 * sample numbers are offered under the box and any six digits are taken as the code. Typing
 * 000000 shows what a wrong code looks like.
 *
 * The list is the one the People page edits. Sign in as the owner, add a number, sign out, and
 * that number gets in.
 */

type Stage = "door" | "lesson" | "app";

/** A number that is on nobody's list, to see the door turn somebody away. */
const STRANGER = "19785550199";

/** A later round can hand over its own check screen. Left out, the app is as it was in this round. */
export interface AfterTheDemoAppProps extends Pick<FiveJobsAppProps, "mergeMove" | "checkScreen"> {
    /** Open the door in this state, with this number already typed. */
    initialDoor?: DoorState;
    initialNumber?: string;
    /** Offer the sample numbers under the number box. On unless turned off: the scenarios menu fills the box on a tap, so it has no use for the list. */
    sampleList?: boolean;
}

export const AfterTheDemoApp = ({ mergeMove, checkScreen, initialDoor = "default", initialNumber, sampleList = true }: AfterTheDemoAppProps = {}) => {
    const [people, setPeople] = useState<Person[]>(samplePeople);
    const [stage, setStage] = useState<Stage>("door");
    const [door, setDoor] = useState<DoorState>(initialDoor);
    const [phone, setPhone] = useState<string | null>(null);
    // Who has been through their first day in this visit: they go straight to the job next time.
    const [seen, setSeen] = useState<string[]>([]);
    const [again, setAgain] = useState(false);
    const [wrong, setWrong] = useState(0);

    const me = personByPhone(people, phone);
    // With checking and moving merged, somebody whose job is moving also gives the signs, so they get that lesson too.
    const lessonJobs = (jobs: Job[]): Job[] => (mergeMove && jobs.includes("move") && !jobs.includes("check") ? ["check", ...jobs] : jobs);
    const top = () => window.scrollTo({ top: 0 });

    if (stage === "lesson" && me)
        return (
            <FirstDay
                key={`${me.phone}/${again ? "again" : "first"}`}
                name={me.name.split(" ")[0] ?? me.name}
                jobs={fourOnly(me.jobs)}
                topics={lessonsFor(lessonJobs(me.jobs), Boolean(me.owner || me.setsJobs))}
                tutorials={LESSONS}
                returning={again}
                onFinish={() => {
                    if (!seen.includes(me.phone)) setSeen([...seen, me.phone]);
                    setPeople(people.map((p) => (p.phone === me.phone ? { ...p, status: "ready", seen: "Today" } : p)));
                    setAgain(false);
                    setStage("app");
                    top();
                }}
            />
        );

    if (stage === "app" && me)
        return (
            <FiveJobsApp
                key={me.phone}
                people={people}
                phone={me.phone}
                onPeople={setPeople}
                mergeMove={mergeMove}
                checkScreen={checkScreen}
                onShowHow={() => {
                    setAgain(true);
                    setStage("lesson");
                    top();
                }}
                onSignOut={() => {
                    setDoor("signed-out");
                    setPhone(null);
                    setStage("door");
                    top();
                }}
            />
        );

    return (
        <PhoneSignIn
            key={door}
            state={door}
            number={door === initialDoor ? initialNumber : undefined}
            sampleNumbers={[
                ...(sampleList ? people : []).map((p) => ({
                    phone: p.phone,
                    label: `${p.name} · ${p.jobs.length > 0 ? p.jobs.map((j) => jobInfo(j).label).join(", ") : "no job set"}${
                        p.jobs.length === 0 ? "" : p.status === "ready" ? " · has done the lesson" : " · first time"
                    }`,
                })),
                ...(sampleList ? [{ phone: STRANGER, label: "A number that is not on the list" }] : []),
            ]}
            onNumber={(typed) => {
                const person = personByPhone(people, typed);
                setWrong(0);
                if (!person) return "not-on-list";
                if (person.jobs.length === 0 && !person.owner && !person.setsJobs) return "no-job";
                return "code";
            }}
            onCode={(typed, code) => {
                if (code === "000000") {
                    setWrong(wrong + 1);
                    return wrong >= 2 ? "locked" : "wrong-code";
                }
                const person = personByPhone(people, typed);
                if (!person) return "not-on-list";
                setPhone(person.phone);
                if (person.status === "listed") setPeople(people.map((p) => (p.phone === person.phone ? { ...p, status: "signed-in", seen: "Today" } : p)));
                setStage(seen.includes(person.phone) || person.status === "ready" ? "app" : "lesson");
                top();
            }}
        />
    );
};
