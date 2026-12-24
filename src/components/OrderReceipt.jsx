import { formatarCnpj } from "../lib/cnpj";

const money = (v) =>
  typeof v === "number"
    ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : v ?? "-";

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

export const PAPER_WIDTH_MM = 80;
export const CONTENT_WIDTH_MM = 72;

export const RECEIPT_CSS = `
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .receipt {
    width: ${CONTENT_WIDTH_MM}mm;
    margin: 0 auto;
    padding: 4mm 1mm 10mm;
    background: #fff;
    font-family: "Courier New", "Lucida Console", Courier, monospace;
    font-size: 12px;
    line-height: 1.35;
    color: #000;
    overflow-wrap: anywhere;
  }

  .receipt .center { text-align: center; }
  .receipt .bold { font-weight: 700; }
  .receipt .upper { text-transform: uppercase; }
  .receipt .small { font-size: 10px; }

  /* Separadores no estilo cupom */
  .receipt .sep {
    border: 0;
    border-top: 1px dashed #000;
    margin: 6px 0;
    height: 0;
  }
  .receipt .sep.double {
    border-top: 3px double #000;
  }

  .receipt .section-title {
    text-align: center;
    font-weight: 700;
    font-size: 11px;
    letter-spacing: 2px;
    margin: 2px 0 4px;
  }

  /* Cabeçalho da loja */
  .receipt .store-name {
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    text-align: center;
    line-height: 1.15;
    margin-bottom: 3px;
  }
  .receipt .store-info {
    text-align: center;
    font-size: 10px;
    line-height: 1.45;
  }

  /* Nº do pedido */
  .receipt .order-number {
    text-align: center;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 2px;
    line-height: 1.2;
    margin: 2px 0;
  }
  .receipt .doc-type {
    text-align: center;
    font-size: 10px;
    letter-spacing: 1px;
  }

  /* Linhas rótulo/valor */
  .receipt .kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin: 1px 0;
  }
  .receipt .kv > span:last-child { text-align: right; }

  .receipt .field { margin: 2px 0; }
  .receipt .field .lbl {
    font-size: 10px;
    font-weight: 700;
  }

  .receipt .client-name {
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
  }

  /* Itens */
  .receipt .items-head {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    font-weight: 700;
    padding-bottom: 2px;
  }
  .receipt .item { padding: 3px 0; }
  .receipt .item + .item { border-top: 1px dotted #000; }
  .receipt .item-desc {
    font-weight: 700;
    text-transform: uppercase;
  }
  .receipt .item-calc {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
  }
  .receipt .item-calc .item-total {
    font-weight: 700;
    white-space: nowrap;
  }

  /* Total */
  .receipt .total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 17px;
    font-weight: 700;
    margin: 4px 0;
  }

  .receipt .notice {
    text-align: center;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.5px;
    margin-top: 4px;
  }

  .receipt .footer {
    text-align: center;
    font-size: 11px;
    margin-top: 2px;
  }
`;

