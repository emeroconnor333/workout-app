import { readdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const files = (await readdir("out", { recursive: true }))
  .filter((path) => /\.(css|js|woff2|png|svg|webmanifest)$/.test(path))
  .map((path) => "/" + path);
await writeFile(
  "out/sw.js",
  `
const name="repday-${randomUUID()}";
const assets=${JSON.stringify(["/", ...files])};
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(name)
    .then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:"reload"}))))
    .then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("repday-")&&key!==name).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url);
  if(event.request.method==="GET"&&url.origin===self.location.origin&&assets.includes(url.pathname)){
    event.respondWith(caches.open(name).then(cache=>cache.match(url.pathname)).then(hit=>hit||fetch(event.request)));
  }
});
`,
);
