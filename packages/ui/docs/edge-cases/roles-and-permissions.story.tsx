import type { Meta } from "@storybook/nextjs-vite";
import * as Activity from "@/screens/activity/activity-screen.story";
import * as Flags from "@/screens/flags/flags-screen.story";
import * as Home from "@/screens/home/home-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as More from "@/screens/more/more-screen.story";
import * as Orders from "@/screens/orders/orders-screen.story";
import * as Team from "@/screens/settings-team/settings-team-screen.story";
import { ROLES } from "./cases";
import { show } from "./edge";

/** The same screen for different people, and what a role cannot open, change or see. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/Roles & permissions", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = ROLES;

export const HomeAsOwner = { ...show(Home, "Owner", cases.HomeAsOwner), name: "Home · as the owner" };
export const HomeAsManager = { ...show(Home, "Desktop", cases.HomeAsManager), name: "Home · as a manager" };
export const HomeAsFrontDesk = { ...show(Home, "FrontDesk", cases.HomeAsFrontDesk), name: "Home · as front desk" };
export const HomeAsTechnician = { ...show(Home, "Technician", cases.HomeAsTechnician), name: "Home · as a technician" };
export const OrdersTechnicianCannotOpen = { ...show(Orders, "AsTechnician", cases.OrdersTechnicianCannotOpen), name: "Orders · a technician cannot open it" };
export const ReviewQueueTechnicianCannotOpen = {
    ...show(Flags, "AsTechnician", cases.ReviewQueueTechnicianCannotOpen),
    name: "Review queue · a technician cannot open it",
};
export const ActivityLogTechnicianCannotOpen = {
    ...show(Activity, "AsTechnician", cases.ActivityLogTechnicianCannotOpen),
    name: "Activity log · a technician cannot open it",
};
export const OrdersCostsHiddenFromFrontDesk = {
    ...show(Orders, "AsFrontDesk", cases.OrdersCostsHiddenFromFrontDesk),
    name: "Orders · costs hidden from front desk",
};
export const ItemReadOnlyForTechnician = {
    ...show(ItemDetail, "AsTechnician", cases.ItemReadOnlyForTechnician),
    name: "Item detail · read only for a technician",
};
export const TeamReadOnlyForManager = { ...show(Team, "AsManager", cases.TeamReadOnlyForManager), name: "Team · read only for a manager" };
export const MoreSettingsNotOffered = { ...show(More, "Technician", cases.MoreSettingsNotOffered), name: "More · Settings not offered to a technician" };
