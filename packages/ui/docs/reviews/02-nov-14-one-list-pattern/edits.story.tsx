import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as AppShell from "@/components/meraki/app-shell.story";
import * as DataTableToolbar from "@/components/meraki/data-table-toolbar.story";
import * as NumberStrip from "@/components/meraki/number-strip.story";
import * as Activity from "@/screens/activity/activity-screen.story";
import * as CollectionDetail from "@/screens/collection-detail/collection-detail-screen.story";
import * as Collections from "@/screens/collections/collections-screen.story";
import * as Counts from "@/screens/counts/counts-screen.story";
import * as Flags from "@/screens/flags/flags-screen.story";
import * as Home from "@/screens/home/home-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as More from "@/screens/more/more-screen.story";
import * as OrderDetail from "@/screens/order-detail/order-detail-screen.story";
import * as Orders from "@/screens/orders/orders-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { reshow } from "../../components";

/**
 * The stories the third round of Nov 14 added or changed, in the order of the summary page.
 * Each one is the original story shown again, as it is today.
 */
// The id is this file's address from before Dec 6, 2026, when Reviews became Project record: old links still open.
const meta: Meta = {
    title: "Project record/Nov 14 · One list pattern/Edits",
    id: "reviews-nov-14-·-one-list-pattern-edits",
    parameters: { layout: "fullscreen" },
};
export default meta;

// Navigation and Home.
export const NavigationGrouped: StoryObj = { ...reshow(AppShell, "Desktop"), name: "App shell · navigation grouped by job" };
export const MoreGrouped: StoryObj = { ...reshow(More, "Mobile"), name: "More · the same groups on a phone" };
export const HomeSlim: StoryObj = { ...reshow(Home, "Desktop"), name: "Home · three numbers and today's work" };
export const HomeNothingToDo: StoryObj = { ...reshow(Home, "NothingToDo"), name: "Home · a day with nothing to do" };
export const HomeNumbers: StoryObj = { ...reshow(NumberStrip, "Default"), name: "Number strip · the three linked numbers" };

// Item and order pages: a main column and a right rail.
export const ItemPage: StoryObj = { ...reshow(ItemDetail, "Desktop"), name: "Item detail · main column and right rail" };
export const ItemUnsaved: StoryObj = { ...reshow(ItemDetail, "Unsaved"), name: "Item detail · one save bar for the page" };
export const OrderPage: StoryObj = { ...reshow(OrderDetail, "Draft"), name: "Order detail · one-line rows and a timeline" };
export const OrderAddingItems: StoryObj = { ...reshow(OrderDetail, "AddingItems"), name: "Order detail · the picker locked to the order's vendor" };

// One toolbar and one-line rows on every list.
export const SharedToolbar: StoryObj = { ...reshow(DataTableToolbar, "Default"), name: "Data table toolbar · the bar every list shares" };
export const StockList: StoryObj = { ...reshow(Stock, "Desktop"), name: "Stock list · one toolbar, one line per row" };
export const OrdersList: StoryObj = { ...reshow(Orders, "Desktop"), name: "Orders · on the list pattern" };
export const CountsList: StoryObj = { ...reshow(Counts, "Desktop"), name: "Counts · on the list pattern" };
export const FlagsList: StoryObj = { ...reshow(Flags, "Desktop"), name: "Review queue · on the list pattern" };
export const ActivityList: StoryObj = { ...reshow(Activity, "Desktop"), name: "Activity log · a table with day headings" };
export const StockPhone: StoryObj = { ...reshow(Stock, "Mobile"), name: "Stock list · compact cards on a phone" };

// Quantities edited in place.
export const StockEditingQuantity: StoryObj = { ...reshow(Stock, "EditingQuantity"), name: "Stock list · a quantity edited in place" };
export const StockBulkEditing: StoryObj = { ...reshow(Stock, "BulkEditing"), name: "Stock list · several quantities in a grid" };

// Batch actions.
export const StockSelected: StoryObj = { ...reshow(Stock, "Selected"), name: "Stock list · batch actions" };
export const StockSelectedPhone: StoryObj = { ...reshow(Stock, "MobileSelected"), name: "Stock list · batch actions on a phone" };
export const OrdersSelected: StoryObj = { ...reshow(Orders, "Selected"), name: "Orders · batch actions" };
export const CountsSelected: StoryObj = { ...reshow(Counts, "Selected"), name: "Counts · batch actions" };
export const FlagsSelected: StoryObj = { ...reshow(Flags, "Selected"), name: "Review queue · batch actions" };
export const FlagsDismissHighSeverity: StoryObj = {
    ...reshow(Flags, "DismissHighSeverity"),
    name: "Review queue · high-severity flags stay unless a box is checked",
};
export const FlagsResolveSelected: StoryObj = { ...reshow(Flags, "ResolveSelected"), name: "Review queue · resolving several flags at once" };

// Polish finishes as variants.
export const PolishFinishes: StoryObj = { ...reshow(ItemDetail, "PolishItem"), name: "Item detail · Regular, Gel and Dip as variants" };
export const PolishAdjustingFinish: StoryObj = { ...reshow(ItemDetail, "PolishVariantAdjusting"), name: "Item detail · adjusting one finish" };
export const PolishWallGel: StoryObj = { ...reshow(Stock, "PolishGel"), name: "Stock list · the polish wall filtered to gel" };

// Collections.
export const CollectionsList: StoryObj = { ...reshow(Collections, "Desktop"), name: "Collections · the list" };
export const CollectionPage: StoryObj = { ...reshow(CollectionDetail, "Desktop"), name: "Collection detail · one collection" };
export const CollectionRules: StoryObj = { ...reshow(CollectionDetail, "EditingRules"), name: "Collection detail · the rules editor" };
