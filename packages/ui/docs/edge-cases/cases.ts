/**
 * Every edge case shown in Storybook: its name in the sidebar and one sentence on what should happen.
 *
 * The story files under this folder and the Edge cases overview page both read this file, so the
 * sentence under a story and the sentence in the table are the same words.
 *
 * Each key is the story's export name in its group's story file. A story's `name` has to be written
 * out in the story file as well (Storybook reads it without running the code); `show()` in
 * `edge.tsx` stops the story with a clear message if the two ever differ.
 */

export interface EdgeCase {
    /** "Screen · situation", as it reads in the sidebar. */
    name: string;
    /** What should happen, in one plain sentence. */
    expect: string;
}

export interface EdgeGroup<K extends string = string> {
    /** The folder under Edge cases. */
    title: string;
    /** What kind of situation the group holds. */
    summary: string;
    cases: Record<K, EdgeCase>;
}

const group = <K extends string>(title: string, summary: string, cases: Record<K, EdgeCase>): EdgeGroup<K> => ({ title, summary, cases });

export const EMPTY = group("Empty & first use", "Nothing to show yet, nothing that matches, or a link to something that is not there.", {
    StockNothingMatches: {
        name: "Stock · nothing matches the search",
        expect: "The list says no supplies match and gives one button that clears the search and the filters.",
    },
    OrdersNothingMatches: {
        name: "Orders · search and filter match nothing",
        expect: "The list says no orders match, keeps the filter in view, and gives one button that clears the search and the filters.",
    },
    ReviewQueueNoFlags: {
        name: "Review queue · no flags at all",
        expect: "The queue says nothing is waiting for review and explains what would raise a new flag.",
    },
    CollectionNothingInIt: {
        name: "Collection detail · a collection with nothing in it",
        expect: "The page offers the two ways to fill it: add items by hand, or add a rule that chooses them.",
    },
    StockNoPolishAtNewburyport: {
        name: "Stock · no polish recorded at Newburyport",
        expect: "The polish tab says no colour sheet is on file for Newburyport, says when colours will appear, and links to Lynnfield's wall.",
    },
    TasksNothingAssigned: {
        name: "Tasks · nothing assigned to you",
        expect: "Every tab reads zero and the page says what will be listed here once someone asks for something.",
    },
    NotificationsNothingYet: {
        name: "Notifications · nothing in the inbox",
        expect: "The inbox says there are no notifications yet and what will bring the first one in.",
    },
    HomeNothingToDo: {
        name: "Home · nothing to do today",
        expect: "The three numbers read zero and each list says in words that nothing needs attention.",
    },
    ItemDoesNotExist: {
        name: "Item detail · an item that does not exist",
        expect: "The page says the item is not in the catalogue and gives the way back to stock.",
    },
    CollectionDoesNotExist: {
        name: "Collection detail · a collection that does not exist",
        expect: "The page says the collection does not exist, that it may have been deleted or the link is wrong, and gives the way back.",
    },
});

export const ROLES = group("Roles & permissions", "The same screen for different people, and what a role cannot open, change or see.", {
    HomeAsOwner: {
        name: "Home · as the owner",
        expect: "The owner sees both locations side by side and finds orders to approve in today's list.",
    },
    HomeAsManager: {
        name: "Home · as a manager",
        expect: "A manager sees one location: what to reorder, review and receive, then today's list.",
    },
    HomeAsFrontDesk: {
        name: "Home · as front desk",
        expect: "Front desk gets a large Scan button and their own tasks first, with no flags and no costs.",
    },
    HomeAsTechnician: {
        name: "Home · as a technician",
        expect: "A technician sees Scan, their own count and pickup run, and what is running low, and nothing else.",
    },
    OrdersTechnicianCannotOpen: {
        name: "Orders · a technician cannot open it",
        expect: "The page says orders are not part of this role, that an admin can change that, and gives a button to stock.",
    },
    ReviewQueueTechnicianCannotOpen: {
        name: "Review queue · a technician cannot open it",
        expect: "The page says flags are reviewed by managers and owners, and to tell a manager if something looks wrong.",
    },
    ActivityLogTechnicianCannotOpen: {
        name: "Activity log · a technician cannot open it",
        expect: "The page says the log is for managers and owners, and that the technician's own work is still recorded on it.",
    },
    OrdersCostsHiddenFromFrontDesk: {
        name: "Orders · costs hidden from front desk",
        expect: "Front desk sees every order with no Total column, and the only thing they can do with a selection is export it.",
    },
    ItemReadOnlyForTechnician: {
        name: "Item detail · read only for a technician",
        expect: "A technician reads the page with no unit cost, no way to adjust a quantity and no settings to edit.",
    },
    TeamReadOnlyForManager: {
        name: "Team · read only for a manager",
        expect: "A manager who is not an admin sees their own location's teammates as a plain list and is told who to ask for changes.",
    },
    MoreSettingsNotOffered: {
        name: "More · Settings not offered to a technician",
        expect: "The menu lists Team to read and leaves Settings out for someone who is not an admin.",
    },
});

