"use client";

import { useMemo, useState } from "react";
import { useView } from "~/lib/use-view";
import { oneOf, text } from "~/lib/view-params";
import type { Params } from "~/lib/view-params";
import { PHONE_SCREENS, PLACES, SIDES, STEPS, type At, type PhoneScreenId } from "../phone-screens";
import { useTurnOnTapToFill } from "../tap-to-fill";

const IDS = Object.keys(PHONE_SCREENS) as PhoneScreenId[];

/** Where inside the screen the link asks to open, each value checked before a screen sees it. */
const linkFrom = (params: Params): At => {
    const picks = text(params.picks, 1200);
    return {
        open: oneOf(params.open, PLACES),
        menu: params.menu === "1" ? true : params.menu === "0" ? false : undefined,
        step: oneOf(params.step, STEPS),
        side: oneOf(params.side, SIDES),
        picks:
            picks === undefined
                ? undefined
                : picks
                      .split(",")
                      .filter((id) => /^[a-z0-9-]{1,80}$/.test(id) && id !== "none")
                      .slice(0, 40),
    };
};

/**
 * One phone screen on its own, for the scenarios menu.
 * Deep link: /scenarios/phone?screen=both-open&open=check&step=status&side=move
 */
export default function Page() {
    const { params } = useView();
    useTurnOnTapToFill();
    const id = oneOf(params.screen, IDS) ?? "whole";
    // The link is read once, as the page opens. After that the screen writes the address, and reading it back would start the screen again.
    const [link] = useState(() => linkFrom(params));
    const screen = useMemo(() => PHONE_SCREENS[id](link), [id, link]);
    return <div key={id}>{screen}</div>;
}
