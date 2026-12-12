# Delivery App: Frontend

Interface web do Delivery App, com duas partes:

- **Vitrine** (pública): o cliente vê os produtos da loja, monta o carrinho e faz o pedido para pagar na entrega.
- **Painel do lojista** (com login): o lojista acompanha os pedidos, despacha para os entregadores, ajusta preço, estoque e foto dos produtos e configura a loja.

Feito em Next.js e consome a API do repositório `appdeliverybackend`.

## Stack

- Next.js 16 (App Router) e React 19
- Tailwind CSS v4
- axios (chamadas à API, com renovação automática da sessão)
- react-toastify (avisos na tela)
- jspdf e html2canvas-pro (cupom do pedido em PDF)

## Páginas

| Rota | O que é |
|---|---|
| `/` | Página inicial de apresentação |
| `/[slug]` | Vitrine da loja (ex.: `/minha-loja`) |
| `/[slug]/admin/login` | Login do lojista |
| `/[slug]/admin` | Painel do lojista |

### Vitrine

- Lista de produtos com busca e paginação. A API da vitrine não envia preço de custo nem estoque.
- Carrinho com subtotal, taxa de entrega e total.
- Checkout com dados de entrega, forma de pagamento (dinheiro, cartão de crédito, cartão de débito, ticket ou PIX), troco para pagamento em dinheiro e observação.
- Confirmação com o número do pedido e botão para falar com a loja no WhatsApp (quando a loja tiver cadastrado o número).
- O botão de adicionar fica bloqueado quando a loja está fechada.

### Painel do lojista

- **Produtos:** todos os produtos da loja, ativos e inativos, com edição de preço de custo, preço de venda, estoque e foto. Produtos novos não são cadastrados aqui: eles entram pelo executável instalado no computador do lojista (`POST /create-product`).
- **Pedidos:** cards com número, data, cliente, telefone (clicável no celular), endereço, forma de pagamento, total, troco, itens e observação. Permite vincular o entregador, marcar como entregue, cancelar e imprimir o cupom (bobina de 80 mm) ou salvar em PDF. A lista é atualizada a cada 20 segundos e mostra um aviso na tela quando chega pedido novo.
- **Entregadores:** cadastro e lista dos entregadores, com a comissão por entrega.
- **Relatórios:** formas de pagamento mais usadas num período, com gráfico por dia.
- **Configurações:** abrir e fechar a loja, taxa de entrega, WhatsApp de contato, logo e troca de senha.

## Estrutura

```bash
src/
├── app/
│   ├── page.js                  # Página inicial
│   ├── layout.js
│   ├── globals.css
│   ├── context/AuthContext.jsx  # Sessão do lojista
│   └── [slug]/
│       ├── page.jsx             # Vitrine
│       └── admin/
│           ├── page.jsx         # Painel
│           └── login/page.jsx
├── components/                  # Cart, GridProducts, GridOrders, OrderReceipt, PrintOrderButton...
└── lib/api.js                   # Cliente axios da API
```

## Requisitos

- Node.js 20 ou superior
- A API (`appdeliverybackend`) rodando

## Variáveis de ambiente

Crie um arquivo `.env` na raiz:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Sem essa variável, o frontend usa `http://localhost:3000`. No backend, `FRONTEND_URL` precisa apontar para o endereço deste frontend (em desenvolvimento, `http://localhost:3001`), senão o navegador bloqueia as chamadas por CORS.

## Executando

```bash
npm install
npm run dev
```

Abra [http://localhost:3001](http://localhost:3001). Para produção:

```bash
npm run build
npm start
```

## Autenticação

O login grava os cookies `access_token` e `refresh_token` (HTTP-only) pela API. O `src/lib/api.js` envia os cookies em toda chamada e, quando a API responde `401`, renova a sessão uma vez. Se não conseguir renovar, leva o usuário para o login do painel.

Em produção, o frontend e a API precisam ficar em subdomínios do mesmo domínio (ex.: `app.seudominio.com` e `api.seudominio.com`). Em domínios diferentes, o navegador não envia o cookie e o painel não funciona.

## Compatibilidade com navegadores

O Tailwind CSS v4 precisa de Chrome/Edge 111+, Safari 16.4+ ou Firefox 128+. Celulares e computadores com Windows 10/11 atualizados funcionam normalmente. **No Windows 7 e 8**, o Chrome e o Edge param na versão 109, então cores e parte do estilo podem não aparecer. Esse ponto ainda precisa ser testado (ver pendências do MVP).

## Licença

Este projeto está sob a licença definida em [LICENSE](LICENSE).
