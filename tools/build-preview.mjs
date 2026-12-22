// public/index.html의 CSS·JS·자료·심벌을 모두 안에 넣어 한 파일짜리 preview.html을 만든다. 실행: node tools/build-preview.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
const read = file => readFileSync(path.join(pub, file), "utf8");

let html = read("index.html");
const symbol = "data:image/svg+xml;base64," + Buffer.from(read("assets/symbol.svg")).toString("base64");
html = html.replaceAll('"assets/symbol.svg"', `"${symbol}"`);
html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, file) => `<style>\n${read(file)}</style>`);
// </script> 글자가 자료 안에 있으면 깨지므로 막는다
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, file) => `<script>\n${read(file).replaceAll("</script", "<\\/script")}</script>`);
html = html.replace("<html lang=\"ko\">", "<html lang=\"ko\">\n<!-- 미리 보기용 한 파일(tools/build-preview.mjs로 생성). 고칠 때는 public/ 원본을 고치고 다시 만든다 -->");

const left = [...html.matchAll(/(?:src|href)="(?!https?:|data:|#|tel:)([^"]+)"/g)].map(match => match[1]).filter(url => !url.includes("${"));
if (left.length) { console.error("안 넣은 파일:", left); process.exit(1); }
writeFileSync(path.join(root, "preview.html"), html);
console.log("preview.html", (html.length / 1024).toFixed(0) + "KB");
