"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "../../../lib/api";
import { formatarCnpj } from "../../../lib/cnpj";
import { formatarWhatsapp } from "../../../lib/formato";
import { EMAIL_SUPORTE } from "../../../lib/contato";

// Ao mudar o texto, mude também a data
const ATUALIZADA_EM = "24/12/2026";

function Secao({ titulo, children }) {
    return (
        <section className="space-y-2">
            <h2 className="text-lg font-bold text-stone-900">{titulo}</h2>
            {children}
        </section>
    );
}

const Lista = ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>;

export default function PrivacyPage() {
    const { slug } = useParams();
    const [store, setStore] = useState(null);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        api.get(`/store/${slug}`)
            .then(({ data }) => setStore(data.store))
            .catch(() => setErro(true));
    }, [slug]);

    if (!store) {
        return (
            <main className="flex min-h-screen items-center justify-center p-4 text-sm text-stone-600">
                {erro ? "Não foi possível carregar os dados da loja. Tente novamente." : "Carregando..."}
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-fundo px-4 py-8 sm:px-6">
            <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-stone-200 bg-white p-6 text-sm leading-relaxed text-stone-700 shadow-sm sm:p-10 sm:text-base">
                <header>
                    <Link href={`/${slug}`} className="text-sm font-semibold text-marca hover:underline">
                        Voltar para a loja
                    </Link>
                    <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">Política de privacidade</h1>
                    <p className="mt-1 text-sm text-stone-500">{store.fantasia} · Atualizada em {ATUALIZADA_EM}</p>
                </header>

                <p>Esta página explica o que acontece com os seus dados quando você faz um pedido nesta loja.</p>

                <Secao titulo="Quem é responsável">
                    <p>
                        <strong>{store.fantasia}</strong>, CNPJ {formatarCnpj(store.cnpj)}, {store.address}, recebe o seu
                        pedido e é responsável pelos seus dados. O Delivery App fornece o sistema e trata esses dados em
                        nome da loja.
                    </p>
                </Secao>

                <Secao titulo="Quais dados são usados">
                    <Lista>
                        <li>Nome, telefone e endereço de entrega.</li>
                        <li>Itens, valores, forma de pagamento, troco e observação do pedido.</li>
                        <li>Endereço IP da sua conexão, para proteger o site contra excesso de acessos e pedidos falsos.</li>
                    </Lista>
                    <p>
                        O site não pede dados de cartão nem senha: o pagamento é combinado diretamente com a loja. Não
                        escreva na observação informações que a loja não precisa saber, como documentos.
                    </p>
                </Secao>

                <Secao titulo="Para que são usados">
                    <Lista>
                        <li>Preparar, entregar e cobrar o seu pedido, e falar com você sobre ele.</li>
                        <li>Manter o histórico de vendas da loja e cumprir obrigações legais.</li>
                        <li>Manter o site seguro.</li>
                    </Lista>
                    <p>
                        Usamos esses dados porque sem eles não é possível atender o pedido, para cumprir a lei e para a
                        segurança do site. O sistema não os usa para publicidade.
                    </p>
                </Secao>

                <Secao titulo="Quem tem acesso">
                    <Lista>
                        <li>A loja e o entregador do seu pedido.</li>
                        <li>O Delivery App, para manter o sistema e dar suporte à loja.</li>
                        <li>
                            Empresas que hospedam o site, o banco de dados e as imagens. Os servidores delas podem ficar
                            fora do Brasil.
                        </li>
                        <li>Autoridades, quando a lei exigir.</li>
                    </Lista>
                    <p>
                        Outras lojas do Delivery App não veem o seu pedido. Se você tocar no botão do WhatsApp depois do
                        pedido, a mensagem já vem preenchida com o pedido, o seu nome, telefone e endereço. Ela só é
                        enviada se você confirmar no WhatsApp, e aí passa a valer também a política dele.
                    </p>
                </Secao>

                <Secao titulo="Por quanto tempo ficam guardados">
                    <p>
                        Os pedidos ficam guardados enquanto forem necessários para o atendimento, para o histórico de
                        vendas da loja e para cumprir a lei. Você pode pedir a exclusão antes disso; o que a lei obrigar
                        a guardar é mantido pelo prazo exigido.
                    </p>
                </Secao>

                <Secao titulo="Cookies">
                    <p>
                        Para ver a loja e fazer pedidos, o site não usa cookies de publicidade nem de rastreamento. Só o
                        acesso do lojista ao painel usa cookies, para manter o login.
                    </p>
                </Secao>

                <Secao titulo="Seus direitos">
                    <p>
                        Pela Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode pedir para confirmar se a
                        loja tem dados seus, ver, corrigir ou excluir esses dados, levá-los para outro serviço, saber
                        com quem foram compartilhados e se opor ao uso. Também pode reclamar à Autoridade Nacional de
                        Proteção de Dados (ANPD).
                    </p>
                </Secao>

                <Secao titulo="Como pedir">
                    <p>Informe o nome e o telefone usados no pedido, para a loja encontrar os seus dados.</p>
                    <Lista>
                        {store.whatsapp && (
                            <li>
                                WhatsApp da loja:{" "}
                                <a
                                    href={`https://wa.me/${store.whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-marca hover:underline"
                                >
                                    {formatarWhatsapp(store.whatsapp)}
                                </a>
                            </li>
                        )}
                        <li>
                            Suporte do Delivery App:{" "}
                            <a href={`mailto:${EMAIL_SUPORTE}`} className="font-semibold text-marca hover:underline">
                                {EMAIL_SUPORTE}
                            </a>
                        </li>
                    </Lista>
                </Secao>
            </article>
        </main>
    );
}
