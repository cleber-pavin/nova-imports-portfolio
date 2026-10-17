// Publica o NOVA Imports na Cloudflare Pages.
//
// O caminho base é controlado pela variável BASE_PATH (padrão: raiz "/").
// Em vez de editar o bundle a cada deploy, o script aplica o caminho
// diretamente nos arquivos de produção a partir do artefato versionado.
//
// Uso:
//   node scripts/deploy-cloudflare.mjs                     # publica na raiz
//   node scripts/deploy-cloudflare.mjs /subpasta/          # publica em subpasta
//
// Requer: CLOUDFLARE_API_TOKEN (ou sessão wrangler OAuth) e CLOUDFLARE_ACCOUNT_ID.

import { execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  cpSync,
  rmSync,
  existsSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const origem = resolve(raiz, "docs/gh-pages-build"); // artefato versionado
const destino = resolve(raiz, "dist");
const projeto = process.env.CF_PAGES_PROJECT ?? "nova-imports-portfolio";
const branch = process.env.CF_PAGES_BRANCH ?? "main";

// Normaliza para "/foo/" ou "/"
let base = process.env.BASE_PATH ?? "/";
if (base !== "/" ) {
  if (!base.startsWith("/")) base = "/" + base;
  if (!base.endsWith("/")) base += "/";
}

if (!existsSync(origem)) {
  console.error(`Artefato nao encontrado: ${origem}`);
  console.error("Extraia a branch gh-pages para docs/gh-pages-build antes de publicar.");
  process.exit(1);
}

function listarJs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".js") || f.endsWith(".css"))
    .map((f) => resolve(dir, f));
}

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
cpSync(origem, destino, { recursive: true });

// Aplica o caminho base nos arquivos de texto (index.html e bundle JS).
// O bundle embute caminhos absolutos de imagens, entao precisa do mesmo ajuste.
const alvos = [
  resolve(destino, "index.html"),
  ...listarJs(resolve(destino, "assets")),
];

let restos = 0;
for (const arquivo of alvos) {
  const antes = readFileSync(arquivo, "utf8");
  const depois = antes.replaceAll("/nova-imports-portfolio/", base);
  writeFileSync(arquivo, depois, { encoding: "utf8", BOM: false });
  restos += (depois.match(/nova-imports-portfolio\//g) ?? []).length;
}
console.log(`base path: ${base} | arquivos ajustados: ${alvos.length} | referencias antigas restantes: ${restos}`);

console.log(`Publicando '${projeto}' (branch ${branch})...`);
// No Windows o npx é um .cmd, então o shell é necessário para resolvê-lo.
execFileSync(
  "npx",
  ["wrangler", "pages", "deploy", destino, "--project-name", projeto, "--branch", branch],
  { stdio: "inherit", cwd: raiz, shell: process.platform === "win32" }
);
