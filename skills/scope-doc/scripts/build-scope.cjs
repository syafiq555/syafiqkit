const fs = require('fs');

const [, , scopePath, outPath, ...flags] = process.argv;
const flag = name => { const i = flags.indexOf(name); return i < 0 ? undefined : flags[i + 1]; };
if (!scopePath || !outPath) {
  console.error('Usage: node build-scope.cjs <scope.json> <out.docx> [--hours <hours.json>] [--logo <logo.png>]');
  process.exit(2);
}

let docx;
try { docx = require(require.resolve('docx', { paths: [process.cwd()] })); }
catch { console.error('The docx package is missing here. In a temporary folder: npm init -y && npm install docx, then run this from that folder.'); process.exit(2); }
const { AlignmentType, BorderStyle, Document, Footer, HeadingLevel, ImageRun, LevelFormat, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType } = docx;

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const scope = read(scopePath);
const hours = flag('--hours') && read(flag('--hours'));
const logoPath = flag('--logo');

const FONT = scope.font ?? 'Arial', INK = '222222', GREY = '777777', BRAND = scope.brandColour ?? '1F4E9E', TINT = scope.tintColour ?? 'E8EEF8', WIDTH = 9026;

const text = (value, options = {}) => new TextRun({ text: value, font: FONT, size: 21, color: INK, ...options });
const paragraph = (value, run = {}) => new Paragraph({ spacing: { after: 120, line: 276 }, children: [text(value, run)] });
const bullet = value => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, spacing: { after: 50, line: 264 }, children: [text(value)] });
const heading = (value, level, options = {}) => new Paragraph({ heading: level, children: [new TextRun({ text: value })], ...options });
const chapter = value => heading(value, HeadingLevel.HEADING_1, { pageBreakBefore: true });
const sub = value => heading(value, HeadingLevel.HEADING_2);

const edge = { style: BorderStyle.SINGLE, size: 4, color: 'D0D0D8' };
const table = (shares, [head, ...rows]) => {
  const total = shares.reduce((a, b) => a + b, 0);
  const widths = shares.map(share => Math.round((WIDTH * share) / total));
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA }, columnWidths: widths,
    rows: [head, ...rows].map((row, r) => new TableRow({
      tableHeader: r === 0, cantSplit: true,
      children: row.map((value, c) => new TableCell({
        width: { size: widths[c], type: WidthType.DXA },
        borders: { top: edge, bottom: edge, left: edge, right: edge },
        margins: { top: 50, bottom: 50, left: 100, right: 100 },
        shading: r === 0 ? { type: ShadingType.CLEAR, fill: TINT, color: 'auto' } : undefined,
        children: [new Paragraph({ children: [text(String(value), { size: 19, bold: r === 0 || row.some(v => /^Total/.test(v)) })] })],
      })),
    })),
  });
};

const labelled = (label, value, first) => new Paragraph({ keepNext: first, spacing: { before: first ? 0 : 120, after: 80, line: 276 }, children: [text(`${label}: `, { bold: true }), text(value)] });
const list = (label, values) => values?.length ? [new Paragraph({ keepNext: true, spacing: { before: 120, after: 50 }, children: [text(`${label}:`, { bold: true })] }), ...values.map(bullet)] : [];
const itemBody = item => [
  ...(item.purpose ? [labelled('Purpose', item.purpose, true)] : []),
  ...list('Included', item.included),
  ...list('How it works', item.how),
  ...(item.note ? [labelled('Note', item.note, false)] : []),
  ...list('To confirm', item.confirm),
];
const itemTitle = item => item.id ? `${item.id} ${item.name}` : item.name;

const sections = scope.sections ?? [];
const glance = [['Item', 'What it covers', 'Part'], ...sections.flatMap(s => s.items.map(i => [i.id ?? '', i.name, s.short ?? s.title]))];

const logoBlock = () => {
  const data = fs.readFileSync(logoPath);
  const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
  return new Paragraph({ spacing: { after: 240 }, children: [new ImageRun({ type: 'png', data, transformation: { width: Math.round((44 * width) / height), height: 44 }, altText: { title: scope.preparedBy, description: `${scope.preparedBy} logo`, name: 'logo' } })] });
};

