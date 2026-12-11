export const metadata = {
  title: "Delivery App | Sua loja de delivery online para qualquer segmento",
  description:
    "Vitrine online, pedidos, entregadores e relatórios em um só lugar. Para petshops, hortifrútis, materiais de construção, mercados, farmácias e muito mais.",
};

// Os botões de chamada levam à seção de contato, onde ficam o WhatsApp e o e-mail
const CONTACT_URL = "#contato";
const CONTACT_PHONE = "(21) 99937-3558";
const CONTACT_WHATSAPP_URL =
  "https://wa.me/5521999373558?text=" + encodeURIComponent("Olá! Quero saber mais sobre o Delivery App para a minha loja.");
const CONTACT_EMAIL = "suporte@bedsistemas.com.br";

const SEGMENTS = [
  {
    name: "Petshop",
    text: "Rações, petiscos, acessórios e produtos de higiene entregues na porta do cliente.",
    color: "bg-amber-50 text-amber-600 border-amber-100",
    icon: (
      <>
        <circle cx="5.5" cy="10" r="1.75" />
        <circle cx="9.5" cy="6" r="1.75" />
        <circle cx="14.5" cy="6" r="1.75" />
        <circle cx="18.5" cy="10" r="1.75" />
        <path d="M12 12c-2.5 0-5 2.6-5 5 0 1.6 1.2 2.5 2.6 2.5 1 0 1.6-.5 2.4-.5s1.4.5 2.4.5c1.4 0 2.6-.9 2.6-2.5 0-2.4-2.5-5-5-5z" />
      </>
    ),
  },
  {
    name: "Hortifrúti",
    text: "Frutas, verduras e legumes vendidos por quilo ou unidade, com estoque sempre atualizado.",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    icon: (
      <>
        <path d="M12 8c-4 0-7 3-7 6.5S8 21 12 21s7-3 7-6.5S16 8 12 8z" />
        <path d="M12 8c0-2 1-4 3-5M12 8c-1.5-1.5-3.5-2-5-1.5" />
      </>
    ),
  },
  {
    name: "Material de Construção",
    text: "Cimento, ferragens, tintas e ferramentas com catálogo grande e busca rápida por descrição.",
    color: "bg-orange-50 text-orange-600 border-orange-100",
    icon: (
      <>
        <path d="M3 21h18M5 21V11l7-5 7 5v10" />
        <path d="M9 21v-6h6v6" />
      </>
    ),
  },
  {
    name: "Mercado e Mercearia",
    text: "As compras do mês e do dia a dia com carrinho, várias formas de pagamento e entrega.",
    color: "bg-cyan-50 text-cyan-600 border-cyan-100",
    icon: (
      <>
        <path d="M3 4h2l2.4 11.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2" />
        <circle cx="9" cy="20" r="1.25" />
        <circle cx="17" cy="20" r="1.25" />
      </>
    ),
  },
  {
    name: "Farmácia e Perfumaria",
    text: "Itens de higiene, beleza e cuidados pessoais com foto de cada produto.",
    color: "bg-rose-50 text-rose-600 border-rose-100",
    icon: (
      <>
        <rect x="4" y="9" width="16" height="6" rx="3" transform="rotate(-45 12 12)" />
        <path d="M9.9 9.9l4.2 4.2" />
      </>
    ),
  },
  {
    name: "Adega e Bebidas",
    text: "Bebidas geladas, vinhos e destilados com pedidos chegando direto no painel.",
    color: "bg-violet-50 text-violet-600 border-violet-100",
    icon: (
      <>
        <path d="M8 3h8l-1 7a3 3 0 01-6 0L8 3z" />
        <path d="M12 13v8M8.5 21h7" />
      </>
    ),
  },
  {
    name: "Padaria e Confeitaria",
    text: "Pães, bolos e encomendas com horário de funcionamento visível para o cliente.",
    color: "bg-yellow-50 text-yellow-700 border-yellow-100",
    icon: (
      <>
        <path d="M4 13c0-4 3.6-7 8-7s8 3 8 7v5a1 1 0 01-1 1H5a1 1 0 01-1-1v-5z" />
        <path d="M9 9.5v3M12 9v3.5M15 9.5v3" />
      </>
    ),
  },
  {
    name: "Papelaria e Utilidades",
    text: "Materiais escolares, escritório e utilidades domésticas em uma vitrine organizada.",
    color: "bg-sky-50 text-sky-600 border-sky-100",
    icon: (
      <>
        <path d="M15.5 4.5l4 4L9 19H5v-4L15.5 4.5z" />
        <path d="M13 7l4 4" />
      </>
    ),
  },
];

