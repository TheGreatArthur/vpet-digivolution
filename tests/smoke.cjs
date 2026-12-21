const fs=require('fs'),vm=require('vm'),assert=require('assert')
process.chdir(require("node:path").join(__dirname, "..", "dist"))
let els={},db={}
function element(s){return els[s]??={value:'',classList:{add(){},remove(){},toggle(){}},style:{},clientWidth:960,clientHeight:790,addEventListener(){},showModal(){},scrollTo(){},getBoundingClientRect(){return {width:960,height:790}},close(){}}}
let ctx={fs,ResizeObserver:class{observe(){}},console,assert,crypto:require('crypto'),document:{documentElement:{dataset:{}},querySelector:element,querySelectorAll:()=>[],body:element('body')},localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},innerWidth:1350,innerHeight:960,setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame:f=>f(),addEventListener(){},structuredClone}
ctx.window=ctx
vm.createContext(ctx)
for(let file of ['catalog','packs','model','app','io'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),ctx,{filename:file})
vm.runInContext(`
let vmSprite=asset('wargrowlmon')
assert(vmSprite.stage===5&&vmSprite.attr===3&&vmSprite.frames===12)
assert.equal(assets().length,new Set(assets().map(s=>s.id)).size)
grid();assert.equal($('#count').textContent,assets().length)
for(let q of ['wargrowlmon','megalogrowmon','wargrowmon']){
 $('#query').value=q;grid();assert.equal($('#grid').innerHTML.split('add:wargrowlmon').length,2)
 collection='19';search=q;libraryGrid();assert($('#libgrid').innerHTML.includes('preview:wargrowlmon'))
}
preview(vmSprite);assert(dialog.innerHTML.includes('href="wargrowlmon.html"'));assert.equal(dialog.innerHTML.split('data-a="pose:').length,13)
addNode(asset('growlmon'));let start=selected;setTool('link');addNode(vmSprite);assert(family.edges.some(e=>e.from===start&&e.to===selected));assert(dialog.innerHTML.includes('Atomic Blaster'))
assert.equal(nid(selected).sid,'wargrowlmon')
assert(JSON.parse(localStorage.getItem('digiline:2')).projects[0].nodes.some(n=>n.sid==='wargrowlmon'))
// Jogress: template partners resolve to catalogue sprites, and the tester checks them
activate(1);let dmc=family,jog=dmc.edges.find(e=>e.type===1)
assert.equal(asset(jog.partnerId).name,'Cres Garurumon')
assert(jogressOk(jog,jog.partnerId)&&!jogressOk(jog,'')&&!jogressOk(jog,'d2'))
let attrEdge={...jog,partnerId:'',partnerAttr:2},from=dmc.nodes.find(n=>n.id===jog.from)
assert(jogressOk(attrEdge,assets().find(s=>s.src&&s.attr===2&&s.stage===from.stage).id))
// Tidy tree: one row per stage, no overlap inside a row
let messy=structuredClone(dmc);messy.nodes.forEach((n,i)=>{n.x=i*37%500;n.y=i*91%700});layout(messy)
let rowY=new Map();for(let n of messy.nodes){if(rowY.has(n.stage))assert.equal(rowY.get(n.stage),n.y);rowY.set(n.stage,n.y)}
assert.deepEqual([...rowY.keys()].sort((a,b)=>a-b).map(k=>rowY.get(k)),[...rowY.values()].sort((a,b)=>a-b))
for(let n of messy.nodes)for(let m of messy.nodes)if(n!==m&&n.y===m.y)assert(Math.abs(n.x-m.x)>=170)
console.log('PASS',assets().length,assets().filter(s=>s.pack===19).map(s=>s.name))
`,ctx)

vm.runInContext(`
for (const s of builtins) {
  assert(s.src, s.name)
  for (const file of [s.src,s.portrait]) {
    if(file && !file.startsWith('data:')) assert(fs.existsSync(file),file)
  }
}
for (const sheet of sheets) assert(fs.existsSync('sheets/'+sheet+'.png'),sheet)
`,ctx)
for (const name of ['vmon','guilmon','growlmon','wargrowlmon']) {
  const page=fs.readFileSync(name+'.html','utf8')
  new vm.Script(page.split('<script>')[1].split('</script>')[0])
}
console.log('Catalogue, sheets and animation players verified.')
