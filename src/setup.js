(()=>{
const status=document.querySelector('#offlineStatus'),retry=document.querySelector('#retryCache'),info=document.querySelector('#offlineInfo')
let busy=false
const sw=navigator.serviceWorker,build='BUILD'
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const limit=(promise,ms,label)=>Promise.race([promise,delay(ms).then(()=>{throw Error(label+' timed out')})])
function version(worker){
 const ch=new MessageChannel()
 return new Promise(resolve=>{
  const finish=v=>{ch.port1.close();resolve(v)}
  const timer=setTimeout(()=>finish(null),1700)
  ch.port1.onmessage=e=>{clearTimeout(timer);finish(e.data)}
  worker.postMessage('stash-version',[ch.port2])
 })
}
async function verify(){
 const response=await limit(fetch('./?stash-check='+build,{cache:'no-store'}),12000,'Offline test')
 if(response.headers.get('X-Stash-Build')!==build)throw Error('The offline test reached the website instead of the installed guide.')
 const html=await response.text()
 if(!html.includes('id="app-end"')||!html.includes('name="stash-build" content="'+build+'"')||html.length<4000000)throw Error('The offline guide was incomplete.')
 status.textContent='✓ Offline ready';status.className='ok'
 info.textContent='The installed app served the complete guide and embedded icons. Search, filters, favorites and progress work offline. External links need internet.'
}
async function start(){
 if(busy||!load.hidden)return
 busy=true;retry.hidden=true
 let phase='Browser check'
 status.className='';status.textContent='Checking offline copy…'
 try{
  if(!sw)throw Error('Service workers are unavailable here. Open the guide in Safari.')
  if(sw.controller&&await version(sw.controller)===build){phase='Offline test';await verify();return}
  phase='Worker registration';status.textContent='Installing offline guide…'
  const reg=await limit(sw.register('./sw.js',{scope:'./',updateViaCache:'none'}),90000,phase)
  phase='Worker activation'
  const deadline=Date.now()+30000
  let last
  while(Date.now()<deadline){
    if(!load.hidden)return
    if(sw.controller&&await version(sw.controller)===build){phase='Offline test';await verify();return}
    const worker=reg.installing||reg.waiting||reg.active
    if(worker)last=worker
    if(last?.state==='redundant'&&!worker)throw Error('The browser discarded the worker during installation.')
    if(reg.active&&!sw.controller&&await version(reg.active)===build){
     if(!sessionStorage.getItem('rejoin-'+build)){
      sessionStorage.setItem('rejoin-'+build,'1');location.reload();return
     }
     throw Error('Installed but this window is not controlled. Close it and open the Home Screen app again.')
    }
    await delay(350)
  }
  throw Error('Last worker state: '+(last?.state||'none')+'. Close and reopen the app while online.')
 }catch(err){
  status.textContent='Offline setup incomplete';retry.hidden=false
  info.textContent=phase+' · '+err.name+' · '+err.message+'. Tap Retry while online. Your saved progress stays in place.'
 }finally{busy=false}
}
const check=document.querySelector('#checkUpdate'),load=document.querySelector('#loadUpdate')
const result=document.querySelector('#updateResult')
let latest
function offerUpdate(id){
 load.hidden=false
 check.hidden=true
 status.textContent='Update ready'
 status.className=''
 retry.hidden=true
 result.textContent=(latest?.build===id?'Version '+latest.version:'A new version')+' is ready to load.'
 info.textContent='Tap Load update above to refresh the guide. Your saved progress stays in place.'
}
load.onclick=()=>location.reload()
check.onclick=async()=>{
 check.disabled=true
 result.textContent='Checking for updates…'
 try{
  const response=await limit(fetch('./version.json?t='+Date.now(),{cache:'no-store'}).then(r=>{
   if(!r.ok)throw Error()
   return r.json()
  }),15000,'Version check')
  if(!/^\d+\.\d+\.\d+$/.test(response.version)||!/^[a-f0-9]{12}$/.test(response.build))throw Error()
  latest=response
  if(!load.hidden)return
  if(latest.build===build){
   result.textContent='You’re up to date. Checked at '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.'
   return
  }
  result.textContent='Version '+latest.version+' is available. Downloading…'
  if(!sw){result.textContent='Version '+latest.version+' is available. Refresh in Safari to update.';return}
  const reg=await sw.getRegistration()
  await limit(reg?reg.update():sw.register('./sw.js',{scope:'./',updateViaCache:'none'}),90000,'Update')
  const end=Date.now()+30000
  while(load.hidden&&Date.now()<end){
   const id=sw.controller&&await version(sw.controller)
   if(id&&id!==build){offerUpdate(id);return}
   await delay(350)
  }
  if(load.hidden)result.textContent='Version '+latest.version+' is available. Try again in a minute while the site finishes updating.'
 }catch{
  if(load.hidden)result.textContent=navigator.onLine?'Couldn’t check for updates. Check your connection and try again.':'You’re offline. Reconnect to check for updates.'
 }finally{check.disabled=false}
}
retry.onclick=start
if(sw)sw.addEventListener('controllerchange',async()=>{
 if(sw.controller){
  const id=await version(sw.controller)
  if(id&&id!==build)offerUpdate(id)
  else if(!busy)start()
 }
})
window.addEventListener('online',start)
window.addEventListener('pageshow',e=>{if(e.persisted)start()})
start()
const file=document.querySelector('#progressFile'),message=document.querySelector('#progressMessage')
document.querySelector('#exportSave').onclick=()=>{
 const a=document.createElement('a')
 a.download='Stash-progress.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'arc-stash-1',done,stars,late,released})],{type:'application/json'}))
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
file.onchange=async()=>{
 const f=file.files[0];if(!f)return
 try{
 if(f.size>100000)throw Error()
 const v=JSON.parse(await f.text()),names=new Set(data.map(r=>r[0])),goals=new Set(data.flatMap(r=>Object.keys(r[9])))
 if(v.format!=='arc-stash-1'||typeof v.late!=='boolean'||!Array.isArray(v.stars)||!v.stars.every(x=>names.has(x))||!Array.isArray(v.done)||!v.done.every(x=>goals.has(x))||!Array.isArray(v.released)||!v.released.every(x=>Object.prototype.hasOwnProperty.call(historyItems,x)))throw Error()
 if(!confirm('Replace progress on this device with '+v.stars.length+' favorites and '+v.done.length+' completed goals?'))return
 ;({stars,done,late,released}=v);save();render(true);message.textContent='Progress loaded.'
 }catch{message.textContent='Choose a valid Stash progress JSON backup.'}finally{file.value=''}
}
})()
