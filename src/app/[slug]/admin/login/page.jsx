'use client';
import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { useAuth } from '../../../context/AuthContext';
import { ehLojaLogada } from '../../../../lib/loja';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { user, login } = useAuth();

    const router = useRouter();
    const params = useParams();
    const slug = params?.slug || '';
    
    const storeName = slug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const loja = await login(email, password);
            // Entrou com o login de outra loja: abre o painel dela, e não o da URL
            if (!ehLojaLogada(loja, slug)) toast.info(`Este login é da loja ${loja.fantasia}. Abrimos o painel dela.`);
            router.push(`/${loja.slug}/admin`);
        } catch (error) {
            // 429 = muitas tentativas: mostra a mensagem do servidor (ex.: "aguarde 15 minutos")
            alert(error.response?.status === 429
                ? error.response.data?.message || 'Muitas tentativas. Aguarde alguns minutos.'
                : 'Credenciais inválidas');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-fundo px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-8 border border-stone-100">
                <div className="text-center space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                        Acesso Administrativo
                    </h1>
                    <p className="text-sm text-stone-500">
                        Gerenciando a loja <span className="font-semibold text-marca">{storeName || 'Desconhecida'}</span>
                    </p>
                </div>

                {/* Já existe uma loja logada neste navegador */}
                {user && !isLoading && (
                    <div className="rounded-xl border border-marca/20 bg-marca-clara px-4 py-3 text-sm text-stone-700">
                        <p>
                            Você está conectado à loja <strong className="text-stone-900">{user.fantasia}</strong>.
                            {!ehLojaLogada(user, slug) && ' Para trocar de loja, entre com o e-mail e a senha desta aqui.'}
                        </p>
                        <Link href={`/${user.slug}/admin`} className="mt-1 inline-block font-semibold text-marca hover:underline">
                            Ir para o painel de {user.fantasia}
                        </Link>
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-stone-700" htmlFor="email">
                            E-mail
                        </label>
                        <input
                            id="email"
                            type="email"
                            placeholder="admin@loja.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full border border-stone-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-marca/30 focus:border-marca outline-none transition-all text-stone-900"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-stone-700" htmlFor="password">
                            Senha
                        </label>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full border border-stone-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-marca/30 focus:border-marca outline-none transition-all text-stone-900"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-marca text-white font-medium py-2.5 rounded-lg hover:bg-marca-escura focus:ring-4 focus:ring-marca/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                    >
                        {isLoading ? 'Autenticando...' : 'Entrar no Painel'}
                    </button>
                </form>
            </div>
        </div>
    );
}