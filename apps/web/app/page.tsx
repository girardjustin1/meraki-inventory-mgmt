"use client";

import { HomeScreen } from "@/screens/home/home-screen";
import { isClerkEnabledOnClient } from "~/lib/env";
import { useView } from "~/lib/use-view";
import { ScenariosView } from "./scenarios/scenarios-view";

/**
 * The front page. While the app is a prototype (no sign-in connected) it is the way in for a
 * visitor: what this is, and the scenarios to open. With sign-in connected it is the app's Home,
 * the same screen as /home.
 */
export default function Page() {
    const { user, location } = useView();
    return isClerkEnabledOnClient ? <HomeScreen user={user} location={location} /> : <ScenariosView />;
}
