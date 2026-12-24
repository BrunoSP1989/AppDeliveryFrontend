import { formatBRL } from './formato';

export const PAYMENT_LABELS = {
    DINHEIRO: 'Dinheiro',
    CARTAO_CREDITO: 'Cartão de Crédito',
    CARTAO_DEBITO: 'Cartão de Débito',
    TICKET: 'Ticket',
    PIX: 'PIX'
};

// Um link muito longo pode falhar em alguns celulares
const MAXIMO_DE_ITENS = 40;

// Texto que o cliente envia para a loja. No WhatsApp, *texto* fica em negrito.
// pedido: resposta da API ao criar o pedido; cliente: dados digitados no checkout
export function montarMensagemPedido(pedido, cliente, nomeLoja) {
    const itens = pedido.items || [];
    const sobra = itens.length - MAXIMO_DE_ITENS;
    const taxa = Number(pedido.taxaEntrega) || 0;
    const troco = pedido.trocoPara;

    const linhas = [
        `*PEDIDO #${pedido.numeroPedido ?? ''}*`,
        nomeLoja,
        '',
        '*CLIENTE*',
        `Nome: ${cliente.nome}`,
        `Telefone: ${cliente.telefone}`,
        `Endereço: ${cliente.endereco}, ${cliente.numero}`,
        `Bairro: ${cliente.bairro}`,
        `Cidade: ${cliente.cidade}/${cliente.estado}`,
        cliente.cep ? `CEP: ${cliente.cep}` : null,
        '',
        '*PRODUTOS*',
        ...itens.slice(0, MAXIMO_DE_ITENS).map((item) =>
            `${item.quantidade}x ${item.descricao} - ${formatBRL(item.precoVenda * item.quantidade)}`),
        sobra > 0 ? `... e mais ${sobra} (lista completa no painel da loja)` : null,
        '',
        '*PAGAMENTO*',
        `Forma: ${PAYMENT_LABELS[pedido.PaymentMethod] || pedido.PaymentMethod}`,
        `Produtos: ${formatBRL(pedido.subtotal)}`,
        `Taxa de entrega: ${taxa > 0 ? formatBRL(taxa) : 'GRÁTIS'}`,
        `*TOTAL: ${formatBRL(pedido.total)}*`,
        troco ? `Troco para ${formatBRL(troco)} (levar ${formatBRL(troco - pedido.total)})` : null,
        pedido.observacao ? `\n*OBSERVAÇÃO*\n${pedido.observacao}` : null
    ];

    // Tira as linhas que não se aplicam (null). O replace troca o espaço especial do "R$ 10,00" por um comum
    return linhas
        .filter((linha) => linha !== null)
        .join('\n')
        .replace(/\u00a0/g, ' ');
}
