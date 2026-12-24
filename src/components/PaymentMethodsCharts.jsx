"use client";
import { useState } from "react";
import { formatPercent } from "../lib/formato";

// Ordem fixa das formas de pagamento: define a cor de cada uma e a ordem de empilhamento.
// A cor acompanha a forma de pagamento (nunca a posição no ranking).
// Cores conferidas para daltonismo, em todos os pares. "ink" é a cor do texto em cima.
export const PAYMENT_METHODS = [
    { id: "DINHEIRO", label: "Dinheiro", color: "#00897b", ink: "#ffffff" },
    { id: "CARTAO_CREDITO", label: "Cartão de Crédito", color: "#b4471f", ink: "#ffffff" },
    { id: "CARTAO_DEBITO", label: "Cartão de Débito", color: "#3573cc", ink: "#ffffff" },
    { id: "TICKET", label: "Ticket", color: "#e3a82b", ink: "#1c1917" },
    { id: "PIX", label: "PIX", color: "#7a3d8f", ink: "#ffffff" },
];

const METHOD_BY_ID = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, m]));
const FALLBACK = { label: "Outro", color: "#6f6b66", ink: "#ffffff" };

export function methodInfo(id) {
    return METHOD_BY_ID[id] || { ...FALLBACK, id, label: id || FALLBACK.label };
}

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compactCurrency = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    notation: "compact",
    maximumFractionDigits: 1,
});
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// ---------------------------------------------------------------------------
// Legenda (quadradinho de cor + nome): a cor nunca identifica a forma sozinha
// ---------------------------------------------------------------------------
function Legend({ methods }) {
    return (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {methods.map((m) => (
                <li key={m.id} className="flex items-center gap-1.5 text-xs text-stone-600">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: m.color }} />
                    {m.label}
                </li>
            ))}
        </ul>
    );
}

function Tooltip({ children, style }) {
    return (
        <div
            className="pointer-events-none absolute z-20 w-max max-w-56 -translate-x-1/2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-lg"
            style={style}
        >
            {children}
        </div>
    );
}

// ---------------------------------------------------------------------------
// 1) Participação de cada forma de pagamento no faturamento (barra segmentada)
// ---------------------------------------------------------------------------
export function RevenueShareBar({ metodos }) {
    const [hover, setHover] = useState(null);
    const total = metodos.reduce((acc, m) => acc + (m.total || 0), 0);

    // Mantém a ordem fixa das formas, para a mesma cor ficar sempre no mesmo lugar
    const parts = PAYMENT_METHODS.map((pm) => {
        const found = metodos.find((m) => m.metodo === pm.id);
        return found ? { ...pm, total: found.total, pedidos: found.pedidos } : null;
    })
        .concat(
            metodos
                .filter((m) => !METHOD_BY_ID[m.metodo])
                .map((m) => ({ ...methodInfo(m.metodo), total: m.total, pedidos: m.pedidos }))
        )
        .filter((p) => p && p.total > 0);

    if (total <= 0 || parts.length === 0) return null;

    const shares = parts.map((p) => (p.total / total) * 100);
    const blocks = parts.map((p, i) => {
        const start = shares.slice(0, i).reduce((acc, s) => acc + s, 0);
        return { ...p, share: shares[i], center: start + shares[i] / 2 };
    });
    const hovered = blocks.find((b) => b.id === hover);

    return (
        <div className="space-y-3">
            <div className="relative">
                <div className="flex h-11 w-full gap-0.5 overflow-hidden rounded-md bg-white" onMouseLeave={() => setHover(null)}>
                    {blocks.map((b) => (
                        <div
                            key={b.id}
                            className="flex h-full min-w-0.5 items-center justify-center text-xs font-semibold tabular-nums transition-opacity"
                            style={{
                                width: `${b.share}%`,
                                backgroundColor: b.color,
                                color: b.ink,
                                opacity: hover && hover !== b.id ? 0.55 : 1,
                            }}
                            onMouseEnter={() => setHover(b.id)}
                            aria-label={`${b.label}: ${formatPercent(b.share)} do faturamento`}
                        >
                            {b.share >= 9 && `${Math.round(b.share)}%`}
                        </div>
                    ))}
                </div>
                {hovered && (
                    <Tooltip style={{ left: `${Math.min(85, Math.max(15, hovered.center))}%`, bottom: "calc(100% + 8px)" }}>
                        <p className="flex items-center gap-1.5 font-semibold text-stone-800">
                            <span className="h-2 w-2 rounded-xs" style={{ backgroundColor: hovered.color }} />
                            {hovered.label}
                        </p>
                        <p className="mt-0.5 text-stone-600">
                            {currency.format(hovered.total)} · {formatPercent(hovered.share)}
                        </p>
                        <p className="text-stone-500">
                            {hovered.pedidos} {hovered.pedidos === 1 ? "pedido" : "pedidos"}
                        </p>
                    </Tooltip>
                )}
            </div>
            <Legend methods={blocks} />
        </div>
    );
}

