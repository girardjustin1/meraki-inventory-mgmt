"use client";

/**
 * Start Here, for someone meeting this project for the first time: a recruiter, a design manager,
 * a new collaborator. Counts come from Storybook's own index, so the pages cannot drift from the work.
 */
import { useEffect, useState } from "react";
import {
    Credit,
    Cta,
    CtaRow,
    DocLink,
    DocTable,
    KeyLines,
    MockupRow,
    PageHeader,
    SCREEN,
    StoryFrame,
    TimeCards,
    app,
    docs,
    published,
    story,
} from "../components";

const home = story(SCREEN.home, "Desktop");
const whatsInside = docs("Start Here/What’s inside");

export const StartHero = () => (
    <PageHeader
        eyebrow="Meraki Spa · Inventory app and design system"
        title="Three spreadsheets,"
        accent="turned into one app"
        lead="Meraki Spa is a nail salon with two locations north of Boston. This is the app designed to replace the spreadsheets its supplies run on: every screen, the design system the screens are made from, and the record of how it got here."
        chips={["29 screens, each at two widths", "50 components of its own", "70 edge cases", "Working prototype, not yet in use"]}
        actions={
            <CtaRow>
                <Cta kind="primary" href={docs("Case study/Problem")}>
                    Read the case study
                </Cta>
                <Cta kind="secondary" href={app("/")}>
                    Try the prototype
                </Cta>
                <Cta href={whatsInside}>What’s inside</Cta>
            </CtaRow>
        }
    />
);

export const StartCredit = () => <Credit name="Justin Girard" href={published.portfolio} />;

/** The Home screen itself, live, at desktop width. */
export const HomeFrame = () => (
    <StoryFrame
        id="screens-overview-home--desktop"
        title="The inventory app’s Home screen at desktop width"
        caption="Home, live in this Storybook. Every screen shown here is the working screen, not a picture of one."
    />
);

/** Three phone screens as device mockups. */
export const PhoneRow = () => (
    <MockupRow
        items={[
            {
                src: "./case-study/iphone-home.png",
                alt: "Phone showing the Home screen: totals to reorder, review and receive, and today’s tasks.",
            },
            { src: "./case-study/iphone-count.png", alt: "Phone showing a blind count of the cleaning closet, 5 of 12 items counted." },
            {
                src: "./case-study/iphone-scan.png",
                alt: "Phone showing the Scan screen with a barcode on a bottle inside the scanner frame, and Look up, Count, Use and Receive modes under it.",
            },
        ]}
        caption="Home, a count in progress and the scanner on a phone. The scanner’s camera view is staged: a generated photo of a bottle stands in for the camera, and its barcode is invented. Each of the 29 screens has a phone story."
    />
);

export const CaseLines = () => (
    <KeyLines
        items={[
            [
                "Problem",
                <>
                    Both salons ran their supplies on three spreadsheets. The sheets recorded what was ordered, but not reliably what arrived or what was on the
                    shelf. Of 338 order lines in 2026, 129 had no receipt, and an order took about 48 days to go from the count to the shelf.{" "}
                    <a href={docs("Case study/Problem")}>The problem</a>
                </>,
            ],
            [
                "Researched",
                <>
                    The salons’ own workbooks, imported as they were, gave <a href={docs("Case study/Problem")}>eleven findings</a>. Interface patterns came
                    from inventory products and from the Shopify admin, which the client prefers. Standard inventory controls (blind counts, a ledger,
                    separation of duties) and each vendor’s ordering options are in <a href={docs("Research/Overview")}>Research</a>.
                </>,
            ],
            [
                "Built",
                <>
                    <a href={docs("Screens/Screen index")}>29 screens</a> at desktop and phone width, from{" "}
                    <a href={docs("Foundations/Introduction")}>one design system</a>. Every change to a quantity is recorded with who made it and why. Counts
                    are blind, orders are suggested with their reasons, and anything unusual is flagged with its evidence.{" "}
                    <a href={docs("Case study/Solution")}>The solution</a>
                </>,
            ],
            [
                "Documented",
                <>
                    Seven rounds of work between November 14 and December 6, 2026, each <a href={docs("Case study/Start to finish")}>written up</a>: what was
                    asked for, what changed and what is still open. <a href={docs("Edge cases/Overview")}>70 edge cases</a> say what should happen when the
                    usual screen does not fit.
                </>,
            ],
            [
                "Status",
                <>
                    A working prototype, <a href={published.app}>published</a> on sample data. It is not in use at the salons. Sign-in, the database and email
                    are written and tested but not connected. The phone app was shown to the owner on Dec 24, and the rounds since then work through what was
                    asked for.
                </>,
            ],
        ]}
    />
);

