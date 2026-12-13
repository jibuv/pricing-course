// lib.js — layout helpers for the cram sheet: bands, boxes, two-column grids, key terms, quizzes.
const d = require("docx");
const fs = require("fs");

const C = { navy: "112D4E", blue: "2563A0", gold: "C49A42", ink: "1E2128", grey: "6B7280", line: "D5DAE3",
  paleBlue: "EAF0F8", paleAmber: "FFF4DE", paleGreen: "E7F4EC", paleRed: "FDECEA", paleSky: "E8F1FB",
  amber: "C77D10", green: "1F7A4D", red: "B42318", sky: "2563A0" };
const FONT = "Arial";
const W = 10466; // content width in DXA (A4 210mm minus 2 × 0.6in margins)
const none = { style: d.BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };

/** A run of text; `**bold**` spans inside the string become bold. */
function runs(text, opts = {}) {
  return String(text).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) => {
    const bold = part.startsWith("**");
    return new d.TextRun({ text: bold ? part.slice(2, -2) : part, bold: bold || opts.bold, italics: opts.italics,
      color: opts.color || C.ink, size: opts.size || 19, font: FONT });
  });
}
function p(text, opts = {}) {
  return new d.Paragraph({ children: runs(text, opts), spacing: (opts.size || 19) > 24 ? { before: opts.before || 0, after: opts.after ?? 80 } : { before: opts.before || 0, after: opts.after ?? 55, line: 247 },
    alignment: opts.align, keepNext: opts.keepNext });
}
function bullet(text, opts = {}) {
  return new d.Paragraph({ children: runs(text, opts), numbering: { reference: "bullets", level: 0 }, spacing: { after: 30, line: 247 } });
}
/** A section heading inside a column: blue text with a gold rule under it. */
function h(text) {
  return new d.Paragraph({ children: [new d.TextRun({ text, bold: true, color: C.navy, size: 22, font: FONT })], keepNext: true,
    spacing: { before: 100, after: 50 }, border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: C.gold, space: 2 } } });
}
function cell(children, width, opts = {}) {
  return new d.TableCell({ children, width: { size: width, type: d.WidthType.DXA }, borders: opts.borders || { top: none, bottom: none, left: none, right: none },
    shading: opts.fill ? { fill: opts.fill, type: d.ShadingType.CLEAR, color: "auto" } : undefined,
    margins: opts.margins || { top: 80, bottom: 80, left: 120, right: 120 }, verticalAlign: opts.vAlign, columnSpan: opts.span });
}
function table(rows, widths, opts = {}) {
  return new d.Table({ rows, columnWidths: widths, width: { size: widths.reduce((a, b) => a + b, 0), type: d.WidthType.DXA },
    borders: opts.borders || noBorders, layout: d.TableLayoutType.FIXED });
}

const boxStyles = {
  key: ["KEY IDEA", C.navy, C.paleBlue], remember: ["REMEMBER", C.amber, C.paleAmber], example: ["WORKED EXAMPLE", C.green, C.paleGreen],
  watch: ["WATCH OUT", C.red, C.paleRed], try: ["TRY IT", C.sky, C.paleSky],
};
/** A coloured box with a thick left border, a small label and content paragraphs. */
function box(kind, paras, width) {
  const [label, colour, fill] = boxStyles[kind];
  const kids = [new d.Paragraph({ children: [new d.TextRun({ text: label, bold: true, color: colour, size: 16, font: FONT, characterSpacing: 30 })], spacing: { after: 40 } }),
    ...paras.map((x) => (typeof x === "string" ? p(x, { after: 50 }) : x))];
  return table([new d.TableRow({ children: [cell(kids, width, { fill, borders: { top: none, bottom: none, right: none, left: { style: d.BorderStyle.SINGLE, size: 36, color: colour } } })] })], [width]);
}
const gap = () => new d.Paragraph({ children: [], spacing: { after: 60 } });

/** Two columns side by side; each side is a list of blocks. */
function columns(left, right) {
  const half = W / 2;
  return table([new d.TableRow({ children: [cell(left, half, { margins: { top: 0, bottom: 0, left: 0, right: 160 } }), cell(right, half, { margins: { top: 0, bottom: 0, left: 160, right: 0 } })] })], [half, half]);
}

