// Mensagem da loja para o cliente. Usada na vitrine e na prévia do painel.
// O React mostra o texto como texto: HTML digitado pelo lojista não é executado.
export default function StoreMessage({ mensagem }) {
    if (!mensagem?.trim()) return null;

    return (
        <section
            aria-label="Mensagem da loja"
            className="flex items-start gap-3 rounded-2xl border border-marca/20 bg-marca-clara px-5 py-4"
        >
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-marca" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h8M8 14h5m-9 6V6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H8l-4 3z" />
            </svg>
            {/* whitespace-pre-line mantém as quebras de linha */}
            <p className="min-w-0 whitespace-pre-line wrap-anywhere text-sm font-medium leading-relaxed text-stone-800">
                {mensagem.trim()}
            </p>
        </section>
    );
}
