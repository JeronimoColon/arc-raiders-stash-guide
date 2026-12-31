
const data={{DATA}};
const $=s=>document.querySelector(s),q=$('#q'),cat=$('#cat'),go=$('#go'),body=$('main > table tbody'),stage=$('#stage'),bar=$('section')
const ids={{IDS}}, historyItems={{HOLDS}};
function whereToFind(note,targets){
 const lines=[],more=[]
 for(const [key,label,limit] of [['arc','ARC drops',5],['search','Search',5],['loose','Loose loot',2]]){
  const values=targets[key]
  if(!values)continue
  const line=(name,items)=>'<div class="lootLine"><b>'+name+'</b> '+items.join(', ')+'</div>'
  lines.push(line(label,values.slice(0,limit)))
  if(values.length>limit)more.push(line(label,values.slice(limit)))
 }
 if(more.length)lines.push('<details><summary>More loot sources</summary>'+more.join('')+'</details>')
 if(note)lines.push('<div class="lootNote">'+note+'</div>')
 return '<div class="source"><strong>Where to find it</strong>'+lines.join('')+'</div>'
}
const tile=i=>{
let [n,c,r]=data[i],bp=c=='Blueprint',j=bp?data.findIndex(t=>t[0]==n.slice(0,-10)):i
return '<span class="tile '+(bp?'bp':r)+'"><span class="art ic'+ids[j]+'"></span>'+(bp?'<span class="art badge ic'+ids[i]+'"></span>':'')+'</span>'
}
const reverse={{REVERSE}}
function keepTarget(i){
 const [n,,,,,,reserve,,,goals]=data[i]
 const hold=released.includes(n)?0:(historyItems[n]?.[0]||0)
 const base=Math.max(reserve,hold)
 const early=base+Object.entries(goals).reduce((sum,[g,num])=>sum+(done.includes(g)?0:num),0)
 return {base,early,target:late?base:early}
}
function recyclingSources(i){
 const entries=reverse[i]
 if(!entries.length)return ''
 const parts=entries.map(([id,amounts])=>{
  const name=data[id][0],keep=keepTarget(id).target
  const yields=amounts.length===1?'×'+amounts[0]:amounts.map((num,k)=>num?'<span>'+['I','II','III','IV'][k]+' ×'+num+'</span>':'').filter(Boolean).join(' ')
  const reserve=keep?'Keep '+keep+(data[id][1]==='Weapon'?' total':''):'No reserve'
  return '<div class="yieldRow" data-source="'+id+'">'+tile(id)+'<span>'+name+'<small>'+reserve+'</small></span><b>'+yields+'</b></div>'
 })
 const rest=parts.length>3?'<details><summary>Show '+(parts.length-3)+' more</summary>'+parts.slice(3).join('')+'</details>':''
 return '<div class="reverse"><strong>Recycle to get '+data[i][0]+'</strong><div class="muted">Yield per item in Speranza. Use only extras.</div>'+parts.slice(0,3).join('')+rest+'</div>'
}
let released=[]
try{released=JSON.parse(localStorage.arcStashReleased||'[]')}catch{}
let late=false,act='All',openName='',done=[],stars=[]
try{[done,stars,late]=JSON.parse(localStorage.arcStashV1||'[[],[],false]')}catch{}
function save(){try{localStorage.arcStashReleased=JSON.stringify(released);localStorage.arcStashV1=JSON.stringify([done,stars,late])}catch{$('#status').textContent='Changes last for this session.'}}
for(let c of [...new Set(data.map(r=>r[1]))].sort())cat.add(new Option(c,c))
$('#links').innerHTML=['Workshop','Scrappy','Quests','Trophy Display','Outpost','Furniture','Weapons'].map(n=>'<a href="https://arcraiders.wiki/wiki/'+n.replaceAll(' ','_')+'">'+n+'</a>').join(' · ')
const group=g=>/^(Quest|Scrappy|Trophy Display)/.exec(g)?.[0]||(/Outpost|Sheltered/.test(g)?'Outpost':'Workshop')
const norm=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'')
function render(reset=false){
if(reset){openName='';window.scrollTo(0,0)}
stage.textContent=late?'Late game ⇄':'Early game ⇄'
const activeOnly=['Workshop','Scrappy','Quest','Outpost','Trophy Display']
if(late&&activeOnly.includes(go.value))go.value=''
for(const opt of go.options)opt.hidden=opt.disabled=late&&activeOnly.includes(opt.value)
$('#modeHint').textContent=late?'Late game · Upgrade and quest costs excluded. Optional holds still apply.':'Early game · Includes unchecked goals. Tap an item to update progress.'
$('#early').className=late?'':'current'
$('#late').className=late?'current':''
let html='',count=0,letters={}
data.forEach(([n,c,r,p,z,y,b,a,note,goals,f,source,targets],i)=>{
let h=historyItems[n],hold=h&&!released.includes(n)
const {base:minimum,early,target}=keepTarget(i),base=b
let gs=Object.entries(goals),action=target?'Keep':c=='Blueprint'?'Use':a,star=stars.includes(n)
if(!norm(n).includes(norm(q.value))||cat.value&&c!=cat.value||go.value&&!(go.value=='Past projects'?!!h:go.value=='Furniture'?f.length:gs.some(([g])=>group(g)==go.value))||act!='All'&&!(act=='★'?star:act==action))return
count++;let l=norm(n)[0].toUpperCase();letters[l]??=i
let opened=openName==n
html+='<tr class="item '+(opened?'open':'')+'" id="r'+i+'" data-i="'+i+'" tabindex=0 aria-expanded="'+opened+'"><td><div class=identity><button class=star aria-label="Favorite '+n.replaceAll('"','')+'" aria-pressed="'+star+'">'+(star?'★':'☆')+'</button>'+tile(i)+'<span>'+n+'<span class=sub>'+c+'</span>'+(hold?'<span class=flag>Optional hold</span>':'')+'</span></div></td><td class=wide>'+c+'</td><td><span class="tag '+action+'">'+(c=='Blueprint'?'Learn':action)+'</span></td>'+[early,minimum].map((v,j)=>'<td class="'+(j==+late?'current':v?'num':'zero')+'">'+v+'</td>').join('')+'<td class=wide>'+(c=='Blueprint'?'Sell duplicates':a)+'</td><td class=wide>'+(p||'—')+'</td></tr>'
if(opened)html+='<tr class=panel><td colspan=7>'+tile(i)+'<b>'+c+(r?' · '+r:'')+' · '+(p?p+' coins each':'Price unavailable')+(z?' · Stack '+z:'')+'</b>'+recyclingSources(i)+whereToFind(source,targets)+(late?'Late':'Early')+' game target <b>'+target+'</b> · Everyday reserve <b>'+base+'</b> · Surplus <b>'+(c=='Blueprint'?'Sell duplicates':a)+'</b> · '+(late&&c=='Quest item'?'No quest reserve needed in this view.':note)+(h?'<label class=guard><input type=checkbox data-hold="'+i+'" '+(hold?'checked':'')+'> Protect '+h[0]+' · '+h[1]+' (ended)</label>':'')+(y?'<br>Recycles into '+y:'')+(!late&&gs.length?'<br><b>Goals</b> · Check when complete<br>'+gs.map(([g,v],j)=>'<label><input type=checkbox data-g="'+j+'" data-i="'+i+'" '+(done.includes(g)?'checked':'')+'>'+g+' × '+v+'</label>').join(''):'')+(f.length?'<br><b>Optional furniture</b> · '+f.map(([name,v])=>name+' × '+v).join(' · '):'')+'</td></tr>'
})
body.innerHTML=html||'<tr><td colspan=7>No matches. Try clearing the filters.</td></tr>'
$('#acts').innerHTML=['All','Keep','Recycle','Sell','Use','★','Reset'].map(x=>'<button class="'+(x==act?'on':'')+'" aria-label="'+(x=='★'?'Favorites':x)+'">'+x+'</button>').join('')+'<span id=total>'+count+' / '+data.length+'</span>'
$('nav').innerHTML=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>'<button '+(letters[l]!=null?'data-id="'+letters[l]+'"':'disabled')+'>'+l+'</button>').join('')
measure()
}
function measure(){document.documentElement.style.setProperty('--top',bar.offsetHeight+'px')}
if(window.ResizeObserver)new ResizeObserver(measure).observe(bar)
q.oninput=cat.onchange=go.onchange=()=>render(true)
stage.onclick=()=>{late=!late;save();render()}
$('#acts').onclick=e=>{if(e.target.tagName!='BUTTON')return;act=e.target.textContent;if(act=='Reset'){act='All';q.value=cat.value=go.value=''}render(true)}
$('nav').onclick=e=>{let t=$('#r'+e.target.dataset.id);if(t)window.scrollBy(0,t.getBoundingClientRect().top-bar.offsetHeight-$('thead').offsetHeight)}
body.onclick=e=>{let tr=e.target.closest('.item');if(!tr)return;let n=data[tr.dataset.i][0];if(e.target.closest('.star')){stars=stars.includes(n)?stars.filter(x=>x!=n):stars.concat(n);save()}else openName=openName==n?'':n;render()}
body.onkeydown=e=>{if(e.key=='Enter'&&e.target.matches('tr'))e.target.click()}
body.onchange=e=>{if(e.target.hasAttribute('data-hold')){let n=data[e.target.dataset.hold][0];released=e.target.checked?released.filter(x=>x!=n):released.concat(n);save();render();return}let {i,g}=e.target.dataset,name=Object.keys(data[i][9])[g];done=e.target.checked?done.concat(name):done.filter(x=>x!=name);save();render()}
$('#restore').onclick=()=>{done=[];released=[];save();render()}
q.value=new URLSearchParams(location.search).get('q')||''
render()
document.documentElement.classList.add('ready')
measure()
document.getElementById('basic').remove()