export default function OrderReceipt({ order, motoboys = [], store = {} }) {
  const c = order.client || {};
  const s = store || {};
  const items = order.items || [];

  const shortId = orderLabel(order);
  const date = orderDate(order);

  const assignedId = order.motoboyId?._id || order.motoboyId || "";
  const motoboyName =
    motoboys.find((m) => m._id === assignedId)?.name || order.motoboyId?.name || "";

  const cidade = c.cidade ? (c.estado ? `${c.cidade}/${c.estado}` : c.cidade) : "";
  const totalQty = items.reduce((acc, i) => acc + (Number(i.quantidade) || 0), 0);
  const subtotal = items.reduce(
    (acc, i) => acc + (Number(i.precoVenda) || 0) * (Number(i.quantidade) || 0),
    0
  );
  const payment = PAYMENT_LABELS[order.PaymentMethod] || order.PaymentMethod;

  return (
    <div className="receipt">
      {/* LOJA */}
      <div className="store-name">{s.fantasia || "Loja"}</div>
      <div className="store-info">
        {s.razaoSocial && <div>{s.razaoSocial}</div>}
        {s.cnpj && <div>CNPJ: {formatarCnpj(s.cnpj)}</div>}
        {s.address && <div>{s.address}</div>}
        {s.telefone && <div>Tel: {s.telefone}</div>}
      </div>

      <hr className="sep double" />

      {/* PEDIDO */}
      <div className="doc-type">CUPOM DE PEDIDO - DELIVERY</div>
      <div className="order-number">PEDIDO #{shortId}</div>
      <div className="kv small">
        <span>Data: {date ? date.toLocaleDateString("pt-BR") : order.data || "-"}</span>
        <span>
          Hora:{" "}
          {date
            ? date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
            : "-"}
        </span>
      </div>

      <hr className="sep" />

      {/* CLIENTE */}
      <div className="section-title">DADOS DA ENTREGA</div>
      <div className="client-name">{c.nome || "Não informado"}</div>
      {c.telefone && (
        <div className="field">
          <span className="lbl">TEL: </span>
          {c.telefone}
        </div>
      )}
      <div className="field">
        <span className="lbl">END: </span>
        <span className="bold">
          {c.endereco || "-"}, {c.numero || "S/N"}
        </span>
      </div>
      {c.bairro && (
        <div className="field">
          <span className="lbl">BAIRRO: </span>
          {c.bairro}
        </div>
      )}
      {(cidade || c.cep) && (
        <div className="field">
          {cidade}
          {cidade && c.cep ? " - " : ""}
          {c.cep && `CEP ${c.cep}`}
        </div>
      )}

      <hr className="sep" />

      {/* ITENS */}
      <div className="section-title">ITENS DO PEDIDO</div>
      <div className="items-head">
        <span>QTD x VL.UNIT</span>
        <span>TOTAL</span>
      </div>
      <hr className="sep" style={{ marginTop: 0 }} />

      {items.length ? (
        items.map((item, i) => {
          const qty = Number(item.quantidade) || 0;
          const hasPrice = typeof item.precoVenda === "number";
          return (
            <div className="item" key={item.idProduto || i}>
              <div className="item-desc">
                {String(i + 1).padStart(2, "0")} {item.descricao}
              </div>
              <div className="item-calc">
                <span>
                  {qty} x {hasPrice ? money(item.precoVenda) : "-"}
                </span>
                <span className="item-total">
                  {hasPrice ? money(item.precoVenda * qty) : "-"}
                </span>
              </div>
            </div>
          );
        })
      ) : (
        <div className="item center">Sem itens.</div>
      )}

      <hr className="sep" />

      {/* TOTAIS */}
      <div className="kv">
        <span>Qtd. de itens</span>
        <span>{totalQty}</span>
      </div>
      <div className="kv">
        <span>Subtotal</span>
        <span>{money(typeof order.subtotal === "number" && order.subtotal > 0 ? order.subtotal : subtotal)}</span>
      </div>
      {order.taxaEntrega > 0 && (
        <div className="kv">
          <span>Taxa de entrega</span>
          <span>{money(order.taxaEntrega)}</span>
        </div>
      )}
      <hr className="sep double" />
      <div className="total">
        <span>TOTAL</span>
        <span>{money(order.total)}</span>
      </div>
      <hr className="sep double" />

      {payment && (
        <div className="kv">
          <span className="bold">Pagamento</span>
          <span className="bold upper">{payment}</span>
        </div>
      )}
      {order.trocoPara != null && (
        <>
          <div className="kv">
            <span>Troco para</span>
            <span>{money(order.trocoPara)}</span>
          </div>
          <div className="kv">
            <span className="bold">Levar de troco</span>
            <span className="bold">{money(Math.round((order.trocoPara - order.total) * 100) / 100)}</span>
          </div>
        </>
      )}
      {motoboyName && (
        <div className="kv">
          <span className="bold">Entregador</span>
          <span className="bold upper">{motoboyName}</span>
        </div>
      )}

      {(payment || motoboyName) && <hr className="sep" />}

      {order.observacao && (
        <>
          <div className="section-title">OBSERVAÇÃO</div>
          <div className="field bold">{order.observacao}</div>
          <hr className="sep" />
        </>
      )}

      <div className="footer bold">Obrigado pela preferência!</div>
      <div className="notice">*** NÃO É DOCUMENTO FISCAL ***</div>
    </div>
  );
}
