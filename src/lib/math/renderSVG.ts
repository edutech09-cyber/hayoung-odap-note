import { MathFigureSpec, Geometry2DFigureSpec, Solid3DFigureSpec } from "./types";

const PAD = 40;
const FONT_SIZE = 13;
const STROKE_WIDTH = 1.5;

type Point2 = [number, number];

function svgHeader(width: number, height: number, viewBox: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">`;
}

function line(x1: number, y1: number, x2: number, y2: number, dashed = false): string {
  const dash = dashed ? ` stroke-dasharray="5,3"` : "";
  return `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="black" stroke-width="${STROKE_WIDTH}"${dash}/>`;
}

function label(x: number, y: number, text: string, dx = 0, dy = 0): string {
  return `<text x="${r(x + dx)}" y="${r(y + dy)}" font-size="${FONT_SIZE}" font-family="serif" text-anchor="middle" dominant-baseline="middle">${text}</text>`;
}

function r(n: number): string {
  return n.toFixed(2);
}

// ─── 2D ───────────────────────────────────────────────────────────────────

function render2DSVG(spec: Geometry2DFigureSpec): string {
  const pts = spec.points ?? {};
  const segs = spec.segments ?? [];
  const labels = spec.labels ?? Object.keys(pts);

  const xs = Object.values(pts).map(([x]) => x);
  const ys = Object.values(pts).map(([, y]) => y);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const scale = 40;
  const W = (maxX - minX) * scale + PAD * 2;
  const H = (maxY - minY) * scale + PAD * 2;

  // TikZ: Y up → SVG: Y down (flip)
  function tx(x: number) { return (x - minX) * scale + PAD; }
  function ty(y: number) { return H - ((y - minY) * scale + PAD); }

  const lines: string[] = [svgHeader(Math.ceil(W), Math.ceil(H), `0 0 ${r(W)} ${r(H)}`)];

  for (const [a, b] of segs) {
    if (!pts[a] || !pts[b]) continue;
    lines.push(line(tx(pts[a][0]), ty(pts[a][1]), tx(pts[b][0]), ty(pts[b][1])));
  }

  for (const name of labels) {
    if (!pts[name]) continue;
    const [x, y] = pts[name];
    // offset label away from centroid
    const cx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const cy = ys.reduce((a, b) => a + b, 0) / ys.length;
    const dx = (x - cx) === 0 ? 0 : ((x - cx) / Math.abs(x - cx)) * 14;
    const dy = (y - cy) === 0 ? -14 : ((y - cy) / Math.abs(y - cy)) * -14;
    lines.push(label(tx(x), ty(y), name, dx, dy));
  }

  lines.push("</svg>");
  return lines.join("\n");
}

// ─── 3D ───────────────────────────────────────────────────────────────────

function finite(n: number, fallback: number): number {
  return Number.isFinite(n) ? n : fallback;
}

// Oblique projection: (x,y,z) → (sx, sy) in screen coords
function project(x: number, y: number, z: number, scale: number): Point2 {
  const sx = x * scale + z * scale * 0.6 * 0.5;
  const sy = y * scale + z * scale * 0.45 * 0.5;
  return [sx, sy];
}

function render3DSVG(spec: Solid3DFigureSpec): string {
  if (spec.solidType === "prism") return renderPrismSVG(spec);
  return renderCuboidSVG(spec);
}

function renderPrismSVG(spec: Solid3DFigureSpec): string {
  const edge = finite(spec.base?.edge ?? 4, 4);
  const height = finite(spec.height ?? 6, 6);
  const scale = 28;

  const h = (Math.sqrt(3) * edge) / 2;
  const dx = 2.2;
  const dy = 1.5;

  // bottom face A B C, top face D E F
  const pts3d: Record<string, [number, number, number]> = {
    A: [0, 0, 0],
    B: [edge, 0, 0],
    C: [edge / 2, h, 0],
    D: [0 + dx, 0 + dy, 0],
    E: [edge + dx, 0 + dy, 0],
    F: [edge / 2 + dx, h + dy, 0],
  };
  // override with oblique offset manually for prism (2D coords already)
  const p2d: Record<string, Point2> = {
    A: [0, 0],
    B: [edge * scale, 0],
    C: [edge / 2 * scale, -h * scale],
    D: [dx * scale, -dy * scale],
    E: [(edge + dx) * scale, -dy * scale],
    F: [(edge / 2 + dx) * scale, -(h + dy) * scale],
  };
  void pts3d; // unused, using p2d directly

  const allX = Object.values(p2d).map(([x]) => x);
  const allY = Object.values(p2d).map(([, y]) => y);
  const minX = Math.min(...allX) - PAD;
  const minY = Math.min(...allY) - PAD;
  const W = Math.max(...allX) - minX + PAD;
  const H = Math.max(...allY) - minY + PAD;

  function tx(p: Point2) { return p[0] - minX; }
  function ty(p: Point2) { return p[1] - minY; }

  const edges: Array<[string, string, boolean]> = [
    ["A", "B", false],
    ["B", "C", false],
    ["C", "A", false],
    ["D", "E", false],
    ["E", "F", false],
    ["F", "D", false],
    ["B", "E", false],
    ["C", "F", false],
    ["A", "D", true],  // hidden
  ];

  const lines: string[] = [svgHeader(Math.ceil(W), Math.ceil(H), `0 0 ${r(W)} ${r(H)}`)];

  for (const [a, b, dashed] of edges) {
    lines.push(line(tx(p2d[a]), ty(p2d[a]), tx(p2d[b]), ty(p2d[b]), dashed));
  }

  // labels with offset from centroid
  const labelNames = spec.labels ?? ["A", "B", "C", "D", "E", "F"];
  const cx = Object.values(p2d).reduce((s, [x]) => s + x, 0) / 6;
  const cy = Object.values(p2d).reduce((s, [, y]) => s + y, 0) / 6;
  for (const name of labelNames) {
    if (!p2d[name]) continue;
    const [px, py] = p2d[name];
    const dx2 = px === cx ? 0 : ((px - cx) / Math.abs(px - cx)) * 14;
    const dy2 = py === cy ? -14 : ((py - cy) / Math.abs(py - cy)) * 14;
    lines.push(label(tx(p2d[name]), ty(p2d[name]), name, dx2, dy2));
  }

  // edge length label
  const mx = (tx(p2d["A"]) + tx(p2d["B"])) / 2;
  const my = (ty(p2d["A"]) + ty(p2d["B"])) / 2;
  lines.push(label(mx, my, `${edge}`, 0, 14));

  const hx = (tx(p2d["B"]) + tx(p2d["E"])) / 2;
  const hy = (ty(p2d["B"]) + ty(p2d["E"])) / 2;
  lines.push(label(hx, hy, `${height}`, 18, 0));

  lines.push("</svg>");
  return lines.join("\n");
}