export const WhereToLook = () => (
    <TimeCards
        items={[
            { time: "1 minute", title: "This page", text: "The whole case, top to bottom." },
            {
                time: "5 minutes",
                title: "Three screens",
                text: "The front door, the main list, and a count on a phone.",
                href: home,
                label: "Home",
                links: [
                    ["Stock list", story(SCREEN.stock, "Desktop")],
                    ["A count, on a phone", story(SCREEN.countSession, "Mobile")],
                ],
            },
            {
                time: "15 minutes",
                title: "The case study",
                text: "Problem, solution, site map and user flows, mediums, and the project from start to finish.",
                href: docs("Case study/Problem"),
                label: "Problem",
                links: [
                    ["Solution", docs("Case study/Solution")],
                    ["Site map", docs("Case study/Information architecture")],
                    ["User flows", docs("Case study/User flows")],
                    ["Start to finish", docs("Case study/Start to finish")],
                ],
            },
            {
                time: "A specific question",
                title: "The system",
                text: "Foundations, the components, and what is in every folder.",
                href: docs("Foundations/Introduction"),
                label: "Design system",
                links: [
                    ["Components", docs("Components/Overview")],
                    ["What’s inside", whatsInside],
                ],
            },
        ]}
    />
);

export const RealAndNot = () => (
    <DocTable
        columns={["What you see", "What it is"]}
        rows={[
            ["Product names, shelves, vendors and par levels", "Real. They come from the salons’ own workbooks."],
            ["The 2026 orders", "Real quantities and dates, for every order cycle of the year."],
            ["Costs, order totals and stock value", "Sample. The workbooks hold no prices. Each one is labeled “Sample” on screen."],
            ["People", "Invented. Nobody named in the app works at the salons."],
            ["Stock on hand and counts", "Mostly sample, and all of it at Newburyport. The workbooks hold a number for only some items."],
            ["Flags and forecasts", "Worked out by the app’s own rules from the data above, so they are only as real as that data."],
            ["Product photos", "Linked from the brands’ own public product pages, for the prototype."],
            ["Sign-in, saving and email", "Not connected. Anything you change in the prototype resets when the page reloads."],
        ]}
        caption="Screens that show sample values carry a “Prototype data” note that says which numbers are which."
    />
);

export const SisterProject = () => (
    <p className="sb-unstyled my-4 text-md text-secondary">
        The same salons’ website was rebuilt as a separate project, with its own design system and Storybook:{" "}
        <a href={published.websiteStorybook} target="_blank" rel="noreferrer" className="font-semibold text-brand-secondary underline underline-offset-4">
            A nail salon’s website, rebuilt around booking
        </a>
        .
    </p>
);

/* ---------------------------------------------------------------- What's inside --- */

interface Entry {
    title: string;
    type: "story" | "docs";
}

const FOLDERS: { root: string; holds: string; open: string; label: string }[] = [
    { root: "Start Here", holds: "The case on one page, and this list.", open: docs("Start Here/Overview"), label: "Overview" },
    {
        root: "Case study",
        holds: "The problem, the solution, the site map and object map, user flows, the mediums it lives on, and the project from start to finish.",
        open: docs("Case study/Problem"),
        label: "Problem",
    },
    {
        root: "Screens",
        holds: "Every screen of the app in every state, grouped the way the app’s own navigation is, at desktop and phone width.",
        open: docs("Screens/Screen index"),
        label: "Screen index",
    },
    {
        root: "Edge cases",
        holds: "Situations where the usual screen does not fit, each with one sentence saying what should happen.",
        open: docs("Edge cases/Overview"),
        label: "Overview",
    },
    {
        root: "Foundations",
        holds: "The design system’s rules: color, type, space, shape, icons, accessibility, and the rules the data, the roles and the links follow.",
        open: docs("Foundations/Introduction"),
        label: "Design system",
    },
    {
        root: "Components",
        holds: "Operations: the app’s own parts, grouped by the job they do. Untitled UI: the open-source library they are built on.",
        open: docs("Components/Overview"),
        label: "Overview",
    },
    {
        root: "Research",
        holds: "The requirements, the interface and inventory-control research, the vendor findings, and how the app is put together.",
        open: docs("Research/Overview"),
        label: "Overview",
    },
    {
        root: "Project record",
        holds: "The working pages written for the client, and one folder for each round of changes. It starts closed.",
        open: docs("Project record/About this record"),
        label: "About this record",
    },
];

