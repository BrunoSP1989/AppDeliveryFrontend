import { getImageProps } from 'next/image';
import { PAYMENT_LABELS, orderDate, orderLabel, orderTotals } from '../components/OrderReceipt';
import { formatarCnpj } from './cnpj';
import { formatarWhatsapp, formatBRL } from './formato';

// PDF do pedido em folha A4. O cupom da impressora térmica fica em OrderReceipt.jsx.
// Medidas em milímetros, contadas a partir do canto superior esquerdo da folha
const MARGEM = 15;
const LARGURA = 180; // 210 da folha menos as duas margens
const DIREITA = MARGEM + LARGURA;
const FIM_DA_FOLHA = 278; // abaixo disso fica o número da página
const LOGO = 30;

// As larguras somam LARGURA
const COLUNAS = [
    { titulo: 'CÓD.', largura: 25 },
    { titulo: 'PRODUTO', largura: 83 },
    { titulo: 'QTDE', largura: 18, direita: true },
    { titulo: 'VALOR UNIT.', largura: 27, direita: true },
    { titulo: 'VALOR TOTAL', largura: 27, direita: true }
];

const numero = (v, casas = 2) =>
    (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: 3 });

// A letra padrão do PDF não tem emojis nem símbolos especiais: tira o que ela não desenha.
// O espaço especial do "R$ 10,00" (\xa0) vira um comum, para alinhar à direita
const limpar = (texto) =>
    String(texto ?? '')
        .replace(/[–—]/g, '-')
        .replace(/[^\n\x20-\x7e\xa0-\xff]/g, '')
        .replace(/[ \xa0]+/g, ' ')
        .trim();

// Carrega a logo pelo próprio site (como o <Image>). Se falhar, o PDF sai sem logo
async function carregarLogo(url) {
    if (!url) return null;
    try {
        const { props } = getImageProps({ src: url, alt: '', width: 256, height: 256 });
        const img = new Image();
        img.src = props.src;
        await img.decode();

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; // JPEG não tem fundo transparente
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        return { dados: canvas.toDataURL('image/jpeg', 0.9), proporcao: canvas.width / canvas.height };
    } catch (erro) {
        console.error('PDF sem logo:', erro);
        return null;
    }
}

