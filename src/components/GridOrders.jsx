"use client";

import { useState } from "react";
import PrintOrderButton from "./PrintOrderButton";
import { orderDate, orderLabel, PAYMENT_LABELS } from "./OrderReceipt";

// Cores dinâmicas por status (fácil identificação visual na correria da operação)
const STATUS_MAP = {
    "PENDENTE": {
        badge: "bg-amber-50 text-amber-700 border-amber-200/80",
        dot: "bg-amber-500",
    },
    "EM ROTA": {
        badge: "bg-blue-50 text-blue-700 border-blue-200/80",
        dot: "bg-blue-500 animate-pulse", // Pulsa sutilmente para indicar pedido em movimento
    },
    "ENTREGUE": {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
        dot: "bg-emerald-500",
    },
    "CANCELADO": {
        badge: "bg-rose-50 text-rose-700 border-rose-200/80",
        dot: "bg-rose-500",
    },
    DEFAULT: {
        badge: "bg-slate-100 text-slate-700 border-slate-200",
        dot: "bg-slate-400",
    },
};

function StatusBadge({ status }) {
    const key = String(status || "").trim().toUpperCase();
    const theme = STATUS_MAP[key] || STATUS_MAP.DEFAULT;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase shrink-0 ${theme.badge}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
            {status || "-"}
        </span>
    );
}

const ICONES = {
    relogio: ["M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"],
    telefone: ["M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"],
    local: [
        "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z",
        "M15 11a3 3 0 11-6 0 3 3 0 016 0z",
    ],
    cartao: ["M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"],
};

