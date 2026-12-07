import type { Meta } from "@storybook/nextjs-vite";
import * as FlagDetail from "@/screens/flag-detail/flag-detail-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as OrderDetail from "@/screens/order-detail/order-detail-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { reshow } from "../../components";

/**
 * The stories this round added. No screen was redesigned: each of these shows an awkward situation
 * that had no story before, and each also appears under Edge cases with what should happen.
 */
// The id is this file's address from before Dec 6, 2026, when Reviews became Project record: old links still open.
const meta: Meta = {
    title: "Project record/Dec 1 · Storybook reorganized/Edits",
    id: "reviews-dec-1-·-storybook-reorganised-edits",
    parameters: { layout: "fullscreen" },
};
export default meta;

export const StockNothingMatches = { ...reshow(Stock, "NoMatches"), name: "Stock · nothing matches the search" };
export const StockOutOfStock = { ...reshow(Stock, "OutOfStock"), name: "Stock · only what is out of stock" };
export const StockNoPar = { ...reshow(Stock, "NoPar"), name: "Stock · supplies with no par level" };
export const StockHundredPerPage = { ...reshow(Stock, "HundredPerPage"), name: "Stock · 100 rows a page" };
export const StockPagePastTheEnd = { ...reshow(Stock, "PagePastTheEnd"), name: "Stock · a page number past the last page" };
export const StockPolishEveryLine = { ...reshow(Stock, "PolishEveryLine"), name: "Stock · all 1,583 polish colors" };
export const StockEverythingSelected = { ...reshow(Stock, "EverythingSelected"), name: "Stock · every supply selected" };
export const StockPolishNewburyport = { ...reshow(Stock, "PolishNewburyport"), name: "Stock · no polish recorded at Newburyport" };
export const StockUndoAfterBulkAction = { ...reshow(Stock, "UndoAfterBulkAction"), name: "Stock · Undo after a bulk action" };

export const ItemNotFound = { ...reshow(ItemDetail, "NotFound"), name: "Item · an item that does not exist" };
export const ItemNoPhoto = { ...reshow(ItemDetail, "NoPhoto"), name: "Item · no product photo" };
export const ItemPhotoHeldBack = { ...reshow(ItemDetail, "PhotoHeldBack"), name: "Item · a low-confidence photo held back" };
export const ItemApproximateSwatch = { ...reshow(ItemDetail, "ApproximateSwatch"), name: "Item · an approximate swatch color" };
export const ItemLongName = { ...reshow(ItemDetail, "LongName"), name: "Item · a very long name" };
export const ItemLongNameMobile = { ...reshow(ItemDetail, "LongNameMobile"), name: "Item · a very long name on a phone" };

export const OrderAddingItemsMobile = { ...reshow(OrderDetail, "AddingItemsMobile"), name: "Order · the product picker on a phone" };
export const FlagPinBeforeClosing = { ...reshow(FlagDetail, "PinBeforeClosing"), name: "Flag · the PIN asked before closing a high-severity flag" };