function renderCuboidSVG(spec: Solid3DFigureSpec): string {
  const w = finite(spec.width ?? 4, 4);
  const d = finite(spec.depth ?? 3, 3);
  const h = finite(spec.height ?? 4, 4);
  const scale = 28;

  // 8 vertices in 3D: A(0,0,0) B(w,0,0) C(w,h,0) D(0,h,0)
  //                   E(0,0,d) F(w,0,d) G(w,h,d) H(0,h,d)
  const verts3d: Record<string, [number, number, number]> = {
    A: [0, 0, 0], B: [w, 0, 0], C: [w, h, 0], D: [0, h, 0],
    E: [0, 0, d], F: [w, 0, d], G: [w, h, d], H: [0, h, d],
  };

  const p2d: Record<string, Point2> = {};
  for (const [name, [x, y, z]] of Object.entries(verts3d)) {
    p2d[name] = project(x, y, z, scale);
  }

  // flip Y for SVG
  const allX = Object.values(p2d).map(([x]) => x);
  const allY = Object.values(p2d).map(([, y]) => y);
  const minX = Math.min(...allX) - PAD;
  const maxY = Math.max(...allY);
  const minY = Math.min(...allY) - PAD;
  const W = Math.max(...allX) - minX + PAD;
  const H = maxY - minY + PAD;

  function tx(p: Point2) { return p[0] - minX; }
  function ty(p: Point2) { return H - (p[1] - minY); }

  const edges: Array<[string, string, boolean]> = [
    // front face
    ["A", "B", false], ["B", "C", false], ["C", "D", false], ["D", "A", false],
    // back face
    ["E", "F", false], ["F", "G", false], ["G", "H", false], ["H", "E", false],
    // connecting edges (visible)
    ["B", "F", false], ["C", "G", false], ["D", "H", false],
    // hidden edge
    ["A", "E", true],
  ];

  const lines: string[] = [svgHeader(Math.ceil(W), Math.ceil(H), `0 0 ${r(W)} ${r(H)}`)];

  for (const [a, b, dashed] of edges) {
    lines.push(line(tx(p2d[a]), ty(p2d[a]), tx(p2d[b]), ty(p2d[b]), dashed));
  }

  const labelPositions: Record<string, [number, number]> = {
    A: [-14, 0], B: [14, 0], C: [14, -14], D: [-14, -14],
  };

  for (const [name, [dx2, dy2]] of Object.entries(labelPositions)) {
    lines.push(label(tx(p2d[name]), ty(p2d[name]), name, dx2, dy2));
  }

  // dimension labels
  const mx = (tx(p2d["A"]) + tx(p2d["B"])) / 2;
  const my = (ty(p2d["A"]) + ty(p2d["B"])) / 2;
  lines.push(label(mx, my, `${w}`, 0, 16));

  const dx3 = (tx(p2d["B"]) + tx(p2d["F"])) / 2;
  const dy3 = (ty(p2d["B"]) + ty(p2d["F"])) / 2;
  lines.push(label(dx3, dy3, `${d}`, 18, 0));

  const hx2 = (tx(p2d["B"]) + tx(p2d["C"])) / 2;
  const hy2 = (ty(p2d["B"]) + ty(p2d["C"])) / 2;
  lines.push(label(hx2, hy2, `${h}`, 18, 0));

  lines.push("</svg>");
  return lines.join("\n");
}

// ─── 공개 API ─────────────────────────────────────────────────────────────

export function renderMathFigureSVG(spec: MathFigureSpec): string {
  if (spec.kind === "geometry2d") return render2DSVG(spec);
  if (spec.kind === "solid3d") return render3DSVG(spec);
  throw new Error("Unsupported math figure kind");
}
