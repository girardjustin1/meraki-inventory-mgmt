"use client";

import { useEffect, useState } from "react";

interface Entry {
    id: string;
    title: string;
    name: string;
    type: "story" | "docs";
}

interface Group {
    title: string;
    label: string;
    entries: Entry[];
}

/** Storybook's own list of every page and story, served beside the preview frame. */
const loadIndex = async (): Promise<Entry[]> => {
    const response = await fetch("./index.json");
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { entries: Record<string, Entry> };
    return Object.values(data.entries);
};

const isPhone = (name: string) => /mobile|phone/i.test(name);

const chip =
    "rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary ring-1 ring-secondary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-brand-50 hover:text-brand-secondary focus-visible:outline-2";

/**
 * Every story under one sidebar folder, grouped by screen, each a link. It reads Storybook's index
 * when the page opens, so it lists what exists today: a new story appears here without anyone
 * editing this page.
 *
 * `notes` adds a line under a group, keyed by the group's name as the sidebar shows it.
 */
export function ScreenIndex({ prefix, notes = {} }: { prefix: string; notes?: Record<string, string> }) {
    const [groups, setGroups] = useState<Group[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let live = true;
        loadIndex()
            .then((entries) => {
                if (!live) return;
                const found = new Map<string, Group>();
                for (const entry of entries) {
                    if (entry.type !== "story" || !(entry.title === prefix || entry.title.startsWith(`${prefix}/`))) continue;
                    const label =
                        entry.title === prefix ? (prefix.split("/").slice(-1)[0] ?? prefix) : entry.title.slice(prefix.length + 1).replace(/\//g, " › ");
                    if (!found.has(entry.title)) found.set(entry.title, { title: entry.title, label, entries: [] });
                    found.get(entry.title)?.entries.push(entry);
                }
                setGroups([...found.values()]);
            })
            .catch(() => live && setFailed(true));
        return () => {
            live = false;
        };
    }, [prefix]);

    if (failed) return <p className="sb-unstyled my-4 text-sm text-tertiary">The list could not be loaded. Open the folder in the sidebar instead.</p>;
    if (!groups) return <p className="sb-unstyled my-4 text-sm text-tertiary">Loading the list…</p>;
    if (!groups.length) return <p className="sb-unstyled my-4 text-sm text-tertiary">Nothing is published in this folder yet.</p>;

    return (
        <div className="sb-unstyled my-5 flex flex-col gap-3">
            {groups.map((group) => {
                const desktop = group.entries.filter((e) => !isPhone(e.name));
                const phone = group.entries.filter((e) => isPhone(e.name));
                return (
                    <section key={group.title} className="rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                        <div className="flex items-baseline justify-between gap-3">
                            <h3 className="text-md font-semibold text-primary">{group.label}</h3>
                            <span className="text-xs text-tertiary tabular-nums">
                                {group.entries.length} {group.entries.length === 1 ? "view" : "views"}
                            </span>
                        </div>
                        {notes[group.label] && <p className="mt-1 text-sm text-tertiary">{notes[group.label]}</p>}
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                            {desktop.map((e) => (
                                <li key={e.id}>
                                    <a href={`./?path=/story/${e.id}`} target="_top" className={chip}>
                                        {e.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                        {phone.length > 0 && (
                            <>
                                <p className="mt-3 text-xs font-semibold text-tertiary">On a phone</p>
                                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                                    {phone.map((e) => (
                                        <li key={e.id}>
                                            <a href={`./?path=/story/${e.id}`} target="_top" className={chip}>
                                                {e.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </section>
                );
            })}
        </div>
    );
}
