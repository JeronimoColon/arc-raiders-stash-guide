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
  assert(body.innerHTML.includes('Where to find it</strong>'),row[0])
  assert(row[11].length || Object.keys(row[12]).length,row[0])
  assert(body.innerHTML.includes(row[11]),row[0])
  for(const list of Object.values(row[12]))for(const target of list)assert(body.innerHTML.includes(target),row[0])
 }
}
// Verify each forward yield against the reverse list, including missing weapon tiers.
const byName=new Map(data.map((row,i)=>[row[0],i]))
const expected=data.map(()=>[])
for(const [id,row] of data.entries()){
 if(!row[5])continue
 const levels=row[5].split('<br>')
 levels.forEach((level,k)=>{
  const recipe=level.split(' · ').pop()
  for(const part of recipe.split(/ (?=[0-9]+× )/)){
   const [qty,name]=part.split('× ')
   const list=expected[byName.get(name)]
   if(!list.length || list.at(-1)[0]!==id)list.push([id,Array(levels.length).fill(0)])
   list.at(-1)[1][k]=Number(qty)
  }
 })
}
assert.deepEqual(reverse,expected)
assert.equal(reverse.filter(list=>list.length).length,48)
const getYield=(name,src)=>reverse[byName.get(name)].find(([id])=>id===byName.get(src))[1]
assert.deepEqual(getYield('Mechanical Components','Rusted Gear'),[2])
assert.deepEqual(getYield('Metal Parts','Rusted Gear'),[4])
assert.deepEqual(getYield('Metal Parts','Ferro'),[2,4,6,0])
assert.deepEqual(getYield('Simple Gun Parts','Bantam'),[2,2,3,4])
late=false;done=[]
assert.equal(keepTarget(byName.get('Rusted Gear')).target,3)
done=['Gunsmith 3']
assert.equal(keepTarget(byName.get('Rusted Gear')).target,0)
console.log('Verified all reverse recycling yields and reserve changes')
const lootFor=name=>data.find(r=>r[0]===name)[12]
assert(lootFor('Bastion Cell').arc.includes('Bastion'))
assert(lootFor('Adrenaline Shot').search.includes('Medical Lockers'))
assert(lootFor('Electrical Components').arc.includes('Vaporizer'))
assert(lootFor('Cooling Fan').search.includes('Server Rack'))
assert(lootFor('Air Freshener').loose.some(x=>x.includes('Maintenance Wing')))
assert(!lootFor('ARC Data Module').arc)
assert(data.find(r=>r[0]==='Rusted Gear')[11].includes('industrial drawers'))
assert(data.find(r=>r[0]==='Wolfpack Blueprint')[11].includes('Night Raid'))
console.log('Verified sourcing notes for all items in both stages')
console.log('Checked',tested,'goal items and round-trip progress')
`)
