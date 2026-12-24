"use client";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../lib/api";
import { formatPercent } from "../lib/formato";
import { RevenueShareBar, DailyPaymentsChart, methodInfo } from "./PaymentMethodsCharts";

const PAYMENT_LABELS = {
    DINHEIRO: "Dinheiro",
    CARTAO_CREDITO: "Cartão de Crédito",
    CARTAO_DEBITO: "Cartão de Débito",
    TICKET: "Ticket",
    PIX: "PIX",
};

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

// Data local no formato AAAA-MM-DD (o que o <input type="date"> usa)
function toInputDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function defaultRange() {
    const today = new Date();
    return {
        startDate: toInputDate(new Date(today.getFullYear(), today.getMonth(), 1)),
        endDate: toInputDate(today),
    };
}

export default function PaymentMethodsReport() {
    const [filters, setFilters] = useState(defaultRange);
    const [applied, setApplied] = useState(filters);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchReport() {
            try {
                setLoading(true);
                const { data } = await api.get("reports/payment-methods", { params: applied });
                setReport(data);
            } catch (error) {
                toast.error(error.response?.data?.message || "Erro ao carregar o relatório.");
                setReport(null);
            } finally {
                setLoading(false);
            }
        }
        fetchReport();
    }, [applied]);

    function handleSubmit(e) {
        e.preventDefault();
        if (filters.startDate > filters.endDate) {
            toast.warn("A data inicial não pode ser maior que a data final.");
            return;
        }
        setApplied({ ...filters });
    }

    const metodos = report?.metodos || [];
    const totalPedidos = report?.totalPedidos || 0;
    const maxPedidos = Math.max(1, ...metodos.map((m) => m.pedidos));

    return (
        <section className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 border-b border-stone-100 pb-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <h2 className="text-lg font-bold text-stone-800">Formas de pagamento</h2>
                    <p className="mt-1 text-sm text-stone-500">
                        Pedidos por forma de pagamento no período (pedidos cancelados não entram).
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
                    <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
                        Data inicial
                        <input
                            type="date"
                            required
                            value={filters.startDate}
                            max={filters.endDate}
                            onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
                            className="rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 focus:border-marca focus:outline-none focus:ring-2 focus:ring-marca/30"
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
                        Data final
                        <input
                            type="date"
                            required
                            value={filters.endDate}
                            min={filters.startDate}
                            onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
                            className="rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 focus:border-marca focus:outline-none focus:ring-2 focus:ring-marca/30"
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-marca px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-marca-escura disabled:opacity-40"
                    >
                        {loading ? "Carregando..." : "Filtrar"}
                    </button>
                </form>
            </div>

            {/* Resumo do período */}
            <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-stone-100 bg-stone-50/60 p-4">
                    <p className="text-xs font-medium text-stone-500">Pedidos no período</p>
                    <p className="mt-1 text-2xl font-bold text-stone-900">{totalPedidos}</p>
                </div>
                <div className="rounded-xl border border-stone-100 bg-stone-50/60 p-4">
                    <p className="text-xs font-medium text-stone-500">Total vendido</p>
                    <p className="mt-1 text-2xl font-bold text-stone-900">
                        {currency.format(report?.totalVendido || 0)}
                    </p>
                </div>
            </div>

            {/* Ranking das formas de pagamento */}
            {loading && !report ? (
                <p className="py-10 text-center text-sm text-stone-500">Carregando relatório...</p>
            ) : metodos.length === 0 ? (
                <p className="py-10 text-center text-sm text-stone-500">
                    Nenhum pedido encontrado no período selecionado.
                </p>
            ) : (
                <div className={`space-y-8 transition-opacity ${loading ? "opacity-50" : ""}`}>
                {/* Gráfico: participação de cada forma no faturamento */}
                <div className="space-y-3">
                    <div>
                        <h3 className="text-sm font-semibold text-stone-800">Participação no faturamento</h3>
                        <p className="text-xs text-stone-500">Parte do valor vendido em cada forma de pagamento.</p>
                    </div>
                    <RevenueShareBar metodos={metodos} />
                </div>

                {/* Gráfico: evolução no período */}
                <div className="space-y-3">
                    <div>
                        <h3 className="text-sm font-semibold text-stone-800">Pedidos por dia e forma de pagamento</h3>
                        <p className="text-xs text-stone-500">Passe o mouse sobre uma coluna para ver os valores.</p>
                    </div>
                    <DailyPaymentsChart
                        porDia={report?.porDia || []}
                        startDate={applied.startDate}
                        endDate={applied.endDate}
                    />
                </div>

                {/* Ranking por número de pedidos (também serve de tabela com os valores) */}
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-stone-800">Ranking por número de pedidos</h3>
                <ul className="space-y-4">
                    {metodos.map((m, index) => {
                        const percent = totalPedidos ? (m.pedidos / totalPedidos) * 100 : 0;
                        const label = PAYMENT_LABELS[m.metodo] || m.metodo;
                        return (
                            <li
                                key={m.metodo}
                                title={`${label}: ${m.pedidos} pedido(s), ${formatPercent(percent)} · ${currency.format(m.total)}`}
                            >
                                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                                    <span className="font-medium text-stone-800">
                                        <span className="mr-2 text-xs text-stone-400">{index + 1}º</span>
                                        <span
                                            className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px] align-middle"
                                            style={{ backgroundColor: methodInfo(m.metodo).color }}
                                        />
                                        {label}
                                    </span>
                                    <span className="shrink-0 text-stone-600">
                                        <strong className="text-stone-900">{m.pedidos}</strong>{" "}
                                        {m.pedidos === 1 ? "pedido" : "pedidos"} · {formatPercent(percent)}
                                        <span className="ml-2 text-xs text-stone-400">{currency.format(m.total)}</span>
                                    </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                                    <div
                                        className="h-full rounded-full bg-marca"
                                        style={{ width: `${(m.pedidos / maxPedidos) * 100}%` }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
                </div>
                </div>
            )}
        </section>
    );
}
