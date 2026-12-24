// Mostra o CNPJ com pontuação. Aceita letras: são válidas desde julho de 2026
export const formatarCnpj = (valor) =>
    String(valor || '')
        .replace(/[^a-z0-9]/gi, '')
        .toUpperCase()
        .replace(/^(.{2})(.{3})(.{3})(.{4})(\d{2})$/, '$1.$2.$3/$4-$5');
