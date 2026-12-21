const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const icons={
tree:'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',undo:'M9 5 4 10l5 5 M4 10h10q6 0 6 6v3',redo:'M15 5l5 5-5 5 M20 10H10q-6 0-6 6v3',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',x:'m6 6 12 12M6 18 18 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',cursor:'M4 3l16 9-7 1-3 7z',hand:'M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-13 3l-3-5q-1-4 4-1z',link:'M10 14l4-4m-3-3 2-2a4.25 4.25 0 0 1 6 6l-2 2m-4 4-2 2a4.25 4.25 0 0 1-6-6l2-2',down:'m6 9 6 6 6-6',cloud:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9 M9 15l2 2 4-5',pencil:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z M14 6l4 4',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',heart:'M12 21 3.5 12C-2 5 7 0 12 7c5-7 14-2 8.5 5Z',weight:'M6 5v14M3 8v8M18 5v14m3-11v8M6 12h12',clock:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M12 7v5l3 2',play:'M6 4v16l13-8z',pause:'M8 5v14m8-14v14',check:'m4 12 5 5 11-11',copy:'M8 8h12v12H8zM4 16V4h12',settings:'M3 7h3m5 0h10M3 17h10m5 0h3M6 5h5v4H6zm7 10h5v4h-5z',info:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M12 11v5m0-9v.3',tidy:'M4 5h16M7 12h10M5 19h14',moon:'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'}
function ic(k,size=18){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`}
$$('[data-i]').forEach(x=>x.insertAdjacentHTML('afterbegin',ic(x.dataset.i)))
function theme(t){let r=document.documentElement;if(t){r.dataset.theme=t;try{localStorage.setItem('digiline:theme',t)}catch{}}let dark=r.dataset.theme==='dark',b=$('#theme');if(b){b.innerHTML=ic(dark?'sun':'moon');b.title=dark?'Switch to light mode':'Switch to dark mode'}}
theme()
const btn=(a,icon,label='',cls='',title=label)=>`<button class="${cls}" data-a="${esc(a)}" title="${esc(title)}">${icon?ic(icon):''}${esc(label)}</button>`
const opt=(arr,v,vals)=>arr.map((x,j)=>`<option value="${esc(vals?vals[j]:j)}" ${String(vals?vals[j]:j)===String(v)?'selected':''}>${esc(x)}</option>`).join('')
const inp=(k,v,t='text')=>`<input id="${k}" type="${t}" value="${esc(v)}" maxlength="80" ${t==='number'?'min="0"':''}>`
const field=(label,content)=>`<label>${label}${content}</label>`
const dialog=$('dialog'),world=$('#world'),map=$('#map'),right=$('#right')
let state,back=[],forward=[],family,selected,edge,tab='evo',tool='pick',origin=null,zoom=1,tx=0,ty=0,saved=true,inLib=false,frame=0,playing=true,timer
try{state=JSON.parse(localStorage.getItem('digiline:2'))}catch{}
if(!state)state={current:0,projects:[-1,0,5,1,4].map(template),extra:[]}
const nid=id=>family.nodes.find(x=>x.id===id),assets=()=>[...builtins,...state.extra],current=()=>family.edges.find(e=>e.id===edge)
function asset(id){let s=byId.get(id)||state.extra.find(x=>x.id===id);return s&&!s.src?state.extra.find(x=>x.pack===s.pack&&norm(x.name)===norm(s.name))||s:s}
function pic(s,size,f=0){if(!s?.src)return `<span class="missing" style="width:${size}px;height:${size}px" title="Sprite to import">?</span>`
return `<span class="pic" style="width:${size}px;height:${size}px"><img alt="" draggable="false" style="height:100%;width:${s.frames*100}%;margin-left:-${f%s.frames*100}%" src="${s.src}"></span>`}
function toast(msg){let t=$('#toast');t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.textContent='',3000)}
function modal(title,content){dialog.innerHTML=`<div class="row"><h2>${esc(title)}</h2><em></em>${btn('dismiss','x','','','Close')}</div>${content}`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function remember(){back.push(JSON.stringify(state));if(back.length>35)back.shift();forward=[]}
function save(){try{localStorage.setItem('digiline:2',JSON.stringify(state));saved=true}catch{saved=false;toast('Not enough storage. Export your project as JSON.')}
$('[data-a=undo]').disabled=!back.length;$('[data-a=redo]').disabled=!forward.length
$('#family').innerHTML=`<div class="row">${btn('sidebar','grid','','mobile','Sprites')}<button class="title" data-a="families" title="My families"><strong>${esc(family.name)}</strong>${ic('down')}</button>${btn('new','plus','','smallbox','New family')}<em></em>${btn('guide','info','','mobile','Help')}</div><div class="row meta">${modes[family.mode]} · ${family.nodes.length} Digimon</div><span id="saved" title="In this browser">${ic('cloud')}${saved?'Saved':'Not saved'}</span>`}
function change(fn,center=false){remember();fn();render(center)}
function partners(f){for(let e of f.edges)if(e.type===1&&e.partnerId===undefined){e.partnerId=e.partner?findByName(e.partner,f.mode,assets())?.id||'':'';e.partnerAttr=null}}
function activate(i=state.current){state.current=i;family=state.projects[i];partners(family);selected=(family.nodes.find(n=>n.sid==='d2')||family.nodes[0])?.id;edge=null;tab='evo';setTool('pick');drawer()}
function historyGo(undo){let a=undo?back:forward;if(!a.length)return;(undo?forward:back).push(JSON.stringify(state));state=JSON.parse(a.pop());let old=selected;activate();if(nid(old))selected=old;render(true)}
function grid(){let q=norm($('#query').value),v=$('#filter').value||'all',p=[2,3,4,6,5,8,7,9,0,1,10,11,12,13,14,15,16,17].map(i=>base[i]);let a=[...p,...base.slice(18),...installed.slice(1).flat(),...state.extra].filter(s=>(v==='all'||s.pack===+v)&&searchMatch(s,q));$('#count').textContent=a.length
$('#grid').innerHTML=a.map(s=>`<button draggable="true" data-a="add:${s.id}" title="Add ${esc(s.name)} · ${esc(packs[s.pack])}">${pic(s,48)}<span>${esc(s.name)}</span>${installed[s.pack]&&v==="all"&&sharedNames.has(norm(s.name))?"<small>"+shortPack(s.pack)+"</small>":""}</button>`).join('')||'<p>No sprite found.</p>'}
$('#query').oninput=grid;$('#filter').onchange=grid
$('#grid').ondragstart=e=>{let b=e.target.closest('button');if(b)e.dataTransfer.setData('text/plain',b.dataset.a.slice(4))}
map.ondragover=e=>e.preventDefault();map.ondrop=e=>{e.preventDefault();let s=asset(e.dataTransfer.getData('text/plain'));if(s){let r=map.getBoundingClientRect();addNode(s,(e.clientX-r.left-tx)/zoom,(e.clientY-r.top-ty)/zoom)}}
function addNode(s,x,y){
let free=x===undefined,parent=nid(selected),connect=tool==='link'&&nid(origin)
if(free){x=parent?.x||0;y=family.nodes.find(n=>n.stage===s.stage)?.y??(parent?parent.y+(s.stage-parent.stage)*172:0);while(family.nodes.some(n=>Math.abs(n.x-x)<145&&Math.abs(n.y-y)<124))x+=174}
let n=node(s,x,y)
if(inLib)page(false);change(()=>{family.nodes.push(n);selected=n.id;tab='node';edge=null;if(connect&&n.stage>connect.stage){let e=rule(family.mode,connect,n);family.edges.push(e);edge=e.id;tab='evo'}setTool('pick')},free);drawer();toast(s.name+' added')}
function bounds(){let xs=family.nodes.map(n=>n.x),ys=family.nodes.map(n=>n.y);if(!xs.length)return [0,0,1,1]
return [Math.min(...xs)-70,Math.min(...ys)-60,Math.max(...xs)+70,Math.max(...ys)+60]}
function apply(){world.style.transform=`translate(${tx}px,${ty}px) scale(${zoom})`;$('#level').textContent=Math.round(zoom*100)+'%'}
function fit(){let [x,y,X,Y]=bounds(),w=map.clientWidth,h=map.clientHeight;zoom=family.nodes.length?Math.max(.06,Math.min(1.25,(w-44)/(X-x),(h-38)/(Y-y))):1;tx=w/2-(X+x)*zoom/2;ty=h/2-(Y+y)*zoom/2;apply()}
function zoomTo(z,x=map.clientWidth/2,y=map.clientHeight/2){z=Math.min(2.5,Math.max(.06,z));tx=x-(x-tx)*z/zoom;ty=y-(y-ty)*z/zoom;zoom=z;apply()}
function path(a,b){let y=a.y+56,Y=b.y-56,x=a.x,X=b.x,d=(Y-y)/2,k=Math.sign(X-x),r=Math.min(Math.abs(x-X)/2,Math.abs(d),15)
return Y<y?`M${x} ${y} C${x} ${y+112} ${X} ${Y-112} ${X} ${Y}`:`M${x} ${y}V${y+d-r}q0 ${r} ${k*r} ${r}H${X-k*r}q${k*r} 0 ${k*r} ${r}V${Y}`}
function draw(){if(!family.nodes.length){world.innerHTML=`<div class="empty"><img src="icon.svg" width="48" alt=""><h2>Your new family</h2><p>Add a sprite, then use “Link” to create an evolution.</p>${btn('lib','grid','Pick a Digimon','primary')}</div>`;return}
let edges=[...family.edges].sort((a,b)=>+(a.id===edge)-+(b.id===edge))
let jog=jogBadges()
world.innerHTML=`<svg id="paths" width="1" height="1" style="overflow:visible">${jog.filter(j=>j.p).map(j=>`<path class="jogline" d="M${j.p.x} ${j.p.y+56}L${j.x} ${j.y}"/>`).join('')}${edges.map(e=>`<g data-a="edge:${e.id}" class="${edge===e.id?'on':''} ${e.type===1?'jog':''}"><path d="${path(nid(e.from),nid(e.to))}"/><path class="hit" d="${path(nid(e.from),nid(e.to))}"/></g>`).join('')}</svg>`+family.nodes.map(n=>`<button class="node ${n.name.length>12?'long':''} ${selected===n.id?'active':''}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px" title="${esc(n.name)} · ${stages[n.stage]}">${family.edges.some(e=>e.to===n.id)?'<b class="port in"></b>':''}${pic(asset(n.sid),64)}<strong>${esc(n.name)}</strong>${family.edges.some(e=>e.from===n.id)?'<b class="port out"></b>':''}</button>`).join('')+jog.map(({e,x,y})=>`<button class="jogbadge ${edge===e.id?'on':''}" data-a="edge:${e.id}" style="left:${x}px;top:${y}px" title="Jogress with ${esc(partnerName(e))}">${e.partnerId?pic(asset(e.partnerId),24):`<span>${esc(attrs[e.partnerAttr])}</span>`}</button>`).join('')}
function jogBadges(){return family.edges.filter(e=>e.type===1&&(e.partnerId||e.partnerAttr!=null)).map((e,i,all)=>{let a=nid(e.from),b=nid(e.to),k=all.filter(o=>o.to===e.to).indexOf(e),p=family.nodes.find(n=>n.sid===e.partnerId&&n.id!==e.from);return {e,p,x:b.x+k*34,y:b.y-56-Math.max(16,(b.y-a.y-112)/4)}})}
function partnerName(e){return e.partnerId?asset(e.partnerId)?.name||e.partner:e.partnerAttr!=null?'any '+attrs[e.partnerAttr]+' Digimon':e.partner}
function jogress(e){let p=e.partnerId&&asset(e.partnerId),from=nid(e.from),edit=btn('partner','pencil','','','Change partner')
return `<div class="row"><h3>Jogress partner</h3></div>${p?`<div class="origin">${pic(p,32)}<div class="pname"><strong>${esc(p.name)}</strong><small>${esc(shortPack(p.pack))} · ${stages[p.stage]} · ${attrs[p.attr]}</small></div><em></em>${edit}</div>`:e.partnerAttr!=null?`<div class="origin"><div class="pname"><strong>Any ${attrs[e.partnerAttr]} Digimon</strong><small>${stages[from.stage]}, same stage as ${esc(from.name)}</small></div><em></em>${edit}</div>`:btn('partner','plus','Choose the partner','dashed full')}${!p&&e.partnerAttr==null&&e.partner?`<p>Old note: ${esc(e.partner)}</p>`:''}`}
let pq=''
function partnerPicker(){let e=current(),from=nid(e.from)
modal('Jogress partner',`<p>${esc(from.name)} evolves into ${esc(nid(e.to).name)} when it connects with this Digimon. The partner can come from any collection, even if it is not in this tree.</p><div class="search"><i>${ic('search')}</i><input id="pq" aria-label="Search" placeholder="Search a Digimon" value="${esc(pq)}"></div><div id="pgrid"></div><label>Or accept any Digimon of the same stage with this attribute<select id="pattr">${opt(['Pick an attribute',...attrs.slice(1)],e.partnerAttr??'',['',1,2,3,4,5])}</select></label>${e.partnerId||e.partnerAttr!=null?btn('partnerclear','x','Remove the partner','danger full'):''}`)
$('#pq').oninput=ev=>{pq=ev.target.value;partnerGrid()};$('#pattr').onchange=ev=>{if(ev.target.value==='')return;change(()=>{e.partnerAttr=+ev.target.value;e.partnerId='';e.partner=''});dialog.close()}
partnerGrid();$('#pq').focus()}
function partnerGrid(){let q=norm(pq),e=current(),from=nid(e.from),list=assets().filter(s=>s.src&&searchMatch(s,q)).sort((a,b)=>(a.stage!==from.stage)-(b.stage!==from.stage))
$('#pgrid').innerHTML=list.slice(0,48).map(s=>`<button class="${s.id===e.partnerId?'on':''}" data-a="setpartner:${s.id}" title="${esc(s.name)} · ${esc(packs[s.pack])}">${pic(s,40)}<span>${esc(s.name)}</span><small>${esc(shortPack(s.pack))} · ${stages[s.stage]}</small></button>`).join('')||'<p>No Digimon found.</p>'}
function setTool(t){tool=t;origin=t==='link'?selected:null;$$('.tools button').forEach(b=>b.classList.toggle('active',b.dataset.a===t));map.className=t;$('#hint').textContent=t==='link'?(origin?'Pick the evolution of '+nid(origin).name:'Pick the starting Digimon'):''}
function select(id,eid){if(tool==='link'&&!eid){if(!origin){selected=id;setTool('link');inspect();draw();return}
let a=nid(origin),b=nid(id);if(b.stage<=a.stage)return toast('Pick a later stage or edit its profile.')
let e=rule(family.mode,a,b);remember();family.edges.push(e);eid=e.id;setTool('pick');save()}
selected=id;edge=eid||null;tab='evo';frame=0;inspect();draw();right.scrollTop=0;drawer('right')}
let drag=null,moved=false
map.onpointerdown=e=>{if(e.button>1||e.target.closest('[data-a]'))return;let n=tool==='hand'?null:nid(e.target.closest('.node')?.dataset.id);drag={id:e.pointerId,x:e.clientX,y:e.clientY,n,a:n?n.x:tx,b:n?n.y:ty};moved=false;map.setPointerCapture(e.pointerId)}
map.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;let {n,x,y,a,b}=drag,dx=e.clientX-x,dy=e.clientY-y;if(!moved&&Math.hypot(dx,dy)<5)return;if(!moved&&n)remember();moved=true;if(n){n.x=Math.round(a+dx/zoom);n.y=Math.round(b+dy/zoom);draw()}else{tx=a+dx;ty=b+dy;apply()}}
map.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;let n=drag.n;drag=null;if(n){if(moved)save();else select(n.id)}}
map.onpointercancel=()=>{if(drag?.n&&moved)save();drag=null}
map.onwheel=e=>{e.preventDefault();let r=map.getBoundingClientRect();zoomTo(zoom*Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)}
new ResizeObserver(()=>{if(!inLib)fit()}).observe(map)
function drawer(side){$('main').className=side||''}
function page(lib){inLib=lib;$('main').hidden=lib;$('#library').hidden=!lib;$$('nav button').forEach((b,i)=>b.classList.toggle('active',!!i===lib));drawer();if(lib)library();else fit()}
function render(center){save();let p=[...new Set(assets().map(s=>s.pack))];$('#filter').innerHTML=opt(['All collections',...p.map(i=>packs[i])],$('#filter').value,['all',...p]);grid();inspect();draw();if(center)fit();if(inLib)library()}
function inspect(){
let n=nid(selected),s=asset(n?.sid)
if(!n){right.innerHTML=`<div class="pad"><h2>Properties</h2><p>Select a Digimon to edit its stage and evolution conditions.</p>${btn('guide','info','Rules guide','outline')}</div>`;return}
let incoming=family.edges.filter(e=>e.to===n.id);if(!incoming.includes(current()))edge=incoming[0]?.id
let e=current(),prev=e&&nid(e.from),r=e?.range||{}
let unit=e?.delay%60?'s':e?.delay%3600?'min':'h'
right.innerHTML=`<div class="pad"><div class="row"><h2>${esc(n.name)}</h2>${btn('node','pencil','','','Edit profile')}<em></em>${btn('remove','trash','','','Remove from family')}${btn('close','x','','mobile','Fermer')}</div>
<div class="row tags"><small>${stages[n.stage]}</small>${n.attr?`<small class="tag${n.attr}">${attrs[n.attr]}</small>`:''}</div>
<div class="scene" data-a="preview" title="See all poses"><div id="hero">${pic(s,96)}</div>${s?.src?btn('pause',playing?'pause':'play','','','Play / pause'):''}</div></div>
<div class="tabs">${btn('evo','tree','Evolution',tab==='evo'?'active':'')}${btn('node','settings','Profile',tab==='node'?'active':'')}</div>
<div class="pad props">${tab==='node'?`${field('Name',inp('name',n.name))}${field('Stage',`<select id="stage">${opt(stages,n.stage)}</select>`)}${field('Attribute',`<select id="attr">${opt(attrs,n.attr)}</select>`)}
${field('Sprite',`<select id="sprite">${!s.src?'<option value="">To import</option>':''}${opt(assets().map(a=>a.name+' · '+packs[a.pack]),s.id,assets().map(a=>a.id))}</select>`)}
${btn('preview','grid',s.src?'See poses':'Import a sprite','outline full')}`:
`<div class="row"><h3>Evolves from</h3><em></em>${btn('incoming','plus','','smallbox','Add an origin')}</div>
${!prev?'<p>No origin defined.</p>':`<div class="origin">${pic(asset(prev.sid),32)}<select id="incoming" aria-label="Origin">${opt(incoming.map((l,i)=>nid(l.from).name+(incoming.length>1?' · '+(i+1):'')),edge,incoming.map(l=>l.id))}</select>${btn('unlink','x','','','Remove this evolution')}</div>
<div class="row"><h3>Conditions</h3><em></em>${btn('guide','info','','','V-Pet rules')}</div>
<select id="type" aria-label="Evolution type">${opt(types,e.type)}</select>
<div class="row stat">${ic('clock')}Time<em></em><input id="duration" aria-label="Time" type="number" min="0" value="${e.delay/({s:1,min:60,h:3600})[unit]}"><select id="unit" aria-label="Unit">${opt(['s','min','h'],unit,['s','min','h'])}</select></div>
${Object.entries(r).map(([k,[lo,hi]])=>`<div class="row stat">${ic(['care','cond'].includes(k)?'heart':'weight')}<span>${fields[k]}</span><em></em><button data-a="range:${k}" class="range">${hi==null?'≥ '+lo:lo===hi?lo:lo+' – '+hi}${ic('pencil',14)}</button></div>`).join('')}
${e.type===3?'<p>When no other branch applies.</p>':''}
${e.type===1?jogress(e):''}
${e.type===2?field('Area to clear',inp('zone',e.zone)):''}
${btn('range','plus','Add a condition','dashed full')}
<details ${e.note||e.slot||e.odds?'open':''}><summary>Options and notes</summary>${field('Success odds',`<select id="odds">${opt(['No roll','DMC tiers','PenC tiers'],e.odds)}</select>`)}${field('Locked or unlocked slot',inp('slot',e.slot))}${field('Notes',`<textarea id="note">${esc(e.note)}</textarea>`)}</details>${btn('test','play','Test conditions','outline full')}`}`}
${btn('connect','link','Link to an evolution','primary full')}</div>`}
right.onchange=ev=>{
let n=nid(selected),e=current(),k=ev.target.id,v=ev.target.value,y=right.scrollTop
if(k==='incoming'){edge=v;inspect();draw();return}
if(k==='stage'&&family.edges.some(l=>l.to===n.id&&nid(l.from).stage>=+v||l.from===n.id&&nid(l.to).stage<=+v)){toast('Remove incompatible links before changing the stage.');inspect();return}
change(()=>{if(k==='name')n.name=v.trim()||n.name
else if(k==='attr'||k==='stage')n[k]=+v
else if(k==='sprite'&&v)n.sid=v
else if(k==='duration'||k==='unit')e.delay=Math.round(Math.max(0,+$('#duration').value)*({s:1,min:60,h:3600})[$('#unit').value])
else if(k==='type'){let t=rule(family.mode,nid(e.from),n,{},+v);Object.assign(e,{type:+v,delay:t.delay,range:t.range,odds:t.odds})}
else if(k==='odds')e.odds=+v
else if(['zone','slot','note'].includes(k))e[k]=v})
right.scrollTop=y}
function editRange(k){let e=current(),v=e.range[k]||[0,null],keys=k?[k]:Object.keys(fields).filter(key=>!e.range[key]);if(!keys.length)return toast('All conditions are already set.')
modal(k?'Edit condition':'New condition',`<select id="criterion">${opt(keys.map(x=>fields[x]),k,keys)}</select><div class="row">${field('Minimum',inp('lo',v[0],'number'))}${field('Maximum',inp('hi',v[1],'number'))}</div><p>Leave the maximum empty for no upper limit.</p><div class="row">${k?btn('delrange','trash','Remove','danger'):''}<em></em>${btn('setrange','check','Apply','primary')}</div>`)}
const duration=t=>t?t%60?t+' s':t%3600?t/60+' min':t/3600+' h':'0 s'
function test(){let e=current()
modal('Test this evolution',`<h3>${esc(nid(e.from).name)} → ${esc(nid(e.to).name)}</h3><p>${e.delay?`Required time: ${duration(e.delay)}. The numbers below are checked once this time has passed.`:e.type===1?'Jogress happens as soon as the two Digimon connect.':'No waiting time.'}</p>${[...new Set([...Object.keys(e.range),...(e.odds?['wins']:[])])].map(k=>field(fields[k],inp('t'+k,e.range[k]?.[0]??80,'number'))).join('')}${e.type===1&&(e.partnerId||e.partnerAttr!=null)?field('Partner connected',`<select id="tpartner">${opt(['No partner',...assets().filter(s=>s.src).map(s=>s.name+' · '+shortPack(s.pack)+' · '+stages[s.stage])],e.partnerId||'',['',...assets().filter(s=>s.src).map(s=>s.id)])}</select>`):''}${[e.type===1&&!e.partnerId&&e.partnerAttr==null?e.partner:'',e.type===2?e.zone:'',e.slot,e.note,e.type===3?'No other evolution possible':''].filter(Boolean).map(t=>`<label class="row"><input type="checkbox">${esc(t)}</label>`).join('')}<strong id="verdict"></strong>`)
function check(){let jog=jogressOk(e,$('#tpartner')?.value),ok=Object.entries(e.range).every(([k,[lo,hi]])=>+$('#t'+k).value>=lo&&(hi==null||+$('#t'+k).value<=hi))&&!dialog.querySelector('input[type=checkbox]:not(:checked)');$('#verdict').textContent=!jog?($('#tpartner').value?'Wrong partner. ':'No partner. ')+'Jogress needs '+partnerName(e)+'.':ok?'Success odds · '+chance(e.odds,+$('#twins')?.value)+'%':'Conditions not met'}
dialog.oninput=check;dialog.onclose=()=>{dialog.oninput=null};check()}
function jogressOk(e,id){if(e.type!==1||!e.partnerId&&e.partnerAttr==null)return true;let s=id&&asset(id);if(!s)return false
if(e.partnerId){let p=asset(e.partnerId);return s.id===p.id||norm(s.name)===norm(p.name)}return s.attr===e.partnerAttr&&s.stage===nid(e.from).stage}
function guide(){modal('Evolution rules',`<p>Times include sleep. Counters reset at each stage, except the total win rate.</p>
<table><tr><th>From</th><th>DMC</th><th>PenC</th></tr>${stages.slice(0,6).map((s,i)=>`<tr><td>${s}</td><td>${duration(times[0][i])}</td><td>${duration(times[1][i])}</td></tr>`).join('')}</table>
<h3>Digital Monster Color</h3><p>Care mistakes, training, overfeeds and sleep disturbances decide the branch. “Default” is the fallback branch.</p>
<h3>Pendulum Color</h3><p>Each mistake removes a condition heart. Four training sessions give one effort heart. Some branches need a slot unlocked by connecting. Jogress uses a specific partner or an attribute of the same stage. Saiyu Warriors and Toho Braves also allow an evolution in area F.</p>
<h3>To Perfect and Ultimate</h3><p>A natural evolution needs 15 battles at the current stage. The odds depend on the total win rate.</p><table><tr><th>Wins</th><th>DMC</th><th>PenC</th></tr>${[[0,39],[40,59],[60,69],[70,79],[80,100]].map(([a,b])=>`<tr><td>${a}–${b}%</td><td>${chance(1,a)}%</td><td>${chance(2,a)}%</td></tr>`).join('')}</table><p>Reference guides by Humulos</p><div class="row"><a href="https://humulos.com/digimon/dmc/" target="_blank" rel="noopener">Digital Monster Color</a> <a href="https://humulos.com/digimon/penc/" target="_blank" rel="noopener">Pendulum Color</a></div>`)}
function families(){modal('My families',`${state.projects.map((f,i)=>`<button data-a="open:${i}" class="project ${f===family?'active':''}">${pic(asset(f.nodes[0]?.sid),36)}<div>${esc(f.name)}<small>${modes[f.mode]} · ${f.nodes.length} Digimon</small></div><em></em>${f===family?ic('check'):''}</button>`).join('')}<div class="row wrap">${btn('rename','pencil','Rename','outline')}${btn('duplicate','copy','Duplicate','outline')}${btn('layout','tree','Tidy layout','outline')}${btn('delete','trash','Delete','danger')}</div>${btn('new','plus','New family','primary full')}${btn('read','upload','Open a JSON project','outline full')}<p>Saved automatically in this browser. Export your project to move it to another device.</p>`)}
function newProject(rename=false){modal(rename?'Rename family':'New family',`${field('Family name',inp('fname',rename?family.name:'My family'))}${rename?'':field('Template',`<select id="template">${opt(['Empty · Digital Monster Color','Empty · Pendulum Color','Koromon · Example','DMC Ver. 1 · Complete','Nature Spirits · Up to Child','DMC Ver. 2 · Profiles','DMC Ver. 5 · Profiles'],'dmc',['dmc','pen',-1,0,5,1,4])}</select>`)}${btn(rename?'renameok':'create','check',rename?'Save':'Create family','primary full')}`);$('#fname').select()}
function preview(s){if(!s?.src)return io('import');modal(s.name,`<div class="row wrap"><small>${esc(packs[s.pack])} · ${stages[s.stage]} · ${attrs[s.attr]}</small>${s.alias?"<small>Name on the sheet · "+esc(s.alias)+"</small>":""}</div><div class="scene"><div id="large">${pic(s,128)}</div></div>${specialPoses[s.id]?'<small>Battle form · 4 poses on the original sheet</small>':''}<div class="poses">${Array.from({length:s.frames},(_,j)=>`<button data-a="pose:${j}" data-s="${s.id}">${pic(s,48)}${esc(poses[specialPoses[s.id]?.[j]??j]||'Pose '+(j+1))}</button>`).join('')}</div>${s.portrait?portraitPanel(s):""}${s.id==='growlmon'?'<p><strong>Growmon · グラウモン</strong><br>A dark dragon that evolved from Guilmon. Its roar can shake the ground. It fights with the blades on its forearms (Plasma Blade) and a fire breath (Exhaust Flame).</p><a class="full" style="display:block;text-align:center;padding:10px;color:var(--purple)" href="wargrowlmon.html" target="_blank" rel="noopener">See the evolution into WarGrowlmon</a>':''}${s.id==='wargrowlmon'?'<p><strong>MegaloGrowmon · メガログラウモン</strong><br>The cyborg evolution of Growlmon. Its arm blades perform Double Edge and its two cannons fire Atomic Blaster.</p><a class="full" style="display:block;text-align:center;padding:10px;color:var(--purple)" href="wargrowlmon.html" target="_blank" rel="noopener">See the evolution and the 10 animations</a>':''}${['vmon','guilmon','growlmon'].includes(s.id)?'<a class="full" style="display:block;text-align:center;padding:10px;color:var(--purple)" href="'+s.id+'.html" target="_blank" rel="noopener">See the 10 animations</a>':''}${btn('add:'+s.id,'plus','Add to family','primary full')}${btn('strip:'+s.id,'download','PNG strip · '+s.frames*16+' × 16','outline full')}`)}
setInterval(()=>{let hero=$('#hero'),s=asset(nid(selected)?.sid);if(!inLib&&playing&&hero&&s?.src){frame=(frame+1)%Math.min(s.frames,2);hero.innerHTML=pic(s,96,frame)}},580)
document.onclick=ev=>{let b=ev.target.closest('[data-a]');if(!b){let n=ev.target.closest('.node');if(n&&ev.detail===0)select(n.dataset.id);return}
let [a,k]=b.dataset.a.split(':'),n=nid(selected),e=current()
if(a==='theme')return theme(document.documentElement.dataset.theme==='dark'?'light':'dark')
if(['pick','hand','link'].includes(a))return setTool(a)
if(a==='edit'||a==='lib')return page(a==='lib')
if(a==='undo'||a==='redo')return historyGo(a==='undo')
if(a==='sidebar'||a==='close')return drawer(a==='sidebar'?'left':'')
if(a==='add'){dialog.close();return addNode(asset(k))}
if(a==='edge'){let l=family.edges.find(x=>x.id===k);return select(l.to,k)}
if(a==='fit')return fit()
if(['minus','plus','reset'].includes(a))return zoomTo(a==='reset'?1:a==='minus'?zoom/1.2:zoom*1.2)
if(a==='connect'){setTool('link');drawer();return}
if(a==='node'||a==='evo'){tab=a;inspect();return}
if(a==='guide')return guide()
if(a==='preview')return preview(asset(k||n.sid))
if(a==='pause'){playing=!playing;b.innerHTML=ic(playing?'pause':'play');return}
if(a==='pose'){$('#large').innerHTML=pic(asset(b.dataset.s),128,+k);return}
if(a==='portrait'){let s=asset(k);return download(s.portrait,s.name+' - '+shortPack(s.pack)+' - portrait.png')}
if(a==='strip'){let s=asset(k);return download(s.src,s.name+' - '+shortPack(s.pack)+'.png')}
if(a==='range')return editRange(k)
if(a==='partner')return partnerPicker()
if(a==='test')return test()
if(a==='families')return families()
if(a==='new'||a==='rename')return newProject(a==='rename')
if(a==='incoming'){let opts=family.nodes.filter(t=>t.stage<n.stage);if(!opts.length)return toast('Add a Digimon from an earlier stage.');return modal('New origin',`<select id="from">${opt(opts.map(x=>x.name),'',opts.map(x=>x.id))}</select><p>Several links between two Digimon let you define alternative conditions.</p>${btn('make','link','Create link','primary full')}`)}
if(['delete','remove','unlink'].includes(a))return modal(a==='delete'?'Delete this family?':a==='remove'?'Remove '+n.name+' and its links?':'Remove this evolution?',btn(a+'ok','trash','Confirm','danger full'))
if(a==='dismiss')return dialog.close()
if(a==='open'){activate(+k);render(true);return dialog.close()}
if(a==='import'||a==='export'||a==='read'||a.startsWith('io'))return io(a,k,b)
if(a==='setrange'&&(+$('#lo').value<0||($('#hi').value&&+$('#lo').value>+$('#hi').value))){$('#lo').setCustomValidity('Check both limits.');$('#lo').reportValidity();return}
if(a==='deleteok'&&state.projects.length===1)return modal('Last family','<p>Create another family before deleting this one.</p>')
let y=right.scrollTop
change(()=>{
if(a==='setpartner')Object.assign(e,{partnerId:k,partnerAttr:null,partner:asset(k).name})
if(a==='partnerclear')Object.assign(e,{partnerId:'',partnerAttr:null,partner:''})
if(a==='setrange')e.range[$('#criterion').value]=[+$('#lo').value,$('#hi').value===''?null:+$('#hi').value]
if(a==='delrange')delete e.range[$('#criterion').value]
if(a==='make'){let l=rule(family.mode,nid($('#from').value),n);family.edges.push(l);edge=l.id}
if(a==='unlinkok')family.edges=family.edges.filter(l=>l!==e)
if(a==='removeok'){family.nodes=family.nodes.filter(v=>v!==n);family.edges=family.edges.filter(l=>l.to!==selected&&l.from!==selected);selected=family.nodes[0]?.id;drawer();setTool('pick')}
if(a==='deleteok'){state.projects.splice(state.current,1);activate(0)}
if(a==='renameok')family.name=$('#fname').value.trim()||family.name
if(a==='duplicate'){state.projects.push({...structuredClone(family),id:uid(),name:family.name+' · Copy'});activate(state.projects.length-1)}
if(a==='layout')layout(family)
if(a==='create'){let t=$('#template').value;let f=['dmc','pen'].includes(t)?{id:uid(),nodes:[],edges:[],mode:+(t==='pen')}:template(+t);f.name=$('#fname').value.trim()||'My family';state.projects.push(f);activate(state.projects.length-1)}
},['create','deleteok','layout','duplicate','removeok'].includes(a))
right.scrollTop=y;dialog.close()}
document.onkeydown=e=>{if(dialog.open||e.target.matches('input,textarea,select'))return
if(e.key==='Escape'){drawer();setTool('pick')}
if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyGo(!e.shiftKey)}}
activate();render(true)
