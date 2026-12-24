import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

/**
 * Maps for the docs pages: a site map, flows in lanes, and how the app's objects relate.
 *
 * One small engine draws all of them. A map is a fixed-size canvas with boxes placed by x and y and
 * connectors drawn between them. Boxes are real HTML (so their text wraps and they can be links);
 * connectors are one SVG laid under them. Nothing is measured at run time, so a map looks the same
 * in a static build as it does locally.
 */

export type MapTone = "plain" | "brand" | "solid" | "quiet";

export interface MapNode {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    /** A second, smaller line. */
    sub?: string;
    href?: string;
    tone?: MapTone;
}

export interface MapEdge {
    from: string;
    to: string;
    label?: string;
    dashed?: boolean;
    /**
     * straight: border to border, for free layouts.
     * flow: out of the right side, into the left side, with one step when the rows differ.
     * org: out of the bottom, across, into the top (a parent above its children).
     * tree: down a trunk at the parent's left, then across into the child's left side.
     */
    route?: "straight" | "flow" | "org" | "tree";
    /** No arrowhead: a line that only shows belonging. */
    plain?: boolean;
}

export interface MapLane {
    label: string;
    y: number;
    h: number;
}

const TONES: Record<MapTone, string> = {
    plain: "bg-primary text-primary ring-secondary",
    brand: "bg-brand-50 text-brand-secondary ring-brand-200",
    solid: "bg-brand-700 text-white ring-brand-700",
    quiet: "bg-secondary text-secondary ring-secondary",
};

const center = (n: MapNode) => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });

/** Where the line from a box's center toward a point leaves the box. */
const edgeOfBox = (n: MapNode, toward: { x: number; y: number }) => {
    const c = center(n);
    const dx = toward.x - c.x;
    const dy = toward.y - c.y;
    if (dx === 0 && dy === 0) return c;
    const scale = Math.min(dx === 0 ? Infinity : n.w / 2 / Math.abs(dx), dy === 0 ? Infinity : n.h / 2 / Math.abs(dy));
    return { x: c.x + dx * scale, y: c.y + dy * scale };
};

const pathFor = (edge: MapEdge, a: MapNode, b: MapNode): { d: string; mid: { x: number; y: number } } => {
    const route = edge.route ?? "straight";
    if (route === "flow" && b.x >= a.x + a.w) {
        const start = { x: a.x + a.w, y: a.y + a.h / 2 };
        const end = { x: b.x, y: b.y + b.h / 2 };
        const turn = (start.x + end.x) / 2;
        const d = start.y === end.y ? `M${start.x},${start.y} H${end.x}` : `M${start.x},${start.y} H${turn} V${end.y} H${end.x}`;
        return { d, mid: { x: turn, y: (start.y + end.y) / 2 } };
    }
    if (route === "org") {
        const start = { x: a.x + a.w / 2, y: a.y + a.h };
        const end = { x: b.x + b.w / 2, y: b.y };
        const turn = (start.y + end.y) / 2;
        return { d: `M${start.x},${start.y} V${turn} H${end.x} V${end.y}`, mid: { x: end.x, y: turn } };
    }
    if (route === "tree") {
        const trunk = a.x + 10;
        const end = { x: b.x, y: b.y + b.h / 2 };
        return { d: `M${trunk},${a.y + a.h} V${end.y} H${end.x}`, mid: { x: trunk, y: end.y } };
    }
    const start = edgeOfBox(a, center(b));
    const end = edgeOfBox(b, center(a));
    return { d: `M${start.x},${start.y} L${end.x},${end.y}`, mid: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } };
};

/**
 * A map. `title` names it for screen readers, and `summary` says in words what the picture shows,
 * for anyone who cannot see it.
 */
