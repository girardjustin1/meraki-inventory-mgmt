import type { Meta } from "@storybook/nextjs-vite";
import * as CountReview from "@/screens/count-review/count-review-screen.story";
import * as Insights from "@/screens/insights/insights-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { GAPS } from "./cases";
import { show } from "./edge";

/** Numbers that are samples, values that are missing, and things the records cannot say yet. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/Data gaps", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = GAPS;

export const StockSampleCountsAtNewburyport = {
    ...show(Stock, "Newburyport", cases.StockSampleCountsAtNewburyport),
    name: "Stock · sample counts at Newburyport",
};
export const InsightsSampleCosts = { ...show(Insights, "Profitability", cases.InsightsSampleCosts), name: "Insights · sample costs in the cost per service" };
export const StockItemsWithNoPar = { ...show(Stock, "NoPar", cases.StockItemsWithNoPar), name: "Stock · items with no par" };
export const ItemIncomingUnconfirmed = {
    ...show(ItemDetail, "WithUnconfirmed", cases.ItemIncomingUnconfirmed),
    name: "Item detail · incoming stock that is unconfirmed",
};
export const ItemNoPhoto = { ...show(ItemDetail, "NoPhoto", cases.ItemNoPhoto), name: "Item detail · a product with no photo" };
export const ItemPhotoHeldBack = { ...show(ItemDetail, "PhotoHeldBack", cases.ItemPhotoHeldBack), name: "Item detail · a photo match held back" };
export const ItemApproximateSwatch = {
    ...show(ItemDetail, "ApproximateSwatch", cases.ItemApproximateSwatch),
    name: "Item detail · an approximate swatch colour",
};
export const CountWithVariance = { ...show(CountReview, "Desktop", cases.CountWithVariance), name: "Count review · a count with variance" };
export const ItemNeverOrdered = { ...show(ItemDetail, "NoHistory", cases.ItemNeverOrdered), name: "Item detail · no order history to forecast from" };
export const InsightsTooLittleHistory = {
    ...show(Insights, "Seasonality", cases.InsightsTooLittleHistory),
    name: "Insights · too little history for seasonality",
};
