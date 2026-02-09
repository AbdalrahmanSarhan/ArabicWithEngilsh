import React, { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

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

    const renderPage = async () => {
      setLoading(true);
      setError(false);

      try {
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        const page = await pdf.getPage(1);
        if (cancelled) return;

        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const containerWidth = container.clientWidth;
        const originalViewport = page.getViewport({ scale: 1 });
        const scale = (containerWidth * 2) / originalViewport.width;
        const viewport = page.getViewport({ scale });

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${containerWidth}px`;
        canvas.style.height = `${(containerWidth * viewport.height) / viewport.width}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
        if (!cancelled) setLoading(false);
      } catch {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      }
    };

    renderPage();
    return () => { cancelled = true; };
  }, [pdfUrl]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-dark-700 rounded-xl">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
            <span className="text-xs text-sketch-pencil dark:text-gray-400 font-cairo">جاري تحميل الصفحة...</span>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-dark-700 rounded-xl">
          <span className="text-xs text-red-500 font-cairo">تعذّر تحميل المعاينة</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`w-full rounded-lg transition-opacity duration-500 ${loading ? "opacity-0" : "opacity-100"}`}
      />
    </div>
  );
};

export default PdfFirstPage;