const FEATURES = [
  {
    title: "Vitrine online com link próprio",
    text: "Sua loja ganha um endereço exclusivo com logo, endereço, horário e selo de aberto ou fechado.",
    icon: <path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6" />,
  },
  {
    title: "Catálogo com busca e fotos",
    text: "Produtos com foto, preço e unidade de venda. O cliente encontra o que procura em segundos.",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-5-5" />
      </>
    ),
  },
  {
    title: "Pedidos em tempo real",
    text: "Os pedidos chegam no painel com aviso sonoro, dados do cliente, itens e total já calculado.",
    icon: <path d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0a3 3 0 01-6 0" />,
  },
  {
    title: "Entregadores e comissões",
    text: "Cadastre seus entregadores, vincule cada pedido a um entregador e acompanhe as comissões.",
    icon: (
      <>
        <circle cx="6" cy="17" r="3" />
        <circle cx="18" cy="17" r="3" />
        <path d="M6 17h4l3-6h3l2 6M13 11l-2-4H8" />
      </>
    ),
  },
  {
    title: "Preço e estoque sob controle",
    text: "Atualize preços e estoque pelo painel ou sincronize os produtos com o sistema da sua loja.",
    icon: <path d="M4 7l8-4 8 4-8 4-8-4zM4 7v10l8 4 8-4V7M12 11v10" />,
  },
  {
    title: "Cupom e relatórios",
    text: "Imprima o cupom ou salve em PDF e veja quais formas de pagamento seus clientes mais usam.",
    icon: <path d="M9 17v-4M13 17V9M17 17v-7M5 21h14a1 1 0 001-1V4a1 1 0 00-1-1H5a1 1 0 00-1 1v16a1 1 0 001 1z" />,
  },
];

const STEPS = [
  { title: "Cadastramos sua loja", text: "Criamos seu acesso e o link exclusivo da sua vitrine." },
  { title: "Você monta o catálogo", text: "Envie seus produtos, fotos, preços e estoque." },
  { title: "Divulgue o link", text: "Compartilhe nas redes sociais, no WhatsApp e no balcão." },
  { title: "Receba pedidos", text: "Acompanhe tudo pelo painel e despache para seus entregadores." },
];

const PAYMENTS = ["PIX", "Dinheiro", "Cartão de crédito", "Cartão de débito", "Ticket"];

