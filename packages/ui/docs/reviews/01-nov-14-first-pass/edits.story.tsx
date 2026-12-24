import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as BarcodeScanner from "@/components/meraki/barcode-scanner.story";
import * as CommandMenu from "@/components/meraki/command-menu.story";
import * as NoteThread from "@/components/meraki/note-thread.story";
import * as Activity from "@/screens/activity/activity-screen.story";
import * as CountReview from "@/screens/count-review/count-review-screen.story";
import * as CountSession from "@/screens/count-session/count-session-screen.story";
import * as Counts from "@/screens/counts/counts-screen.story";
import * as Digest from "@/screens/digest/digest-screen.story";
import * as FlagDetail from "@/screens/flag-detail/flag-detail-screen.story";
import * as Flags from "@/screens/flags/flags-screen.story";
import * as Home from "@/screens/home/home-screen.story";
import * as Insights from "@/screens/insights/insights-screen.story";
import * as InviteAccept from "@/screens/invite-accept/invite-accept-screen.story";
import * as ItemDetail from "@/screens/item-detail/item-detail-screen.story";
import * as More from "@/screens/more/more-screen.story";
import * as Notifications from "@/screens/notifications/notifications-screen.story";
import * as OrderDetail from "@/screens/order-detail/order-detail-screen.story";
import * as OrderNew from "@/screens/order-new/order-new-screen.story";
import * as OrderSend from "@/screens/order-send/order-send-screen.story";
import * as Orders from "@/screens/orders/orders-screen.story";
import * as PinLock from "@/screens/pin-lock/pin-lock-screen.story";
import * as Receive from "@/screens/receive/receive-screen.story";
import * as Reports from "@/screens/reports/reports-screen.story";
import * as Scan from "@/screens/scan/scan-screen.story";
import * as Team from "@/screens/settings-team/settings-team-screen.story";
import * as Settings from "@/screens/settings/settings-screen.story";
import * as SignIn from "@/screens/sign-in/sign-in-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import * as PickupRun from "@/screens/task-detail/task-detail-screen.story";
import * as Tasks from "@/screens/tasks/tasks-screen.story";
import { reshow } from "../../components";

/**
 * The stories the first pass added, in the order of the summary page: the first 21 screens, then
 * what the same-day second round added. Each one is the original story shown again, as it is today.
 */
// The id is this file's address from before Dec 6, 2026, when Reviews became Project record: old links still open.
const meta: Meta = { title: "Project record/Nov 14 · First pass/Edits", id: "reviews-nov-14-·-first-pass-edits", parameters: { layout: "fullscreen" } };
export default meta;

// The three workbooks, imported.
export const StockSupplies: StoryObj = { ...reshow(Stock, "Desktop"), name: "Stock list · supplies imported from the workbooks" };
export const StockPolish: StoryObj = { ...reshow(Stock, "Polish"), name: "Stock list · the polish wall as swatches" };
export const StockTips: StoryObj = { ...reshow(Stock, "Tips"), name: "Stock list · Gel-X tips as a grid" };
export const ItemDetailFirst: StoryObj = { ...reshow(ItemDetail, "Desktop"), name: "Item detail · history, forecast and orders for one item" };
export const HomeFirst: StoryObj = { ...reshow(Home, "Desktop"), name: "Home · the first screen of the day" };
export const MoreFirst: StoryObj = { ...reshow(More, "Mobile"), name: "More · the rest of the menu on a phone" };

// Counting, ordering and receiving.
export const CountsFirst: StoryObj = { ...reshow(Counts, "Desktop"), name: "Counts · scheduled and finished counts" };
export const CountSessionFirst: StoryObj = { ...reshow(CountSession, "Mobile"), name: "Count session · counting at the shelf on a phone" };
export const CountReviewFirst: StoryObj = { ...reshow(CountReview, "Desktop"), name: "Count review · a second person approves a count" };
export const OrdersFirst: StoryObj = { ...reshow(Orders, "Desktop"), name: "Orders · the 2026 orders from the workbooks" };
export const OrderDetailFirst: StoryObj = { ...reshow(OrderDetail, "Desktop"), name: "Order detail · one order waiting for approval" };
export const NewOrderUnusualQuantity: StoryObj = { ...reshow(OrderNew, "UnusualQuantity"), name: "New order · a warning on an unusual quantity" };
export const ReceivePartial: StoryObj = { ...reshow(Receive, "PartialReceipt"), name: "Receive delivery · a partial receipt" };

