let assert=require('assert'),src=require('fs').readFileSync('docs/index.html','utf8').split('<script>')[1].split('</script>')[0],nodes={},location={search:''},window={scrollTo(){}},localStorage={},document={getElementById(){return {remove(){}}},querySelector(k){return nodes[k]??={value:'',options:[],add(){}}},documentElement:{classList:{add(){}},style:{setProperty(){}}}},Option=class{},ResizeObserver=class{observe(){}}
eval(src+`
assert.equal(body.innerHTML.split('<tr class="item').length-1,600)
assert(!body.innerHTML.includes('undefined'))
for(let st of [false,true]){
late=st;act='Sell';render()
for(let n of Object.keys(historyItems))assert(!body.innerHTML.includes(n),n)
act='All';q.value='snow globe';render();assert(body.innerHTML.includes('Keep')&&body.innerHTML.match(/>3<\\/td>/g).length===2)
openName=data[77][0];render();assert(body.innerHTML.includes('Expedition 3'))
let check=checked=>body.onchange({target:{checked,dataset:{hold:77},hasAttribute(){return true}}})
check(false);assert(body.innerHTML.includes('tag Sell'));check(true);assert(body.innerHTML.includes('tag Keep'))
q.value=''
}
console.log('Passed both stages, icons, past project sell exclusions and hold release')
late=false;act='All';q.value='Rusted Gear';openName=q.value;render()
assert(body.innerHTML.includes('Gunsmith 3 × 3'))
stage.onclick();openName=q.value;render()
console.log('Late game shows Gunsmith?',body.innerHTML.includes('Gunsmith 3 × 3'))
assert(!body.innerHTML.includes('Gunsmith 3 × 3'))
assert(body.innerHTML.includes('tag Recycle')&&body.innerHTML.includes('Late game target <b>0</b>'))
stage.onclick();assert(body.innerHTML.includes('Gunsmith 3 × 3'))
done=['Gunsmith 3'];render();stage.onclick();stage.onclick();assert(body.innerHTML.includes('checked>Gunsmith 3')&&body.innerHTML.includes('tag Recycle'))
done=[];go.value='Workshop';stage.onclick();assert.equal(go.value,'');assert(!body.innerHTML.includes('Gunsmith'))
q.value='';act='All'
let tested=0
for(let row of data){if(!Object.keys(row[9]).length)continue
openName=q.value=row[0];render();assert(!body.innerHTML.includes('data-g='),row[0]);tested++}
for(const mode of [false,true]){
 late=mode
 for(const row of data){
  openName=q.value=row[0];render()
  assert(row[11].length>8 && body.innerHTML.includes('Where to find it</strong>'+row[11]),row[0])
 }
}
assert(data.find(r=>r[0]==='Rusted Gear')[11].includes('industrial drawers'))
assert(data.find(r=>r[0]==='Wolfpack Blueprint')[11].includes('Night Raid'))
console.log('Verified sourcing notes for all items in both stages')
console.log('Checked',tested,'goal items and round-trip progress')
`)