/** The chapter band: a navy block with PART and number, then title and subtitle; then the "in this chapter" strip. */
function band(number, title, subtitle, inThis) {
  const top = table([new d.TableRow({ children: [
    cell([p("PART", { color: "C9D6E8", size: 16, bold: true, align: d.AlignmentType.CENTER, after: 0 }), p(String(number), { color: "FFFFFF", size: 52, bold: true, align: d.AlignmentType.CENTER, after: 0 })], 1100, { fill: C.blue, vAlign: d.VerticalAlign.CENTER }),
    cell([p(title, { color: "FFFFFF", size: 32, bold: true, after: 20 }), p(subtitle, { color: "C9D6E8", size: 19, italics: true, after: 0 })], W - 1100, { fill: C.navy, vAlign: d.VerticalAlign.CENTER, margins: { top: 120, bottom: 120, left: 220, right: 160 } }),
  ] })], [1100, W - 1100]);
  const w = (W - 1500) / inThis.length;
  const strip = table([new d.TableRow({ children: [
    cell([p("IN THIS CHAPTER", { color: "FFFFFF", size: 15, bold: true, after: 0 })], 1500, { fill: C.blue, vAlign: d.VerticalAlign.CENTER }),
    ...inThis.map((t) => cell([p("✓ " + t, { size: 17, after: 0 })], w, { fill: C.paleBlue, vAlign: d.VerticalAlign.CENTER })),
  ] })], [1500, ...inThis.map(() => w)]);
  return [top, strip, gap()];
}

/** Key terms: a navy label row, then pairs of term and definition in two columns. */
function keyTerms(pairs) {
  const half = Math.ceil(pairs.length / 2);
  const rows = [new d.TableRow({ children: [cell([p("KEY TERMS   word-for-word from the course", { color: "FFFFFF", size: 15, bold: true, after: 0 })], W, { fill: C.navy, span: 2 })] })];
  const line = { top: none, left: none, right: none, bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line } };
  for (let i = 0; i < half; i += 1) {
    const side = (pr) => (pr ? [new d.Paragraph({ children: [...runs(pr[0] + " ", { bold: true, size: 17 }), ...runs(pr[1], { size: 17 })], spacing: { after: 0, line: 240 } })] : [p("", { after: 0 })]);
    rows.push(new d.TableRow({ children: [cell(side(pairs[i]), W / 2, { borders: line, margins: { top: 50, bottom: 50, left: 100, right: 100 } }), cell(side(pairs[i + half]), W / 2, { borders: line, margins: { top: 50, bottom: 50, left: 100, right: 100 } })] }));
  }
  return [gap(), table(rows, [W / 2, W / 2])];
}

/** Check yourself: three questions side by side, with the answers underneath. */
function check(qs, answers) {
  const w = W / qs.length;
  const head = new d.TableRow({ children: [cell([p("CHECK YOURSELF", { color: "FFFFFF", size: 15, bold: true, after: 0 })], W, { fill: C.blue, span: qs.length })] });
  const body = new d.TableRow({ children: qs.map(([q, opts], i) => cell([p(`${i + 1}. ${q}`, { bold: true, size: 17, after: 40 }), p(opts, { size: 16, color: C.grey, after: 0 })], w, { fill: C.paleBlue })) });
  const ans = new d.TableRow({ children: [cell([p(`Answers: ${answers}`, { size: 15, color: C.grey, after: 0 })], W, { fill: C.paleBlue, span: qs.length, margins: { top: 0, bottom: 60, left: 120, right: 120 } })] });
  return [table([head, body, ans], qs.map(() => w))];
}

/** A plain data table with a navy header row. */
function grid(header, rows, widths, opts = {}) {
  const line = { top: none, left: none, right: none, bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line } };
  const mk = (cells, isHead) => new d.TableRow({ tableHeader: isHead, children: cells.map((t, i) => cell([p(t, { size: opts.size || 17, bold: isHead || (opts.boldFirst && i === 0), color: isHead ? "FFFFFF" : C.ink, after: 0, align: i > 0 && opts.right ? d.AlignmentType.RIGHT : undefined })], widths[i], { fill: isHead ? C.navy : undefined, borders: line, margins: { top: 50, bottom: 50, left: 90, right: 90 } })) });
  return table([mk(header, true), ...rows.map((r) => mk(r, false))], widths);
}

function image(path, widthPx, heightPx) {
  return new d.Paragraph({ children: [new d.ImageRun({ type: "png", data: fs.readFileSync(path), transformation: { width: widthPx, height: heightPx } })], spacing: { after: 80 }, alignment: d.AlignmentType.CENTER });
}
const pageBreak = () => new d.Paragraph({ children: [], pageBreakBefore: true, spacing: { after: 0 } });

module.exports = { d, C, W, FONT, runs, p, bullet, h, cell, table, box, gap, columns, band, keyTerms, check, grid, image, pageBreak, noBorders, none };