export async function gerarPedidoPdf(order, store) {
    const [{ jsPDF }, logo] = await Promise.all([import('jspdf'), carregarLogo(store?.logoStoreUrl)]);
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const c = order.client || {};
    const s = store || {};
    let y = MARGEM; // altura em que a próxima linha será escrita

    const fonte = (tamanho, negrito = false) => pdf.setFont('helvetica', negrito ? 'bold' : 'normal').setFontSize(tamanho);
    const linha = (espessura = 0.5) => pdf.setLineWidth(espessura).line(MARGEM, y, DIREITA, y);
    const garantirEspaco = (altura) => {
        if (y + altura <= FIM_DA_FOLHA) return false;
        pdf.addPage();
        y = MARGEM;
        return true;
    };
    // "RÓTULO: valor", com o rótulo em negrito. Texto comprido continua na linha de baixo
    const campo = (rotulo, valor, x = MARGEM + 3, largura = DIREITA - x - 3) => {
        fonte(10, true).text(`${rotulo}:`, x, y);
        const recuo = pdf.getTextWidth(`${rotulo}: `) + 1;
        const partes = fonte(10).splitTextToSize(limpar(valor) || '-', largura - recuo);
        pdf.text(partes, x + recuo, y);
        return partes.length * 4.5;
    };

    // LOJA
    if (logo) {
        const largura = logo.proporcao >= 1 ? LOGO : LOGO * logo.proporcao;
        const altura = logo.proporcao >= 1 ? LOGO / logo.proporcao : LOGO;
        pdf.addImage(logo.dados, 'JPEG', MARGEM + (LOGO - largura) / 2, y + (LOGO - altura) / 2, largura, altura);
    }
    const fimDaLogo = logo ? y + LOGO : y;
    const larguraLoja = logo ? LARGURA - 2 * (LOGO + 4) : LARGURA;
    const centralizado = (texto, tamanho, negrito, altura) => {
        for (const parte of fonte(tamanho, negrito).splitTextToSize(limpar(texto), larguraLoja)) {
            y += altura;
            pdf.text(parte, 105, y, { align: 'center' });
        }
    };
    centralizado(s.fantasia || 'Loja', 16, true, 7);
    if (s.cnpj) centralizado(`CNPJ: ${formatarCnpj(s.cnpj)}`, 10, false, 6);
    if (s.address) centralizado(s.address, 10, false, 5);
    if (s.whatsapp) centralizado(`WhatsApp: ${formatarWhatsapp(s.whatsapp)}`, 10, false, 5);
    y = Math.max(y, fimDaLogo) + 5;
    linha();

    // PEDIDO
    y += 7;
    const data = orderDate(order);
    fonte(13, true).text(`PEDIDO Nº ${orderLabel(order)}`, MARGEM + 3, y);
    fonte(10).text(
        data ? data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).replace(',', '') : limpar(order.data),
        DIREITA - 3, y, { align: 'right' }
    );
    y += 4;
    linha();

    // CLIENTE
    y += 6;
    y += campo('CLIENTE', c.nome) + 1.5;
    y += campo('ENDEREÇO', `${c.endereco || '-'}, ${c.numero || 'S/N'}`) + 1.5;
    y += Math.max(campo('BAIRRO', c.bairro, MARGEM + 3, 75), campo('CIDADE', c.cidade, 95, 70), campo('UF', c.estado, 170, 22)) + 1.5;
    y += Math.max(campo('TEL', c.telefone, MARGEM + 3, 75), campo('CEP', c.cep, 95, 70));
    linha();

    // ITENS
    y += 7;
    fonte(11, true).text('ITENS', 105, y, { align: 'center' });
    y += 3;

    // Uma linha da tabela, com bordas. A altura acompanha a descrição mais comprida
    const linhaDaTabela = (valores, negrito = false) => {
        fonte(9, negrito);
        const celulas = valores.map((v, i) => pdf.splitTextToSize(limpar(v), COLUNAS[i].largura - 3));
        const altura = Math.max(...celulas.map((t) => t.length)) * 4 + 2.5;
        const novaFolha = garantirEspaco(altura);
        if (novaFolha && !negrito) linhaDaTabela(COLUNAS.map((col) => col.titulo), true);
        fonte(9, negrito);
        pdf.setLineWidth(0.2);
        let x = MARGEM;
        COLUNAS.forEach((col, i) => {
            pdf.rect(x, y, col.largura, altura);
            pdf.text(celulas[i], col.direita ? x + col.largura - 1.5 : x + 1.5, y + 4.3, { align: col.direita ? 'right' : 'left' });
            x += col.largura;
        });
        y += altura;
    };
    linhaDaTabela(COLUNAS.map((col) => col.titulo), true);
    for (const item of order.items || []) {
        linhaDaTabela([
            item.idProduto,
            item.descricao,
            numero(item.quantidade, 0),
            numero(item.precoVenda),
            numero(item.precoVenda * item.quantidade)
        ]);
    }

    // TOTAIS E PAGAMENTO: ficam juntos na mesma folha
    const { quantidade, subtotal } = orderTotals(order);
    garantirEspaco(48);
    const valor = (rotulo, texto, tamanho = 10, negrito = false) => {
        y += tamanho * 0.6;
        fonte(tamanho, negrito).text(rotulo, MARGEM + 3, y);
        pdf.text(limpar(texto), DIREITA - 1.5, y, { align: 'right' });
    };
    y += 1;
    valor('QUANTIDADE DE ITENS', numero(quantidade, 0));
    valor('SUBTOTAL', formatBRL(subtotal));
    valor('TAXA DE ENTREGA', order.taxaEntrega > 0 ? formatBRL(order.taxaEntrega) : 'GRÁTIS');
    y += 1;
    valor('TOTAL', formatBRL(order.total), 13, true);
    y += 4;
    linha();
    y += 1;
    valor('FORMA DE PAGAMENTO', PAYMENT_LABELS[order.PaymentMethod] || order.PaymentMethod || '-', 10, true);
    if (order.trocoPara != null) valor('TROCO PARA', formatBRL(order.trocoPara));
    y += 4;
    linha();

    if (order.observacao) {
        const partes = fonte(10).splitTextToSize(limpar(order.observacao), LARGURA - 6);
        garantirEspaco(12 + partes.length * 4.5);
        y += 6;
        fonte(10, true).text('OBSERVAÇÃO', MARGEM + 3, y);
        y += 5;
        fonte(10).text(partes, MARGEM + 3, y);
        y += partes.length * 4.5;
    }

    // Rodapé de cada folha
    const folhas = pdf.getNumberOfPages();
    for (let i = 1; i <= folhas; i++) {
        pdf.setPage(i);
        fonte(8).text('Não é documento fiscal', MARGEM, 287);
        if (folhas > 1) pdf.text(`Página ${i} de ${folhas}`, DIREITA, 287, { align: 'right' });
    }

    pdf.save(`pedido-${orderLabel(order)}.pdf`);
}
