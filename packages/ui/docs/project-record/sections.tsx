import type { ReactNode } from "react";
import { DocLink, DocTable, StatusTag, docs } from "../components";
import type { Status } from "../components";
import { STATUS_ROWS } from "../status";
import type { StatusRow } from "../status";

const more = (row: StatusRow): ReactNode => (row.more ? <DocLink href={docs(row.more)}>Read more</DocLink> : null);

/** One table per area of the status board. */
export const StatusTable = ({ area }: { area: StatusRow["area"] }) => (
    <DocTable
        columns={["What", "Status", "Where it stands", ""]}
        rows={STATUS_ROWS.filter((row) => row.area === area).map((row) => [row.item, <StatusTag key="s" status={row.status} />, row.note, more(row)])}
    />
);

/** How many rows hold each status, for the line at the top of the board. */
export const StatusCounts = () => {
    const order: Status[] = ["live", "in-review", "waiting-on-meraki", "not-connected", "planned"];
    return (
        <p className="sb-unstyled my-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-secondary">
            {order.map((status) => (
                <span key={status} className="flex items-center gap-1.5">
                    <StatusTag status={status} />
                    <span className="tabular-nums">{STATUS_ROWS.filter((row) => row.status === status).length}</span>
                </span>
            ))}
        </p>
    );
};

/** Only what Meraki has to decide or supply, for the Overview page. */
export const WaitingOnMeraki = () => (
    <DocTable
        columns={["Needed from Meraki", "Why it matters"]}
        rows={STATUS_ROWS.filter((row) => row.status === "waiting-on-meraki").map((row) => [row.item, row.note])}
    />
);
