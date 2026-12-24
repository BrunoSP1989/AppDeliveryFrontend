"use client";
import { useState } from 'react';
import api from '../lib/api';
import { formatBRL, lerValor } from '../lib/formato';
import { calcularTaxaEntrega, temEntregaGratis } from '../lib/entrega';
import ProductPhoto from './ProductPhoto';

const LIMITE_OBSERVACAO = 300;

const PAYMENT_LABELS = {
    DINHEIRO: 'Dinheiro',
    CARTAO_CREDITO: 'Cartão de Crédito',
    CARTAO_DEBITO: 'Cartão de Débito',
    TICKET: 'Ticket',
    PIX: 'PIX'
};

function linkWhatsapp(numero, pedido) {
    if (!numero || !pedido) return null;
    const texto = [
        `Olá! Acabei de fazer o pedido #${pedido.numeroPedido ?? ''} pelo site.`,
        `Nome: ${pedido.clienteNome || ''}`,
        `Total: ${formatBRL(pedido.total)} (${PAYMENT_LABELS[pedido.PaymentMethod] || pedido.PaymentMethod})`
    ].join('\n');
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export default function Cart({
    cartItems,
    onUpdateQuantity,
    onRemoveItem,
    onClearCart,
    storeId,
    isStoreOpen,
    storeName,
    storeSlug,
    taxaEntregaLoja = 0,
    entregaGratisAcima = null,
    storeWhatsapp
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState('cart');
    const [loading, setLoading] = useState(false);
    // Resumo do pedido confirmado pela API; enquanto existir, o modal mostra a tela de confirmação
    const [confirmedOrder, setConfirmedOrder] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('DINHEIRO');
    const [trocoPara, setTrocoPara] = useState('');
    const [observacao, setObservacao] = useState('');
    const [client, setClient] = useState({
        nome: '',
        telefone: '',
        endereco: '',
        numero: '',
        bairro: '',
        cidade: '',
        estado: '',
        cep: ''
    });

    const somaItens = cartItems.reduce((acc, item) => {
        const price = Number(item.precoVenda) || 0;
        const qty = Number(item.quantity) || 1;
        return acc + price * qty;
    }, 0);
    // Arredonda como a API: evita 49.99999 no lugar de 50
    const cartTotal = Math.round(somaItens * 100) / 100;

    const totalItems = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
    const regraEntrega = { taxaEntrega: taxaEntregaLoja, entregaGratisAcima };
    const taxaEntrega = cartItems.length > 0 ? calcularTaxaEntrega(regraEntrega, cartTotal) : 0;
    const faltaParaGratis = temEntregaGratis(regraEntrega) ? entregaGratisAcima - cartTotal : 0;
    const orderTotal = Math.round((cartTotal + taxaEntrega) * 100) / 100;

    const closeModal = () => {
        setIsOpen(false);
        if (confirmedOrder) {
            setConfirmedOrder(null);
            setStep('cart');
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setClient((prev) => ({ ...prev, [name]: value }));
    };

    const handleCheckoutSubmit = async (e) => {
        e.preventDefault();
        if (cartItems.length === 0) return;

        let trocoValor = null;
        if (paymentMethod === 'DINHEIRO') {
            trocoValor = lerValor(trocoPara);
            if (Number.isNaN(trocoValor) || (trocoValor !== null && trocoValor <= 0)) {
                alert('Informe um valor de troco válido, ou deixe em branco se não precisar de troco.');
                return;
            }
            if (trocoValor !== null && trocoValor < orderTotal) {
                alert(`O valor para troco deve ser maior ou igual ao total do pedido (${formatBRL(orderTotal)}).`);
                return;
            }
        }

        try {
            setLoading(true);
            const orderItems = cartItems.map((item) => {
                const productId = item.id || item._id || item.idProduto;

                return {
                    productId: productId,
                    id: productId,
                    _id: productId,
                    idProduto: item.idProduto,
                    descricao: item.descricao,
                    quantidade: item.quantity || 1,
                    precoVenda: item.precoVenda
                };
            });

            const payload = {
                storeId: storeId,
                items: orderItems,
                client: client,
                PaymentMethod: paymentMethod,
                trocoPara: trocoValor,
                observacao: observacao.trim()
            };

            const { data } = await api.post('/create-order', payload);

            setConfirmedOrder({ ...data, clienteNome: client.nome });
            setTrocoPara('');
            setObservacao('');
            setClient({
                nome: '',
                telefone: '',
                endereco: '',
                numero: '',
                bairro: '',
                cidade: '',
                estado: '',
                cep: ''
            });
            onClearCart();

        } catch (error) {
            console.error('Erro ao criar pedido:', {
                mensagem: error.message,
                status: error.response?.status,
                dados: error.response?.data,
                urlChamada: error.config?.url
            });
            alert(error.response?.data?.message || 'Não foi possível finalizar o pedido. Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Botão Flutuante do Carrinho */}
            <button
                onClick={() => { setIsOpen(true); setStep('cart'); setConfirmedOrder(null); }}
                className="fixed bottom-6 right-6 z-50 bg-marca text-white p-4 rounded-full shadow-lg hover:bg-marca-escura transition-all flex items-center justify-center group"
                aria-label="Abrir Carrinho"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-destaque text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                        {totalItems}
                    </span>
                )}
            </button>

            {/* Modal / Drawer - Alterado para centralizar */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs transition-opacity">
                    <div className="w-full max-w-md bg-white rounded-2xl max-h-[90vh] shadow-2xl flex flex-col p-6 overflow-y-auto animate-in fade-in zoom-in-95 duration-300">

                        <div>
                            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-lg font-bold text-stone-900">
                                        {confirmedOrder ? 'Pedido enviado' : step === 'cart' ? 'Seu Carrinho' : 'Finalizar Pedido'}
                                    </h2>
                                    {step === 'cart' && !confirmedOrder && (
                                        <span className="bg-marca-clara text-marca text-xs font-semibold px-2.5 py-0.5 rounded-full border border-marca/20">
                                            {totalItems} {totalItems === 1 ? 'item' : 'itens'}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={closeModal}
                                    aria-label="Fechar"
                                    className="p-2 text-stone-400 hover:text-stone-700 rounded-lg transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Confirmação do pedido: fica aberta até o cliente fechar */}
                            {confirmedOrder && (
                                <div className="py-5 space-y-4">
                                    <div className="text-center space-y-2">
                                        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-medium text-stone-500">
                                            {storeName ? `${storeName} recebeu seu pedido` : 'A loja recebeu seu pedido'}
                                        </p>
                                        {confirmedOrder.numeroPedido != null && (
                                            <p className="text-3xl font-extrabold text-stone-900 tracking-tight">
                                                Pedido #{confirmedOrder.numeroPedido}
                                            </p>
                                        )}
                                        <p className="text-xs text-stone-500">
                                            Guarde este número para falar com a loja sobre o seu pedido.
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-stone-50 border border-stone-100 p-4 space-y-1.5 text-xs">
                                        {(confirmedOrder.items || []).map((item) => (
                                            <div key={item.idProduto} className="flex justify-between gap-2 text-stone-700">
                                                <span className="truncate">{item.quantidade}x {item.descricao}</span>
                                                <span className="shrink-0">{formatBRL(item.precoVenda * item.quantidade)}</span>
                                            </div>
                                        ))}
                                        <div className="border-t border-stone-200 pt-1.5 mt-1.5 flex justify-between text-stone-500">
                                            <span>Subtotal</span>
                                            <span>{formatBRL(confirmedOrder.subtotal)}</span>
                                        </div>
                                        <div className="flex justify-between text-stone-500">
                                            <span>Taxa de entrega</span>
                                            <span>{confirmedOrder.taxaEntrega > 0 ? formatBRL(confirmedOrder.taxaEntrega) : 'Grátis'}</span>
                                        </div>
                                        <div className="flex justify-between text-sm font-bold text-stone-900">
                                            <span>Total</span>
                                            <span>{formatBRL(confirmedOrder.total)}</span>
                                        </div>
                                        <div className="flex justify-between text-stone-600 pt-1">
                                            <span>Pagamento na entrega</span>
                                            <span className="font-semibold">{PAYMENT_LABELS[confirmedOrder.PaymentMethod] || confirmedOrder.PaymentMethod}</span>
                                        </div>
                                        {confirmedOrder.trocoPara != null && (
                                            <div className="flex justify-between text-stone-600">
                                                <span>Troco para {formatBRL(confirmedOrder.trocoPara)}</span>
                                                <span className="font-semibold">{formatBRL(confirmedOrder.trocoPara - confirmedOrder.total)}</span>
                                            </div>
                                        )}
                                        {confirmedOrder.observacao && (
                                            <p className="text-stone-600 pt-1">
                                                <span className="font-semibold">Observação:</span> {confirmedOrder.observacao}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        {storeWhatsapp && (
                                            <a
                                                href={linkWhatsapp(storeWhatsapp, confirmedOrder)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full py-3 bg-emerald-600 text-white font-semibold text-sm rounded-xl hover:bg-emerald-700 transition-all shadow-sm flex items-center justify-center gap-2"
                                            >
                                                Falar com a loja no WhatsApp
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="w-full py-2.5 bg-stone-100 text-stone-700 font-semibold text-sm rounded-xl hover:bg-stone-200 transition-colors"
                                        >
                                            Fechar
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Passo 1: Lista do Carrinho */}
                            {step === 'cart' && !confirmedOrder && (
                                <div className="py-4 space-y-4 max-h-[50vh] overflow-y-auto">
                                    {cartItems.length === 0 ? (
                                        <div className="py-12 text-center text-stone-400 space-y-3">
                                            <div className="w-16 h-16 bg-stone-50 border border-stone-100 rounded-2xl flex items-center justify-center text-stone-300 mx-auto">
                                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                                </svg>
                                            </div>
                                            <p className="text-sm font-medium text-stone-500">Seu carrinho está vazio.</p>
                                        </div>
                                    ) : (
                                        cartItems.map((item) => (
                                            <div key={item._id || item.id} className="flex items-center justify-between gap-3 p-3 bg-stone-50/75 border border-stone-100 rounded-xl">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-12 h-12 bg-white border border-stone-200/80 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                                                        <ProductPhoto src={item.fotoUrl} alt={item.descricao} className="w-full h-full object-cover">
                                                            <svg className="w-6 h-6 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                                            </svg>
                                                        </ProductPhoto>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-xs font-semibold text-stone-800 truncate">{item.descricao}</h4>
                                                        <p className="text-xs font-bold text-texto mt-0.5">
                                                            {formatBRL(item.precoVenda)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 shrink-0">
                                                    <div className="flex items-center border border-stone-200 bg-white rounded-lg overflow-hidden shadow-2xs">
                                                        <button
                                                            onClick={() => onUpdateQuantity(item._id || item.id, (item.quantity || 1) - 1)}
                                                            className="px-2 py-1 text-stone-600 hover:bg-stone-50 text-xs font-bold"
                                                        >
                                                            -
                                                        </button>
                                                        <span className="px-2 py-1 text-xs font-semibold text-stone-800 min-w-[24px] text-center">
                                                            {item.quantity || 1}
                                                        </span>
                                                        <button
                                                            onClick={() => onUpdateQuantity(item._id || item.id, (item.quantity || 1) + 1)}
                                                            className="px-2 py-1 text-stone-600 hover:bg-stone-50 text-xs font-bold"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <button
                                                        onClick={() => onRemoveItem(item._id || item.id)}
                                                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Passo 2: Formulário do Cliente */}
                            {step === 'checkout' && !confirmedOrder && (
                                <form onSubmit={handleCheckoutSubmit} id="checkout-form" className="py-4 space-y-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-stone-600 mb-1">Nome Completo</label>
                                        <input
                                            type="text"
                                            name="nome"
                                            required
                                            value={client.nome}
                                            onChange={handleInputChange}
                                            placeholder="Seu nome"
                                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-stone-600 mb-1">Telefone / WhatsApp</label>
                                        <input
                                            type="text"
                                            name="telefone"
                                            required
                                            value={client.telefone}
                                            onChange={handleInputChange}
                                            placeholder="(00) 00000-0000"
                                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="col-span-2">
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">Endereço (Rua)</label>
                                            <input
                                                type="text"
                                                name="endereco"
                                                required
                                                value={client.endereco}
                                                onChange={handleInputChange}
                                                placeholder="Nome da rua"
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">Número</label>
                                            <input
                                                type="text"
                                                name="numero"
                                                required
                                                value={client.numero}
                                                onChange={handleInputChange}
                                                placeholder="Nº"
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">Bairro</label>
                                            <input
                                                type="text"
                                                name="bairro"
                                                required
                                                value={client.bairro}
                                                onChange={handleInputChange}
                                                placeholder="Bairro"
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">CEP</label>
                                            <input
                                                type="text"
                                                name="cep"
                                                value={client.cep}
                                                onChange={handleInputChange}
                                                placeholder="00000-000"
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">Cidade</label>
                                            <input
                                                type="text"
                                                name="cidade"
                                                required
                                                value={client.cidade}
                                                onChange={handleInputChange}
                                                placeholder="Cidade"
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">Estado</label>
                                            <input
                                                type="text"
                                                name="estado"
                                                required
                                                value={client.estado}
                                                onChange={handleInputChange}
                                                placeholder="UF"
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-stone-600 mb-1">Forma de Pagamento</label>
                                        <select
                                            name="PaymentMethod"
                                            value={paymentMethod}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                        >
                                            <option value="DINHEIRO">Dinheiro</option>
                                            <option value="CARTAO_CREDITO">Cartão de Crédito</option>
                                            <option value="CARTAO_DEBITO">Cartão de Débito</option>
                                            <option value="TICKET">Ticket</option>
                                            <option value="PIX">PIX</option>
                                        </select>
                                    </div>

                                    {paymentMethod === 'DINHEIRO' && (
                                        <div>
                                            <label className="block text-xs font-semibold text-stone-600 mb-1">
                                                Troco para quanto? <span className="font-normal text-stone-400">(deixe em branco se não precisar)</span>
                                            </label>
                                            <input
                                                type="text"
                                                inputMode="decimal"
                                                name="trocoPara"
                                                value={trocoPara}
                                                onChange={(e) => setTrocoPara(e.target.value)}
                                                placeholder={`Ex.: ${formatBRL(Math.ceil(orderTotal / 10) * 10 || 50)}`}
                                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none"
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                                            Observação <span className="font-normal text-stone-400">(opcional)</span>
                                        </label>
                                        <textarea
                                            name="observacao"
                                            rows={2}
                                            maxLength={LIMITE_OBSERVACAO}
                                            value={observacao}
                                            onChange={(e) => setObservacao(e.target.value)}
                                            placeholder="Ex.: sem cebola, portão azul, ponto de referência..."
                                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-marca/30 focus:bg-white outline-none resize-none"
                                        />
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Rodapé / Botões */}
                        {!confirmedOrder && (
                            <div className="pt-4 mt-auto border-t border-stone-100 space-y-3 shrink-0">
                                {cartItems.length > 0 && (
                                    <div className="space-y-1 text-xs text-stone-500">
                                        <div className="flex items-center justify-between">
                                            <span>Subtotal</span>
                                            <span>{formatBRL(cartTotal)}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>Taxa de entrega</span>
                                            <span className={taxaEntrega > 0 ? '' : 'font-semibold text-marca'}>
                                                {taxaEntrega > 0 ? formatBRL(taxaEntrega) : 'Grátis'}
                                            </span>
                                        </div>
                                        {faltaParaGratis > 0 && (
                                            <p className="rounded-lg bg-marca-clara px-3 py-2 text-center font-medium text-marca">
                                                Faltam {formatBRL(faltaParaGratis)} para a entrega sair grátis
                                            </p>
                                        )}
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-stone-500">Total:</span>
                                    <span className="text-lg font-extrabold text-stone-900">
                                        {formatBRL(orderTotal)}
                                    </span>
                                </div>

                                {step === 'cart' ? (
                                    <>
                                        {!isStoreOpen && (
                                            <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-700 ring-1 ring-amber-200">
                                                A loja está fechada no momento. Volte mais tarde para fazer seu pedido.
                                            </p>
                                        )}
                                        <button
                                            onClick={() => setStep('checkout')}
                                            disabled={cartItems.length === 0 || !isStoreOpen}
                                            className="w-full py-3 bg-marca text-white font-semibold text-sm rounded-xl hover:bg-marca-escura disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2"
                                        >
                                            Continuar para Dados
                                        </button>
                                    </>
                                ) : (
                                    <>
                                    {/* Abre em outra aba para não perder o carrinho */}
                                    <p className="text-center text-xs leading-relaxed text-stone-500">
                                        Seus dados serão usados por {storeName} para atender e entregar este pedido.{' '}
                                        <a
                                            href={`/${storeSlug}/privacidade`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-semibold text-marca underline"
                                        >
                                            Política de privacidade
                                        </a>
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setStep('cart')}
                                            className="w-1/3 py-2.5 bg-stone-100 text-stone-700 font-semibold text-xs rounded-xl hover:bg-stone-200 transition-colors"
                                        >
                                            Voltar
                                        </button>
                                        <button
                                            type="submit"
                                            form="checkout-form"
                                            disabled={loading}
                                            className="w-2/3 py-2.5 bg-marca text-white font-semibold text-xs rounded-xl hover:bg-marca-escura disabled:opacity-40 transition-all shadow-sm flex items-center justify-center gap-2"
                                        >
                                            {loading ? 'Enviando...' : 'Confirmar Pedido'}
                                        </button>
                                    </div>
                                    </>
                                )}
                            </div>
                        )}

                    </div>
                </div>
            )}
        </>
    );
}