export const DiagramMap = ({
    id,
    title,
    summary,
    width,
    height,
    nodes,
    edges,
    lanes,
    laneLabelWidth = 0,
    caption,
}: {
    /** Unique on the page: it names the arrowhead. */
    id: string;
    title: string;
    summary: string;
    width: number;
    height: number;
    nodes: MapNode[];
    edges: MapEdge[];
    lanes?: MapLane[];
    laneLabelWidth?: number;
    caption?: ReactNode;
}) => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    return (
        <figure className="sb-unstyled my-6">
            <div className="overflow-x-auto rounded-xl bg-secondary ring-1 ring-secondary ring-inset">
                <div className="relative mx-auto" style={{ width, height }} role="img" aria-label={`${title}. ${summary}`}>
                    {lanes?.map((lane, index) => (
                        <div
                            key={lane.label}
                            className={cx("absolute right-0 left-0 border-secondary", index > 0 && "border-t", index % 2 === 1 && "bg-primary/60")}
                            style={{ top: lane.y, height: lane.h }}
                        >
                            <span
                                className="absolute top-0 bottom-0 left-0 flex items-center px-3 text-xs font-semibold tracking-wide text-tertiary uppercase"
                                style={{ width: laneLabelWidth }}
                            >
                                {lane.label}
                            </span>
                        </div>
                    ))}
                    <svg width={width} height={height} className="absolute inset-0" aria-hidden="true">
                        <defs>
                            <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                                <path d="M0,0 L10,5 L0,10 z" className="fill-current text-brand-secondary" />
                            </marker>
                        </defs>
                        {edges.map((edge) => {
                            const a = byId.get(edge.from);
                            const b = byId.get(edge.to);
                            if (!a || !b) return null;
                            const { d, mid } = pathFor(edge, a, b);
                            return (
                                <g key={`${edge.from}-${edge.to}`}>
                                    <path
                                        d={d}
                                        fill="none"
                                        strokeWidth={1.5}
                                        strokeDasharray={edge.dashed ? "4 4" : undefined}
                                        markerEnd={edge.plain ? undefined : `url(#${id}-arrow)`}
                                        className={cx("stroke-current", edge.plain ? "text-brand-300" : "text-brand-secondary")}
                                    />
                                    {edge.label && (
                                        <text
                                            x={mid.x}
                                            y={mid.y - 5}
                                            textAnchor="middle"
                                            fontSize={10.5}
                                            fontWeight={600}
                                            className="fill-current text-tertiary"
                                            style={{
                                                paintOrder: "stroke",
                                                stroke: "var(--color-neutral-50, #f1f7f8)",
                                                strokeWidth: 4,
                                                strokeLinejoin: "round",
                                            }}
                                        >
                                            {edge.label}
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                    {nodes.map((node) => {
                        const className = cx(
                            "absolute flex flex-col justify-center rounded-lg px-2.5 text-xs leading-tight font-semibold ring-1 ring-inset",
                            TONES[node.tone ?? "plain"],
                            node.href && "outline-focus-ring transition duration-100 ease-linear hover:ring-brand-600 focus-visible:outline-2",
                        );
                        const style = { left: node.x, top: node.y, width: node.w, height: node.h };
                        const inside = (
                            <>
                                <span>{node.label}</span>
                                {node.sub && (
                                    <span className={cx("mt-0.5 text-[10.5px] font-normal", node.tone === "solid" ? "text-white/80" : "text-tertiary")}>
                                        {node.sub}
                                    </span>
                                )}
                            </>
                        );
                        return node.href ? (
                            <a key={node.id} href={node.href} target="_top" className={className} style={style}>
                                {inside}
                            </a>
                        ) : (
                            <div key={node.id} className={className} style={style}>
                                {inside}
                            </div>
                        );
                    })}
                </div>
            </div>
            {caption && <figcaption className="mt-2 text-sm text-tertiary">{caption}</figcaption>}
        </figure>
    );
};

/* ------------------------------------------------------------------- Site map --- */

export interface SiteBranch {
    name: string;
    note?: string;
    items: { label: string; href?: string; sub?: string; children?: { label: string; href?: string; sub?: string }[] }[];
}

/**
 * A site map drawn as a tree: the app at the top, its groups in a row under it, and each group's
 * screens down a trunk. A screen reached from another screen (a detail page) hangs under its parent.
 */
export const SiteTree = ({ id, root, branches, caption }: { id: string; root: string; branches: SiteBranch[]; caption?: ReactNode }) => {
    const column = 124;
    const gap = 8;
    const itemHeight = 32;
    const step = 40;
    const top = 16;
    const groupY = 84;
    const firstItemY = groupY + 56;
    const width = branches.length * column + gap;

    const nodes: MapNode[] = [{ id: "root", x: width / 2 - 90, y: top, w: 180, h: 36, label: root, tone: "solid" }];
    const edges: MapEdge[] = [];
    let deepest = firstItemY;

    branches.forEach((branch, b) => {
        const x = gap + b * column;
        const groupId = `g${b}`;
        nodes.push({ id: groupId, x, y: groupY, w: column - gap, h: 40, label: branch.name, sub: branch.note, tone: "brand" });
        edges.push({ from: "root", to: groupId, route: "org", plain: true });
        let y = firstItemY;
        branch.items.forEach((item, i) => {
            const itemId = `${groupId}-${i}`;
            nodes.push({ id: itemId, x: x + 16, y, w: column - gap - 16, h: itemHeight, label: item.label, sub: item.sub, href: item.href });
            edges.push({ from: groupId, to: itemId, route: "tree", plain: true });
            y += step;
            item.children?.forEach((child, c) => {
                const childId = `${itemId}-${c}`;
                nodes.push({
                    id: childId,
                    x: x + 30,
                    y,
                    w: column - gap - 30,
                    h: itemHeight,
                    label: child.label,
                    sub: child.sub,
                    href: child.href,
                    tone: "quiet",
                });
                edges.push({ from: itemId, to: childId, route: "tree", plain: true });
                y += step;
            });
        });
        deepest = Math.max(deepest, y);
    });

    const count = nodes.length - 1 - branches.length;
    return (
        <DiagramMap
            id={id}
            title={`Site map of ${root}`}
            summary={`${branches.length} groups and ${count} screens. ${branches.map((branch) => `${branch.name}: ${branch.items.flatMap((item) => [item.label, ...(item.children ?? []).map((child) => child.label)]).join(", ")}`).join(". ")}.`}
            width={width}
            height={deepest + 6}
            nodes={nodes}
            edges={edges}
            caption={caption}
        />
    );
};

/* ---------------------------------------------------------------------- Flows --- */

export interface FlowStep {
    lane: string;
    label: string;
    sub?: string;
    href?: string;
    tone?: MapTone;
}

/**
 * A flow drawn in lanes: one row for each person (or for the app), steps left to right in the
 * order they happen. A connector that changes row shows a hand-off.
 */
export const FlowMap = ({ id, title, lanes, steps, caption }: { id: string; title: string; lanes: string[]; steps: FlowStep[]; caption?: ReactNode }) => {
    // The canvas is always the width of the page column, so the lanes run edge to edge; the steps share it.
    const width = 896;
    const labelWidth = 104;
    const column = (width - labelWidth - 8) / steps.length;
    const nodeWidth = Math.min(132, column - 14);
    const nodeHeight = 58;
    const laneHeight = 84;
    const height = lanes.length * laneHeight;

    const nodes: MapNode[] = steps.map((step, i) => ({
        id: `s${i}`,
        x: labelWidth + i * column + (column - nodeWidth) / 2,
        y: Math.max(0, lanes.indexOf(step.lane)) * laneHeight + (laneHeight - nodeHeight) / 2,
        w: nodeWidth,
        h: nodeHeight,
        label: step.label,
        sub: step.sub,
        href: step.href,
        tone: step.tone ?? (step.lane === "The app" ? "brand" : "plain"),
    }));
    const edges: MapEdge[] = steps.slice(1).map((_, i) => ({ from: `s${i}`, to: `s${i + 1}`, route: "flow" }));

    return (
        <DiagramMap
            id={id}
            title={title}
            summary={steps.map((step, i) => `${i + 1}. ${step.lane}: ${step.label}`).join(". ")}
            width={width}
            height={height}
            nodes={nodes}
            edges={edges}
            lanes={lanes.map((label, i) => ({ label, y: i * laneHeight, h: laneHeight }))}
            laneLabelWidth={labelWidth}
            caption={caption}
        />
    );
};