function Icon({ children, className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function PhoneMockup() {
  const items = [
    { name: "Ração Premium 10kg", price: "R$ 129,90", tone: "bg-amber-100" },
    { name: "Banana Prata (kg)", price: "R$ 6,49", tone: "bg-emerald-100" },
    { name: "Cimento CP II 50kg", price: "R$ 38,90", tone: "bg-orange-100" },
    { name: "Tinta Acrílica 18L", price: "R$ 289,00", tone: "bg-sky-100" },
  ];

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-linear-to-tr from-teal-400/30 via-cyan-300/20 to-transparent blur-2xl" />
      <div className="relative rounded-[2rem] border border-slate-200 bg-white p-4 shadow-2xl">
        <div className="flex items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-white">
          <div>
            <p className="text-xs text-slate-400">Sua loja</p>
            <p className="text-sm font-bold">Catálogo online</p>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
            Aberto agora
          </span>
        </div>
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-400">
          Buscar produto por descrição...
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {items.map((item) => (
            <div key={item.name} className="rounded-xl border border-slate-100 p-2.5">
              <div className={`h-16 rounded-lg ${item.tone}`} />
              <p className="mt-2 line-clamp-2 text-[11px] font-semibold leading-tight text-slate-700">{item.name}</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-700">{item.price}</span>
                <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-white">+</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-cyan-500 px-4 py-2.5 text-white">
          <span className="text-xs font-semibold">Ver carrinho · 3 itens</span>
          <span className="text-sm font-bold">R$ 175,29</span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex-1 bg-white text-slate-800">
      {/* Cabeçalho */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500 text-white shadow-sm">
              <Icon className="h-5 w-5">
                <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
                <circle cx="7" cy="18" r="1.75" />
                <circle cx="17" cy="18" r="1.75" />
              </Icon>
            </span>
            <span className="text-lg font-bold text-slate-900">Delivery App</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#segmentos" className="hover:text-slate-900">Segmentos</a>
            <a href="#recursos" className="hover:text-slate-900">Recursos</a>
            <a href="#como-funciona" className="hover:text-slate-900">Como funciona</a>
          </nav>
          <a
            href={CONTACT_URL}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800"
          >
            Quero minha loja
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-linear-to-b from-cyan-50/70 to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white px-3 py-1 text-xs font-semibold text-cyan-700">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                Delivery para qualquer tipo de comércio
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                Coloque sua loja no delivery,{" "}
                <span className="bg-linear-to-r from-teal-600 to-cyan-500 bg-clip-text text-transparent">
                  seja qual for o seu segmento.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Petshop, hortifrúti, material de construção, mercado, farmácia e muito mais. Tenha sua vitrine
                online, receba pedidos, organize entregadores e acompanhe as vendas em um só painel.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={CONTACT_URL}
                  className="rounded-xl bg-cyan-500 px-6 py-3 text-center font-semibold text-white shadow-sm transition-colors hover:bg-cyan-600"
                >
                  Quero vender online
                </a>
                <a
                  href="#segmentos"
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Ver segmentos atendidos
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
                {["Link próprio da sua loja", "Painel de pedidos", "Controle de entregadores"].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-emerald-500">
                      <path d="M5 13l4 4L19 7" />
                    </Icon>
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <PhoneMockup />
          </div>
        </section>

        {/* Segmentos */}
        <section id="segmentos" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-cyan-600">Segmentos</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Uma plataforma, vários tipos de negócio
              </h2>
              <p className="mt-4 text-slate-600">
                O mesmo sistema se adapta ao que você vende: por unidade, por quilo, por saco ou por litro.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SEGMENTS.map((s) => (
                <div
                  key={s.name}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl border ${s.color}`}>
                    <Icon>{s.icon}</Icon>
                  </span>
                  <h3 className="mt-4 font-bold text-slate-900">{s.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{s.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-center text-sm text-slate-500">
              Seu segmento não está na lista?{" "}
              <a href={CONTACT_URL} className="font-semibold text-cyan-700 hover:underline">
                Fale com a gente
              </a>{" "}
              — se você vende produtos, dá para vender no delivery.
            </p>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="scroll-mt-20 bg-slate-900 py-20 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-cyan-400">Recursos</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Tudo o que sua loja precisa para entregar
              </h2>
              <p className="mt-4 text-slate-400">Da vitrine até a porta do cliente, sem planilhas e sem bagunça.</p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <Icon>{f.icon}</Icon>
                  </span>
                  <h3 className="mt-4 font-bold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{f.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-col items-center gap-4">
              <p className="text-sm text-slate-400">Formas de pagamento aceitas no pedido</p>
              <div className="flex flex-wrap justify-center gap-2">
                {PAYMENTS.map((p) => (
                  <span key={p} className="rounded-full border border-white/15 px-4 py-1.5 text-sm font-medium text-slate-200">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-cyan-600">Como funciona</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Sua loja vendendo online em 4 passos
              </h2>
            </div>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Chamada final */}
        <section id="contato" className="scroll-mt-20 px-4 pb-20 sm:px-6">
          <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-to-r from-teal-600 via-teal-500 to-cyan-500 px-6 py-14 text-center text-white shadow-lg sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Pronto para receber pedidos online?</h2>
            <p className="mx-auto mt-4 max-w-xl text-cyan-50">
              Fale com a nossa equipe e veja como colocar o seu petshop, hortifrúti, loja de material de construção
              ou qualquer outro comércio no delivery.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={CONTACT_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-white px-7 py-3 font-semibold text-cyan-700 shadow-sm transition-colors hover:bg-cyan-50"
              >
                <Icon className="h-5 w-5">
                  <path d="M3 21l1.7-5A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4-1L3 21z" />
                  <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 01-1.8-1.8l.8-1-1-2L9 9.5z" />
                </Icon>
                WhatsApp {CONTACT_PHONE}
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-center gap-2 rounded-xl border border-white/60 px-7 py-3 font-semibold text-white transition-colors hover:bg-white/10"
              >
                <Icon className="h-5 w-5">
                  <path d="M4 6h16v12H4z" />
                  <path d="M4 7l8 6 8-6" />
                </Icon>
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-slate-500 sm:flex-row sm:px-6">
          <span className="font-semibold text-slate-700">Delivery App</span>
          <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-4">
            <a href={CONTACT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-slate-800">
              {CONTACT_PHONE}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-slate-800">
              {CONTACT_EMAIL}
            </a>
          </div>
          <span>© {new Date().getFullYear()} Delivery App. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
