"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import api from "../lib/api";
import StoreMessage from "./StoreMessage";

// Mesmo limite do backend (LIMITE_MENSAGEM em StoreControllers.js)
const LIMITE_MENSAGEM = 300;

export default function StoreMessageForm({ mensagemAtual = "", onSaved }) {
    const [texto, setTexto] = useState(mensagemAtual);
    const [salvando, setSalvando] = useState(false);
    const mudou = texto.trim() !== mensagemAtual;

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            setSalvando(true);
            const { data } = await api.patch("/store/message", { mensagem: texto });
            setTexto(data.store.mensagem);
            onSaved(data.store.mensagem);
            toast.success(data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || "Erro ao salvar a mensagem.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-stone-800">Mensagem na vitrine</h2>
            <p className="mt-1 text-sm text-stone-500">
                Aparece no topo da página da loja, para todos os clientes. Use para avisos, promoções ou horários especiais.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 max-w-xl space-y-4">
                <div>
                    <label htmlFor="mensagem" className="block text-sm font-medium text-stone-700">
                        Mensagem
                    </label>
                    <textarea
                        id="mensagem"
                        rows={3}
                        maxLength={LIMITE_MENSAGEM}
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        placeholder="Ex.: Hoje a entrega é grátis no Centro!"
                        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 outline-none focus:border-marca focus:ring-2 focus:ring-marca/30"
                    />
                    <p className="mt-1 flex justify-between gap-4 text-xs text-stone-500">
                        <span>Deixe em branco e salve para não mostrar nada.</span>
                        <span className="tabular-nums">{texto.length}/{LIMITE_MENSAGEM}</span>
                    </p>
                </div>

                {texto.trim() && (
                    <div>
                        <p className="mb-1 text-sm font-medium text-stone-700">Como o cliente vai ver</p>
                        <StoreMessage mensagem={texto} />
                    </div>
                )}

                <button
                    type="submit"
                    disabled={salvando || !mudou}
                    className="rounded-lg bg-marca px-4 py-2 text-sm font-medium text-white transition hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {salvando ? "Salvando..." : "Salvar mensagem"}
                </button>
            </form>
        </section>
    );
}