const useIndex = () => {
    const [entries, setEntries] = useState<Entry[] | null>(null);
    useEffect(() => {
        let live = true;
        fetch("./index.json")
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
            .then((data: { entries: Record<string, Entry> }) => live && setEntries(Object.values(data.entries)))
            .catch(() => live && setEntries([]));
        return () => {
            live = false;
        };
    }, []);
    return entries;
};

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/** One card per sidebar folder, with what it holds and how much is in it today. */
export const Folders = () => {
    const entries = useIndex();
    return (
        <div className="sb-unstyled my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FOLDERS.map((folder) => {
                const inside = entries?.filter((entry) => entry.title.split("/")[0] === folder.root) ?? [];
                const pages = inside.filter((entry) => entry.type === "docs").length;
                const stories = inside.filter((entry) => entry.type === "story").length;
                const counts = [pages && plural(pages, "page", "pages"), stories && plural(stories, "story", "stories")].filter(Boolean).join(" · ");
                return (
                    <a
                        key={folder.root}
                        href={folder.open}
                        target="_top"
                        className="group flex flex-col gap-1 rounded-xl bg-primary p-4 ring-1 ring-secondary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
                    >
                        <span className="flex items-baseline justify-between gap-3">
                            <span className="text-md font-semibold text-primary">{folder.root}</span>
                            <span className="text-xs text-tertiary tabular-nums">{entries ? counts : " "}</span>
                        </span>
                        <span className="text-sm text-tertiary">{folder.holds}</span>
                        <span className="mt-auto pt-2 text-sm font-semibold text-brand-secondary">{folder.label} →</span>
                    </a>
                );
            })}
        </div>
    );
};

/** The totals across the whole Storybook, read from its index. */
export const AtAGlance = () => {
    const entries = useIndex();
    const count = (test: (entry: Entry) => boolean) => (entries ? entries.filter(test).length.toLocaleString("en-US") : "…");
    const facts: [string, string, string][] = [
        [count((e) => e.type === "story" && e.title.startsWith("Screens/")), "Screen stories", "29 screens in their states"],
        [count((e) => e.type === "story" && e.title.startsWith("Components/Operations/")), "Component stories", "50 components of its own"],
        [count((e) => e.type === "story" && e.title.startsWith("Edge cases/")), "Edge cases", "Each with what should happen"],
        [count((e) => e.type === "docs" && !e.title.startsWith("Components/")), "Written pages", "Case study, foundations, record"],
    ];
    return (
        <dl className="sb-unstyled my-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {facts.map(([value, label, note]) => (
                <div key={label} className="rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                    <dd className="text-display-xs font-semibold text-primary tabular-nums">{value}</dd>
                    <dt className="mt-1 text-sm font-medium text-secondary">{label}</dt>
                    <p className="mt-1 text-xs text-tertiary">{note}</p>
                </div>
            ))}
        </dl>
    );
};

export const WhereItLives = () => (
    <DocTable
        columns={["What", "Where"]}
        rows={[
            [
                "The prototype",
                <DocLink key="a" href={published.app}>
                    girardjustin1.github.io/meraki-inventory-mgmt
                </DocLink>,
            ],
            [
                "This Storybook, published",
                <DocLink key="b" href={published.storybook}>
                    …/meraki-inventory-mgmt/storybook
                </DocLink>,
            ],
            [
                "The code",
                <DocLink key="c" href={published.repo}>
                    github.com/girardjustin1/meraki-inventory-mgmt
                </DocLink>,
            ],
            [
                "The sister project",
                <DocLink key="d" href={published.websiteStorybook}>
                    The salons’ website and its design system
                </DocLink>,
            ],
        ]}
    />
);
