"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));

test("Puerta accesible, navegación completa y separación de datos", () => {
  const door = "https://jperezg93-cloud.github.io/Wrbycker/";
  for (const name of ["portal-link", "footer-home"]) {
    assert.ok(html.includes('class="' + name + '" href="' + door + '"'));
  }
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  const script = fs.readFileSync("assets/app.js","utf8");
  for (const id of ["inicio","creaciones","plataformas","filosofia"]) assert.ok(script.includes(id+":"));
  for (const key of ["menu","about","os","pixelboard","personajes","herramientas","guias"]) {
    assert.ok(ids.includes("panel-"+key));
    assert.ok(html.includes('data-open="'+key+'"'));
  }
  for (const title of ["Yori Takagi","Sarah","Sienna","Focus Rescue","Canon multiplataforma","Historias interactivas"])
    assert.ok(html.includes("<summary>"+title+"</summary>"));
  assert.ok(html.includes("Wrbycker---PixelBoard-Theme-Creador/"));
  assert.ok(html.includes("https://www.seaart.ai/es/ai-tools/"));
  assert.ok(html.includes("Grupo-de-trabajo-Wrbycker/app/"));
  assert.doesNotMatch(html,/craveu/i);
  assert.match(script,/serviceWorker.register/);
  assert.doesNotMatch(fs.readFileSync("assets/app.js", "utf8"), /localStorage|wrbycker\.control-center/);
  for (const [link] of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) {
    assert.match(link, /rel="noopener noreferrer"/);
  }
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
      keys: async () => ["wrbycker-control-v16", "wrbycker-universe-v5", "otra"],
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
  assert.deepEqual(deleted, ["wrbycker-universe-v5"]);
  function request(url, mode = "navigate") {
    let answer;
    handlers.fetch({request: {url, mode, method: "GET"}, respondWith: p => { answer = p; }});
    return answer;
  }
  for (const file of [...manifest.icons.map(i => i.src), "manifest.webmanifest", "assets/app.js", "assets/styles.css"]) {
    assert.ok((await request(scope + file, "no-cors")).length, file);
  }
  assert.equal((await request(scope)).toString(), html);
  offline = false;
  assert.equal((await request(scope + "index.html")).toString(), html);
  for (const url of ["https://example.org/app/", "https://external.example/", scope + "missing"]) {
    for (const mode of ["navigate", "no-cors"]) assert.equal(request(url, mode), undefined);
  }
});
