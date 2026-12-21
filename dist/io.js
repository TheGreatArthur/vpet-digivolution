let collection='all',search='',pending=[]
function library(){
$('#library').innerHTML=`<div class="row wrap"><h1>Library</h1><em></em>${btn('ioSource','link','17 sheets','outline')}${btn('import','upload','Import','primary')}</div>
<div class="row wrap"><div class="search"><i>${ic('search')}</i><input aria-label="Search" id="search" value="${esc(search)}" placeholder="Search a Digimon"></div><select id="collection">${opt(['Available sprites','Battle portraits','Battle forms','All profiles','The 17 sheets',...packs],collection,['all','portraits','modes','names','src',...packs.keys()])}</select></div><div id="libinfo"></div><div id="libgrid"></div>`
$('#search').oninput=e=>{search=e.target.value;if(collection==='src'){collection='names';$('#collection').value='names'}libraryGrid()};$('#collection').onchange=e=>{collection=e.target.value;search=$('#search').value='';libraryGrid()};libraryGrid()}
function link(i){return `<a target="_blank" rel="noopener" href="${source(i)}">${ic('link',16)} ${pen(i)&&!installed[i]?'PenC · ':i===15||i===16?'DMC · ':''}${packs[i]}</a>`}
function libraryGrid(){let c=collection,i=Number(c),q=norm(search)
if(c==='src'){$('#libinfo').innerHTML=`<h2>Built-in sheets</h2><p>${installed.length} sheets · ${installed.flat().length} sprites · ${poseCount(installed.flat()).toLocaleString("en-US")} poses · ${portraitIDs.size} portraits</p><div class="installed">${installed.map((list,j)=>sheetCard(list,j)).join("")}</div><h2>Other sheets on The Spriters Resource</h2><p>${sheetIds.filter((id,j)=>id&&!installed[j]).length} external sheets. You can import their PNGs directly or inside a ZIP.</p>${[false,true].map(b=>`<br><h3>${modes[+b]}</h3><br><div class="sources">${packs.map((p,j)=>sheetIds[j]&&!installed[j]&&pen(j)===b?link(j):'').join('')}</div>`).join('')}`;$('#libgrid').innerHTML='';return}
let arr=c==='portraits'?builtins.filter(s=>s.portrait):c==='modes'?builtins.filter(s=>specialPoses[s.id]):c==='all'?assets():[...entries,...state.extra].filter(s=>c==='names'||s.pack===i)
arr=arr.filter(s=>searchMatch(s,q));let missing=arr.filter(s=>!asset(s.id)?.src).length;let text=c==='portraits'?arr.length+' battle portraits':c==='modes'?arr.length+' battle forms':missing?arr.length+' profiles · '+missing+' without sprite':arr.length+' available sprites'
$('#libinfo').innerHTML=`<div class="row wrap"><p>${text}</p><em></em>${installed[i]?btn("ioSheet:"+i,"grid","Original sheet","outline"):sheetIds[i]?link(i):""}${btn('guide','info','Rules','outline')}</div>`
$('#libgrid').innerHTML=arr.map(entry=>{let s=asset(entry.id);return `<div class="libcard"><button data-a="preview:${s.id}" title="${s.src?'See poses':'Import a sprite'}">${c==="portraits"?portraitImage(s,112):pic(s,64)}</button><strong title="${esc(entry.name)}">${esc(entry.name)}</strong><small>${packs[entry.pack]}<br>${stages[entry.stage]} · ${attrs[entry.attr]}${specialPoses[s.id]?"<br>4 battle poses":""}</small>${btn('add:'+entry.id,'plus','Add','outline')}</div>`}).join('')||'<p>No results in this selection.</p>'}
function download(url,name){let a=document.createElement('a');a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove()}
function backup(){let url=URL.createObjectURL(new Blob([JSON.stringify({format:'digiline-1',family,extra:state.extra})],{type:'application/json'}));download(url,family.name+'.json');setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function png(){let [x,y,X,Y]=bounds(),w=X-x+80,h=Y-y+115;if(!family.nodes.length||w*h>16000000||Math.max(w,h)>8000)return toast('Adjust the layout before exporting.')
let c=document.createElement('canvas');c.width=w*2;c.height=h*2;let g=c.getContext('2d');g.scale(2,2);g.fillStyle='#d9ddc8';g.fillRect(0,0,w,h);g.fillStyle='#1f2716';g.font='bold 21px Arial';g.fillText(family.name,36,39,w-72);g.translate(40-x,76-y);g.strokeStyle='#8f997a';g.lineWidth=2;for(let e of family.edges){g.setLineDash(e.type===1?[6,5]:[]);g.stroke(new Path2D(path(nid(e.from),nid(e.to))))}g.setLineDash([])
g.imageSmoothingEnabled=false;g.textAlign='center';g.font='bold 14px Arial';for(let n of family.nodes){g.beginPath();g.roundRect(n.x-69,n.y-56,138,112,12);g.fillStyle='#e9ecdd';g.fill();g.strokeStyle='#bcc3a5';g.stroke();g.fillStyle='#bcc79f';g.fillRect(n.x-36,n.y-47,72,72);let s=asset(n.sid);g.fillStyle='#1f2716';if(s?.src){let img=new Image();img.src=s.src;await img.decode();g.drawImage(img,0,0,16,16,n.x-32,n.y-43,64,64)}else g.fillText('?',n.x,n.y)
g.fillText(n.name,n.x,n.y+42,126)}
for(let {e,x,y} of jogBadges()){g.beginPath();g.arc(x,y,17,0,7);g.fillStyle='#e9ecdd';g.fill();g.strokeStyle='#1f2716';g.stroke();let s=e.partnerId&&asset(e.partnerId);if(s?.src){let img=new Image();img.src=s.src;await img.decode();g.drawImage(img,0,0,16,16,x-12,y-12,24,24)}}
download(c.toDataURL(),family.name+'.png')}
function validate({format,family:f,extra}){if(format!=='digiline-1'||!Array.isArray(extra)||!Array.isArray(f.nodes)||!Array.isArray(f.edges)||![0,1].includes(f.mode)||typeof f.name!=='string')throw Error()
let ids=new Set(),valid=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x),num=x=>Number.isFinite(x)&&Math.abs(x)<10000000,metaOk=n=>Number.isInteger(n.stage)&&stages[n.stage]&&Number.isInteger(n.attr)&&attrs[n.attr]&&typeof n.name==='string'
for(let s of extra){if(!valid(s.id)||!/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(s.src)||!Number.isInteger(s.frames)||s.frames<1||s.frames>40||!Number.isInteger(s.pack)||!packs[s.pack]||!metaOk(s))throw Error()}
for(let n of f.nodes){if(!valid(n.id)||!valid(n.sid)||ids.has(n.id)||!num(n.x)||!num(n.y)||!metaOk(n)||![...entries,...extra,...state.extra].some(x=>x.id===n.sid))throw Error();ids.add(n.id)}
for(let e of f.edges){if(!valid(e.id)||!ids.has(e.from)||!ids.has(e.to)||!num(e.delay)||!Number.isInteger(e.type)||!types[e.type]||![0,1,2].includes(e.odds)||e.partnerId!==undefined&&e.partnerId!==''&&!valid(e.partnerId)||e.partnerAttr!=null&&!attrs[e.partnerAttr]||!Object.entries(e.range).every(([k,v])=>Object.hasOwn(fields,k)&&Array.isArray(v)&&v.length===2&&num(v[0])&&(v[1]===null||num(v[1]))))throw Error()}}
$('#json').onchange=async e=>{let file=e.target.files[0];if(!file)return;e.target.value='';try{let data=JSON.parse(await file.text());validate(data);if(inLib)page(false);change(()=>{for(let s of data.extra)if(!asset(s.id))state.extra.push(s);state.projects.push({...data.family,id:uid()});activate(state.projects.length-1)},true);toast('Project opened')}catch{toast('Invalid DigiLine project.')}}
async function unzip(file){let bytes=new Uint8Array(await file.arrayBuffer()),d=new DataView(bytes.buffer),u=i=>d.getUint16(i,true),v=i=>d.getUint32(i,true),i=bytes.length-22,out=[],total=0
while(i>=0&&v(i)!==0x06054b50)i--
if(i<0)throw Error();let j=v(i+16)
for(let z=0;z<u(i+10);z++){if(v(j)!==0x02014b50)throw Error();let name=new TextDecoder().decode(bytes.slice(j+46,j+46+u(j+28))),offset=v(j+42),start=offset+30+u(offset+26)+u(offset+28),method=u(j+10),len=v(j+20);j+=46+u(j+28)+u(j+30)+u(j+32)
if(!/\.png$/i.test(name)||name.includes('__MACOSX'))continue
if(out.length>=100||len>4e6)throw Error()
let blob=new Blob([bytes.slice(start,start+len)]);if(method===8){let reader=blob.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];while(true){let {done,value}=await reader.read();if(done)break;total+=value.length;if(total>24e6)throw Error();parts.push(value)}blob=new Blob(parts)}
out.push(new File([blob],name.split('/').pop(),{type:'image/png'}))}return out}
function letters(data,w,h){
let columns=[],ink=[]
for(let x=0;x<w;x++){
let col=0
for(let y=0;y<h;y++){let k=(y*w+x)*4
if(data[k+3]&&!(data[k]===255&&!data[k+1]&&data[k+2]===255))col|=1<<y}
if(col)ink.push(col)
else if(ink.length){columns.push(ink);ink=[]}}
if(ink.length)columns.push(ink)
return columns.map(c=>{while(c.every(p=>!(p&1)))c=c.map(p=>p>>1);return c.join('.')})}
function readLabel(g,y,w=145){return letters(g.getImageData(0,y,w,16).data,w,16).map(s=>glyphs[s]||'?').join('')}
function identify(rows,i){
let guesses=rows.map(s=>{let a=s.label.toLowerCase(),m=new RegExp('^'+a.replaceAll('?','.')+'$')
return a.replaceAll('?','').length>=3?entries.filter(t=>m.test(norm(t.name))):[]})
if(i<0){let scores=rosters.map((a,j)=>[j,guesses.filter(v=>v.some(t=>t.pack===j)).length]).sort((a,b)=>b[1]-a[1]);if(scores[0][1]>=4&&scores[0][1]>scores[1][1])i=scores[0][0]}
rows.forEach((s,j)=>{let candidates=guesses[j].filter(t=>t.pack===i),match=candidates.length===1?candidates[0]:null
if(installed[i]?.length===rows.length)match=installed[i][j]
if(match){s.name=match.name;s.stage=match.stage;s.attr=match.attr}
delete s.label})
return i}
async function split(file){
let url=URL.createObjectURL(file),img=new Image();img.src=url;try{await img.decode()}finally{URL.revokeObjectURL(url)}
let w=img.width,h=img.height;if(w*h>5000000||w<16||h<16)throw Error()
let src=document.createElement('canvas');src.width=w;src.height=h;let g=src.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0)
let at=(x,y)=>g.getImageData(x,y,1,1).data,mag=p=>p[0]===255&&!p[1]&&p[2]===255
let standard=w>=349&&h>=60&&mag(at(145,43))&&mag(at(162,43)),cut=standard&&mag(at(115,44))&&!mag(at(116,44))&&mag(at(132,44)),ox=standard?(cut?116:146):0,oy=standard?44:0,step=standard?17:16,cols=standard?12:w/16
if(!standard&&(w%16||h%16||cols>32))throw Error()
let c=document.createElement('canvas');c.width=cols*16;c.height=16;let ctx=c.getContext('2d',{willReadFrequently:true}),rows=[],stem=file.name.replace(/\.png$/i,''),i=sheetIds.findIndex((id,j)=>id&&(stem.includes(id)||norm(stem).includes(norm(packs[j]))))
for(let y=oy;y+16<=h;y+=step){if(standard&&!mag(at(ox-1,y)))break;ctx.clearRect(0,0,c.width,16)
for(let j=0;j<cols;j++)ctx.drawImage(img,ox+j*step,y,16,16,j*16,0,16,16)
let pixels=ctx.getImageData(0,0,c.width,16),d=pixels.data,count=0
for(let k=0;k<d.length;k+=4){if(d[k]===255&&!d[k+1]&&d[k+2]===255&&standard)d[k+3]=0;if(d[k+3])count++}
if(!count){if(standard)break;continue}
ctx.putImageData(pixels,0,0)
let compact=cut&&mag(at(150,y))&&mag(at(167,y))&&!mag(at(303,y))
if(compact){let tmp=document.createElement('canvas');tmp.width=64;tmp.height=16;let t=tmp.getContext('2d');[0,1,9,11].forEach((col,k)=>t.drawImage(c,col*16,0,16,16,k*16,0,16,16));rows.push({id:uid(),label:readLabel(g,y,ox-1),name:stem+' '+(rows.length+1),frames:4,attr:0,stage:6,src:tmp.toDataURL(),pack:19});continue}
rows.push({id:uid(),label:standard?readLabel(g,y,ox-1):'',name:stem+(h>16?' '+(rows.length+1):''),frames:cols,attr:0,stage:3,src:c.toDataURL(),pack:19})}
if(!rows.length)throw Error()
if(standard)i=identify(rows,i);if(i<0)i=Number.isInteger(+collection)?+collection:19
return {rows,stem,i}}
$('#files').onchange=async e=>{let files=Array.from(e.target.files);e.target.value='';if(!files.length)return
pending=[];let skipped=0;modal('Reading sheets','<p>Slicing poses…</p>')
for(let f of files){try{let list=/\.zip$/i.test(f.name)?await unzip(f):[f];for(let file of list)try{pending.push(await split(file))}catch{skipped++}}catch{skipped++}}
if(!pending.length)return modal('No sprite recognized','<p>Use an original PNG at scale 1 or strips 16 pixels high. ZIP archives must contain PNGs.</p>'+btn('ioChoose','upload','Choose a file','primary'))
let out='',j=0;for(let {rows,stem,i} of pending){out+=`<h3>${esc(stem)} · ${rows.length}</h3><select class="packselect">${opt(packs,i)}</select>`
for(let s of rows){out+=`<div class="row importrow">${pic(s,34)}<input aria-label="Name" value="${esc(s.name)}"><select aria-label="Stage">${opt(stages,s.stage)}</select></div>`;j++}}
modal('Check sprites',`<p>${j} rows detected. Check the names and stages. ${skipped?skipped+' files not recognized.':''}</p><div>${out}</div>${btn('ioSave','check','Add to library','primary full')}`)}
function io(a,k){
if(a==='ioSheet')return sheetView(+k)
if(a==='ioBrowse'){dialog.close();collection=k;search='';page(true);$('#library').scrollTop=0;return}
if(a==='ioOriginal')return download('sheets/'+sheets[k]+'.png',sheets[k]+'.png')
if(a==='import')return modal('Import sprites',`<p>Pick sheets from The Spriters Resource, pose strips or 16 × 16 sprites. You can check names and stages before adding them.</p>${btn('ioChoose','upload','Choose PNGs or a ZIP','primary full')}${btn('ioSource','link','See the 17 sheets','outline full')}<p>Files stay in your browser.</p>`)
if(a==='export')return modal('Export family',`<p>${esc(family.name)} · ${family.nodes.length} Digimon · ${family.edges.length} links</p>${btn('ioJSON','download','Editable project · JSON','primary full')}${btn('ioPNG','download','Tree image · PNG','outline full')}<p>The JSON holds the family, its conditions and your imported sprites. Open it in DigiLine to pick up your work.</p>${btn('read','upload','Open a JSON project','outline full')}`)
dialog.close()
if(a==='ioJSON')return backup()
if(a==='ioPNG')return png()
if(a==='read')return $('#json').click()
if(a==='ioSource'){collection='src';search='';return page(true)}
if(a==='ioChoose')return $('#files').click()
if(a==='ioSave'){let j=0,added=0;let rows=$$('.importrow'),sel=$$('.packselect');change(()=>{pending.forEach((g,i)=>{for(let s of g.rows){let row=rows[j++];s.name=row.querySelector('input').value.trim()||s.name;s.stage=+row.querySelector('select').value;s.pack=+sel[i].value;if(!assets().some(x=>x.src===s.src&&x.name===s.name)){state.extra.push(s);added++}}})});pending=[];collection='all';search='';page(true);toast(added+' sprites added')}}

