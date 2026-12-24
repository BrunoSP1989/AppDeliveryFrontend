import { formatBRL } from '../lib/formato';

export default function GridProducts({
    products,
    loading,
    searchTerm,
    totalProducts,
    totalPages,
    currentPage,
    setCurrentPage,
    handleSearchSubmit,
    searchInput,
    setSearchInput,
    onAddToCart,
    buttonLabel = "Adicionar",
    addDisabled = false,
    // Vitrine: bloqueia produto sem preço. No painel o botão continua ativo, para corrigir o preço
    requirePrice = false,
    showStock = false,
    // Painel: mostra o selo "Inativo"
    showStatus = false
}) {
    return (
        <section className="bg-white border border-stone-200/85 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-100">
                <div>
                    <h2 className="text-xl font-bold text-stone-900">Catálogo de Produtos</h2>
                    <p className="text-sm text-stone-500 mt-0.5">Explore os itens disponíveis ({totalProducts} encontrados).</p>
                </div>

                <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-72">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-stone-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </span>
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Buscar produto por descrição..."
                            className="w-full pl-9 pr-4 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-marca/30 focus:bg-white transition-all"
                        />
                    </div>

                    <button
                        type="submit"
                        className="px-4 py-2 bg-marca text-white text-sm font-semibold rounded-xl hover:bg-marca-escura transition-colors shrink-0 shadow-sm"
                    >
                        Buscar
                    </button>
                </form>
            </div>

            {loading ? (
                <div className="py-16 text-center">
                    <div className="w-6 h-6 border-3 border-marca border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-stone-500">Carregando produtos...</p>
                </div>
            ) : products.length === 0 ? (
                <div className="border-2 border-dashed border-stone-200 rounded-xl p-12 text-center bg-stone-50/50">
                    <svg className="w-12 h-12 mx-auto text-stone-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <p className="text-sm font-medium text-stone-600">Nenhum produto encontrado.</p>
                    {searchTerm && (
                        <p className="text-xs text-stone-400 mt-1">Tente buscar por outro termo ou limpe a pesquisa.</p>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => {
                        const temPreco = Number(product.precoVenda) > 0;
                        const semPreco = requirePrice && !temPreco;
                        const inativo = showStatus && !product.active;

                        return (
                        <div
                            key={product._id || product.id}
                            className="bg-white border border-stone-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                        >
                            <div>
                                <div className="relative w-full h-40 bg-stone-50 border border-stone-100 rounded-xl mb-4 flex items-center justify-center text-stone-400 group-hover:bg-stone-100/80 transition-colors overflow-hidden">
                                    {inativo && (
                                        <span className="absolute left-2 top-2 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
                                            Inativo
                                        </span>
                                    )}
                                    {product.fotoUrl ? (
                                        <img src={product.fotoUrl} alt={product.descricao} className="w-full h-full object-cover rounded-xl" />
                                    ) : (
                                        <div className="flex items-center gap-3 p-4">
                                            <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 shadow-sm flex items-center justify-center text-marca shrink-0">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M16 10l-4-2-4 2" />
                                                </svg>
                                            </div>
                                            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                                                Sem foto
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <h3 className="font-semibold text-stone-800 text-sm line-clamp-2 leading-snug">
                                    {product.descricao}
                                </h3>
                            </div>

                            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-base font-bold text-texto">
                                        {product.precoVenda ? formatBRL(product.precoVenda) : 'Consulte'}
                                    </span>
                                    {product.unidade && (
                                        <span className="text-[11px] text-stone-400 font-medium uppercase">
                                            Un: {product.unidade}
                                        </span>
                                    )}
                                    {showStock && (
                                        <span className={`text-[11px] font-semibold ${Number(product.estoque) > 0 ? "text-emerald-600" : "text-rose-500"}`}>
                                            Estoque: {Number(product.estoque ?? 0)}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => onAddToCart && onAddToCart(product)}
                                    disabled={addDisabled || semPreco}
                                    className="px-3 py-1.5 bg-marca text-white text-xs font-medium rounded-lg hover:bg-marca-escura transition-colors shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-marca"
                                >
                                    {buttonLabel}
                                </button>
                            </div>
                        </div>
                        );
                    })}
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-6 border-t border-stone-100">
                    <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 text-sm font-medium text-stone-600 bg-white border border-stone-200 rounded-xl hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        Anterior
                    </button>
                    <span className="text-sm font-medium text-stone-600">
                        Página <strong className="text-stone-900">{currentPage}</strong> de <strong className="text-stone-900">{totalPages}</strong>
                    </span>
                    <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 text-sm font-medium text-stone-600 bg-white border border-stone-200 rounded-xl hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        Próxima
                    </button>
                </div>
            )}
        </section>
    );
}