"use client";

import { useEffect } from "react";

/**
 * Demo help, on only after somebody opens /scenarios in this tab: tap an empty field and it fills
 * itself in with a sensible sample, so a walk through the prototype needs no typing.
 *
 *   - Only a tap or a click fills. A field that focuses itself stays empty.
 *   - Only an empty field fills (a number at 0 counts as empty). What is already there is left alone.
 *   - Each field fills once, so a sample can be cleared and something else typed. Codes and PINs
 *     fill every time, because the screens empty them after a wrong try.
 */
const FLAG = "meraki-tap-to-fill";

/** Turned on by the scenarios pages. Kept for the tab, and shared with the frame the menu shows screens in. */
export const useTurnOnTapToFill = () => {
    useEffect(() => {
        try {
            window.sessionStorage.setItem(FLAG, "on");
        } catch {
            // Storage is blocked: the fields work as usual, by typing.
        }
    }, []);
};

const isOn = () => {
    try {
        return window.sessionStorage.getItem(FLAG) === "on";
    } catch {
        return false;
    }
};

type Field = HTMLInputElement | HTMLTextAreaElement;

const FILLABLE = new Set(["text", "search", "tel", "email", "url", "number", "password", "date"]);

const isField = (target: EventTarget | null): target is Field =>
    target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && FILLABLE.has(target.type));

/** Everything the screen says about a field: its label, its hint text and its description. */
const wordsFor = (field: Field) => {
    const byId = (ids: string | null) => (ids ?? "").split(" ").map((id) => (id && document.getElementById(id)?.textContent) || "");
    return [
        field.getAttribute("aria-label"),
        ...byId(field.getAttribute("aria-labelledby")),
        ...[...(field.labels ?? [])].map((label) => label.textContent),
        field.placeholder,
        field.name,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
};

const isCode = (field: Field) => field.autocomplete === "one-time-code" || (field.inputMode === "numeric" && (field.maxLength === 4 || field.maxLength === 6));

const isoDate = (daysAhead: number) => {
    const day = new Date();
    day.setDate(day.getDate() + daysAhead);
    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
};

/** Things worth searching for, best first. */
const SEARCHES = ["Acetone", "Funny Bunny", "Gloves", "Base Coat", "Sterilization", "Cotton", "Supply Closet", "Slippers", "PO-NBP", "Nail Area", "Morgan"];
const COLORS = ["Funny Bunny", "Bubble Bath", "Big Apple Red"];

/** A search that finds something: the first of these the screen is showing, or the usual one. */
const searchFor = (words: string) => {
    if (/collections/.test(words)) return "Pedicure";
    if (/tip set/.test(words)) return "Almond";
    // DND is a brand, and a stretch of the polish wall.
    if (/find a (brand|shelf or bin)/.test(words)) return "DND";
    if (/search by color name or code/.test(words) && window.location.pathname.endsWith("/insights")) return "Pink";
    const list = /color|polish/.test(words) ? COLORS : SEARCHES;
    const shown = (document.querySelector("main") ?? document.body).innerText.toLowerCase();
    return list.find((word) => shown.includes(word.toLowerCase())) ?? (list[0] as string);
};

const sampleFor = (field: Field): string => {
    const words = wordsFor(field);
    const has = (pattern: RegExp) => pattern.test(words);

    if (isCode(field)) return field.maxLength === 4 ? "2580" : "123456";
    if (field.type === "date") {
        const date = isoDate(has(/end|until|last day/) ? 10 : 7);
        return field instanceof HTMLInputElement && field.min > date ? field.min : date;
    }
    // Sam is on the list and has one job, so this number goes on to the first-day lesson.
    if (field.type === "tel" || field.inputMode === "tel") return has(/your/) ? "9785550106" : "9785550142";
    // The gel top coat in the sample catalog, which is also on an open order.
    if (has(/under the barcode/)) return "766150110173";
    // A price shown in gray is the price to use.
    if (field.inputMode === "decimal" && Number(field.placeholder) > 0) return field.placeholder;
    if (field.inputMode === "decimal" || has(/0\.00|price|cost|total/)) return "12.50";
    if (has(/^adjust .* by/)) return "+2";
    if (has(/rejected/)) return "1";
    if (field.inputMode === "numeric" || field.type === "number") return "4";
    if (has(/\bcc\b|separate addresses/)) return "manager@example.com";
    if (field.type === "email" || has(/e-?mail|@(example|vendor)\.com/)) return has(/vendor|order/) ? "orders@example.com" : "jamie@example.com";
    if (field.type === "search" || field.inputMode === "search" || has(/search|find|scan|look up|name or (color )?code|name, or the code/))
        return searchFor(words);

    if (has(/service/)) return "Gel manicure";
    if (has(/graduation|event/)) return "Graduation weekend";
    if (has(/name of (a )?supply|something else/)) return "Cotton pads";
    if (has(/name of this list/)) return "Weekly order";
    if (has(/first name/)) return "Jamie";
    if (has(/first and last|their name|your name|full name|devon/)) return "Jamie Rivera";
    if (has(/manicure station/)) return "Pedicure station";
    if (has(/rep name/)) return "Jamie, (978) 555-0142";
    if (has(/store name|address/)) return "Beauty supply store, Main Street";
    if (has(/1a|shelf|bin|spot/)) return "1A";
    if (has(/sku/)) return "ACE-128";
    if (has(/unit/)) return "bottle";
    if (has(/subject/)) return "Order for Meraki";
    if (has(/substituted/)) return "Swapped for the same size in another brand.";
    if (has(/not in on/)) return "I am not in on Tuesday.";
    if (has(/starts monday/)) return "Starts Monday.";
    if (has(/what it is|what it.s for|description/)) return "Everything one station needs for the day.";
    if (has(/what happened|reason/)) return "One bottle was open and could not be used.";
    if (has(/reviewer/)) return "Two bottles were behind the sink.";
    if (has(/before 10|before saturday|deliver/)) return "Please deliver before 10 AM.";
    if (field instanceof HTMLTextAreaElement || has(/note|comment|reply|message|know/)) return "Two are left on the back shelf.";
    if (has(/name/)) return "Jamie Rivera";
    return "Sample";
};

/** Types for the person: React only notices a value that arrives through the browser's own setter. */
const fill = (field: Field, value: string) => {
    const proto = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));
};

/** Listens for the whole app. Does nothing until a scenarios page has turned it on. */
export const TapToFill = () => {
    useEffect(() => {
        const filled = new WeakSet<Field>();
        const onClick = (event: MouseEvent) => {
            const field = event.target;
            if (!isField(field) || field.disabled || field.readOnly || !isOn()) return;
            const empty = field.value.trim() === "" || (/numeric|decimal/.test(field.inputMode) && Number(field.value) === 0);
            if (!empty || (filled.has(field) && !isCode(field))) return;
            filled.add(field);
            // After the tap has finished, so a field that selects or resets itself on focus is ready.
            window.setTimeout(() => field.isConnected && fill(field, sampleFor(field)), 0);
        };
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, []);
    return null;
};
