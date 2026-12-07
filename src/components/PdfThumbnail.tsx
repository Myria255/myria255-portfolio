import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const thumbCache = new Map<string, string>();

export function PdfThumbnail({ url, title }: { url: string; title: string }) {
  const [src, setSrc] = useState<string | null>(() => thumbCache.get(url) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (thumbCache.has(url)) {
      setSrc(thumbCache.get(url)!);
      return;
    }

    let cancelled = false;
    setFailed(false);

    const renderFirstPage = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ url, withCredentials: false });
        const pdf = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy();
          return;
        }
        const page = await pdf.getPage(1);
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 720;
        const scale = targetWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable");

        await page.render({ canvasContext: ctx, canvas, viewport }).promise;
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        await loadingTask.destroy();

        if (!cancelled) {
          thumbCache.set(url, dataUrl);
          setSrc(dataUrl);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    renderFirstPage();
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (src) {
    return <img src={src} alt={title} className="cert-pdf-thumb" loading="lazy" />;
  }

  return (
    <div className="cert-preview-fallback" aria-hidden="true">
      <FileText size={38} strokeWidth={1.3} />
      <span>{failed ? "PDF" : "PDF…"}</span>
    </div>
  );
}