let number = 0;
const numbered = value => `${++number}. ${value}`;
const delivery = scope.delivery ?? {};
const deliveryLists = [['Included across all items', delivery.included], ['Needed from the Client', delivery.needed], ['Basis of this scope', delivery.basis]].filter(([, values]) => values?.length);

const scopePages = [
  ...(logoPath ? [logoBlock()] : []),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: scope.title })] }),
  paragraph([`Prepared by ${scope.preparedBy}`, scope.date, `Version ${scope.version}`].join(' · '), { color: '666666' }),
  ...(scope.about ?? []).map(value => paragraph(value)),
  sub('Items at a glance'), table([12, 45, 43], glance),
  ...sections.flatMap(s => [chapter(numbered(s.title)), ...(s.intro ? [paragraph(s.intro)] : []), ...s.items.flatMap(i => [sub(itemTitle(i)), ...itemBody(i)])]),
  chapter(numbered('Delivery and basis of the scope')),
  ...(delivery.order ? [sub('Order of work'), table([10, 45, 45], [['Order', 'Part', 'Items'], ...delivery.order])] : []),
  ...deliveryLists.flatMap(([label, values]) => [sub(label), ...values.map(bullet)]),
  ...(scope.questions?.length ? [chapter(numbered('To confirm with the Client')), paragraph('The scope above is written on the suggested answers. A different answer may change the effort.'), table([12, 46, 42], [['Item', 'Question', 'Suggested answer'], ...scope.questions])] : []),
  ...(scope.appendices ?? []).flatMap(a => [chapter(a.title), ...(a.intro ? [paragraph(a.intro)] : []), table(a.widths ?? a.rows[0].map(() => 1), a.rows)]),
];

const hoursPages = () => [
  new Paragraph({ spacing: { after: 160 }, shading: { type: ShadingType.CLEAR, fill: 'FFE9E9', color: 'auto' }, children: [text(`INTERNAL. Delete this section (everything before “${scope.title}”) before the file goes to the client.`, { bold: true, color: 'B00020' })] }),
  heading(hours.title ?? 'Internal overview: hours', HeadingLevel.HEADING_1),
  ...hours.blocks.flatMap(block => [
    ...(block.title ? [sub(block.title)] : []),
    ...(block.rows ? [table(block.widths ?? block.rows[0].map(() => 1), block.rows), new Paragraph({ children: [] })] : []),
    ...(block.points ?? []).map(bullet),
  ]),
];

const checkTotals = () => {
  const bad = [];
  for (const block of hours.blocks.filter(b => b.rows)) {
    let running = 0;
    for (const row of block.rows.slice(1)) {
      const value = Number.parseFloat(row.at(-1));
      if (Number.isNaN(value)) continue;
      if (row.some(v => /^Total/.test(v))) { if (Math.abs(running - value) > 0.05) bad.push(`${row.find(v => /^Total/.test(v))}: says ${value}, rows add to ${running.toFixed(1)}`); }
      else running += value;
    }
  }
  return bad;
};

const footer = value => new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [text(value, { size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: GREY })] })] });
const pages = (label, children, pageNumbers) => ({ properties: { page: { margin: { top: 1200, bottom: 1100, left: 1440, right: 1440 }, pageNumbers } }, footers: { default: footer(label) }, children });
const headingStyle = (size, before, after, color) => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true } });

if (hours) {
  const bad = checkTotals();
  if (bad.length) { console.error(`Totals do not add up:\n- ${bad.join('\n- ')}`); process.exit(1); }
}

const doc = new Document({
  creator: scope.preparedBy, title: scope.title,
  styles: { default: { document: { run: { font: FONT, size: 21 } }, title: headingStyle(44, 0, 120, INK), heading1: headingStyle(32, 360, 140, BRAND), heading2: headingStyle(25, 300, 100, INK) } },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 260 } } } }] }] },
  sections: [...(hours ? [pages('INTERNAL · Not for the client · ', hoursPages())] : []), pages('Private and confidential · ', scopePages, { start: 1 })],
});
Packer.toBuffer(doc).then(buffer => { fs.writeFileSync(outPath, buffer); console.log(`wrote ${outPath}${hours ? ' (with internal pages)' : ''}`); });
