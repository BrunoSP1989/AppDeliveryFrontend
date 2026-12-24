// Mesma conta do backend (src/utils/entrega.js), para o cliente ver a taxa antes de finalizar.
// O valor que vale é o que a API calcula ao criar o pedido.
export function calcularTaxaEntrega({ taxaEntrega, entregaGratisAcima }, subtotal) {
    if (entregaGratisAcima > 0 && subtotal >= entregaGratisAcima) return 0;
    return Number(taxaEntrega) || 0;
}

// Só faz sentido anunciar se a loja cobra entrega e definiu um valor
export const temEntregaGratis = (loja) => loja?.taxaEntrega > 0 && loja?.entregaGratisAcima > 0;