export const GAPS = group("Data gaps", "Numbers that are samples, values that are missing, and things the records cannot say yet.", {
    StockSampleCountsAtNewburyport: {
        name: "Stock · sample counts at Newburyport",
        expect: "Every on-hand number at Newburyport is a sample value, so each carries a small amber dot and the page links to what is real.",
    },
    InsightsSampleCosts: {
        name: "Insights · sample costs in the cost per service",
        expect: "A notice at the top says the recipes and costs are placeholders and names the two things real answers still need.",
    },
    StockItemsWithNoPar: {
        name: "Stock · items with no par",
        expect: 'An item with no par level reads "No par set" where its status would be, shows a dash for par, and is gathered in its own view.',
    },
    ItemIncomingUnconfirmed: {
        name: "Item detail · incoming stock that is unconfirmed",
        expect: 'An old order line that was never marked received shows as "unconfirmed" and is left out of the incoming number.',
    },
    ItemNoPhoto: {
        name: "Item detail · a product with no photo",
        expect: "A plain package icon stands in for the photo and nothing else on the page changes.",
    },
    ItemPhotoHeldBack: {
        name: "Item detail · a photo match held back",
        expect: "A photo the search was not sure of is not shown, so the item keeps the package icon until a person checks the match.",
    },
    ItemApproximateSwatch: {
        name: "Item detail · an approximate swatch colour",
        expect: "When a swatch was estimated and not measured, the line under the name says the swatch colour is approximate.",
    },
    CountWithVariance: {
        name: "Count review · a count with variance",
        expect: "The lines that differ from what was expected come first with the size of the gap, and each needs a decision: accept or recount.",
    },
    ItemNeverOrdered: {
        name: "Item detail · no order history to forecast from",
        expect: "The forecast card says there is no usage to project yet and works from the par level until there is.",
    },
    InsightsTooLittleHistory: {
        name: "Insights · too little history for seasonality",
        expect: "The tab says seasonality cannot be measured yet, shows which months have order data, and gives no seasonal number.",
    },
});

export const LIMITS = group("Limits & extremes", "The longest, the most and the least: names, lists, pages, orders and quantities at their ends.", {
    ItemVeryLongName: {
        name: "Item detail · a very long name",
        expect: "The longest name in the catalogue, 50 characters, shows in full in the title and the cards, and the buttons stay where they are.",
    },
    StockWholePolishWall: {
        name: "Stock · the 1,583-colour polish wall",
        expect: "All 1,583 colours from every line show as swatches, 50 to a page, with out-of-stock colours faded.",
    },
    StockPagePastTheEnd: {
        name: "Stock · a page number past the last page",
        expect: "A link to page 99 of a three-page list opens the last page, not an empty one.",
    },
    StockTenRowsPerPage: {
        name: "Stock · 10 rows a page",
        expect: "At the smallest page size the list shows ten supplies at a time, here the second ten of 145.",
    },
    StockHundredRowsPerPage: {
        name: "Stock · 100 rows a page",
        expect: "At the largest page size the list shows a hundred supplies on one page and the last 45 on a second.",
    },
    OrderWithManyLines: {
        name: "Order detail · an order with 64 lines",
        expect: 'The table shows the first 50 rows with a button for the rest, and lines that match nothing in the catalogue are marked "Not in catalogue".',
    },
    OrderEmailTooLong: {
        name: "Order email · 64 lines, too long for the mail app",
        expect: "The page says the order is too long to hand to a mail app as a link, and to copy the subject and message in its place.",
    },
    StockZeroOnHand: {
        name: "Stock · zero on hand",
        expect: 'A supply with nothing on the shelf reads "Out of stock", 0 on hand and "No cover", and is gathered in the Out view.',
    },
    ItemOverstocked: {
        name: "Item detail · more on hand than par",
        expect: 'A colour holding more bottles than its par level is marked "Overstocked" beside its name.',
    },
    StockEveryRowSelected: {
        name: "Stock · 145 rows selected",
        expect: "With every supply selected, across three pages, the bulk bar counts all 145 and offers the same actions.",
    },
});

