"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("assets/styles.css", "utf8");
const script = fs.readFileSync("assets/app.js", "utf8");
const readme = fs.readFileSync("README.md", "utf8");
const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
const allowed = new Set([
  "https://jperezg93-cloud.github.io/Wrbycker/",
  "https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/app/",
  "https://jperezg93-cloud.github.io/Wrbycker---PixelBoard-Theme-Creador/",
  "https://github.com/jperezg93-cloud/Wrbycker-Os-Launcher/releases/tag/v2.3"
]);

test("Puerta accesible, navegación completa y separación de datos", () => {
  const door = "https://jperezg93-cloud.github.io/Wrbycker/";
  for (const name of ["portal-link", "footer-home"]) {
    assert.ok(html.includes('class="' + name + '" href="' + door + '"'));
  }
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  for (const id of ["inicio","creaciones","plataformas","filosofia"]) assert.ok(script.includes(id+":"));
  for (const key of ["menu","about","os","pixelboard","personajes","guias"]) {
    assert.ok(ids.includes("panel-"+key));
    assert.ok(html.includes('data-open="'+key+'"'));
  }
  assert.equal(html.includes("panel-herramientas"), false);
  assert.equal(html.includes('data-open="herramientas"'), false);
  for (const title of ["Sarah","Focus Rescue","Canon multiplataforma","Historias interactivas"])
    assert.ok(html.includes("<summary>"+title+"</summary>"));
  assert.ok(html.includes("Wrbycker---PixelBoard-Theme-Creador/"));
  assert.ok(html.includes("Grupo-de-trabajo-Wrbycker/app/"));
  assert.ok(html.includes("https://github.com/jperezg93-cloud/Wrbycker-Os-Launcher/releases/tag/v2.3"));
  assert.ok(html.includes("Disponible — v2.3"));
  assert.ok(html.includes("wrbycker OS v2.3"));
  assert.ok(html.includes("Diseña, previsualiza y exporta temas de teclado desde el navegador"));
  assert.ok(html.includes("100 temas"));
  assert.match(html, /25 Exclusivos<\/strong> con dibujo propio y <strong>10 Mecánicos/);
  assert.ok(html.includes("50 estándar y 15 Premium"));
  assert.doesNotMatch(html + readme, /85 temas|20 Exclusivos/);
  assert.doesNotMatch(html + script + readme, /65 presets|Yori|Sienna|notificaciones multimedia/i);
  assert.ok(html.includes("Control multimedia local con AudioManager, sin leer notificaciones"));
  assert.ok(script.includes("Control multimedia local con AudioManager, sin leer notificaciones"));
  assert.ok(html.includes("assets/cover-universe.png"));
  assert.ok(html.includes("assets/cover-os-v2.2.png"));
  assert.ok(html.includes("assets/cover-pixelboard-studio.png"));
  assert.ok(html.includes("assets/wrbycker-signature-card.png"));
  assert.ok(html.includes("assets/wrbycker.jpg"));
  assert.equal((html.match(/Created by Jael/g) || []).length, 1);
  assert.ok(html.includes('alt="wrbycker · Created by Jael"'));
  assert.equal(html.includes("sign-credit"), false);
  assert.equal(html.includes("cover-visual"), false);
  assert.match(css, /footer\.wb-sign\s*\{[^}]*background:\s*#090909/);
  assert.match(css, /\.sign-card\s*\{[^}]*background:\s*#090909/);
  assert.match(css, /\.sign-card img\s*\{[^}]*position:\s*absolute/);
  assert.match(css, /\.wb-row img\s*\{[^}]*mix-blend-mode:\s*lighten/);
  assert.match(fs.readFileSync("sw.js", "utf8"), /wrbycker-universe-v14/);
  assert.doesNotMatch(html,/craveu/i);
  assert.doesNotMatch(html + script + readme, /SeaArt|folk\.com|panel-herramientas|Rboard|Nothing Glass|En desarrollo|Aura Home|Nothing G85/i);
  const visible = (html + readme + JSON.stringify(manifest)).replace(/https?:\/\/[^\s"'<>]+/g, "");
  assert.doesNotMatch(visible, /WrBycker|WRBYCKER|Wrbycker Universe/);
  assert.match(script,/serviceWorker.register/);
  assert.doesNotMatch(script, /localStorage|wrbycker\.control-center/);
  const hrefs = [...html.matchAll(/<a [^>]*href="(https:[^"]+)"/g)].map(m => m[1]);
  assert.ok(hrefs.length >= 4);
  for (const href of hrefs) assert.ok(allowed.has(href), href);
  for (const [link] of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) {
    assert.match(link, /rel="noopener noreferrer"/);
  }
});

test("Paleta v2.0, marca en minúsculas e imágenes aprobadas", () => {
  assert.match(html, /theme-color" content="#0B0E19"/);
  assert.match(html, /color-scheme" content="dark"/);
  assert.equal(manifest.name, "wrbycker Universe");
  assert.equal(manifest.background_color, "#000000");
  assert.equal(manifest.theme_color, "#0B0E19");
  for (const color of ["#000000", "#0B0E19", "#7239FC", "#75EBCB", "#FDFDFD", "#9B75EF"]) {
    assert.ok(css.includes(color), color);
  }
  assert.doesNotMatch(css, /#C87456|#147A5F|#E62E2D|#6B38F5|#F4F1FA|#F5F2FB/i);
  assert.doesNotMatch(css, /text-transform\s*:\s*uppercase/);
  for (const file of [
    "assets/cover-universe.png",
    "assets/cover-os-v2.2.png",
    "assets/cover-pixelboard-studio.png",
    "assets/wrbycker-signature-card.png",
    "assets/wrbycker.jpg",
    "assets/wb-icon.svg"
  ]) assert.ok(fs.existsSync(file), file);
});

test("Instalación autónoma y tamaños de los iconos", () => {
  for (const field of ["id", "scope", "start_url"]) assert.equal(manifest[field], "./");
  for (const icon of manifest.icons) {
    const data = fs.readFileSync(icon.src);
    if (icon.type === "image/png") {
      assert.equal(data.readUInt32BE(16) + "x" + data.readUInt32BE(20), icon.sizes);
    }
  }
});

test("La caché abre Universe sin red y respeta los demás sitios", async () => {
  const scope = "https://example.org/wrbycker-universe/";
  const handlers = {};
  const saved = new Map();
  const self = {
    registration: {scope}, location: new URL(scope),
    addEventListener: (name, fn) => { handlers[name] = fn; },
    skipWaiting() {}, clients: { claim() {} }
  };
  const cache = {
    async addAll(requests) {
      for (const {url} of requests) {
        assert.ok(url.startsWith(scope));
        saved.set(url, fs.readFileSync(url.slice(scope.length)));
      }
    },
    async match(url) { return saved.get(url.url || url); },
    async put() { assert.fail("no se deben guardar errores HTTP"); }
  };
  let offline = true;
  const deleted = [];
  vm.runInNewContext(fs.readFileSync("sw.js", "utf8"), {
    self, URL, Request,
    caches: {
      open: async () => cache,
      keys: async () => ["wrbycker-control-v16", "wrbycker-universe-v10", "otra"],
      delete: async key => deleted.push(key)
    },
    fetch: async () => {
      if (offline) throw Error("offline");
      return {ok: false, status: 503};
    }
  });
  for (const fn of [handlers.install, handlers.activate]) {
    let done;
    fn({waitUntil: p => { done = p; }});
    await done;
  }
  assert.deepEqual(deleted, ["wrbycker-universe-v10"]);
  function request(url, mode = "navigate") {
    let answer;
    handlers.fetch({request: {url, mode, method: "GET"}, respondWith: p => { answer = p; }});
    return answer;
  }
  for (const file of [...manifest.icons.map(i => i.src), "manifest.webmanifest", "assets/app.js", "assets/styles.css", "assets/cover-universe.png", "assets/cover-os-v2.2.png", "assets/cover-pixelboard-studio.png", "assets/wrbycker-signature-card.png"]) {
    assert.ok((await request(scope + file, "no-cors")).length, file);
  }
  assert.equal((await request(scope)).toString(), html);
  offline = false;
  assert.equal((await request(scope + "index.html")).toString(), html);
  for (const url of ["https://example.org/app/", "https://external.example/", scope + "missing"]) {
    for (const mode of ["navigate", "no-cors"]) assert.equal(request(url, mode), undefined);
  }
});
