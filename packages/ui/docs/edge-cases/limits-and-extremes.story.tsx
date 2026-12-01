import type { Meta } from "@storybook/nextjs-vite";
import * as OrderEmailDraft from "@/components/meraki/order-email-draft.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as OrderDetail from "@/screens/order-detail/order-detail-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { LIMITS } from "./cases";
import { show } from "./edge";

/** The longest, the most and the least: names, lists, pages, orders and quantities at their ends. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/Limits & extremes", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = LIMITS;

export const ItemVeryLongName = { ...show(ItemDetail, "LongName", cases.ItemVeryLongName), name: "Item detail · a very long name" };
export const StockWholePolishWall = { ...show(Stock, "PolishEveryLine", cases.StockWholePolishWall), name: "Stock · the 1,583-colour polish wall" };
export const StockPagePastTheEnd = { ...show(Stock, "PagePastTheEnd", cases.StockPagePastTheEnd), name: "Stock · a page number past the last page" };
export const StockTenRowsPerPage = { ...show(Stock, "TenPerPage", cases.StockTenRowsPerPage), name: "Stock · 10 rows a page" };
export const StockHundredRowsPerPage = { ...show(Stock, "HundredPerPage", cases.StockHundredRowsPerPage), name: "Stock · 100 rows a page" };
export const OrderWithManyLines = { ...show(OrderDetail, "PartiallyReceived", cases.OrderWithManyLines), name: "Order detail · an order with 64 lines" };
export const OrderEmailTooLong = {
    ...show(OrderEmailDraft, "TooLongForMailApp", cases.OrderEmailTooLong),
    name: "Order email · 64 lines, too long for the mail app",
};
export const StockZeroOnHand = { ...show(Stock, "OutOfStock", cases.StockZeroOnHand), name: "Stock · zero on hand" };
export const ItemOverstocked = { ...show(ItemDetail, "PolishItem", cases.ItemOverstocked), name: "Item detail · more on hand than par" };
export const StockEveryRowSelected = { ...show(Stock, "EverythingSelected", cases.StockEveryRowSelected), name: "Stock · 145 rows selected" };
