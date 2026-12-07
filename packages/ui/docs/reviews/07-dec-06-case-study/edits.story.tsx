import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as CommandMenu from "@/components/meraki/command-menu.story";
import * as CycleMix from "@/components/meraki/cycle-mix-chart.story";
import * as Sparkline from "@/components/meraki/forecast-sparkline.story";
import * as PickList from "@/components/meraki/pick-list.story";
import * as Insights from "@/screens/insights/insights-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import * as TaskDetail from "@/screens/task-detail/task-detail-screen.story";
import { reshow } from "../../components";

/**
 * This round wrote pages, not screens. What changed on the screens is spelling: these are the
 * five stories renamed with the word they show, and three where the wording a person reads changed.
 */
const meta: Meta = { title: "Project record/Dec 6 · Case study/Edits", parameters: { layout: "fullscreen" } };
export default meta;

// Renamed: "Colours" became "Colors". The old addresses redirect.
export const InsightsColors: StoryObj = { ...reshow(Insights, "Colors"), name: "Insights · the Colors tab" };
export const InsightsColorsPhone: StoryObj = { ...reshow(Insights, "ColorsMobile"), name: "Insights · the Colors tab on a phone" };
export const ColorFamilies: StoryObj = { ...reshow(CycleMix, "ColorFamilies"), name: "Cycle mix chart · color families" };
export const PolishColor: StoryObj = { ...reshow(Sparkline, "PolishColor"), name: "Forecast sparkline · a polish color" };
export const ColorCode: StoryObj = { ...reshow(CommandMenu, "ColorCode"), name: "Command menu · a color code" };

// Wording a person reads.
export const PolishWall: StoryObj = { ...reshow(Stock, "Polish"), name: "Stock list · “Polish colors”" };
export const PickListCart: StoryObj = { ...reshow(PickList, "Costco"), name: "Pick list · “check” and “cart”" };
export const PickupRun: StoryObj = { ...reshow(TaskDetail, "Mobile"), name: "Pickup run · “check each line”" };
