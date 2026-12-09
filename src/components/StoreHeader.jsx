'use client';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../app/context/AuthContext';// Ajuste o caminho se necessário

export default function StoreHeader({ store }) {
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const slug = params?.slug || store?.slug || '';

    const handleClick = () => {
        if (user) {
            router.push(`/${slug}/admin`);
        } else {
            router.push(`/${slug}/admin/login`);
        }
    };

    return (
        <header className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Faixa de destaque superior */}
            <div className="h-1.5 w-full bg-linear-to-r from-teal-600 via-teal-500 to-cyan-500" />

            <div className="p-6 sm:p-8">
                {/* Topo: identidade + ação */}
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                        {store?.logoStoreUrl ? (
                            /* Logo da loja */
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200 sm:h-24 sm:w-24">
                                <Image
                                    src={store.logoStoreUrl}
                                    alt={`Logo ${store?.fantasia || 'da loja'}`}
                                    fill
                                    sizes="(min-width: 640px) 96px, 80px"
                                    className="object-cover"
                                    priority
                                />
                            </div>
                        ) : (
                            /* Monograma com as iniciais da loja */
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-teal-600 to-cyan-600 text-2xl font-bold text-white shadow-md shadow-teal-600/20 sm:h-24 sm:w-24 sm:text-3xl">
                                {(store?.fantasia || 'Loja')
                                    .split(' ')
                                    .filter((w) => w.length > 2)
                                    .slice(0, 2)
                                    .map((w) => w[0].toUpperCase())
                                    .join('') || 'L'}
                            </div>
                        )}

                        <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                    {store?.fantasia || 'Nome da Loja'}
                                </h1>

                                {/* Badge de Status */}
                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${store?.active
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                    : 'bg-slate-100 text-slate-600 ring-slate-500/20'
                                    }`}>
                                    <span className="relative flex h-2 w-2">
                                        {store?.active && (
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                                        )}
                                        <span className={`relative inline-flex h-2 w-2 rounded-full ${store?.active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                    </span>
                                    {store?.active ? 'Aberto agora' : 'Fechado'}
                                </span>
                            </div>

                            <p className="text-xs text-slate-500">
                                CNPJ{' '}
                                <span className="font-mono tabular-nums text-slate-600">
                                    {store?.cnpj
                                        ? String(store.cnpj).replace(/\D/g, '').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
                                        : 'Não informado'}
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Botão Dinâmico ADMIN / LOGIN */}
                    <button
                        type="button"
                        onClick={handleClick}
                        className={`group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] ${user
                            ? 'bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline-slate-900'
                            : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-teal-600'
                            }`}
                    >
                        {user ? (
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        ) : (
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                        )}
                        {user ? 'Painel admin' : 'Área do lojista'}
                        <svg className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>

                {/* Informações */}
                <div className="mt-6 grid grid-cols-1 gap-5 rounded-xl border border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Horário */}
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 ring-1 ring-slate-200">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">Funcionamento</span>
                            <span className="block truncate text-sm font-medium text-slate-700">
                                {store?.abertura && store?.fechamento ? `${store.abertura} às ${store.fechamento}` : 'Horário livre'}
                            </span>
                        </span>
                    </div>

                    {/* E-mail */}
                    <a
                        href={store?.email ? `mailto:${store.email}` : undefined}
                        title={store?.email}
                        className="group -m-2 flex min-w-0 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white"
                    >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 ring-1 ring-slate-200 transition-colors group-hover:bg-teal-50 group-hover:ring-teal-200">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">E-mail</span>
                            <span className="block truncate text-sm font-medium text-slate-700 group-hover:text-slate-900">
                                {store?.email || 'Não informado'}
                            </span>
                        </span>
                    </a>

                    {/* Endereço */}
                    <a
                        href={store?.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}` : undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={store?.address}
                        className="group -m-2 flex min-w-0 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white"
                    >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 ring-1 ring-slate-200 transition-colors group-hover:bg-teal-50 group-hover:ring-teal-200">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">Endereço</span>
                            <span className="block truncate text-sm font-medium text-slate-700 group-hover:text-slate-900">
                                {store?.address || 'Não informado'}
                            </span>
                        </span>
                    </a>
                </div>
            </div>
        </header>
    );
}