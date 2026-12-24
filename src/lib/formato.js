// Formatos brasileiros usados nas telas

// 49.9 vira "R$ 49,90"
export const formatBRL = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Lê um valor digitado: aceita "50", "50,00", "50.00" e "1.000,00".
// Vazio devolve null; texto inválido devolve NaN
export const lerValor = (texto) => {
    const limpo = String(texto ?? '').replace(/\s/g, '').replace('R$', '');
    if (!limpo) return null;
    // Vírgula é o separador decimal; "1.000" sem vírgula é milhar
    const normalizado = limpo.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(limpo)
        ? limpo.replace(/\./g, '').replace(',', '.')
        : limpo;
    const numero = Number(normalizado);
    return Number.isFinite(numero) ? numero : NaN;
};

// 70 vira "70,0%"
export const formatPercent = (valor) => `${Number(valor).toFixed(1).replace('.', ',')}%`;

// Preço para campo de formulário: 49.9 vira "49,90"; vazio continua vazio
export const precoParaCampo = (valor) =>
    valor === null || valor === undefined || valor === '' ? '' : Number(valor).toFixed(2).replace('.', ',');
