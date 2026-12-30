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
 if(busy)return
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
  info.textContent=phase+' · '+err.name+' · '+err.message+' [R2]. Tap Retry while online. Your saved progress stays in place.'
 }finally{busy=false}
}
retry.onclick=start
if(sw)sw.addEventListener('controllerchange',async()=>{
 if(!busy&&sw.controller){
  const v=await version(sw.controller)
  if(v&&v!==build){status.textContent='Update ready';retry.hidden=false;retry.textContent='Load update';retry.onclick=()=>location.reload();info.textContent='Reopen the guide to use the latest offline version.'}
  else start()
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
