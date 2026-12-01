import type { Meta } from "@storybook/nextjs-vite";
import * as CollectionDetail from "@/screens/collection-detail/collection-detail-screen.story";
import * as Flags from "@/screens/flags/flags-screen.story";
import * as Home from "@/screens/home/home-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as Notifications from "@/screens/notifications/notifications-screen.story";
import * as Orders from "@/screens/orders/orders-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import * as Tasks from "@/screens/tasks/tasks-screen.story";
import { EMPTY } from "./cases";
import { show } from "./edge";

/** Nothing to show yet, nothing that matches, or a link to something that is not there. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/Empty & first use", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = EMPTY;

export const StockNothingMatches = { ...show(Stock, "NoMatches", cases.StockNothingMatches), name: "Stock · nothing matches the search" };
export const OrdersNothingMatches = { ...show(Orders, "NoMatches", cases.OrdersNothingMatches), name: "Orders · search and filter match nothing" };
export const ReviewQueueNoFlags = { ...show(Flags, "Empty", cases.ReviewQueueNoFlags), name: "Review queue · no flags at all" };
export const CollectionNothingInIt = {
    ...show(CollectionDetail, "Empty", cases.CollectionNothingInIt),
    name: "Collection detail · a collection with nothing in it",
};
export const StockNoPolishAtNewburyport = {
    ...show(Stock, "PolishNewburyport", cases.StockNoPolishAtNewburyport),
    name: "Stock · no polish recorded at Newburyport",
};
export const TasksNothingAssigned = { ...show(Tasks, "Empty", cases.TasksNothingAssigned), name: "Tasks · nothing assigned to you" };
export const NotificationsNothingYet = { ...show(Notifications, "Empty", cases.NotificationsNothingYet), name: "Notifications · nothing in the inbox" };
export const HomeNothingToDo = { ...show(Home, "NothingToDo", cases.HomeNothingToDo), name: "Home · nothing to do today" };
export const ItemDoesNotExist = { ...show(ItemDetail, "NotFound", cases.ItemDoesNotExist), name: "Item detail · an item that does not exist" };
export const CollectionDoesNotExist = {
    ...show(CollectionDetail, "NotFound", cases.CollectionDoesNotExist),
    name: "Collection detail · a collection that does not exist",
};
