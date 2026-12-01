import type { Meta } from "@storybook/nextjs-vite";
import * as CountReview from "@/screens/count-review/count-review-screen.story";
import * as FlagDetail from "@/screens/flag-detail/flag-detail-screen.story";
import * as Flags from "@/screens/flags/flags-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as OrderDetail from "@/screens/order-detail/order-detail-screen.story";
import * as OrderNew from "@/screens/order-new/order-new-screen.story";
import * as Receive from "@/screens/receive/receive-screen.story";
import * as Team from "@/screens/settings-team/settings-team-screen.story";
import { SAFEGUARDS } from "./cases";
import { show } from "./edge";

/** Where the app slows a person down or stops them, so a mistake or a conflict of interest is caught. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/Safeguards", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = SAFEGUARDS;

export const DismissingHighSeverityFlags = {
    ...show(Flags, "DismissHighSeverity", cases.DismissingHighSeverityFlags),
    name: "Review queue · dismissing flags when some are high severity",
};
export const FlagAboutYourOwnEntry = { ...show(FlagDetail, "Reviewing", cases.FlagAboutYourOwnEntry), name: "Flag detail · a flag about your own entry" };
export const PinBeforeClosingFlag = {
    ...show(FlagDetail, "PinBeforeClosing", cases.PinBeforeClosingFlag),
    name: "Flag detail · PIN asked before closing a high-severity flag",
};
export const OrderPickerLockedToVendor = {
    ...show(OrderDetail, "AddingItems", cases.OrderPickerLockedToVendor),
    name: "Order detail · product picker locked to the order's vendor",
};
export const OrderYouCannotApprove = {
    ...show(OrderDetail, "Desktop", cases.OrderYouCannotApprove),
    name: "Order detail · an order you created that you cannot approve",
};
export const DeliveryYouCannotReceive = {
    ...show(Receive, "BlockedSameUser", cases.DeliveryYouCannotReceive),
    name: "Receive delivery · an order you placed that you cannot receive",
};
export const CountYouCannotApprove = {
    ...show(CountReview, "OwnCount", cases.CountYouCannotApprove),
    name: "Count review · a count you made that you cannot approve",
};
export const ReasonRequiredOnQuantityChange = {
    ...show(ItemDetail, "Adjusting", cases.ReasonRequiredOnQuantityChange),
    name: "Item detail · a reason required on a quantity change",
};
export const ItemUnsavedChanges = { ...show(ItemDetail, "Unsaved", cases.ItemUnsavedChanges), name: "Item detail · unsaved changes" };
export const OrderUnusuallyLargeQuantity = {
    ...show(OrderNew, "UnusualQuantity", cases.OrderUnusuallyLargeQuantity),
    name: "New order · an unusually large quantity",
};
export const ConfirmBeforeMakingAdmin = {
    ...show(Team, "MakeAdminConfirm", cases.ConfirmBeforeMakingAdmin),
    name: "Team · confirming before someone becomes an admin",
};
