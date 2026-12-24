import { formatBRL } from '../lib/formato';
import { temEntregaGratis } from '../lib/entrega';

// Aviso automático na vitrine. O valor vem das configurações da loja
export default function FreeDeliveryBanner({ store }) {
    if (!temEntregaGratis(store)) return null;

    return (
        <section aria-label="Entrega grátis" className="flex items-center gap-3 rounded-2xl bg-marca px-5 py-4 text-white">
            <svg className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h11v10H3zM14 9h4l3 4v3h-7zM7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z" />
            </svg>
            <p className="text-sm font-semibold sm:text-base">
                Entrega grátis em pedidos a partir de {formatBRL(store.entregaGratisAcima)}
            </p>
        </section>
    );
}