// ---------------------------------------------------------------------------
// 2) Evolução no período: colunas empilhadas por dia (ou por mês, em períodos longos)
// ---------------------------------------------------------------------------

// Lista os dias AAAA-MM-DD entre as duas datas (inclusive)
function listDays(startDate, endDate) {
    const days = [];
    const d = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    while (d <= end && days.length < 1000) {
        days.push(d.toISOString().slice(0, 10));
        d.setUTCDate(d.getUTCDate() + 1);
    }
    return days;
}

function buildPeriods(porDia, startDate, endDate) {
    const days = listDays(startDate, endDate);
    const byMonth = days.length > 62;
    const keyOf = (dia) => (byMonth ? dia.slice(0, 7) : dia);

    const keys = [...new Set(days.map(keyOf))];
    const periods = new Map(keys.map((k) => [k, { key: k, valores: {} }]));

    for (const row of porDia || []) {
        const p = periods.get(keyOf(row.dia));
        if (!p) continue;
        const atual = p.valores[row.metodo] || { pedidos: 0, total: 0 };
        p.valores[row.metodo] = {
            pedidos: atual.pedidos + (row.pedidos || 0),
            total: atual.total + (row.total || 0),
        };
    }

    const label = (k) => {
        if (byMonth) {
            const [y, m] = k.split("-");
            return `${MESES[Number(m) - 1]}/${y.slice(2)}`;
        }
        const [, m, d] = k.split("-");
        return `${d}/${m}`;
    };

    return {
        byMonth,
        periods: [...periods.values()].map((p) => ({ ...p, label: label(p.key) })),
    };
}

