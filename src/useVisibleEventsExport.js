import { useState } from "react";
import {
  buildVisiblePersonalExport,
  buildVisiblePublicExport,
} from "./visible-events-export";
import { downloadBlob } from "./browser-download.js";

function cleanCell(value) {
  return String(value ?? "")
    .replace(/\t/g, " ")
    .replace(/\r?\n/g, " ")
    .trim();
}

function downloadUtf16Tsv(filename, header, rows) {
  const lines = [
    header.join("\t"),
    ...rows.map((row) =>
      row.map(cleanCell).join("\t")
    ),
  ];

  const text = lines.join("\r\n") + "\r\n";
  const bytes = new Uint8Array(2 + text.length * 2);

  // UTF-16LE BOM
  bytes[0] = 0xff;
  bytes[1] = 0xfe;

  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    bytes[2 + i * 2] = code & 0xff;
    bytes[3 + i * 2] = code >> 8;
  }

  const blob = new Blob(
    [bytes],
    { type: "text/plain;charset=utf-16le" }
  );

  downloadBlob(blob, filename, 1000);
}

export default function useVisibleEventsExport({
  visibleItems,
  gradeLabel,
  publicFilenamePrefix = "layering-history-visible-public",
}) {
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);

  const [downloadStatus, setDownloadStatus] = useState("");

  const exportVisibleEventsTsv = (target = "auto") => {
    setDownloadStatus("");
    const visiblePublicItems = visibleItems.filter(
      (event) => event.primary !== "me"
    );
    const visiblePersonalItems = visibleItems.filter(
      (event) => event.primary === "me"
    );

    let exportTarget = target;

    if (exportTarget === "auto") {
      if (
        visiblePublicItems.length > 0 &&
        visiblePersonalItems.length > 0
      ) {
        setDownloadMenuOpen(true);
        return;
      }

      exportTarget =
        visiblePersonalItems.length > 0 ? "personal" : "public";
    }

    const now = new Date();
    const stamp =
      String(now.getFullYear()) +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");

    try {
      if (
        exportTarget === "public" &&
        visiblePublicItems.length > 0
      ) {
      const { header, rows } = buildVisiblePublicExport(
        visiblePublicItems,
        gradeLabel
      );

      downloadUtf16Tsv(
        `${publicFilenamePrefix}-${stamp}.txt`,
        header,
        rows
      );

      setDownloadStatus(
        `共通年表 ${rows.length}件のダウンロードを開始しました。`
      );
    } else if (
      exportTarget === "personal" &&
      visiblePersonalItems.length > 0
    ) {
      const { header, rows } = buildVisiblePersonalExport(
        visiblePersonalItems,
        gradeLabel
      );

      downloadUtf16Tsv(
        `layering-history-visible-personal-${stamp}.txt`,
        header,
        rows
      );

      setDownloadStatus(
        `自分史 ${rows.length}件のダウンロードを開始しました。`
      );
    } else {
      setDownloadStatus(
        "ダウンロード対象の項目がありません。"
      );
    }
    } catch (err) {
      setDownloadStatus(
        `書き出し失敗: ${err?.message || String(err)}`
      );
    } finally {
      setDownloadMenuOpen(false);
    }
  };

  return {
    downloadStatus,
    downloadMenuOpen,
    exportVisibleEventsTsv,
  };
}
