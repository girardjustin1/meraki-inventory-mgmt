import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { userEvent, within } from "storybook/test";
import { stockRows, userById } from "@/data/inventory";
import { StockScreen } from "./stock-screen";

const meta: Meta<typeof StockScreen> = {
    title: "Screens/Inventory/Stock list",
    id: "screens-stock-stock-list",
    component: StockScreen,
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof StockScreen>;

const mobile = { viewport: { value: "mobile", isRotated: false } };

/** A few of the most urgent supplies at Lynnfield, from three vendors. */
const SOME = [
    "sup-chrome-base",
    "sup-clear-trash-bag-rolls-5-gallon",
    "sup-cuticle-oil",
    "sup-nugenesis-activator-liquid-3-blue-bottle",
    "sup-berkley-jensen-toilet-paper-ultra-soft",
];

/** Supplies table, most urgent first. One line per row; the on hand number is a button. */
export const Desktop: Story = {};

/** Compact cards with the same click-to-edit quantity, and filters behind one button. */
export const Mobile: Story = { globals: mobile };

/** The polish wall as swatches. Faded swatches are out of stock. */
export const Polish: Story = { args: { initialTab: "polish" } };

/** The wall filtered to one finish: gel bottles only, each count editable in place. */
export const PolishGel: Story = { args: { initialTab: "polish", initialFinish: "gel" } };

/** Page 3 of the OPI wall at 25 colours a page: the address is /stock?tab=polish&page=3&per=25. */
export const PolishPageThree: Story = { args: { initialTab: "polish", initialPage: 3, initialPageSize: 25 } };

/** Ten supplies a page, on the second page. */
export const TenPerPage: Story = { args: { initialPage: 2, initialPageSize: 10 } };

/** Gel-X tips as a shape and length by size matrix, with gaps marked. */
export const Tips: Story = { args: { initialTab: "tips" } };

/** The list a manager orders from: low items that need reordering. */
export const LowStockOnly: Story = { args: { initialStatus: "low", initialReorderOnly: true } };

/** Newburyport, as its manager: sample stock, forecasts borrowed from Lynnfield. */
export const Newburyport: Story = { args: { location: "newburyport", user: userById("u-mgr-nbp") } };

/** Rows selected: the bulk bar takes the place of the column headers. */
export const Selected: Story = { args: { initialSelected: SOME } };

/** The spreadsheet-style grid, opened from "Edit quantities" in the bulk bar. */
export const BulkEditing: Story = { args: { initialSelected: SOME, initialBulkEditing: true } };

/** The quantity editor open on one row: adjust by or new quantity, a reason, and a note for bigger changes. */
export const EditingQuantity: Story = { args: { editingItemId: "sup-nugenesis-base-gel-2-pink-bottle" } };

/** The columns popover. Area, vendor, value and the rest are off until ticked. */
export const ColumnsOpen: Story = { args: { initialColumnsOpen: true } };

/** A technician sees plain numbers and can still select rows to export or print labels. */
export const AsTechnician: Story = { args: { user: userById("u-tech-1") } };

/** Selection on a phone: the bulk bar docks above the tab bar. */
export const MobileSelected: Story = { args: { initialSelected: SOME.slice(0, 3) }, globals: mobile };

/** A search that matches no supply: the empty state says so and one button clears the search and filters. */
export const NoMatches: Story = { args: { initialQuery: "lash glue" } };

/** The Out view: the four supplies with nothing on the shelf at Lynnfield. */
export const OutOfStock: Story = { args: { initialStatus: "out" } };

/** The No par view: supplies with no par level set, so there is nothing to measure low or overstocked against. */
export const NoPar: Story = { args: { initialStatus: "unknown" } };

/** A hundred supplies a page, the most the list shows at once. */
export const HundredPerPage: Story = { args: { initialPageSize: 100 } };

/** A link to page 99 of a three-page list (`?page=99`): the list opens on its last page instead. */
export const PagePastTheEnd: Story = { args: { initialPage: 99 } };

/** The whole polish wall, every line together: 1,583 colours, 50 to a page. The tab opens on OPI unless a link says otherwise (`?line=all`). */
export const PolishEveryLine: Story = { args: { initialTab: "polish", initialLine: "all" } };

/** Every supply at Lynnfield selected, 145 rows across three pages: the bulk bar counts them all. */
export const EverythingSelected: Story = { args: { initialSelected: stockRows("lynnfield", "supply").map((r) => r.item.id) } };

/** The polish tab at Newburyport, as its manager: no colour sheet is on file there, so the tab explains that and links to Lynnfield's wall. */
export const PolishNewburyport: Story = { args: { location: "newburyport", user: userById("u-mgr-nbp"), initialTab: "polish" } };

/**
 * After a bulk action: the list says what changed and offers Undo. The story opens "More" in the
 * bulk bar and picks "Pause reorder", the way a person would, so the notice is the real one.
 */
export const UndoAfterBulkAction: Story = {
    args: { initialSelected: SOME },
    play: async ({ canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        await userEvent.click(await page.findByRole("button", { name: "More actions for the selection" }));
        await userEvent.click(await page.findByRole("menuitem", { name: "Pause reorder" }));
    },
};
