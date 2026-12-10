import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    withCredentials: true,
});

// Rotas em que um 401 não deve disparar a renovação da sessão
const SEM_RENOVACAO = ['/login', '/refresh-token', '/logout'];

// Uma única renovação compartilhada entre as requisições que falharem ao mesmo tempo
let renovacaoEmAndamento = null;

function renovarSessao() {
    if (!renovacaoEmAndamento) {
        renovacaoEmAndamento = api
            .post('/refresh-token')
            .finally(() => {
                renovacaoEmAndamento = null;
            });
    }
    return renovacaoEmAndamento;
}

// Leva ao login da loja quando a sessão não pode mais ser renovada (só dentro do painel)
function irParaLogin() {
    if (typeof window === 'undefined') return;
    const match = window.location.pathname.match(/^\/([^/]+)\/admin(?!\/login)/);
    if (match) window.location.href = `/${match[1]}/admin/login`;
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const url = original?.url || '';
        const ignorar = SEM_RENOVACAO.some((rota) => url.replace(/^\//, '') === rota.slice(1));

        if (error.response?.status !== 401 || !original || original._renovado || ignorar) {
            return Promise.reject(error);
        }

        original._renovado = true;
        try {
            await renovarSessao();
            return api(original);
        } catch (erroRenovacao) {
            // /me falhando é o caso normal de quem ainda não fez login: não redireciona
            if (url.replace(/^\//, '') !== 'me') irParaLogin();
            return Promise.reject(error);
        }
    }
);

export default api;
