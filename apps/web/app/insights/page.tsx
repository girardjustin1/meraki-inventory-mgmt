"use client";

import { InsightsScreen } from "@/screens/insights/insights-screen";
import { useView } from "~/lib/use-view";
import { oneOf } from "~/lib/view-params";

/** Deep link: /insights?loc=&tab=colors */
export default function Page() {
    const { params, user, location } = useView();
    return (
        <InsightsScreen
            location={location}
            user={user}
            // "colours" was this tab's name in links shared before Dec 6, 2026.
            initialTab={oneOf(params.tab === "colours" ? "colors" : params.tab, ["overview", "products", "colors", "seasonality", "profitability", "planning"])}
        />
    );
}
