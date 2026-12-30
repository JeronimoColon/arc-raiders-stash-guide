// The installed worker contains only static guide content. It never stores login responses.
const build='BUILD',root=new URL('./',self.location.href)
const guide=GUIDE_HTML
const files=STATIC_FILES
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('message',event=>{
 if(event.data==='stash-version' && event.ports[0])event.ports[0].postMessage(build)
})
function localGuide(){
 return new Response(guide,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Stash-Build':build}})
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return
 const path=u.pathname.slice(root.pathname.length)
 if(path===''||path==='index.html'){
  if(u.searchParams.get('stash-check')===build){
   event.respondWith(Promise.resolve(localGuide()))
  }else if(req.mode==='navigate'&&[...u.searchParams.keys()].every(k=>k==='q')){
   event.respondWith(Promise.resolve(localGuide()))
  }else if(u.searchParams.get('stash-probe')==='d88c769dbdd9'){
   event.respondWith(Promise.resolve(new Response('ready-d88c769dbdd9')))
  }
 }else if(Object.prototype.hasOwnProperty.call(files,path)){
  const [type,raw]=files[path]
  event.respondWith(Promise.resolve(new Response(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)),{headers:{'Content-Type':type}})))
 }
})
