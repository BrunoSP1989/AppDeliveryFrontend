"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import OrderReceipt, { RECEIPT_CSS, PAPER_WIDTH_MM, CONTENT_WIDTH_MM } from "./OrderReceipt";

export default function PrintOrderButton({ order, motoboys = [], store }) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(null); // "print" | "pdf" | null
    const receiptRef = useRef(null);

    const shortId = String(order?._id || "").slice(-6).toUpperCase();

    // Fecha com ESC
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const handlePrint = () => {
        const content = receiptRef.current?.outerHTML;
        if (!content) return;
        setBusy("print");

        // Iframe isolado: não sofre interferência do CSS/Tailwind do painel
        const iframe = document.createElement("iframe");
        Object.assign(iframe.style, {
            position: "fixed",
            right: "0",
            bottom: "0",
            width: "0",
            height: "0",
            border: "0",
        });
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow.document;
        doc.open();
        doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Pedido #${shortId}</title>
<style>
    @page { size: ${PAPER_WIDTH_MM}mm auto; margin: 0; }
    html, body {
        width: ${PAPER_WIDTH_MM}mm;
        margin: 0 !important;
        padding: 0 !important;
        background: #fff;
    }
    ${RECEIPT_CSS}
</style>
</head>
<body>${content}</body>
</html>`);
        doc.close();

        const cleanup = () => {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            setBusy(null);
        };

        setTimeout(() => {
            iframe.contentWindow.onafterprint = cleanup;
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            // Garantia caso o navegador não dispare onafterprint
            setTimeout(cleanup, 60000);
        }, 250);
    };

    const handlePdf = async () => {
        const el = receiptRef.current;
        if (!el) return;
        setBusy("pdf");
        try {
            const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
                import("html2canvas-pro"),
                import("jspdf"),
            ]);

            const canvas = await html2canvas(el, {
                scale: 3,
                backgroundColor: "#ffffff",
                useCORS: true,
            });

            // Página com 80mm de largura e altura proporcional ao cupom
            const imgWidth = CONTENT_WIDTH_MM;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const marginX = (PAPER_WIDTH_MM - imgWidth) / 2;

            const pdf = new jsPDF({
                unit: "mm",
                format: [PAPER_WIDTH_MM, imgHeight],
                orientation: "portrait",
            });
            pdf.addImage(canvas.toDataURL("image/png"), "PNG", marginX, 0, imgWidth, imgHeight);
            pdf.save(`pedido-${shortId || "cupom"}.pdf`);
        } catch (err) {
            console.error("Erro ao gerar PDF:", err);
            alert("Não foi possível gerar o PDF do pedido.");
        } finally {
            setBusy(null);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                title="Imprimir ou salvar cupom do pedido"
            >
                <PrinterIcon className="w-4 h-4" />
                Imprimir
            </button>

            {open &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4"
                        onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
                    >
                        <div className="flex max-h-[95vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                            {/* Cabeçalho do modal */}
                            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
                                <div>
                                    <h2 className="text-sm font-bold text-slate-800">
                                        Cupom do pedido #{shortId}
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Pré-visualização da impressão ({PAPER_WIDTH_MM}mm)
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                                    aria-label="Fechar"
                                >
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Pré-visualização do cupom */}
                            <div className="flex-1 overflow-y-auto bg-slate-100 px-4 py-6">
                                <style>{RECEIPT_CSS}</style>
                                <div className="mx-auto w-fit shadow-md">
                                    <div ref={receiptRef} className="bg-white">
                                        <OrderReceipt order={order} motoboys={motoboys} store={store} />
                                    </div>
                                </div>
                            </div>

                            {/* Ações */}
                            <div className="flex gap-2 border-t border-slate-200 px-5 py-3">
                                <button
                                    type="button"
                                    onClick={handlePdf}
                                    disabled={!!busy}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17v3a2 2 0 002 2h14a2 2 0 002-2v-3M14 3H6a2 2 0 00-2 2v6h16V9l-6-6z" />
                                    </svg>
                                    {busy === "pdf" ? "Gerando PDF..." : "Salvar PDF"}
                                </button>
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    disabled={!!busy}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                                >
                                    <PrinterIcon className="h-4 w-4" />
                                    {busy === "print" ? "Imprimindo..." : "Imprimir"}
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}

function PrinterIcon({ className }) {
    return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
        </svg>
    );
}
