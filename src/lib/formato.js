// Formatos brasileiros usados nas telas

// 49.9 vira "R$ 49,90"
export const formatBRL = (valor) =>
    (Number(valor) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// 70 vira "70,0%"
export const formatPercent = (valor) => `${Number(valor).toFixed(1).replace('.', ',')}%`;

// Preço para campo de formulário: 49.9 vira "49,90"; vazio continua vazio
export const precoParaCampo = (valor) =>
    valor === null || valor === undefined || valor === '' ? '' : Number(valor).toFixed(2).replace('.', ',');
