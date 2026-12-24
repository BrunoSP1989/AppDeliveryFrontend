import Link from 'next/link';
import { formatarCnpj } from '../lib/cnpj';
import { formatarWhatsapp } from '../lib/formato';

const estiloLink = 'transition-colors hover:text-white';

function Coluna({ titulo, children }) {
    return (
        <div className="min-w-0">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-marca-suave">{titulo}</h2>
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-stone-300">{children}</div>
        </div>
    );
}

// Rodapé da vitrine. Tudo vem do cadastro da loja; o que não foi preenchido não aparece
export default function StoreFooter({ store, slug }) {
    return (
        <footer className="border-t-4 border-marca bg-stone-900">
            <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr_1fr]">
                    <div className="min-w-0">
                        <p className="wrap-break-word text-lg font-bold text-white">{store.fantasia}</p>
                        {store.cnpj && (
                            <p className="mt-1 text-sm text-stone-400">CNPJ {formatarCnpj(store.cnpj)}</p>
                        )}
                    </div>

                    <Coluna titulo="Contato">
                        {store.address && (
                            <p>
                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={estiloLink}
                                >
                                    {store.address}
                                </a>
                            </p>
                        )}
                        {store.whatsapp && (
                            <p>
                                <a
                                    href={`https://wa.me/${store.whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={estiloLink}
                                >
                                    WhatsApp {formatarWhatsapp(store.whatsapp)}
                                </a>
                            </p>
                        )}
                    </Coluna>

                    <Coluna titulo="Funcionamento">
                        <p>{store.abertura && store.fechamento ? `${store.abertura} às ${store.fechamento}` : 'Horário livre'}</p>
                    </Coluna>

                    <Coluna titulo="Informações">
                        <p>
                            <Link href={`/${slug}/privacidade`} className={estiloLink}>Política de privacidade</Link>
                        </p>
                    </Coluna>
                </div>

                {/* Espaço extra embaixo no celular: o botão do carrinho fica por cima deste canto */}
                <div className="mt-10 flex flex-col gap-1 border-t border-white/10 pb-24 pt-5 text-xs text-stone-400 sm:flex-row sm:gap-4 sm:pb-8">
                    <span>© {new Date().getFullYear()} {store.fantasia}</span>
                    <span>
                        Loja online por <Link href="/" className="font-semibold text-stone-300 hover:text-white">Delivery App</Link>
                    </span>
                </div>
            </div>
        </footer>
    );
}
