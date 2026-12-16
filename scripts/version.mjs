// Pone en los README (español e inglés) una marca de versión (?v=…) en cada
// imagen de assets/, calculada a partir de su contenido. Si un SVG cambia,
// cambia su dirección y los navegadores dejan de mostrar la copia que tenían
// guardada en caché.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ASSETS, RAIZ, datos, esc } from "./comun.mjs";

import { perfilEn, sufijo, TEXTOS } from "./textos.mjs";

const base = datos();
for (const nombre of ["README.md", "README.en.md"]) {
  const readme = path.join(RAIZ, nombre);
  if (!fs.existsSync(readme)) continue;
  const texto = fs.readFileSync(readme, "utf8");
  const idioma = nombre === "README.md" ? "es" : "en";
  const filas = perfilEn(base, idioma).certificaciones.map((c, i, cursos) => {
    const ruta = `assets/certificaciones-${i + 1}${sufijo(idioma)}`;
    const alt = esc(`${TEXTOS[idioma].verCertificado} · ${c.titulo} · ${c.detalle}`);
    // La última fila conserva el espacio inferior habitual entre tarjetas.
    const alineacion = i < cursos.length - 1 ? ' align="middle"' : '';
    return `<a href="${esc(c.url)}"><picture><source media="(prefers-color-scheme: dark)" srcset="${ruta}-dark.svg"><img src="${ruta}-light.svg" width="100%"${alineacion} alt="${alt}"></picture></a>`;
  });
  const tarjetas = texto.replace(/<!-- certificados -->[^]*?<!-- fin certificados -->/,
    `<!-- certificados -->\n${filas.join("")}\n<!-- fin certificados -->`);
  const nuevo = tarjetas.replace(/assets\/([\w-]+\.svg)(\?v=[0-9a-f]+)?/g, (todo, fichero) => {
    const ruta = path.join(ASSETS, fichero);
    if (!fs.existsSync(ruta)) return todo;
    const huella = crypto.createHash("sha1").update(fs.readFileSync(ruta)).digest("hex").slice(0, 10);
    return `assets/${fichero}?v=${huella}`;
  });
  if (nuevo !== texto) fs.writeFileSync(readme, nuevo);
  console.log(`${nombre}: ${nuevo !== texto ? "versiones actualizadas" : "ya estaba al día"}`);
}