// Topo "redondo" do eixo e as linhas de grade
function niceScale(max, inteiro) {
    if (max <= 0) return { top: inteiro ? 4 : 100, ticks: inteiro ? [0, 1, 2, 3, 4] : [0, 25, 50, 75, 100] };
    const exp = 10 ** Math.floor(Math.log10(max));
    const f = max / exp;
    let top = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * exp;
    if (inteiro && top < 4) top = 4;
    let step = top / 4;
    if (inteiro && !Number.isInteger(step)) {
        step = Math.ceil(step);
        top = step * 4;
    }
    return { top, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
}

export function DailyPaymentsChart({ porDia, startDate, endDate }) {
    const [measure, setMeasure] = useState("pedidos"); // "pedidos" | "total"
    const [hoverIndex, setHoverIndex] = useState(null);

    const { byMonth, periods } = buildPeriods(porDia, startDate, endDate);
    const inteiro = measure === "pedidos";
    const fmt = (v) => (inteiro ? String(v) : currency.format(v));
    const fmtAxis = (v) => (inteiro ? String(v) : compactCurrency.format(v));

    // Só entram na legenda/empilhamento as formas que aparecem no período
    const presentes = new Set((porDia || []).map((r) => r.metodo));
    const methods = PAYMENT_METHODS.filter((m) => presentes.has(m.id)).concat(
        [...presentes].filter((id) => !METHOD_BY_ID[id]).map(methodInfo)
    );

    const totals = periods.map((p) =>
        methods.reduce((acc, m) => acc + (p.valores[m.id]?.[measure] || 0), 0)
    );
    const { top, ticks } = niceScale(Math.max(0, ...totals), inteiro);

    // Mostra no máximo ~10 rótulos no eixo X para não sobrepor
    const labelEvery = Math.max(1, Math.ceil(periods.length / 10));
    const hovered = hoverIndex !== null ? periods[hoverIndex] : null;

    if (methods.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Legend methods={methods} />
                <div className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-0.5 text-xs font-medium">
                    {[
                        { id: "pedidos", label: "Pedidos" },
                        { id: "total", label: "Valor (R$)" },
                    ].map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setMeasure(opt.id)}
                            aria-pressed={measure === opt.id}
                            className={`rounded-md px-3 py-1 transition-colors ${measure === opt.id
                                ? "bg-white text-stone-900 shadow-sm"
                                : "text-stone-500 hover:text-stone-800"
                                }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex gap-2">
                {/* Eixo Y */}
                <div className="relative h-56 w-14 shrink-0 text-right text-[11px] tabular-nums text-stone-500">
                    {ticks.map((t) => (
                        <span
                            key={t}
                            className="absolute right-0 translate-y-1/2"
                            style={{ bottom: `${(t / top) * 100}%` }}
                        >
                            {fmtAxis(t)}
                        </span>
                    ))}
                </div>

                <div className="min-w-0 flex-1">
                    {/* Área do gráfico */}
                    <div className="relative h-56" onMouseLeave={() => setHoverIndex(null)}>
                        {/* Linhas de grade (discretas) e linha de base */}
                        {ticks.map((t) => (
                            <div
                                key={t}
                                className={`absolute inset-x-0 h-px ${t === 0 ? "bg-stone-300" : "bg-stone-100"}`}
                                style={{ bottom: `${(t / top) * 100}%` }}
                            />
                        ))}

                        <div className="absolute inset-0 flex items-end">
                            {periods.map((p, i) => {
                                const segs = methods
                                    .map((m) => ({ m, v: p.valores[m.id]?.[measure] || 0 }))
                                    .filter((s) => s.v > 0);
                                return (
                                    <div
                                        key={p.key}
                                        className={`relative flex h-full min-w-0 flex-1 items-end justify-center ${hoverIndex === i ? "bg-stone-100/70" : ""}`}
                                        onMouseEnter={() => setHoverIndex(i)}
                                    >
                                        <div
                                            className="flex w-[70%] max-w-10 flex-col-reverse gap-0.5"
                                            style={{ height: `${(totals[i] / top) * 100}%` }}
                                        >
                                            {segs.map((s, si) => (
                                                <div
                                                    key={s.m.id}
                                                    className={si === segs.length - 1 ? "rounded-t-sm" : ""}
                                                    style={{
                                                        flexGrow: s.v,
                                                        flexBasis: 0,
                                                        minHeight: 2,
                                                        backgroundColor: s.m.color,
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {hovered && (
                            <Tooltip
                                style={{
                                    left: `${Math.min(80, Math.max(20, ((hoverIndex + 0.5) / periods.length) * 100))}%`,
                                    top: 0,
                                }}
                            >
                                <p className="font-semibold text-stone-800">
                                    {byMonth ? hovered.label : `Dia ${hovered.label}`}
                                </p>
                                <ul className="mt-1 space-y-0.5">
                                    {methods.map((m) => {
                                        const v = hovered.valores[m.id]?.[measure] || 0;
                                        if (!v) return null;
                                        return (
                                            <li key={m.id} className="flex items-center justify-between gap-4 text-stone-600">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="h-2 w-2 rounded-xs" style={{ backgroundColor: m.color }} />
                                                    {m.label}
                                                </span>
                                                <span className="tabular-nums text-stone-800">{fmt(v)}</span>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <p className="mt-1 flex justify-between gap-4 border-t border-stone-100 pt-1 font-semibold text-stone-800">
                                    <span>Total</span>
                                    <span className="tabular-nums">{fmt(totals[hoverIndex])}</span>
                                </p>
                            </Tooltip>
                        )}
                    </div>

                    {/* Eixo X */}
                    <div className="mt-1.5 flex text-[11px] text-stone-500">
                        {periods.map((p, i) => (
                            <span key={p.key} className="min-w-0 flex-1 text-center">
                                {i % labelEvery === 0 ? p.label : ""}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {byMonth && (
                <p className="text-xs text-stone-400">Período longo: valores agrupados por mês.</p>
            )}
        </div>
    );
}
