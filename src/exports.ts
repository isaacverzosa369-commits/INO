import { reportFontCss } from "./reportTypography";
import { Platform } from "react-native";
import { Data, dayKey, elapsed, hours } from "./domain";
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const cell = (s: string) => `<td>${escape(s)}</td>`;
export async function exportReport(
  kind: "attendance" | "journal" | "expenses",
  data: Data,
) {
  const preview = Platform.OS === "web" ? window.open("", "_blank") : null;
  if (Platform.OS === "web" && !preview)
    throw new Error("Allow pop-ups to preview your report.");
  const fonts = await reportFontCss().catch((error) => {
    preview?.close();
    throw error;
  });
  const headings = {
    attendance: "Daily Time Record",
    journal: "Internship Journal",
    expenses: "Financial Report",
  };
  let body = "";
  if (kind === "attendance")
    body =
      "<table><thead><tr><th>Date</th><th>In</th><th>Out</th><th>Credited</th></tr></thead><tbody>" +
      data.attendance
        .filter((a) => a.end)
        .map(
          (a) =>
            "<tr>" +
            [
              dayKey(a.start),
              new Date(a.start).toLocaleTimeString("en-PH", {
                timeZone: "Asia/Manila",
              }),
              new Date(a.end!).toLocaleTimeString("en-PH", {
                timeZone: "Asia/Manila",
              }),
              hours(elapsed(a)),
            ]
              .map(cell)
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>";
  if (kind === "journal")
    body = [...data.journals]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(
        (j) =>
          `<article><p>${escape(j.date)}</p><h2>${escape(j.title)}</h2><div style="white-space:pre-wrap">${escape(j.body)}</div></article>`,
      )
      .join("");
  if (kind === "expenses")
    body =
      "<table><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Type</th><th>PHP</th></tr></thead><tbody>" +
      data.transactions
        .map(
          (x) =>
            "<tr>" +
            [x.date, x.category, x.note, x.kind, (x.amount / 100).toFixed(2)]
              .map(cell)
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>";
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>INO — ${headings[kind]}</title><style>${fonts}body{font:12px "DM Sans",sans-serif;color:#111;padding:28px;line-height:1.6}h1,h2,th{font-weight:600}h1{font-size:24px}h2{font-size:16px}header{border-bottom:1px solid #222;padding-bottom:15px;margin-bottom:25px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px 6px;border-bottom:1px solid #ddd}article{break-inside:avoid;padding:15px 0;border-bottom:1px solid #ddd}footer{margin-top:50px}@page{size:A4;margin:18mm}</style></head><body><header><p>INO · Internship Notebook &amp; Organizer</p><h1>${headings[kind]}</h1><p>${escape(data.settings.name || "Student")} · ${escape(data.settings.school)}<br>${escape(data.settings.company)} · ${escape(data.settings.position)}</p></header>${body || "<p>No records in this report.</p>"}<footer>Prepared by: ____________________ &nbsp; Verified by: ____________________</footer></body></html>`;
  if (Platform.OS === "web") {
    const win = preview!;
    if (!win) throw new Error("Allow pop-ups to preview your report.");
    win.document.write(html);
    win.document.close();
    await win.document.fonts.ready;
    win.focus();
    win.print();
  } else {
    const print = await import("expo-print");
    const sharing = await import("expo-sharing");
    const file = await print.printToFileAsync({ html });
    await sharing.shareAsync(file.uri, { mimeType: "application/pdf" });
  }
}
const csvCell = (x: unknown) => {
  let text = String(x ?? "");
  if (/^[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
};
export async function exportData(data: Data, format: "json" | "csv") {
  const content =
    format === "json"
      ? JSON.stringify(
          { version: 1, exportedAt: new Date().toISOString(), ...data },
          null,
          2,
        )
      : [
          [
            "Type",
            "Date",
            "Category / Clock in",
            "Description / Clock out",
            "Amount PHP / Credited hours",
          ],
          ...data.transactions.map((x) => [
            x.kind,
            x.date,
            x.category,
            x.note,
            (x.amount / 100).toFixed(2),
          ]),
          ...data.attendance
            .filter((a) => a.end)
            .map((a) => [
              "attendance",
              dayKey(a.start),
              new Date(a.start).toISOString(),
              new Date(a.end!).toISOString(),
              (elapsed(a) / 3600000).toFixed(2),
            ]),
        ]
          .map((row) => row.map(csvCell).join(","))
          .join("\r\n");
  const filename = `ino-${dayKey()}.${format}`;
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(
      new Blob([content], {
        type: format === "json" ? "application/json" : "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else {
    const { File, Paths } = await import("expo-file-system");
    const file = new File(Paths.cache, filename);
    file.write(content);
    const sharing = await import("expo-sharing");
    await sharing.shareAsync(file.uri);
  }
}

export async function readBackup(): Promise<Data | null> {
  let text: string;
  if (Platform.OS === "web") {
    const file = await new Promise<globalThis.File | null>((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json,application/json";
      input.onchange = () => resolve(input.files?.[0] ?? null);
      input.oncancel = () => resolve(null);
      input.click();
    });
    if (!file) return null;
    if (file.size > 20 * 1024 * 1024)
      throw new Error("Backup must be smaller than 20 MB.");
    text = await file.text();
  } else {
    const picker = await import("expo-document-picker");
    const result = await picker.getDocumentAsync({
      type: "application/json",
      copyToCacheDirectory: true,
    });
    if (result.canceled) return null;
    if ((result.assets[0].size ?? 0) > 20 * 1024 * 1024)
      throw new Error("Backup must be smaller than 20 MB.");
    const { File } = await import("expo-file-system");
    text = await new File(result.assets[0].uri).text();
  }
  const { validateData } = await import("./domain");
  return validateData(JSON.parse(text));
}
