"use client";

import { useView } from "~/lib/use-view";
import { oneOf } from "~/lib/view-params";
import { PHONE_SCREENS, type PhoneScreenId } from "../phone-screens";
import { useTurnOnTapToFill } from "../tap-to-fill";

const IDS = Object.keys(PHONE_SCREENS) as PhoneScreenId[];

/** One phone screen on its own, for the scenarios menu. Deep link: /scenarios/phone?screen=both-status */
export default function Page() {
    const { params } = useView();
    useTurnOnTapToFill();
    const id = oneOf(params.screen, IDS) ?? "whole";
    return <div key={id}>{PHONE_SCREENS[id]()}</div>;
}
