// 홍성군 대형폐기물 배출 도우미 — public/ 폴더를 그대로 내보내는 작은 웹 서버 (외부 의존성 없음, 주민용 공개는 GitHub Pages가 맡음)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const PORT = Number(process.env.PORT || 8787);
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json; charset=utf-8" };
// 사진 판별은 2026-12-22에 없앴다. 옛 화면을 열어 둔 휴대폰이 부르면 이렇게 답한다
const GONE = JSON.stringify({ ok: false, error: "사진 판별은 끝났습니다. 화면을 새로 고치면 질문으로 찾는 새 화면이 나옵니다." });

function sendText(res, code, text) {
  res.writeHead(code, { "content-type": "text/plain; charset=utf-8" });
  res.end(text);
}

function serveFile(req, res, pathname) {
  let file;
  try { file = path.normalize(path.join(PUBLIC, decodeURIComponent(pathname === "/" ? "/index.html" : pathname))); }
  catch { return sendText(res, 400, "Bad request"); }
  if (!file.startsWith(PUBLIC + path.sep)) return sendText(res, 403, "Forbidden");
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) return sendText(res, 404, "Not found");
    res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream", "cache-control": "no-cache" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).on("error", () => res.destroy()).pipe(res);
  });
}

http.createServer((req, res) => {
  const pathname = req.url.split("?")[0];
  if (pathname.startsWith("/api/")) {
    res.writeHead(410, { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" });
    return res.end(GONE);
  }
  if (req.method !== "GET" && req.method !== "HEAD") return sendText(res, 405, "Method not allowed");
  serveFile(req, res, pathname);
}).listen(PORT, "0.0.0.0", () => console.log(`홍성군 대형폐기물 도우미  http://localhost:${PORT}`));
