import React, { useEffect, useRef, useState } from "react";

type PdfjsLib = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfjsLib> | null = null;

function loadPdfjs(): Promise<PdfjsLib> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();
      return lib;
    });
  }
  return pdfjsPromise;
}

interface PdfFirstPageProps {
  pdfUrl: string;
  className?: string;
}

const PdfFirstPage: React.FC<PdfFirstPageProps> = ({ pdfUrl, className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: any = null;

    const renderPage = async () => {
      setLoading(true);
      setError(false);

      try {
        const pdfjsLib = await loadPdfjs();
        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        const page = await pdf.getPage(1);
        if (cancelled) return;

        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const containerWidth = container.clientWidth || 400;
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const originalViewport = page.getViewport({ scale: 1 });
        const scale = (containerWidth * pixelRatio) / originalViewport.width;
        const viewport = page.getViewport({ scale });

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${containerWidth}px`;
        canvas.style.height = `${(containerWidth * viewport.height) / viewport.width}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        await page.render({
          canvasContext: ctx,
          viewport: viewport,
        }).promise;

        if (!cancelled) setLoading(false);
      } catch (err) {
        if (!cancelled) {
          console.error("PDF render error:", err);
          setError(true);
          setLoading(false);
        }
      }
    };

    renderPage();
    return () => {
      cancelled = true;
      if (loadingTask) {
        try { loadingTask.destroy(); } catch (e) {}
      }
    };
  }, [pdfUrl]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {loading && !error && (
        <div className="flex items-center justify-center bg-gray-100 dark:bg-dark-700 rounded-xl py-20 sm:py-28">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-[3px] border-primary-200 border-t-primary-500 rounded-full animate-spin" />
            <span className="text-xs text-sketch-pencil dark:text-gray-400 font-cairo">جاري تحميل الصفحة...</span>
          </div>
        </div>
      )}
      {error && (
        <div className="flex items-center justify-center bg-gray-100 dark:bg-dark-700 rounded-xl py-20 sm:py-28">
          <span className="text-xs text-red-500 font-cairo">تعذّر تحميل المعاينة</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`w-full rounded-lg transition-opacity duration-500 ${loading || error ? "hidden" : "opacity-100"}`}
      />
    </div>
  );
};

export default PdfFirstPage;
