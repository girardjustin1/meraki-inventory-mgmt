import type { Meta } from "@storybook/nextjs-vite";
import * as ListPagination from "@/components/meraki/list-pagination.story";
import * as QuantityEditPopover from "@/components/meraki/quantity-edit-popover.story";
import * as Flags from "@/screens/flags/flags-screen.story";
import * as Invite from "@/screens/invite-accept/invite-accept-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as OrderDetail from "@/screens/order-detail/order-detail-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { PHONE } from "./cases";
import { show } from "./edge";

/** The same hard cases at 390 pixels wide, where there is the least room for them. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/On a phone", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = PHONE;

export const PhoneStockSelection = { ...show(Stock, "MobileSelected", cases.PhoneStockSelection), name: "Stock · rows selected with the bulk bar" };
export const PhoneReviewQueueSelection = {
    ...show(Flags, "MobileSelected", cases.PhoneReviewQueueSelection),
    name: "Review queue · rows selected with the bulk bar",
};
export const PhonePaginationStacked = { ...show(ListPagination, "Mobile", cases.PhonePaginationStacked), name: "Pagination · stacked" };
export const PhoneOrderPickerAsSheet = {
    ...show(OrderDetail, "AddingItemsMobile", cases.PhoneOrderPickerAsSheet),
    name: "Order detail · product picker as a sheet",
};
export const PhoneSaveBarAboveTabBar = {
    ...show(ItemDetail, "UnsavedMobile", cases.PhoneSaveBarAboveTabBar),
    name: "Item detail · save bar above the tab bar",
};
export const PhoneLongNameWrapping = { ...show(ItemDetail, "LongNameMobile", cases.PhoneLongNameWrapping), name: "Item detail · a long name wrapping" };
export const PhoneInviteExpired = { ...show(Invite, "ExpiredMobile", cases.PhoneInviteExpired), name: "Accept invite · an expired link" };
export const PhoneQuantityEditorAsSheet = {
    ...show(QuantityEditPopover, "BottomSheet", cases.PhoneQuantityEditorAsSheet),
    name: "Quantity editor · as a bottom sheet",
};
