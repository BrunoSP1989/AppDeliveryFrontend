"use client";
import { useState } from "react";

// Foto do produto. Sem foto, com link inválido ou se a imagem falhar, mostra o que vier em "children".
export default function ProductPhoto({ src, alt, className, children }) {
    // Guarda o link que falhou: se a foto for trocada, tenta de novo
    const [linkComErro, setLinkComErro] = useState(null);
    const linkValido = /^https?:\/\//i.test(src || "");

    if (!linkValido || linkComErro === src) return children;

    return (
        // loading="lazy": a foto só é baixada quando chega perto da tela
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className={className} onError={() => setLinkComErro(src)} />
    );
}