function Icon({ d, className = "" }) {
    return (
        <svg className={`shrink-0 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            {d.map((path) => (
                <path key={path} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
            ))}
        </svg>
    );
}

const formatMoney = (v) =>
    typeof v === "number"
        ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
        : v ?? "-";

export default function GridOrders({
    orders,
    loading,
    totalOrders,
    totalPages,
    currentPage,
    setCurrentPage,
    motoboys = [],
    store,
    onAssignMotoboy,
    onChangeStatus,
}) {
    const [assigningId, setAssigningId] = useState(null);
    const [statusChangingId, setStatusChangingId] = useState(null);

    const handleStatus = async (orderId, status) => {
        if (!onChangeStatus) return;
        try {
            setStatusChangingId(orderId);
            await onChangeStatus(orderId, status);
        } finally {
            setStatusChangingId(null);
        }
    };

    const handleChangeMotoboy = async (orderId, motoboyId) => {
        if (!motoboyId) return;
        try {
            setAssigningId(orderId);
            await onAssignMotoboy(orderId, motoboyId);
        } finally {
            setAssigningId(null);
        }
    };

    return (
        <section className="bg-white border border-slate-200/85 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            {/* Cabeçalho da Seção */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-100">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                        Pedidos Recebidos
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Acompanhe e gerencie as entregas da loja em tempo real.
                    </p>
                </div>

                {typeof totalOrders === "number" && (
                    <span className="inline-flex items-center self-start sm:self-auto gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/60">
                        Total: <strong className="text-slate-900">{totalOrders}</strong>
                    </span>
                )}
            </div>

            {/* Estados de Carregamento e Vazio */}
            {loading ? (
                <div className="py-20 text-center">
                    <div className="w-7 h-7 border-[3px] border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-sm font-medium text-slate-500">Carregando pedidos...</p>
                </div>
            ) : orders.length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center bg-slate-50/50">
                    <svg
                        className="w-12 h-12 mx-auto text-slate-300 mb-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                    </svg>
                    <p className="text-sm font-semibold text-slate-600">
                        Nenhum pedido encontrado.
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                        Novos pedidos aparecerão listados aqui automaticamente.
                    </p>
                </div>
            ) : (
                /* Grid de Cards */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {orders.map((order) => {
                        const shortId = orderLabel(order);
                        const createdAt = orderDate(order);
                        const dataPedido = createdAt
                            ? `${createdAt.toLocaleDateString("pt-BR")} às ${createdAt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
                            : "-";
                        const c = order.client || {};
                        const cidadeFormatada = c.cidade
                            ? c.estado
                                ? `${c.cidade}/${c.estado}`
                                : c.cidade
                            : "";
                        const localidade = [c.bairro, cidadeFormatada, c.cep && `CEP ${c.cep}`]
                            .filter(Boolean)
                            .join(" • ");
                        const telefoneDigitos = String(c.telefone || "").replace(/\D/g, "");
                        const pagamento = order.PaymentMethod
                            ? PAYMENT_LABELS[order.PaymentMethod] || order.PaymentMethod
                            : "Não informado";

                        const assignedId = order.motoboyId?._id || order.motoboyId || "";
                        const assignedMotoboy = assignedId
                            ? motoboys.find((m) => m._id === assignedId)
                            : null;
                        const assignedName =
                            assignedMotoboy?.name ||
                            order.motoboyId?.name ||
                            "Entregador vinculado";
                        const podeMudarStatus = order.status === "PENDENTE" || order.status === "EM ROTA";

                        return (
                            <article
                                key={order._id}
                                className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden"
                            >
                                {/* Cabeçalho: número, data e status */}
                                <header className="flex items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                                        <span className="text-xl font-extrabold text-slate-900">
                                            Pedido: #{shortId}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
                                            <Icon d={ICONES.relogio} className="w-4 h-4 text-slate-400" />
                                            {dataPedido}
                                        </span>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </header>

                                <div className="flex-1 p-5 space-y-5">
                                    {/* Cliente */}
                                    <div className="space-y-2.5">
                                        <h3 className="text-lg font-bold text-slate-900 leading-tight wrap-break-word">
                                            {c.nome || "Cliente não informado"}
                                        </h3>

                                        {telefoneDigitos ? (
                                            <a
                                                href={`tel:${telefoneDigitos}`}
                                                className="inline-flex items-center gap-2 text-base font-semibold text-cyan-700 hover:text-cyan-800"
                                            >
                                                <Icon d={ICONES.telefone} className="w-5 h-5" />
                                                {c.telefone}
                                            </a>
                                        ) : (
                                            <p className="flex items-center gap-2 text-sm text-slate-400">
                                                <Icon d={ICONES.telefone} className="w-5 h-5" />
                                                Sem telefone
                                            </p>
                                        )}

                                        <div className="flex items-start gap-2">
                                            <Icon d={ICONES.local} className="w-5 h-5 mt-0.5 text-slate-400" />
                                            <div className="min-w-0">
                                                <p className="text-base font-semibold text-slate-800 wrap-break-word">
                                                    {c.endereco || "Endereço não informado"}, {c.numero || "S/N"}
                                                </p>
                                                <p className="text-sm text-slate-500 wrap-break-word">
                                                    {localidade || "Bairro/Cidade não informados"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pagamento e total */}
                                    <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                                        <div className="flex items-end justify-between gap-3">
                                            <div className="min-w-0">
                                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                    Pagamento na entrega
                                                </span>
                                                <span className="mt-0.5 inline-flex items-center gap-2 text-base font-bold text-slate-900">
                                                    <Icon d={ICONES.cartao} className="w-5 h-5 text-slate-500" />
                                                    {pagamento}
                                                </span>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                    Total
                                                </span>
                                                <span className="block text-2xl font-extrabold text-slate-900 leading-tight">
                                                    {formatMoney(order.total)}
                                                </span>
                                            </div>
                                        </div>

                                        {order.taxaEntrega > 0 && (
                                            <p className="text-sm text-slate-500">
                                                Inclui taxa de entrega de {formatMoney(order.taxaEntrega)}
                                            </p>
                                        )}
                                        {order.trocoPara != null && (
                                            <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm font-semibold text-amber-800">
                                                Troco para {formatMoney(order.trocoPara)}: levar{" "}
                                                {formatMoney(Math.round((order.trocoPara - order.total) * 100) / 100)}
                                            </p>
                                        )}
                                    </div>

                                    {/* Itens */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                Itens do pedido
                                            </span>
                                            <span className="text-xs font-semibold text-slate-400">
                                                {order.items?.length || 0}{" "}
                                                {order.items?.length === 1 ? "item" : "itens"}
                                            </span>
                                        </div>

                                        {order.items?.length ? (
                                            <ul className="divide-y divide-slate-100 rounded-xl bg-slate-50 border border-slate-100 max-h-44 overflow-y-auto">
                                                {order.items.map((item, i) => (
                                                    <li
                                                        key={item.idProduto || i}
                                                        className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                                                    >
                                                        <p className="text-slate-700 min-w-0">
                                                            <span className="font-bold text-slate-900 mr-1.5">
                                                                {item.quantidade}x
                                                            </span>
                                                            {item.descricao}
                                                        </p>
                                                        {typeof item.precoVenda === "number" && (
                                                            <span className="text-slate-600 font-medium shrink-0">
                                                                {formatMoney(item.precoVenda * item.quantidade)}
                                                            </span>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-slate-400 italic">Sem itens registrados.</p>
                                        )}
                                    </div>

                                    {/* Observação do cliente */}
                                    {order.observacao && (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                                            <span className="font-bold">Obs.:</span> {order.observacao}
                                        </div>
                                    )}

                                    {/* Entregador */}
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor={`motoboy-${order._id}`}
                                            className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider"
                                        >
                                            Entregador
                                        </label>

                                        {assignedId ? (
                                            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                                <span className="truncate">{assignedName}</span>
                                            </div>
                                        ) : order.status !== "PENDENTE" ? (
                                            <p className="text-sm text-slate-400 italic">Nenhum entregador vinculado.</p>
                                        ) : (
                                            <select
                                                id={`motoboy-${order._id}`}
                                                value=""
                                                onChange={(e) => handleChangeMotoboy(order._id, e.target.value)}
                                                disabled={assigningId === order._id}
                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <option value="">
                                                    {assigningId === order._id
                                                        ? "Vinculando entregador..."
                                                        : "Selecionar entregador..."}
                                                </option>
                                                {motoboys.map((m) => (
                                                    <option key={m._id} value={m._id}>
                                                        {m.name}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </div>
                                </div>

                                {/* Rodapé: ações */}
                                <footer className="flex flex-wrap items-center gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
                                    {podeMudarStatus && order.status === "EM ROTA" && (
                                        <button
                                            type="button"
                                            onClick={() => handleStatus(order._id, "ENTREGUE")}
                                            disabled={statusChangingId === order._id}
                                            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Marcar como entregue
                                        </button>
                                    )}
                                    {podeMudarStatus && (
                                        <button
                                            type="button"
                                            onClick={() => handleStatus(order._id, "CANCELADO")}
                                            disabled={statusChangingId === order._id}
                                            className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                    )}
                                    <div className="ml-auto">
                                        <PrintOrderButton order={order} motoboys={motoboys} store={store} />
                                    </div>
                                </footer>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Paginação */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                    <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        ← Anterior
                    </button>
                    <span className="text-xs font-medium text-slate-500">
                        Página <strong className="text-slate-900">{currentPage}</strong> de{" "}
                        <strong className="text-slate-900">{totalPages}</strong>
                    </span>
                    <button
                        onClick={() =>
                            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                        }
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        Próxima →
                    </button>
                </div>
            )}
        </section>
    );
}