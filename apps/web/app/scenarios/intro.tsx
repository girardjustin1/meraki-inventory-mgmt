"use client";

import type { ReactNode } from "react";
import { ArrowRight } from "@untitledui/icons";
import { BASE_PATH, withBase } from "~/lib/base-path";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ROUTES } from "@/components/meraki/app-shell";
import { cx } from "@/utils/cx";
import { APPS, STORY } from "./scenarios";

/**
 * What a visitor reads first: what the prototype is, what is real, and how to walk through it.
 * On a computer it fills the space beside the menu until a scenario is opened. On a phone the menu
 * is the page, so the opening lines sit above it and the notes below it: the scenarios stay near the top.
 */

// Storybook is published beside the prototype. On a developer's machine it runs on its own port.
const STORYBOOK = BASE_PATH ? withBase("/storybook/") : process.env.NODE_ENV === "development" ? "http://localhost:6017" : undefined;

const people = (APPS[0]?.people ?? []).filter((p) => p.can.length + p.cannot.length > 0).length;
const stops = STORY.scenarios.length;

const link = "rounded-xs font-semibold text-brand-secondary outline-focus-ring hover:text-brand-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2";

const Way = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
    <li className="flex gap-3">
        <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-secondary text-sm font-semibold text-brand-secondary tabular-nums">
            {n}
        </span>
        <div className="min-w-0">
            <h3 className="text-md font-semibold">{title}</h3>
            <p className="text-md text-tertiary">{children}</p>
        </div>
    </li>
);

/** What it is, and the way in. `onStart` opens the first scenario beside the menu; without it the button is a link to that screen. */
export const IntroLead = ({ compact = false, startHref, onStart }: { compact?: boolean; startHref: string; onStart?: () => void }) => (
    <div className={cx("flex flex-col", compact ? "gap-4" : "gap-8")}>
        <div className="flex flex-col gap-3">
            <Badge size="md" type="pill-color" color="brand">
                Prototype · sample data
            </Badge>
            <h1 className={cx("font-semibold", compact ? "text-display-xs" : "text-display-md")}>
                A salon’s inventory, <em>one situation at a time</em>
            </h1>
            <p className={cx("text-tertiary", compact ? "text-md" : "text-lg")}>
                Meraki Inventory is an app for a nail salon with two locations. Staff flag what is running low, move and refill stock, and a manager turns the
                week into an order. This page opens it one scenario at a time, each seen as the person who would be holding the phone.
            </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {onStart ? (
                <Button size="lg" color="primary" iconTrailing={ArrowRight} onPress={onStart}>
                    Start the week
                </Button>
            ) : (
                <Button size="lg" color="primary" iconTrailing={ArrowRight} href={startHref}>
                    Start the week
                </Button>
            )}
            <a href={ROUTES.home} className={cx(link, "text-md")}>
                Open the full app
            </a>
            {STORYBOOK && (
                <a href={STORYBOOK} target="_blank" rel="noreferrer" className={cx(link, "text-md")}>
                    Read the case study
                </a>
            )}
        </div>
    </div>
);

/** How to walk through it, and what is real. */
export const IntroNotes = ({ compact = false }: { compact?: boolean }) => (
    <div className={cx("flex flex-col", compact ? "gap-5" : "gap-8")}>
        <section aria-labelledby="intro-ways" className="flex flex-col gap-4">
            <h2 id="intro-ways" className="text-sm font-semibold text-tertiary">
                Three ways in
            </h2>
            <ol className="flex flex-col gap-4">
                <Way n={1} title="Follow the week, in order">
                    {stops} stops, from signing in and the weekly check to the order going out, the delivery being put away, and the owner reading who did
                    what.
                </Way>
                <Way n={2} title="Pick a person">
                    {people} sample people in the phone app, from somebody with no job yet up to the owner. Each one lists what they can and cannot do, and
                    their screens show only what their jobs allow.
                </Way>
                <Way n={3} title="Switch between the two apps">
                    Phone app is the newest design, built around five jobs: check, move, restock, insights and order. Full app is the first design, with
                    stock, orders and reports, where a person’s role decides what they see.
                </Way>
            </ol>
        </section>

        <section aria-labelledby="intro-know" className={cx("flex flex-col gap-3 rounded-2xl bg-primary ring-1 ring-secondary ring-inset", compact ? "p-4" : "p-5")}>
            <h2 id="intro-know" className="text-sm font-semibold text-tertiary">
                Good to know
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-md text-secondary marker:text-fg-quaternary">
                <li>It is a working prototype. It is not in use at the salons.</li>
                <li>The catalog is the salon’s own. The people, counts and this week’s activity are samples.</li>
                <li>Nothing is sent to anyone. Sign-in, texts and email are not connected.</li>
                <li>Tap an empty field and a sample fills in.</li>
                <li>Every screen has its own link. “Copy link” gives the address of exactly what is on screen.</li>
                <li>
                    “Stopped” marks a place where the app turns a person away on purpose. “Gap” marks a place where it should, and does not yet.
                </li>
            </ul>
        </section>

        <p className="text-sm text-tertiary">Designed and built by Justin Girard</p>
    </div>
);