const glyphs={"61":"i","127":"l","127.73.73.54":"B","14.17.17.14":"o","63.68":"t","10.21.21.30":"a","31.1.30.1.30":"m","31.1.1.30":"n","127.8.20.99":"K","31.2.1":"r","126.9.9.126":"A","78.145.145.127":"g","15.16.16.31":"u","14.21.21.22":"e","62.65.73.58":"G","79.144.144.127":"y","1.1.127.1.1":"T","127.65.65.62":"D","7.8.16.8.7":"v","127.2.4.2.127":"M","38.73.73.50":"S","56.68.68.127":"d","127.2.4.8.127":"N","25.21.19":"z","14.17.17":"c","127.4.4.120":"h","62.65.65.62":"O","1.1.1.1":"-"}
function sheetCard(list,i){
 let samples=i===5?[2,5,6,16]:[2,3,4,5]
 return `<article class="sheetCard">
 <button class="samples" data-a="ioBrowse:${i}" aria-label="Browse ${esc(packs[i])}">${samples.map(j=>pic(list[j],48)).join('')}</button>
 <h3>${esc(packs[i])}</h3>
 <small>${list.length} sprites · ${poseCount(list)} poses${list.some(s=>s.portrait)?" · "+list.filter(s=>s.portrait).length+" portraits":""}</small>
 <div class="row wrap">${btn('ioBrowse:'+i,'grid','Browse','outline')}${btn('ioSheet:'+i,'','PNG sheet','outline')}</div></article>`
}
function sheetView(i){
 modal(packs[i],`<div class="row wrap">${btn('ioBrowse:'+i,'grid','Browse','outline')}${btn('ioOriginal:'+i,'download','Download PNG','primary')}</div><img class="sheet" alt="Original sheet · ${esc(packs[i])}" src="sheets/${sheets[i]}.png"><div class="row wrap"><small>Source · The Spriters Resource</small>${link(i)}</div>`)
}
function portraitImage(s,w){return '<img class="portrait" width="'+w+'" height="'+w/2+'" src="'+s.portrait+'" alt="Battle portrait of '+esc(s.name)+'">'}
function portraitPanel(s){return `<div class="row wrap cutin">${portraitImage(s,128)}<div><h3>Battle portrait</h3><small>32 × 16 pixels</small></div><em></em>${btn('portrait:'+s.id,'download','','outline','Download PNG portrait')}</div>`}
