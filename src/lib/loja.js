// O login vale para uma loja por vez. Diz se a loja logada é a mesma da URL
export const ehLojaLogada = (user, slug) =>
    Boolean(user?.slug) && user.slug === String(slug || '').trim().toLowerCase();