export const SAFEGUARDS = group("Safeguards", "Where the app slows a person down or stops them, so a mistake or a conflict of interest is caught.", {
    DismissingHighSeverityFlags: {
        name: "Review queue · dismissing flags when some are high severity",
        expect: "The high-severity flags are named and stay in the queue unless a box is ticked, so only the others are dismissed.",
    },
    FlagAboutYourOwnEntry: {
        name: "Flag detail · a flag about your own entry",
        expect: "The person whose login is on the record can add a note but cannot close the flag: another manager or the owner has to.",
    },
    PinBeforeClosingFlag: {
        name: "Flag detail · PIN asked before closing a high-severity flag",
        expect: "After the outcome and the note, a high-severity flag asks for the reviewer's PIN, so the record shows who made the call.",
    },
    OrderPickerLockedToVendor: {
        name: "Order detail · product picker locked to the order's vendor",
        expect: "The picker lists only that vendor's products, and items already on the order are marked and cannot be added twice.",
    },
    OrderYouCannotApprove: {
        name: "Order detail · an order you created that you cannot approve",
        expect: "The page says the order is waiting for an admin, and that the person who created an order cannot approve it.",
    },
    DeliveryYouCannotReceive: {
        name: "Receive delivery · an order you placed that you cannot receive",
        expect: "The page is read only for the person who placed the order and names who can receive it.",
    },
    CountYouCannotApprove: {
        name: "Count review · a count you made that you cannot approve",
        expect: "The approve button is switched off and the page says a second person has to check the count, naming who can.",
    },
    ReasonRequiredOnQuantityChange: {
        name: "Item detail · a reason required on a quantity change",
        expect: "The adjustment cannot be saved until a reason is chosen, and a change of 3 or more also needs a note.",
    },
    ItemUnsavedChanges: {
        name: "Item detail · unsaved changes",
        expect: "A save bar counts the edits not saved yet, and moving to another item waits until they are saved or discarded.",
    },
    OrderUnusuallyLargeQuantity: {
        name: "New order · an unusually large quantity",
        expect: "A line far above the usual order warns before the order is created and asks for a reason if it is intended.",
    },
    ConfirmBeforeMakingAdmin: {
        name: "Team · confirming before someone becomes an admin",
        expect: "A dialog spells out what the person gains and what stays the same before the change is made.",
    },
});

