import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as ProductPicker from "@/components/meraki/product-picker.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { reshow } from "../../components";

/**
 * The imagery pass changed data, not story files, so no story was added. These are the existing
 * stories where the new photos and swatch colours show. Each one is the original story shown again.
 */
const meta: Meta = { title: "Reviews/Nov 14 · Product imagery/Edits", parameters: { layout: "fullscreen" } };
export default meta;

export const PolishWall: StoryObj = { ...reshow(Stock, "Polish"), name: "Stock list · the brand's own swatch colours" };
export const PolishPage: StoryObj = { ...reshow(ItemDetail, "PolishItem"), name: "Item detail · the bottle photo with the swatch beside the title" };
export const DipPowderPage: StoryObj = { ...reshow(ItemDetail, "DipPowderItem"), name: "Item detail · a dip powder with its photo" };
export const SupplyList: StoryObj = { ...reshow(Stock, "Desktop"), name: "Stock list · supply photos in the table" };
export const SupplyPage: StoryObj = { ...reshow(ItemDetail, "Desktop"), name: "Item detail · a supply with its photo and barcode" };
// No story opens a tip box, and the tips grid shows no photos, so this is the item page story on a tip box.
const itemPage = reshow(ItemDetail, "Desktop");
export const TipBox: StoryObj = { ...itemPage, args: { ...itemPage.args, itemId: "apres-almond-long" }, name: "Item detail · a Gel-X tip box with its photo" };
export const Picker: StoryObj = { ...reshow(ProductPicker, "Default"), name: "Product picker · photos when adding items" };
