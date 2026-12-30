const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const html = fs.readFileSync('docs/index.html','utf8')
const worker = fs.readFileSync('docs/sw.js','utf8')
for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(code)
assert(!html.includes('{{'))
assert(!/chatgpt\.site|appgprj_|\/workspace\//.test(html))
async function check(prefix) {
  const base = 'https://example.github.io' + prefix
  const handlers = {}
  const self = {location:new URL('sw.js',base), clients:{claim:async()=>{}},
    skipWaiting:async()=>{}, addEventListener:(name,fn)=>handlers[name]=fn}
  vm.runInNewContext(worker,{self,URL,Response,Uint8Array,atob})
  for (const event of ['install','activate']) {
    let waiting
    handlers[event]({waitUntil:p=>waiting=p})
    await waiting
  }
  function request(path,mode='navigate') {
    let result
    handlers.fetch({request:{method:'GET',mode,url:new URL(path,base).href},respondWith:p=>result=p})
    return result
  }
  for (const path of ['./','index.html','?q=snow']) {
    assert.equal(await (await request(path)).text(),html)
  }
  const build=html.match(/name="stash-build" content="([^"]+)"/)[1]
  const release=JSON.parse(fs.readFileSync('docs/version.json','utf8'))
  assert.equal(release.build,build)
  assert.match(release.version,/^\d+\.\d+\.\d+$/)
  assert(html.includes('id="release">'+release.version+'</b>'))
  assert.equal(request('version.json?t=123','same-origin'),undefined)
  const probe=await request('?stash-check='+build,'same-origin')
  assert.equal(probe.headers.get('X-Stash-Build'),build)
  assert.equal(await probe.text(),html)
  const manifest=await (await request('manifest.webmanifest')).json()
  assert.equal(new URL(manifest.start_url,base).href,base)
  assert.equal(new URL(manifest.scope,base).href,base)
  for(const name of ['apple-touch-icon.png',...manifest.icons.map(i=>i.src)]) {
    assert.deepEqual(Buffer.from(await (await request(name)).arrayBuffer()),fs.readFileSync('docs/'+name))
  }
  assert.equal(request('https://example.org/'),undefined)
  assert.equal(request('/other-app/'),undefined)
  console.log('Passed offline routes, manifest, icons and readiness at '+prefix)
}
Promise.all(['/arc-raiders-stash-guide/','/','/custom-name/'].map(check)).catch(e=>{console.error(e);process.exitCode=1})
