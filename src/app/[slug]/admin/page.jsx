"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-toastify";
import GridProducts from "../../../components/GridProducts";
import GridOrders from "../../../components/GridOrders";
import GridMotoboys from "../../../components/GridMotoboys";
import AdminSidebar from "../../../components/AdminSidebar";
import PaymentMethodsReport from "../../../components/PaymentMethodsReport";
import StoreMessageForm from "../../../components/StoreMessageForm";
import api from "../../../lib/api";
import { lerValor, precoParaCampo } from "../../../lib/formato";
import { reduzirImagem } from "../../../lib/imagem";
import { ehLojaLogada } from "../../../lib/loja";
import { useAuth } from '../../context/AuthContext';

// Aviso de pedido novo
function avisarNovoPedido(quantidade) {
    toast.info(
        quantidade === 1 ? "Novo pedido recebido!" : `${quantidade} novos pedidos recebidos!`,
        { autoClose: 8000 }
    );
}

// Mostra "5511999999999" como "(11) 99999-9999" no formulário
function formatarWhatsapp(digitos) {
    const d = String(digitos || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return d;
}

// Valores iniciais do formulário de entrega a partir dos dados da loja
function formFromStore(store) {
    const taxa = Number(store?.taxaEntrega) || 0;
    return {
        taxaEntrega: taxa > 0 ? taxa.toFixed(2).replace(".", ",") : "",
        entregaGratisAcima: precoParaCampo(store?.entregaGratisAcima),
        whatsapp: formatarWhatsapp(store?.whatsapp),
    };
}

export default function AdminStorePage() {
    const { user, loading } = useAuth();
    const params = useParams();
    const router = useRouter();
    const slug = params?.slug;

    const [store, setStore] = useState(null);
    const [loadingStore, setLoadingStore] = useState(true);
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [priceStockForm, setPriceStockForm] = useState({ precoCusto: "", precoVenda: "", estoque: "" });
    const [savingPriceStock, setSavingPriceStock] = useState(false);
    const [savingProductStatus, setSavingProductStatus] = useState(false);
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [ordersPage, setOrdersPage] = useState(1);
    const [ordersTotalPages, setOrdersTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);
    const [activeSection, setActiveSection] = useState("produtos");
    const [motoboys, setMotoboys] = useState([]);
    const [loadingMotoboys, setLoadingMotoboys] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        oldpassword: "",
        password: "",
        confirmPassword: "",
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const [motoboyForm, setMotoboyForm] = useState({ name: "", commission: "" });
    const [creatingMotoboy, setCreatingMotoboy] = useState(false);
    const [reloadMotoboys, setReloadMotoboys] = useState(0);
    const [showMotoboyModal, setShowMotoboyModal] = useState(false);
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [deliveryForm, setDeliveryForm] = useState({ taxaEntrega: "", entregaGratisAcima: "", whatsapp: "" });
    const [savingDelivery, setSavingDelivery] = useState(false);

    // Libera a URL temporária da prévia da logo
    useEffect(() => {
        return () => {
            if (logoPreview) URL.revokeObjectURL(logoPreview);
        };
    }, [logoPreview]);

    // Proteção de rota
    useEffect(() => {
        if (loading) return;
        // Sem login, ou logado em outra loja: a tela de login explica e deixa trocar
        if (!ehLojaLogada(user, slug)) router.replace(`/${slug}/admin/login`);
    }, [loading, user, router, slug]);

    // 1º useEffect: Fetch Store Data
    useEffect(() => {
        async function fetchStore() {
            try {
                setLoadingStore(true);
                const response = await api.get(`store/${slug}`);
                setStore(response.data.store);
                setDeliveryForm(formFromStore(response.data.store));
            } catch (error) {
                toast.error("Não foi possível carregar as informações da loja.");
            } finally {
                setLoadingStore(false);
            }
        }
        if (slug) fetchStore();
    }, [slug]);

    // 2º useEffect: Fetch Products
    useEffect(() => {
        async function fetchProducts() {
            try {
                setLoadingProducts(true);
                let productsUrl = `/products?page=${currentPage}&limit=12`;
                if (searchTerm.trim() !== "") {
                    productsUrl += `&search=${encodeURIComponent(searchTerm.trim())}`;
                }
                const response = await api.get(productsUrl);
                setProducts(response.data.docs || []);
                setTotalPages(response.data.totalPages || 1);
                setTotalProducts(response.data.totalDocs || 0);
            } catch (error) {
                toast.error("Erro ao carregar os produtos.");
                setProducts([]);
                setTotalPages(1);
                setTotalProducts(0);
            } finally {
                setLoadingProducts(false);
            }
        }
        if (user) fetchProducts();
    }, [user, currentPage, searchTerm]);

    // 3º useEffect: Fetch Orders (e busca de novo a cada 20s para mostrar pedidos novos)
    useEffect(() => {
        if (!user) return;
        let cancelado = false;
        let ultimoTotal = null;

        async function fetchOrders(silencioso = false) {
            try {
                if (!silencioso) setLoadingOrders(true);
                const response = await api.get(
                    `get-orders/?page=${ordersPage}&limit=10`
                );
                if (cancelado) return;

                const total = response.data.totalDocs || 0;
                if (ultimoTotal !== null && total > ultimoTotal) {
                    avisarNovoPedido(total - ultimoTotal);
                }
                ultimoTotal = total;

                setOrders(response.data.docs || []);
                setOrdersTotalPages(response.data.totalPages || 1);
                setTotalOrders(total);
            } catch (error) {
                // Falha na atualização em segundo plano não apaga a lista já exibida
                if (cancelado || silencioso) return;
                if (error.response?.status !== 404) {
                    toast.error("Erro ao carregar os pedidos.");
                }
                setOrders([]);
                setOrdersTotalPages(1);
                setTotalOrders(0);
            } finally {
                if (!cancelado && !silencioso) setLoadingOrders(false);
            }
        }

        fetchOrders();
        const intervalo = setInterval(() => fetchOrders(true), 20000);
        return () => {
            cancelado = true;
            clearInterval(intervalo);
        };
    }, [user, ordersPage]);

    // 4º useEffect: Fetch Motoboys
    useEffect(() => {
        async function fetchMotoboys() {
            try {
                setLoadingMotoboys(true);
                const response = await api.get(`${slug}/motoboys`);
                setMotoboys(response.data.motoboys || response.data || []);
            } catch (error) {
                if (error.response?.status !== 404) {
                    toast.error("Erro ao carregar os entregadores.");
                }
                setMotoboys([]);
            } finally {
                setLoadingMotoboys(false);
            }
        }
        if (user) fetchMotoboys();
    }, [user, slug, reloadMotoboys]);

    // Alterar status da loja
    async function handleChangeStoreStatus(newActive) {
        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }
        if (store?.active === newActive) return;

        try {
            setUpdatingStatus(true);
            const { data } = await api.patch("/store/status", { active: newActive });

            setStore((prev) => ({
                ...prev,
                active: data?.store?.active ?? newActive,
            }));

            toast.success(
                newActive
                    ? "Loja aberta! Ela voltou a receber pedidos."
                    : "Loja fechada. Ela não receberá novos pedidos."
            );
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao alterar o status da loja.");
        } finally {
            setUpdatingStatus(false);
        }
    }
    // Funções de alteração de senha
    function handlePasswordChange(e) {
        const { name, value } = e.target;
        setPasswordForm((prev) => ({ ...prev, [name]: value }));
    }
    // Função para atualizar a senha da loja
    async function handleUpdatePassword(e) {
        e.preventDefault();

        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }

        const { oldpassword, password, confirmPassword } = passwordForm;

        if (!oldpassword || !password || !confirmPassword) {
            toast.warning("Preencha todos os campos de senha.");
            return;
        }
        if (password.length < 6) {
            toast.warning("A nova senha deve ter pelo menos 6 caracteres.");
            return;
        }
        if (password !== confirmPassword) {
            toast.warning("A confirmação não confere com a nova senha.");
            return;
        }
        if (oldpassword === password) {
            toast.warning("A nova senha deve ser diferente da atual.");
            return;
        }

        try {
            setChangingPassword(true);
            await api.patch("/store/update-password", { oldpassword, password });

            toast.success("Senha alterada com sucesso!");
            setPasswordForm({ oldpassword: "", password: "", confirmPassword: "" });
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao alterar a senha.");
        } finally {
            setChangingPassword(false);
        }
    }

    // Taxa, entrega grátis e WhatsApp: salva só o que mudou
    async function handleSaveDelivery(e) {
        e.preventDefault();
        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }

        const taxa = lerValor(deliveryForm.taxaEntrega) ?? 0;
        if (!Number.isFinite(taxa) || taxa < 0) {
            toast.warning("Informe uma taxa de entrega válida (0 para entrega grátis).");
            return;
        }
        // Vazio (null) desativa a entrega grátis
        const gratisAcima = lerValor(deliveryForm.entregaGratisAcima);
        if (gratisAcima !== null && !(gratisAcima > 0)) {
            toast.warning("Informe um valor maior que zero para a entrega grátis, ou deixe em branco.");
            return;
        }
        const whatsapp = deliveryForm.whatsapp.trim();

        const taxaMudou = Math.round(taxa * 100) !== Math.round((Number(store?.taxaEntrega) || 0) * 100);
        const whatsappMudou = whatsapp.replace(/\D/g, "") !== formFromStore(store).whatsapp.replace(/\D/g, "");
        const gratisMudou = precoParaCampo(gratisAcima) !== precoParaCampo(store?.entregaGratisAcima);
        if (!taxaMudou && !gratisMudou && !whatsappMudou) {
            toast.info("Nada foi alterado.");
            return;
        }

        try {
            setSavingDelivery(true);
            const atualizado = {};
            if (taxaMudou) {
                const { data } = await api.patch("/store/delivery-fee", { taxaEntrega: taxa });
                atualizado.taxaEntrega = data?.store?.taxaEntrega ?? taxa;
            }
            if (gratisMudou) {
                const { data } = await api.patch("/store/free-delivery", { entregaGratisAcima: gratisAcima });
                atualizado.entregaGratisAcima = data.store.entregaGratisAcima;
            }
            if (whatsappMudou) {
                const { data } = await api.patch("/store/whatsapp", { whatsapp });
                atualizado.whatsapp = data?.store?.whatsapp ?? null;
            }
            const novaLoja = { ...store, ...atualizado };
            setStore(novaLoja);
            setDeliveryForm(formFromStore(novaLoja));
            toast.success("Configurações de entrega salvas!");
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao salvar as configurações de entrega.");
        } finally {
            setSavingDelivery(false);
        }
    }

    // Seleção da logo da loja
    function handleLogoChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
        if (!tiposPermitidos.includes(file.type)) {
            toast.warning("Formato inválido. Envie imagens JPEG, PNG ou WEBP.");
            e.target.value = "";
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast.warning("A logo deve ter no máximo 2 MB.");
            e.target.value = "";
            return;
        }

        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
    }

    function clearLogoSelection() {
        setLogoFile(null);
        setLogoPreview(null);
    }

    // Envio da logo: URL assinada -> upload no S3 -> grava o link na loja
    async function handleUploadLogo(e) {
        e.preventDefault();
        if (!logoFile) {
            toast.warning("Selecione uma imagem primeiro.");
            return;
        }
        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }

        try {
            setUploadingLogo(true);

            const { data } = await api.post("/upload/presigned-url-logo", {
                fileType: logoFile.type,
            });
            const { uploadUrl, fileUrl } = data;

            await axios.put(uploadUrl, logoFile, {
                headers: { "Content-Type": logoFile.type },
            });

            const response = await api.patch("/store/logo", { logoStoreUrl: fileUrl });

            setStore((prev) => ({
                ...prev,
                logoStoreUrl: response.data?.store?.logoStoreUrl ?? fileUrl,
            }));
            clearLogoSelection();
            toast.success("Logo atualizada com sucesso!");
        } catch (error) {
            console.error("Erro no upload da logo:", error);
            toast.error(error.response?.data?.message || "Erro ao enviar a logo. Tente novamente.");
        } finally {
            setUploadingLogo(false);
        }
    }

    function handleSearchSubmit(event) {
        event.preventDefault();
        setCurrentPage(1);
        setSearchTerm(searchInput.trim());
    }

    function openProductModal(product) {
        setSelectedProduct(product);
        setSelectedFile(null);
        setPriceStockForm({
            precoCusto: precoParaCampo(product.precoCusto),
            precoVenda: precoParaCampo(product.precoVenda),
            estoque: String(product.estoque ?? "").replace(".", ",")
        });
    }

    function closeProductModal() {
        setSelectedProduct(null);
        setSelectedFile(null);
        setPriceStockForm({ precoCusto: "", precoVenda: "", estoque: "" });
    }

    // Aceita vírgula ou ponto como separador decimal
    function parseDecimal(valor) {
        if (valor === "" || valor === null || valor === undefined) return NaN;
        return Number(String(valor).trim().replace(",", "."));
    }

    async function handleUpdatePriceStock(e) {
        e.preventDefault();
        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }

        const precoCusto = parseDecimal(priceStockForm.precoCusto);
        const precoVenda = parseDecimal(priceStockForm.precoVenda);
        const estoque = parseDecimal(priceStockForm.estoque);

        if (isNaN(precoVenda) || precoVenda <= 0) {
            toast.warning("Informe um preço de venda válido, maior que zero.");
            return;
        }
        if (priceStockForm.precoCusto !== "" && (isNaN(precoCusto) || precoCusto < 0)) {
            toast.warning("Informe um preço de custo válido.");
            return;
        }
        if (isNaN(estoque) || estoque < 0) {
            toast.warning("Informe um estoque válido (zero ou mais).");
            return;
        }

        const payload = { precoVenda, estoque };
        if (priceStockForm.precoCusto !== "") payload.precoCusto = precoCusto;

        try {
            setSavingPriceStock(true);
            const { data } = await api.patch(`/${selectedProduct._id}/update-stock-price`, payload);
            const atualizado = data.produto || {};

            setProducts((prev) =>
                prev.map((p) =>
                    p._id === selectedProduct._id
                        ? {
                            ...p,
                            precoCusto: atualizado.precoCusto ?? p.precoCusto,
                            precoVenda: atualizado.precoVenda ?? p.precoVenda,
                            estoque: atualizado.estoque ?? p.estoque
                        }
                        : p
                )
            );
            setSelectedProduct((prev) => prev && {
                ...prev,
                precoCusto: atualizado.precoCusto ?? prev.precoCusto,
                precoVenda: atualizado.precoVenda ?? prev.precoVenda,
                estoque: atualizado.estoque ?? prev.estoque
            });

            toast.success("Preço e estoque atualizados com sucesso!");
        } catch (error) {
            console.error("Erro ao atualizar preço/estoque:", error);
            toast.error(error.response?.data?.message || "Erro ao atualizar preço e estoque.");
        } finally {
            setSavingPriceStock(false);
        }
    }

    // Ativa ou desativa o produto aberto no modal
    async function handleToggleProductStatus() {
        const productId = selectedProduct._id;
        const newActive = !selectedProduct.active;

        try {
            setSavingProductStatus(true);
            await api.patch(`/products/${productId}/active`, { active: newActive });

            // Atualiza o produto na lista e no modal
            const atualizar = (p) => (p?._id === productId ? { ...p, active: newActive } : p);
            setProducts((prev) => prev.map(atualizar));
            setSelectedProduct(atualizar);

            toast.success(newActive ? "Produto ativado! Ele voltou para a vitrine." : "Produto desativado. Ele saiu da vitrine.");
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao alterar o produto.");
        } finally {
            setSavingProductStatus(false);
        }
    }

    async function handleUploadPhoto(e) {
        e.preventDefault();
        if (!selectedFile) {
            toast.warning("Selecione uma imagem primeiro.");
            return;
        }

        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }

        try {
            setUploading(true);

            let foto;
            try {
                foto = await reduzirImagem(selectedFile);
            } catch {
                toast.error("Não foi possível ler esta imagem. Tente outra foto.");
                return;
            }

            const responseUrl = await api.post('/upload/presigned-url', {
                idProduto: selectedProduct.idProduto || selectedProduct._id,
                fileType: foto.type
            });

            const { uploadUrl, fileUrl } = responseUrl.data;

            await axios.put(uploadUrl, foto, {
                headers: { "Content-Type": foto.type }
            });

            await api.patch('/photo', {
                idProduto: selectedProduct.idProduto || selectedProduct._id,
                fotoUrl: fileUrl
            });

            toast.success("Foto atualizada com sucesso!");

            setProducts((prev) =>
                prev.map((p) =>
                    (p._id === selectedProduct._id || p.idProduto === selectedProduct.idProduto)
                        ? { ...p, fotoUrl: fileUrl, imageUrl: fileUrl }
                        : p
                )
            );

            closeProductModal();
        } catch (error) {
            console.error("Erro no upload:", error);
            toast.error(error.response?.data?.message || "Erro ao enviar a foto. Tente novamente.");
        } finally {
            setUploading(false);
        }
    }

    async function handleAssignMotoboy(orderId, motoboyId) {
        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }
        const currentOrder = orders.find((o) => o._id === orderId);
        if (currentOrder && currentOrder.motoboyId) {
            toast.warning("Este pedido já possui um entregador vinculado e não pode ser alterado.");
            return;
        }

        try {
            const { data } = await api.patch(`/orders/${orderId}/motoboy`, { motoboyId });

            setOrders((prev) =>
                prev.map((o) =>
                    o._id === orderId ? { ...o, motoboyId: data.order.motoboyId, status: data.order.status } : o
                )
            );

            toast.success("Entregador vinculado ao pedido!");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Erro ao vincular o entregador."
            );
        }
    }
    async function handleChangeOrderStatus(orderId, status) {
        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }
        if (status === "CANCELADO" && !window.confirm("Cancelar este pedido? Os itens voltam para o estoque.")) {
            return;
        }

        try {
            const { data } = await api.patch(`/orders/${orderId}/status`, { status });
            setOrders((prev) =>
                prev.map((o) => (o._id === orderId ? { ...o, status: data.order.status } : o))
            );
            toast.success(data.message || "Status do pedido atualizado.");
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao atualizar o status do pedido.");
        }
    }

    function closeMotoboyModal() {
        setShowMotoboyModal(false);
        setMotoboyForm({ name: "", comission: "" });
    }

    function handleMotoboyFormChange(e) {
        const { name, value } = e.target;
        setMotoboyForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleCreateMotoboy(e) {
        e.preventDefault();

        if (!user) {
            toast.error("Sua sessão expirou. Faça login novamente.");
            return;
        }

        const name = motoboyForm.name.trim();
        const commission = Number(String(motoboyForm.commission).replace(",", "."));

        if (!name) {
            toast.warning("Informe o nome do entregador.");
            return;
        }
        if (motoboyForm.commission === "" || Number.isNaN(commission) || commission < 0) {
            toast.warning("Informe uma comissão válida.");
            return;
        }

        try {
            setCreatingMotoboy(true);
            await api.post("/store/register-motoboy", { name, commission });

            toast.success("Entregador cadastrado com sucesso!");
            closeMotoboyModal();
            setReloadMotoboys((n) => n + 1);
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao cadastrar o entregador.");
        } finally {
            setCreatingMotoboy(false);
        }
    }

    const menuItems = [
        { id: "produtos", label: "Produtos", icon: "produtos", badge: totalProducts },
        { id: "pedidos", label: "Pedidos", icon: "pedidos", badge: totalOrders },
        { id: "motoboys", label: "Entregadores", icon: "motoboys", badge: motoboys.length },
        { id: "relatorios", label: "Relatórios", icon: "relatorios" },
        { id: "configuracoes", label: "Configurações", icon: "configuracoes" },
    ];

    const isStoreActive = Boolean(store?.active);

    // Não mostra o painel enquanto redireciona quem é de outra loja
    if (loadingStore || loading || !ehLojaLogada(user, slug)) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-fundo">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-stone-500 border-t-transparent" />
                <p className="text-sm font-medium text-stone-600">Carregando painel admin...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-fundo lg:flex">
            <AdminSidebar
                storeName={store?.fantasia || slug}
                logoUrl={store?.logoStoreUrl}
                isStoreActive={isStoreActive}
                items={menuItems}
                active={activeSection}
                onSelect={setActiveSection}
            />

            <main className="relative min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6">

                    {/* Header Admin */}
                    <header className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-stone-800">
                                    {activeSection === "produtos" && "Produtos"}
                                    {activeSection === "pedidos" && "Pedidos"}
                                    {activeSection === "motoboys" && "Entregadores"}
                                    {activeSection === "relatorios" && "Relatórios"}
                                    {activeSection === "configuracoes" && "Configurações"}
                                </h1>
                                <div className="mt-1 flex items-center gap-2 text-sm text-stone-500">
                                    <span>
                                        {activeSection === "produtos" && "Gerenciando catálogo da loja"}
                                        {activeSection === "pedidos" && "Acompanhando pedidos da loja"}
                                        {activeSection === "motoboys" && "Gerenciando entregadores cadastrados"}
                                        {activeSection === "relatorios" && "Acompanhando os resultados da loja"}
                                        {activeSection === "configuracoes" && "Ajustes gerais da loja"}
                                    </span>
                                    <span className="h-1 w-1 rounded-full bg-stone-300"></span>
                                    <span className="inline-flex items-center rounded-full border border-marca/20 bg-marca-clara px-2.5 py-0.5 text-xs font-semibold text-marca">
                                        {store?.fantasia || slug}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Seção: Produtos */}
                    {activeSection === "produtos" && (
                        <GridProducts
                            products={products}
                            loading={loadingProducts}
                            searchTerm={searchTerm}
                            totalProducts={totalProducts}
                            totalPages={totalPages}
                            currentPage={currentPage}
                            setCurrentPage={setCurrentPage}
                            handleSearchSubmit={handleSearchSubmit}
                            searchInput={searchInput}
                            setSearchInput={setSearchInput}
                            onAddToCart={openProductModal}
                            buttonLabel="Editar"
                            showStock
                            showStatus
                        />
                    )}

                    {/* Seção: Pedidos */}
                    {activeSection === "pedidos" && (
                        <GridOrders
                            orders={orders}
                            loading={loadingOrders}
                            totalOrders={totalOrders}
                            currentPage={ordersPage}
                            totalPages={ordersTotalPages}
                            setCurrentPage={setOrdersPage}
                            motoboys={motoboys}
                            onAssignMotoboy={handleAssignMotoboy}
                            onChangeStatus={handleChangeOrderStatus}
                            store={store}
                        />
                    )}

                    {activeSection === "motoboys" && (
                        <GridMotoboys
                            motoboys={motoboys}
                            loading={loadingMotoboys}
                            onAddMotoboy={() => setShowMotoboyModal(true)}
                        />
                    )}

                    {/* Seção: Relatórios */}
                    {activeSection === "relatorios" && <PaymentMethodsReport />}

                    {/* Seção: Configurações */}
                    {activeSection === "configuracoes" && (
                        <>
                            {/* Status da loja */}
                            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                                <h2 className="text-lg font-bold text-stone-800">Status da loja</h2>
                                <p className="mt-1 text-sm text-stone-500">
                                    Defina se a loja está recebendo pedidos ou fechada.
                                </p>

                                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`h-3 w-3 rounded-full ${isStoreActive ? "bg-emerald-500" : "bg-red-500"}`}
                                        />
                                        <span className="text-sm font-medium text-stone-700">
                                            Status atual:{" "}
                                            <strong>{isStoreActive ? "Ativo" : "Fechado"}</strong>
                                        </span>
                                    </div>

                                    <div className="inline-flex rounded-lg border border-stone-200 p-1">
                                        <button
                                            type="button"
                                            disabled={updatingStatus || isStoreActive}
                                            onClick={() => handleChangeStoreStatus(true)}
                                            className={`rounded-md px-4 py-2 text-sm font-medium transition ${isStoreActive
                                                ? "bg-emerald-600 text-white"
                                                : "text-stone-600 hover:bg-stone-100"
                                                } disabled:cursor-not-allowed disabled:opacity-60`}
                                        >
                                            Ativo
                                        </button>
                                        <button
                                            type="button"
                                            disabled={updatingStatus || !isStoreActive}
                                            onClick={() => handleChangeStoreStatus(false)}
                                            className={`rounded-md px-4 py-2 text-sm font-medium transition ${!isStoreActive
                                                ? "bg-red-600 text-white"
                                                : "text-stone-600 hover:bg-stone-100"
                                                } disabled:cursor-not-allowed disabled:opacity-60`}
                                        >
                                            Fechado
                                        </button>
                                    </div>
                                </div>

                                {updatingStatus && (
                                    <p className="mt-3 text-xs text-stone-500">Atualizando status...</p>
                                )}
                            </section>

                            {/* Entrega e contato */}
                            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                                <h2 className="text-lg font-bold text-stone-800">Entrega e contato</h2>
                                <p className="mt-1 text-sm text-stone-500">
                                    A taxa é somada ao total de cada pedido. O WhatsApp aparece para o cliente depois que ele finaliza o pedido.
                                </p>

                                <form onSubmit={handleSaveDelivery} className="mt-5 max-w-md space-y-4">
                                    <div>
                                        <label htmlFor="taxaEntrega" className="block text-sm font-medium text-stone-700">
                                            Taxa de entrega (R$)
                                        </label>
                                        <input
                                            id="taxaEntrega"
                                            type="text"
                                            inputMode="decimal"
                                            value={deliveryForm.taxaEntrega}
                                            onChange={(e) => setDeliveryForm((prev) => ({ ...prev, taxaEntrega: e.target.value }))}
                                            placeholder="0,00 (entrega grátis)"
                                            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="entregaGratisAcima" className="block text-sm font-medium text-stone-700">
                                            Entrega grátis a partir de (R$)
                                        </label>
                                        <input
                                            id="entregaGratisAcima"
                                            type="text"
                                            inputMode="decimal"
                                            value={deliveryForm.entregaGratisAcima}
                                            onChange={(e) => setDeliveryForm((prev) => ({ ...prev, entregaGratisAcima: e.target.value }))}
                                            placeholder="Ex.: 50,00"
                                            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                        />
                                        <p className="mt-1 text-xs text-stone-500">
                                            Conta só os produtos. O aviso aparece sozinho na vitrine. Deixe em branco para sempre cobrar a taxa.
                                        </p>
                                    </div>
                                    <div>
                                        <label htmlFor="whatsapp" className="block text-sm font-medium text-stone-700">
                                            WhatsApp da loja
                                        </label>
                                        <input
                                            id="whatsapp"
                                            type="tel"
                                            value={deliveryForm.whatsapp}
                                            onChange={(e) => setDeliveryForm((prev) => ({ ...prev, whatsapp: e.target.value }))}
                                            placeholder="(11) 99999-9999"
                                            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                        />
                                        <p className="mt-1 text-xs text-stone-400">Com DDD. Deixe em branco para não mostrar o botão.</p>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={savingDelivery}
                                        className="rounded-lg bg-marca px-4 py-2 text-sm font-medium text-white transition hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {savingDelivery ? "Salvando..." : "Salvar"}
                                    </button>
                                </form>
                            </section>

                            {/* Mensagem na vitrine. A key recria o formulário quando a loja termina de carregar */}
                            <StoreMessageForm
                                key={store?.id}
                                mensagemAtual={store?.mensagem || ""}
                                onSaved={(mensagem) => setStore((prev) => ({ ...prev, mensagem }))}
                            />

                            {/* Logo da loja */}
                            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                                <h2 className="text-lg font-bold text-stone-800">Logo da loja</h2>
                                <p className="mt-1 text-sm text-stone-500">
                                    Aparece no topo da página da loja. JPEG, PNG ou WEBP, até 2 MB. Prefira uma imagem quadrada.
                                </p>

                                <form onSubmit={handleUploadLogo} className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                                    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-stone-200 bg-stone-50">
                                        {logoPreview || store?.logoStoreUrl ? (
                                            <Image
                                                src={logoPreview || store.logoStoreUrl}
                                                alt="Logo da loja"
                                                fill
                                                sizes="96px"
                                                className="object-cover"
                                                unoptimized={Boolean(logoPreview)}
                                            />
                                        ) : (
                                            <span className="px-2 text-center text-xs text-stone-400">Sem logo</span>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <input
                                            id="logo"
                                            key={logoFile ? "logo-selecionada" : "logo-vazia"}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleLogoChange}
                                            disabled={uploadingLogo}
                                            className="block w-full text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-stone-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-stone-700 hover:file:bg-stone-200"
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                disabled={uploadingLogo || !logoFile}
                                                className="rounded-lg bg-marca px-4 py-2 text-sm font-medium text-white transition hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {uploadingLogo ? "Enviando..." : "Salvar logo"}
                                            </button>
                                            {logoFile && !uploadingLogo && (
                                                <button
                                                    type="button"
                                                    onClick={clearLogoSelection}
                                                    className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100"
                                                >
                                                    Cancelar
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            </section>

                            {/* Alterar senha */}
                            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                                <h2 className="text-lg font-bold text-stone-800">Alterar senha</h2>
                                <p className="mt-1 text-sm text-stone-500">
                                    Informe a senha atual e escolha uma nova senha.
                                </p>

                                <form onSubmit={handleUpdatePassword} className="mt-5 max-w-md space-y-4">
                                    <div>
                                        <label htmlFor="oldpassword" className="mb-1 block text-sm font-medium text-stone-700">
                                            Senha atual
                                        </label>
                                        <input
                                            id="oldpassword"
                                            name="oldpassword"
                                            type="password"
                                            autoComplete="current-password"
                                            value={passwordForm.oldpassword}
                                            onChange={handlePasswordChange}
                                            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="password" className="mb-1 block text-sm font-medium text-stone-700">
                                            Nova senha
                                        </label>
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="new-password"
                                            value={passwordForm.password}
                                            onChange={handlePasswordChange}
                                            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-stone-700">
                                            Confirmar nova senha
                                        </label>
                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type="password"
                                            autoComplete="new-password"
                                            value={passwordForm.confirmPassword}
                                            onChange={handlePasswordChange}
                                            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={changingPassword}
                                        className="w-full rounded-lg bg-marca py-2 font-medium text-white hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {changingPassword ? "Alterando..." : "Alterar senha"}
                                    </button>
                                </form>
                            </section>
                        </>
                    )}
                </div>
                {showMotoboyModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-lg font-bold text-stone-800">Novo entregador</h2>
                                <button onClick={closeMotoboyModal} className="text-stone-400 hover:text-stone-600">
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleCreateMotoboy} className="space-y-4">
                                <div>
                                    <label htmlFor="motoboy-name" className="mb-1 block text-sm font-medium text-stone-700">
                                        Nome
                                    </label>
                                    <input
                                        id="motoboy-name"
                                        name="name"
                                        type="text"
                                        autoFocus
                                        value={motoboyForm.name}
                                        onChange={handleMotoboyFormChange}
                                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="motoboy-comission" className="mb-1 block text-sm font-medium text-stone-700">
                                        Comissão
                                    </label>
                                    <input
                                        id="motoboy-comission"
                                        name="commission"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        inputMode="decimal"
                                        value={motoboyForm.commission}
                                        onChange={handleMotoboyFormChange}
                                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                                    />
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={closeMotoboyModal}
                                        className="w-full rounded-lg border border-stone-300 py-2 font-medium text-stone-700 hover:bg-stone-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={creatingMotoboy}
                                        className="w-full rounded-lg bg-marca py-2 font-medium text-white hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {creatingMotoboy ? "Cadastrando..." : "Cadastrar"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Modal de Visualização e Upload de Foto */}
                {selectedProduct && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-lg font-bold text-stone-800">Detalhes do Produto</h2>
                                <button onClick={closeProductModal} className="text-stone-400 hover:text-stone-600">
                                    ✕
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm font-semibold text-stone-500">Nome do Produto</p>
                                    <p className="text-stone-800">{selectedProduct.descricao}</p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-stone-500">Descrição</p>
                                    <p className="text-stone-700 text-sm">
                                        {selectedProduct.description || "Nenhuma descrição disponível."}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-t border-stone-200 pt-4">
                                    <div>
                                        <h3 className="text-sm font-bold text-stone-800">
                                            {selectedProduct.active ? "Produto ativo" : "Produto inativo"}
                                        </h3>
                                        <p className="text-xs text-stone-500">
                                            {selectedProduct.active ? "Aparece na vitrine." : "Não aparece na vitrine."}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleToggleProductStatus}
                                        disabled={savingProductStatus}
                                        className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed ${selectedProduct.active ? "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50" : "border border-marca bg-marca text-white hover:bg-marca-escura"}`}
                                    >
                                        {savingProductStatus ? "Salvando..." : selectedProduct.active ? "Desativar" : "Ativar"}
                                    </button>
                                </div>
                                <div className="border-t border-stone-200 pt-4">
                                    <h3 className="text-sm font-bold text-stone-800 mb-3">Preço e Estoque</h3>
                                    <form onSubmit={handleUpdatePriceStock} className="space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <label className="block">
                                                <span className="text-xs font-semibold text-stone-500">Preço de Custo (R$)</span>
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={priceStockForm.precoCusto}
                                                    onChange={(e) => setPriceStockForm((f) => ({ ...f, precoCusto: e.target.value }))}
                                                    placeholder="0,00"
                                                    className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-marca/30"
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="text-xs font-semibold text-stone-500">Preço de Venda (R$)</span>
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={priceStockForm.precoVenda}
                                                    onChange={(e) => setPriceStockForm((f) => ({ ...f, precoVenda: e.target.value }))}
                                                    placeholder="0,00"
                                                    className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-marca/30"
                                                />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="text-xs font-semibold text-stone-500">
                                                Estoque{selectedProduct.unidade ? ` (${selectedProduct.unidade})` : ""}
                                            </span>
                                            <input
                                                type="text"
                                                inputMode="decimal"
                                                value={priceStockForm.estoque}
                                                onChange={(e) => setPriceStockForm((f) => ({ ...f, estoque: e.target.value }))}
                                                placeholder="0"
                                                className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-marca/30"
                                            />
                                        </label>
                                        <button
                                            type="submit"
                                            disabled={savingPriceStock}
                                            className="w-full rounded-lg bg-marca py-2 font-medium text-white hover:bg-marca-escura disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {savingPriceStock ? "Salvando..." : "Salvar Preço e Estoque"}
                                        </button>
                                    </form>
                                </div>

                                <div className="border-t border-stone-200 pt-4 mt-4">
                                    <h3 className="text-sm font-bold text-stone-800 mb-2">Atualizar Foto</h3>
                                    <form onSubmit={handleUploadPhoto} className="space-y-3">
                                        <input
                                            type="file"
                                            accept="image/jpeg, image/png, image/webp"
                                            onChange={(e) => setSelectedFile(e.target.files[0])}
                                            className="w-full text-sm text-stone-500 file:mr-4 file:rounded-full file:border-0 file:bg-marca-clara file:px-4 file:py-2 file:text-sm file:font-semibold file:text-marca hover:file:bg-marca/15"
                                        />

                                        <button
                                            type="submit"
                                            disabled={uploading || !selectedFile}
                                            className="w-full rounded-lg bg-marca py-2 font-medium text-white hover:bg-marca-escura disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {uploading ? "Enviando..." : "Salvar Foto"}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
