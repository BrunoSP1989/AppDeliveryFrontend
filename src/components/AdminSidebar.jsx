"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "../app/context/AuthContext";

const ICONS = {
    produtos: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
    pedidos: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
    motoboys: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0",
    relatorios: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    configuracoes: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z",
    sair: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
    menu: "M4 6h16M4 12h16M4 18h16",
    fechar: "M6 18L18 6M6 6l12 12",
};

function Icon({ name, className = "h-5 w-5" }) {
    return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d={ICONS[name]} />
        </svg>
    );
}

// Logo da loja (ou a inicial do nome, quando não houver logo)
function StoreLogo({ logoUrl, storeName, size }) {
    const px = size === "lg" ? 80 : 32;
    const box = size === "lg" ? "h-20 w-20 rounded-2xl" : "h-8 w-8 rounded-lg";

    if (logoUrl) {
        return (
            <div className={`relative shrink-0 overflow-hidden bg-white shadow-lg shadow-black/30 ring-1 ring-white/15 ${box}`}>
                <Image
                    src={logoUrl}
                    alt={`Logo ${storeName || "da loja"}`}
                    fill
                    sizes={`${px}px`}
                    className="object-cover"
                />
            </div>
        );
    }

    return (
        <div
            className={`flex shrink-0 items-center justify-center bg-linear-to-br from-blue-500 to-indigo-600 font-bold text-white shadow-lg shadow-blue-900/40 ring-1 ring-white/15 ${box} ${size === "lg" ? "text-3xl" : "text-sm"}`}
        >
            {(storeName || "L").charAt(0).toUpperCase()}
        </div>
    );
}

function StoreStatus({ isStoreActive }) {
    if (typeof isStoreActive !== "boolean") return null;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${isStoreActive
                ? "bg-emerald-500/10 text-emerald-300 ring-emerald-400/25"
                : "bg-white/5 text-slate-300 ring-white/15"
                }`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${isStoreActive ? "bg-emerald-400" : "bg-slate-400"}`} />
            {isStoreActive ? "Loja aberta" : "Loja fechada"}
        </span>
    );
}

function SidebarContent({ storeName, logoUrl, isStoreActive, items, active, onSelect }) {
    const { logout } = useAuth();
    const router = useRouter();
    const params = useParams();
    const slug = params?.slug || '';

    async function handleLogout() {
        try {
            await logout(); // Limpa o cookie http-only no backend e zera o user no context
        } catch (error) {
            console.error("Erro ao fazer logout:", error);
        } finally {
            router.replace(`/${slug}/admin/login`); // Redireciona mesmo se a API falhar, pois o user já foi zerado
        }
    }

    return (
        <div className="flex h-full flex-col bg-linear-to-b from-slate-700 via-slate-800 to-slate-800 text-slate-200">
            {/* Marca / loja */}
            <div className="relative px-5 pb-6 pt-8">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-blue-400/15 to-transparent" />
                <div className="relative flex flex-col items-center text-center">
                    <StoreLogo logoUrl={logoUrl} storeName={storeName} size="lg" />
                    <p className="mt-4 w-full truncate text-base font-semibold text-white" title={storeName}>
                        {storeName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">Painel administrativo</p>
                    <div className="mt-3">
                        <StoreStatus isStoreActive={isStoreActive} />
                    </div>
                </div>
            </div>

            <div className="mx-5 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />

            {/* Navegação */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
                <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Gerenciar
                </p>
                {items.map((item) => {
                    const isActive = active === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onSelect(item.id)}
                            aria-current={isActive ? "page" : undefined}
                            className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${isActive
                                ? "bg-white/15 text-white shadow-inner shadow-white/5"
                                : "text-slate-300 hover:bg-white/10 hover:text-white"
                                }`}
                        >
                            {/* Marcador lateral do item ativo */}
                            <span
                                className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-blue-400 transition-opacity ${isActive ? "opacity-100" : "opacity-0"}`}
                            />
                            <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${isActive
                                    ? "bg-blue-500 text-white shadow-md shadow-blue-900/50"
                                    : "bg-white/8 text-slate-300 group-hover:bg-white/15 group-hover:text-white"
                                    }`}
                            >
                                <Icon name={item.icon} className="h-4.5 w-4.5" />
                            </span>
                            <span className="flex-1 text-left">{item.label}</span>
                            {typeof item.badge === "number" && item.badge > 0 && (
                                <span
                                    className={`min-w-6 rounded-full px-2 py-0.5 text-center text-[11px] font-semibold tabular-nums ${isActive
                                        ? "bg-blue-500/25 text-blue-100"
                                        : "bg-white/10 text-slate-200 group-hover:bg-white/15"
                                        }`}
                                >
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Rodapé */}
            <div className="border-t border-white/10 p-3">
                <button
                    onClick={handleLogout}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 transition-colors group-hover:bg-rose-500/15">
                        <Icon name="sair" className="h-4.5 w-4.5" />
                    </span>
                    Sair
                </button>
            </div>
        </div>
    );
}

export default function AdminSidebar({ storeName, logoUrl, isStoreActive, items, active, onSelect }) {
    const [open, setOpen] = useState(false);

    function handleSelect(id) {
        onSelect(id);
        setOpen(false);
    }

    const contentProps = { storeName, logoUrl, isStoreActive, items, active, onSelect: handleSelect };

    return (
        <>
            {/* Desktop: fixa à esquerda */}
            <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-slate-700 lg:block">
                <SidebarContent {...contentProps} />
            </aside>

            {/* Mobile: barra superior */}
            <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-slate-700 bg-slate-700 px-4 py-3 lg:hidden">
                <div className="flex min-w-0 items-center gap-2.5">
                    <StoreLogo logoUrl={logoUrl} storeName={storeName} size="sm" />
                    <p className="truncate text-sm font-semibold text-white">{storeName}</p>
                </div>
                <button
                    onClick={() => setOpen(true)}
                    className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10"
                    aria-label="Abrir menu"
                >
                    <Icon name="menu" />
                </button>
            </div>

            {/* Mobile: gaveta */}
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />
                    <div className="absolute inset-y-0 left-0 w-72 shadow-xl">
                        <button
                            onClick={() => setOpen(false)}
                            className="absolute right-3 top-4 z-10 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                            aria-label="Fechar menu"
                        >
                            <Icon name="fechar" />
                        </button>
                        <SidebarContent {...contentProps} />
                    </div>
                </div>
            )}
        </>
    );
}
