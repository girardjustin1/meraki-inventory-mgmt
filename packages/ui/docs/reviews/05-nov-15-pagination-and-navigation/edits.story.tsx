import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as AppShell from "@/components/meraki/app-shell.story";
import * as CommandMenu from "@/components/meraki/command-menu.story";
import * as ListPagination from "@/components/meraki/list-pagination.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { reshow } from "../../components";

/**
 * The stories this round added or changed, in the order of the summary page.
 * Each one is the original story shown again, as it is today.
 */
// The id is this file's address from before Dec 6, 2026, when Reviews became Project record: old links still open.
const meta: Meta = {
    title: "Project record/Nov 15 · Pagination & navigation/Edits",
    id: "reviews-nov-15-·-pagination-navigation-edits",
    parameters: { layout: "fullscreen" },
};
export default meta;

// Stock pagination.
export const StockTenPerPage: StoryObj = { ...reshow(Stock, "TenPerPage"), name: "Stock list · ten a page, on page two" };
export const StockPolishPageThree: StoryObj = { ...reshow(Stock, "PolishPageThree"), name: "Stock list · page three of the polish wall" };
export const StockPhone: StoryObj = { ...reshow(Stock, "Mobile"), name: "Stock list · pagination on a phone" };
export const PaginationOneLine: StoryObj = { ...reshow(ListPagination, "Default"), name: "List pagination · one line" };
export const PaginationManyPages: StoryObj = { ...reshow(ListPagination, "ManyPages"), name: "List pagination · deep into a long list" };
export const PaginationOnePage: StoryObj = { ...reshow(ListPagination, "OnePage"), name: "List pagination · everything fits on one page" };
export const PaginationPhone: StoryObj = { ...reshow(ListPagination, "Mobile"), name: "List pagination · stacked on a phone" };

// The search icon.
export const SearchIcon: StoryObj = { ...reshow(AppShell, "Desktop"), name: "App shell · a search icon beside the logo" };
export const SearchOpens: StoryObj = { ...reshow(CommandMenu, "Open"), name: "Command menu · what the icon opens" };