// The flag, forecast and digest engines.
export const FlagsFirst: StoryObj = { ...reshow(Flags, "Desktop"), name: "Review queue · flags raised by the rules" };
export const FlagDetailCountVariance: StoryObj = { ...reshow(FlagDetail, "CountVariance"), name: "Flag detail · a count variance with its evidence" };
export const ActivityFirst: StoryObj = { ...reshow(Activity, "Desktop"), name: "Activity log · every stock movement" };
export const ReportsFirst: StoryObj = { ...reshow(Reports, "Desktop"), name: "Reports · vendors, variance and usage" };
export const DigestWeekly: StoryObj = { ...reshow(Digest, "Desktop"), name: "Digest · the weekly digest" };
export const DigestMonthly: StoryObj = { ...reshow(Digest, "Monthly"), name: "Digest · the monthly digest" };

// The barcode scanner.
export const ScanDemo: StoryObj = { ...reshow(Scan, "Mobile"), name: "Scan · the scanner with demo codes" };
export const ScanLiveCamera: StoryObj = { ...reshow(Scan, "LiveCamera"), name: "Scan · switched to the camera" };
export const ScannerPermissionDenied: StoryObj = { ...reshow(BarcodeScanner, "PermissionDenied"), name: "Barcode scanner · the camera was refused" };

// Sign-in, the PIN and settings: written, not connected.
export const SignInFirst: StoryObj = { ...reshow(SignIn, "Desktop"), name: "Sign in · written, not connected" };
export const PinLockFirst: StoryObj = { ...reshow(PinLock, "Mobile"), name: "PIN lock · the keypad" };
export const SettingsIntegrations: StoryObj = { ...reshow(Settings, "Integrations"), name: "Settings · the services that are not connected yet" };

// The same-day second round.
export const CommandMenuProductSearch: StoryObj = { ...reshow(CommandMenu, "ProductSearch"), name: "Command menu · searching for a product" };
export const TeamInvites: StoryObj = { ...reshow(Team, "Invites"), name: "Team · invites" };
export const TeamPermissions: StoryObj = { ...reshow(Team, "Permissions"), name: "Team · what Admin and User can do" };
export const AcceptInvite: StoryObj = { ...reshow(InviteAccept, "Desktop"), name: "Accept invite · opening an invite link" };
export const SendOrders: StoryObj = { ...reshow(OrderSend, "Desktop"), name: "Send orders · one way to send per vendor" };
export const SendOrdersEmailDraft: StoryObj = { ...reshow(OrderSend, "EmailDraft"), name: "Send orders · an email draft" };
export const SendOrdersPickList: StoryObj = { ...reshow(OrderSend, "PickList"), name: "Send orders · a pick list for a shop run" };
export const SendOrdersCartLink: StoryObj = { ...reshow(OrderSend, "CartLinkNotSetUp"), name: "Send orders · a cart link that is not set up" };
export const OrderDetailSendByEmail: StoryObj = { ...reshow(OrderDetail, "SendByEmail"), name: "Order detail · sending from the order's own page" };
export const NotesWithMentions: StoryObj = { ...reshow(NoteThread, "WithNotes"), name: "Note thread · notes with mentions" };
export const NotificationsInbox: StoryObj = { ...reshow(Notifications, "Desktop"), name: "Notifications · the inbox" };
export const TasksList: StoryObj = { ...reshow(Tasks, "Desktop"), name: "Tasks · pickup runs and reviews to do" };
export const PickupRunPhone: StoryObj = { ...reshow(PickupRun, "Mobile"), name: "Pickup run · a shop run on a phone" };
export const InsightsTab: StoryObj = { ...reshow(Insights, "Desktop"), name: "Insights · the new tab" };
export const InsightsPlanning: StoryObj = { ...reshow(Insights, "Planning"), name: "Insights · the reorder calendar" };
export const ViewAsTechnician: StoryObj = { ...reshow(More, "Technician"), name: "More · the app seen as a technician" };
