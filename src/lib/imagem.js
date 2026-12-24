// Fotos maiores que isso só deixam a vitrine lenta: o card é bem menor
const LADO_MAXIMO = 800;
const QUALIDADE = 0.82; // de 0 a 1

// Reduz a foto antes do envio e devolve um JPEG.
// Se a original já for menor que a reduzida, devolve a original.
export async function reduzirImagem(arquivo) {
    const imagem = await createImageBitmap(arquivo);
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(imagem.width * escala));
    canvas.height = Math.max(1, Math.round(imagem.height * escala));

    const ctx = canvas.getContext("2d");
    // JPEG não tem transparência: sem o fundo branco, ela ficaria preta
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imagem, 0, 0, canvas.width, canvas.height);
    imagem.close();

    const reduzida = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALIDADE));
    if (!reduzida) throw new Error("O navegador não conseguiu reduzir a imagem.");

    const originalJaServe = escala === 1 && arquivo.size <= reduzida.size;
    return originalJaServe ? arquivo : reduzida;
}
