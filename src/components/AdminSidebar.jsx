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
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d={ICONS[name]} />
        </svg>
    );
}

function SidebarContent({ storeName, logoUrl, items, active, onSelect }) {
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
        <div className="flex h-full flex-col bg-slate-900 text-slate-300">
            {/* Marca / loja */}
            <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
                {logoUrl ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white">
                        <Image
                            src={logoUrl}
                            alt={`Logo ${storeName || "da loja"}`}
                            fill
                            sizes="40px"
                            className="object-cover"
                        />
                    </div>
                ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                        {(storeName || "L").charAt(0).toUpperCase()}
                    </div>
                )}
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{storeName}</p>
                    <p className="text-xs text-slate-500">Painel administrativo</p>
                </div>
            </div>

            {/* Navegação */}
            <nav className="flex-1 space-y-1 px-3 py-4">
                <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Gerenciar
                </p>
                {items.map((item) => {
                    const isActive = active === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onSelect(item.id)}
                            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`}
                        >
                            <Icon name={item.icon} />
                            <span className="flex-1 text-left">{item.label}</span>
                            {typeof item.badge === "number" && item.badge > 0 && (
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${isActive
                                            ? "bg-white/20 text-white"
                                            : "bg-slate-800 text-slate-300 group-hover:bg-slate-700"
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
            <div className="border-t border-slate-800 p-3">
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                >
                    <Icon name="sair" />
                    Sair
                </button>
            </div>
        </div>
    );
}

export default function AdminSidebar({ storeName, logoUrl, items, active, onSelect }) {
    const [open, setOpen] = useState(false);

    function handleSelect(id) {
        onSelect(id);
        setOpen(false);
    }

    return (
        <>
            {/* Desktop: fixa à esquerda */}
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
                <SidebarContent
                    storeName={storeName}
                    logoUrl={logoUrl}
                    items={items}
                    active={active}
                    onSelect={handleSelect}
                />
            </aside>

            {/* Mobile: barra superior */}
            <div className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3 lg:hidden">
                <p className="truncate text-sm font-semibold text-white">{storeName}</p>
                <button
                    onClick={() => setOpen(true)}
                    className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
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
                    <div className="absolute inset-y-0 left-0 w-64 shadow-xl">
                        <button
                            onClick={() => setOpen(false)}
                            className="absolute right-3 top-4 z-10 rounded-lg p-1 text-slate-400 hover:text-white"
                            aria-label="Fechar menu"
                        >
                            <Icon name="fechar" />
                        </button>
                        <SidebarContent
                            storeName={storeName}
                            logoUrl={logoUrl}
                            items={items}
                            active={active}
                            onSelect={handleSelect}
                        />
                    </div>
                </div>
            )}
        </>
    );
}