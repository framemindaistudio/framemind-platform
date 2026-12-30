import { strToU8, zipSync } from "fflate";
import type { Block, Cell } from "./report.ts";

/** The report as a Word file: real headings, lists and tables, so the intern can edit it and match the college's format. */

const xml = (v: string) =>
  v
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** A4 with 2.5 cm margins: the text is 9070 twentieths of a point wide. */
const WIDTH = 9070;

export function reportDocx(blocks: Block[], title: string): Uint8Array {
  const links: string[] = [];
  const text = (v: string) => v.split("\n").map((l) => `<w:t xml:space="preserve">${xml(l)}</w:t>`).join("<w:br/>");
  const run = (v: string, props = "") => `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}${text(v)}</w:r>`;
  const para = (style: string, inner: string, extra = "") => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${extra}</w:pPr>${inner}</w:p>`;
  const link = (label: string, url: string) => {
    if (!links.includes(url)) links.push(url);
    return `<w:hyperlink r:id="link${links.indexOf(url) + 1}">${run(label, '<w:rStyle w:val="Hyperlink"/>')}</w:hyperlink>`;
  };
  const table = (head: string[], rows: Cell[][], widths: number[]) => {
    const sum = widths.reduce((a, b) => a + b, 0);
    const w = widths.map((x) => Math.floor((x / sum) * WIDTH));
    const cell = (c: Cell, i: number, top: boolean) => `<w:tc><w:tcPr><w:tcW w:w="${w[i]}" w:type="dxa"/>${top ? '<w:shd w:val="clear" w:color="auto" w:fill="EDEAE2"/>' : ""}</w:tcPr>${para("TableText", typeof c === "string" ? run(c, top ? "<w:b/>" : "") : link(c.text, c.url))}</w:tc>`;
    const row = (cells: Cell[], top: boolean) => `<w:tr><w:trPr><w:cantSplit/>${top ? "<w:tblHeader/>" : ""}</w:trPr>${cells.map((c, i) => cell(c, i, top)).join("")}</w:tr>`;
    return `<w:tbl><w:tblPr><w:tblStyle w:val="Grid"/><w:tblW w:w="${WIDTH}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${w.map((x) => `<w:gridCol w:w="${x}"/>`).join("")}</w:tblGrid>${row(head, true)}${rows.map((r) => row(r, false)).join("")}</w:tbl>${para("Normal", "")}`;
  };
  // the list shows at once; Word adds page numbers when the reader updates the field
  const chapters = blocks.flatMap((b) => (b.t === "h1" ? [b.text] : []));
  const field = (kind: string) => `<w:r><w:fldChar w:fldCharType="${kind}"/></w:r>`;
  const contents = () =>
    para("ContentsHeading", run("Contents")) +
    chapters.map((c, i) => para("TOC1", `${i ? "" : `${field("begin")}<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z </w:instrText></w:r>${field("separate")}`}${run(c)}${i === chapters.length - 1 ? field("end") : ""}`)).join("") +
    para("Gap", run("In Word, right-click this list and choose Update Field to add page numbers.", '<w:highlight w:val="yellow"/>'));

  const STYLE = { title: "Title", subtitle: "Subtitle", h1: "Heading1", h2: "Heading2", h3: "Heading3", p: "Normal" } as const;
  const body = blocks
    .map((b) => {
      if (b.t === "table") return table(b.head, b.rows, b.widths);
      if (b.t === "contents") return contents();
      if (b.t === "link") return para("Normal", `${run(`${b.label}: `)}${link(b.url, b.url)}`);
      if (b.t === "li") return para("ListBullet", run(b.text));
      if (b.t === "gap") return para("Gap", run(`[${b.text}]`, '<w:highlight w:val="yellow"/>'));
      return para(STYLE[b.t], run(b.text));
    })
    .join("");

  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const pkg = "http://schemas.openxmlformats.org/package/2006";
  const type = "application/vnd.openxmlformats-officedocument.wordprocessingml";
  const style = (id: string, name: string, p: string, r: string, rest = '<w:basedOn w:val="Normal"/>') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/>${rest}<w:qFormat/><w:pPr>${p}</w:pPr><w:rPr>${r}</w:rPr></w:style>`;
  const heading = (n: number, before: number, size: number, extra = "") => style(`Heading${n}`, `heading ${n}`, `<w:keepNext/>${extra}<w:spacing w:before="${before}" w:after="120"/><w:outlineLvl w:val="${n - 1}"/>`, `<w:b/><w:sz w:val="${size}"/>`, '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>');
  const files: Record<string, string> = {
    "[Content_Types].xml": `<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${type}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${type}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${type}.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="${type}.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    "_rels/.rels": `<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${pkg}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    "docProps/core.xml": `<cp:coreProperties xmlns:cp="${pkg}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(title)}</dc:title></cp:coreProperties>`,
    "word/document.xml": `<w:document xmlns:w="${W}" xmlns:r="${rel}"><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>`,
    "word/footer1.xml": `<w:ftr xmlns:w="${W}"><w:p><w:pPr><w:jc w:val="center"/></w:pPr>${field("begin")}<w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>${field("separate")}<w:r><w:t>1</w:t></w:r>${field("end")}</w:p></w:ftr>`,
    "word/numbering.xml": `<w:numbering xmlns:w="${W}"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`,
    "word/styles.xml": `<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault></w:docDefaults>${style("Normal", "Normal", '<w:spacing w:after="140" w:line="300" w:lineRule="auto"/>', "", "").replace('w:type="paragraph"', 'w:type="paragraph" w:default="1"')}${style("Title", "Title", '<w:spacing w:before="2800" w:after="120"/>', '<w:b/><w:sz w:val="60"/>')}${style("Subtitle", "Subtitle", '<w:spacing w:after="700"/>', '<w:sz w:val="32"/>')}${heading(1, 0, 36, "<w:pageBreakBefore/>")}${heading(2, 320, 28)}${heading(3, 220, 24)}${style("ContentsHeading", "Contents Heading", '<w:pageBreakBefore/><w:spacing w:after="200"/>', '<w:b/><w:sz w:val="36"/>')}${style("TOC1", "toc 1", '<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9070"/></w:tabs><w:spacing w:after="80"/>', "")}${style("TOC2", "toc 2", '<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9070"/></w:tabs><w:spacing w:after="60"/><w:ind w:left="284"/>', "")}${style("ListBullet", "List Bullet", '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="80"/>', "")}${style("Gap", "To write", "", "<w:i/>")}${style("TableText", "Table Text", '<w:spacing w:before="40" w:after="40" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="20"/>')}<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="1F4E9E"/><w:u w:val="single"/></w:rPr></w:style><w:style w:type="table" w:styleId="Grid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map((e) => `<w:${e} w:val="single" w:sz="4" w:space="0" w:color="9A958A"/>`).join("")}</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`,
    "word/_rels/document.xml.rels": `<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}/numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="${rel}/footer" Target="footer1.xml"/>${links.map((u, i) => `<Relationship Id="link${i + 1}" Type="${rel}/hyperlink" Target="${xml(u)}" TargetMode="External"/>`).join("")}</Relationships>`,
  };
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(head + v)])));
}
