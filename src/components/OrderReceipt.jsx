import { formatarCnpj } from "../lib/cnpj";
import { formatarWhatsapp } from "../lib/formato";

export const PAYMENT_LABELS = {
  DINHEIRO: "Dinheiro",
  CARTAO_CREDITO: "Cartão de crédito",
  CARTAO_DEBITO: "Cartão de débito",
  TICKET: "Ticket / Vale-refeição",
  PIX: "PIX",
};

// Data do pedido: usa createdAt; se não existir, extrai do ObjectId do Mongo
export const orderDate = (order) => {
  if (order.createdAt) return new Date(order.createdAt);
  const id = String(order._id || "");
  if (/^[a-f0-9]{24}$/i.test(id)) return new Date(parseInt(id.slice(0, 8), 16) * 1000);
  return null;
};

// Número do pedido: o sequencial da loja; pedidos antigos, sem número, usam o fim do _id
export const orderLabel = (order) =>
  order.numeroPedido != null
    ? String(order.numeroPedido)
    : String(order._id || "").slice(-6).toUpperCase();

// Soma das quantidades e subtotal (pedidos antigos não têm o subtotal gravado)
export const orderTotals = (order) => {
  const items = order.items || [];
  return {
    quantidade: items.reduce((acc, i) => acc + (Number(i.quantidade) || 0), 0),
    subtotal:
      order.subtotal ||
      items.reduce((acc, i) => acc + (Number(i.precoVenda) || 0) * (Number(i.quantidade) || 0), 0),
  };
};

export const PAPER_WIDTH_MM = 80;
export const CONTENT_WIDTH_MM = 72;

// Só preto e linhas simples: impressora térmica não imprime cinza com qualidade.
// Consolas é mais nítida no papel que Courier New, que sai fina e clara
export const RECEIPT_CSS = `
  .receipt, .receipt * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .receipt {
    width: ${CONTENT_WIDTH_MM}mm;
    margin: 0 auto;
    padding: 4mm 1mm 10mm;
    background: #fff;
    font-family: Consolas, Menlo, "DejaVu Sans Mono", "Courier New", monospace;
    font-size: 13px;
    line-height: 1.35;
    color: #000;
    overflow-wrap: anywhere;
  }

  .receipt .center { text-align: center; }
  .receipt .bold { font-weight: 700; }

  /* Linha tracejada entre os blocos */
  .receipt .sep {
    border: 0;
    border-top: 1px dashed #000;
    margin: 7px 0;
    height: 0;
  }

  .receipt .store-name {
    font-size: 19px;
    font-weight: 700;
    line-height: 1.2;
    text-transform: uppercase;
    margin-bottom: 2px;
  }
  .receipt .store-info { font-size: 12px; }

  .receipt .order-number {
    font-size: 22px;
    font-weight: 700;
    line-height: 1.2;
  }
  .receipt .order-date {
    font-size: 16px;
    font-weight: 700;
  }

  /* Nome e endereço maiores: é o que o entregador lê na rua */
  .receipt .client-name {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.25;
    text-transform: uppercase;
  }
  .receipt .client-address {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.25;
  }

  /* Texto à esquerda e valor à direita */
  .receipt .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .receipt .row > span:last-child { text-align: right; }

  .receipt .item + .item { margin-top: 5px; }
  .receipt .item-desc { text-transform: uppercase; }

  .receipt .total {
    font-size: 19px;
    font-weight: 700;
    margin: 3px 0;
  }
  .receipt .total > span { white-space: nowrap; }

  .receipt .notice {
    border: 3px double #000;
    border-width: 3px 0;
    margin: 10px 0 0;
    padding: 5px 0;
    font-size: 14px;
    text-align: center;
  }
`;

// 1234.5 vira "1.234,50" (o R$ fica no título da coluna)
const valor = (v) =>
  (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Row({ label, children, className = "" }) {
  return (
    <div className={`row ${className}`}>
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}

// O entregador não sai no papel: quem entrega pode mudar depois da impressão
export default function OrderReceipt({ order, store }) {
  const c = order.client || {};
  const s = store || {};
  const items = order.items || [];
  const date = orderDate(order);

  const cidade = [c.cidade, c.estado].filter(Boolean).join("/");
  const { quantidade, subtotal } = orderTotals(order);
  const payment = PAYMENT_LABELS[order.PaymentMethod] || order.PaymentMethod;

  return (
    <div className="receipt">
      {/* LOJA */}
      <div className="center">
        <div className="store-name">{s.fantasia || "Loja"}</div>
        <div className="store-info">
          {s.address && <div>{s.address}</div>}
          {s.whatsapp && <div>WhatsApp: {formatarWhatsapp(s.whatsapp)}</div>}
          {s.cnpj && <div className="bold">CNPJ: {formatarCnpj(s.cnpj)}</div>}
        </div>
      </div>

      <hr className="sep" />

      {/* PEDIDO */}
      <div className="center">
        <div className="order-number">Pedido: {orderLabel(order)}</div>
        <div className="order-date">
          {date
            ? `${date.toLocaleDateString("pt-BR")} ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
            : order.data || "-"}
        </div>
      </div>

      <hr className="sep" />

      {/* CLIENTE */}
      <div>ENTREGAR PARA</div>
      <div className="client-name">{c.nome || "Não informado"}</div>
      <div className="client-address">
        {c.endereco || "-"}, {c.numero || "S/N"}
      </div>
      <div>{[c.bairro, cidade].filter(Boolean).join(" - ")}</div>
      {c.cep && <div>CEP: {c.cep}</div>}
      {c.telefone && <div className="bold">Tel: {c.telefone}</div>}

      <hr className="sep" />

      {/* ITENS */}
      <div># CÓDIGO DESCRIÇÃO</div>
      <Row label="QTD x VL UN R$">VL TOTAL R$</Row>

      <hr className="sep" />

      {items.map((item, i) => (
        <div className="item" key={item.idProduto || i}>
          <div className="item-desc">
            {String(i + 1).padStart(3, "0")} {item.idProduto} {item.descricao}
          </div>
          <Row label={`${Number(item.quantidade).toLocaleString("pt-BR")} x ${valor(item.precoVenda)}`}>
            {valor(item.precoVenda * item.quantidade)}
          </Row>
        </div>
      ))}

      <hr className="sep" />

      {/* TOTAIS */}
      <Row label="QTD. TOTAL DE ITENS">{quantidade.toLocaleString("pt-BR")}</Row>
      <Row label="SUBTOTAL">{valor(subtotal)}</Row>
      <Row label="TAXA DE ENTREGA">{order.taxaEntrega > 0 ? valor(order.taxaEntrega) : "GRÁTIS"}</Row>
      <Row label="VALOR TOTAL R$" className="total">{valor(order.total)}</Row>
      {payment && <Row label="PAGAMENTO" className="bold">{payment}</Row>}
      {order.trocoPara != null && (
        <>
          <Row label="TROCO PARA">{valor(order.trocoPara)}</Row>
          <Row label="LEVAR DE TROCO" className="bold">{valor(order.trocoPara - order.total)}</Row>
        </>
      )}

      <hr className="sep" />

      {order.observacao && (
        <>
          <div>OBSERVAÇÃO</div>
          <div className="bold">{order.observacao}</div>
          <hr className="sep" />
        </>
      )}

      <div className="center">Obrigado e volte sempre!</div>
      <div className="notice">NÃO É DOCUMENTO FISCAL</div>
    </div>
  );
}