export const ERRORS = group("Errors & recovery", "Something went wrong or was refused, and what the person is told to do next.", {
    InviteExpired: {
        name: "Accept invite · an expired link",
        expect: "The page says when the link stopped working and who to ask for a new one.",
    },
    InviteRevoked: {
        name: "Accept invite · a link an admin switched off",
        expect: "The page says the invite was cancelled, the usual reason why, and who to ask for a new one.",
    },
    InviteForAnotherAccount: {
        name: "Accept invite · an invite for another account",
        expect: "The page shows the account signed in and the account invited, and offers to switch to the right one.",
    },
    SignInNotInvited: {
        name: "Sign in · an account that was never invited",
        expect: "The page names the account that was used, says it has not been invited, and offers to try a different one.",
    },
    PinWrong: {
        name: "PIN lock · a wrong PIN",
        expect: "The keypad says the PIN did not match and how many tries are left.",
    },
    PinLockedOut: {
        name: "PIN lock · locked out after five wrong tries",
        expect: "The keypad stops taking digits and counts down the seconds until the next try.",
    },
    ScanUnknownBarcode: {
        name: "Scan · an unknown barcode",
        expect: "The screen says no product has this barcode and offers to link it to one.",
    },
    ScanCameraRefused: {
        name: "Scan · the camera refused",
        expect: "The screen explains how to turn camera access back on, and typing the code still works.",
    },
    ReceivedQuantityDoesNotMatch: {
        name: "Receive delivery · quantities that do not match the order",
        expect: "Short, over and wrong-type lines can still be saved: each says what differs, and an over-delivery raises a flag for a manager.",
    },
    StockUndoAfterBulkAction: {
        name: "Stock · Undo after a bulk action",
        expect: "After a change to several rows, a notice says what changed and for how many, with an Undo that puts them back.",
    },
});

export const PHONE = group("On a phone", "The same hard cases at 390 pixels wide, where there is the least room for them.", {
    PhoneStockSelection: {
        name: "Stock · rows selected with the bulk bar",
        expect: "The bulk bar docks above the tab bar with the count, the two main actions, and the rest behind one button.",
    },
    PhoneReviewQueueSelection: {
        name: "Review queue · rows selected with the bulk bar",
        expect: "The same bar docks above the tab bar, with what can be done to the selected flags.",
    },
    PhonePaginationStacked: {
        name: "Pagination · stacked",
        expect: "The range and its previous and next arrows take one row and the page size the row below, so both fit a narrow screen.",
    },
    PhoneOrderPickerAsSheet: {
        name: "Order detail · product picker as a sheet",
        expect: "The picker fills the screen as a sheet, still locked to the order's vendor, with its buttons fixed at the bottom.",
    },
    PhoneSaveBarAboveTabBar: {
        name: "Item detail · save bar above the tab bar",
        expect: "The save bar sits just above the tab bar, with the count of changes, Discard and Save within reach of a thumb.",
    },
    PhoneLongNameWrapping: {
        name: "Item detail · a long name wrapping",
        expect: "A 50-character name wraps onto two lines in the title and in the card, and nothing is cut off.",
    },
    PhoneInviteExpired: {
        name: "Accept invite · an expired link",
        expect: "The same message and next step as on a computer, in one column.",
    },
    PhoneQuantityEditorAsSheet: {
        name: "Quantity editor · as a bottom sheet",
        expect: "The editor comes up from the bottom of the screen in place of a small popover, with the same reason and note fields.",
    },
});

/** The seven groups, in sidebar order. */
export const GROUPS: EdgeGroup[] = [EMPTY, ROLES, GAPS, LIMITS, SAFEGUARDS, ERRORS, PHONE];

/** Situations that have no story yet, and why. */
export const NOT_SHOWN: { situation: string; why: string }[] = [
    {
        situation: "An order, flag, count or task that does not exist",
        why: 'Only items and collections have a "not found" page. A link to a missing order, flag, count or task opens a default record in its place, which should be fixed in the screens before it is shown here.',
    },
    {
        situation: "Settings as someone who is not an admin",
        why: "The Settings screen does not take a person, so it cannot be shown for a role. The More menu story shows that Settings is not offered.",
    },
    {
        situation: "A held-back photo that says it is held back",
        why: "The item shows the package icon, as in the story, but nothing on the page says a photo is waiting for a person to check.",
    },
    {
        situation: "Overstocked supplies in the stock list",
        why: "No supply in the sample data is over its par level, so the Overstocked filter returns nothing. An overstocked polish colour is shown on its own page.",
    },
    {
        situation: "A save that fails, a slow load, or no connection",
        why: "The prototype keeps everything in the browser, so these states do not exist yet. They need to be designed when the app is connected.",
    },
    {
        situation: "A wrong PIN when closing a flag",
        why: "The prototype accepts any four digits at that step. The wrong PIN and locked-out states are shown on the PIN lock screen.",
    },
];
