const packs=['DMC Ver. 1','DMC Ver. 2','DMC Ver. 3','DMC Ver. 4','DMC Ver. 5','PenC 1 · Nature Spirits','PenC 2 · Deep Savers','PenC 3 · Nightmare Soldiers','PenC 4 · Wind Guardians','PenC 5 · Metal Empire','PenC 0 · Virus Busters','PenC 6 · Saiyu Warriors','PenC 7 · Toho Braves','Celestial Walker','Astral Sentinel','Xros Wars','Godzilla 70th','Godzilla · Ghidorah','Godzilla · Godzilla','Custom']
const sheetIds=[522623,522625,523223,523224,523622,523626,523627,523628,523629,523630,523631,628314,628315,0,0,628318,628317,628321,628320]
const pen=i=>i>=5&&i<15||i>16
const source=i=>'https://www.spriters-resource.com/lcd_handhelds/'+(pen(i)?'digimonpendulumcolor':'digitalmonstercolor')+'/asset/'+sheetIds[i]+'/'
const stages=['Egg','Baby I','Baby II','Child','Adult','Perfect','Ultimate','Super Ultimate'],attrs=['None','Vaccine','Data','Virus','Free','Variable'],modes=['Digital Monster Color','Pendulum Color'],times=[[8,600,43200,86400,129600,172800,0,0],[60,600,43200,86400,115200,144000,0,0]]
const fields={care:'Care mistakes',train:'Training',feed:'Overfeeds',wake:'Sleep disturbances',cond:'Condition hearts',eff:'Effort hearts',battles:'Battles at stage',wins:'Total win rate (%)'}
const types=['Natural','Jogress','Area','Default'],poses=['Idle 1','Idle 2','Eat 1','Eat 2','Sleep 1','Sleep 2','Refuse','Happy','Angry','Hurt 1','Hurt 2','Attack']
const uid=()=>crypto.randomUUID().slice(0,12),norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const rosters=data.map((a,i)=>i===0?base.slice(0,18):a.map(([name,stage,attr],j)=>({name,stage:stage<0?6:stage,attr,pack:i,id:'r'+i+'x'+j})))
const installed=rowOrder.map((order,i)=>order.map((index,row)=>{
 const s=rosters[i][index]
 if(i>0)Object.assign(s,{src:'sprites/'+s.id+'.png',frames:specialPoses[s.id]?.length||12})
 if(portraitIDs.has(s.id))s.portrait='cutins/'+s.id+'.png'
 s.row=row
 if(i===5&&index===22)s.alias='Holy Angemon'
 return s
}))
const builtins=[...installed.flat(),...base.slice(18)]
const entries=[...builtins,...rosters.slice(installed.length).flat()]
const searchMatch=(s,q)=>norm(s.name).includes(q)||(s.id==='wargrowlmon'&&['megalogrowmon','megalogrowlmon','wargrowmon'].some(a=>a.includes(q)))||(s.id==='growlmon'&&'growmon'.includes(q))||(s.id==='vmon'&&'veemon'.includes(q))||(s.alias&&norm(s.alias).includes(q))
const shortPack=i=>i<5?'DMC '+(i+1):i<13?packs[i].split(' · ')[0]:packs[i]
const byId=new Map(entries.map(s=>[s.id,s]))
const sharedNames=new Set(builtins.filter((s,i)=>builtins.some((t,j)=>i!==j&&norm(s.name)===norm(t.name))).map(s=>norm(s.name)))
const poseCount=list=>list.reduce((total,s)=>total+s.frames,0)
const node=(s,x,y)=>({id:uid(),sid:s.id,name:s.name,stage:s.stage,attr:s.attr,x,y})
function findByName(name,mode,pool=builtins){let list=pool.filter(s=>s.src&&norm(s.name)===norm(name));return list.find(s=>+pen(s.pack)===mode)||list[0]}
function rule(mode,a,b,range={},type=0,partner=''){
let level=a.stage,high=(level===4||level===5)&&type===0
let r=high?{...(mode?{cond:[1,null]}:level===5?{care:[0,1]}:{}),battles:[15,null]}:{}
return {id:uid(),from:a.id,to:b.id,type,partner,partnerId:type===1&&partner?findByName(partner,mode)?.id||'':'',partnerAttr:null,delay:type===1||type===2?0:times[mode][level],range:{...r,...range},odds:high?mode+1:0,slot:'',zone:'',note:''}}
// Tidy layout: one row per stage, crossings reduced with barycenter sweeps,
// then each row packed (min spacing W) as close as possible to its links.
function layout(f){
const W=174,H=172,nodes=f.nodes;if(!nodes.length)return
const levels=[...new Set(nodes.map(n=>n.stage))].sort((a,b)=>a-b)
const up=new Map(nodes.map(n=>[n.id,[]])),down=new Map(nodes.map(n=>[n.id,[]]))
const link=(a,b)=>{if(up.has(b)&&down.has(a)&&a!==b){up.get(b).push(a);down.get(a).push(b)}}
for(const e of f.edges){link(e.from,e.to);if(e.type===1&&e.partnerId){const p=nodes.find(n=>n.sid===e.partnerId&&n.id!==e.from);if(p&&p.stage<nodes.find(n=>n.id===e.to)?.stage)link(p.id,e.to)}}
const linked=n=>up.get(n.id).length||down.get(n.id).length
// initial order: depth-first from the roots, left to right as currently drawn
const seen=new Map(),visit=n=>{if(seen.has(n.id))return;seen.set(n.id,seen.size);[...down.get(n.id)].map(id=>nodes.find(m=>m.id===id)).sort((a,b)=>a.x-b.x).forEach(visit)}
;[...nodes].sort((a,b)=>a.stage-b.stage||a.x-b.x).forEach(n=>{if(!up.get(n.id).length)visit(n)});nodes.forEach(visit)
let rows=levels.map(l=>nodes.filter(n=>n.stage===l).sort((a,b)=>(linked(b)?1:0)-(linked(a)?1:0)||seen.get(a.id)-seen.get(b.id)))
const pos=new Map(),index=()=>rows.forEach(r=>r.forEach((n,i)=>pos.set(n.id,i-(r.length-1)/2)))
const mean=(ids,fb)=>ids.length?ids.reduce((t,id)=>t+pos.get(id),0)/ids.length:fb
const crossings=()=>{let c=0,es=[];for(const [b,ps] of up)for(const a of ps)es.push([pos.get(a),pos.get(b),nodes.find(n=>n.id===a).stage,nodes.find(n=>n.id===b).stage])
for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){const [a1,b1,s1,t1]=es[i],[a2,b2,s2,t2]=es[j];if(s1===s2&&t1===t2&&(a1-a2)*(b1-b2)<0)c++}return c}
index();let best=rows.map(r=>[...r]),bestC=crossings()
for(let it=0;it<12;it++){
const order=it%2?[...rows.keys()].reverse():[...rows.keys()]
for(const r of order){const key=new Map(rows[r].map(n=>[n.id,linked(n)?mean(it%2?down.get(n.id):up.get(n.id),pos.get(n.id)):1e9+pos.get(n.id)]));rows[r].sort((a,b)=>key.get(a.id)-key.get(b.id));index()}
const c=crossings();if(c<bestC){bestC=c;best=rows.map(r=>[...r])}}
rows=best
// coordinates
const x=new Map();rows.forEach(r=>r.forEach((n,i)=>x.set(n.id,(i-(r.length-1)/2)*W)))
const pack=d=>{let blocks=[];d.forEach((v,i)=>{blocks.push({s:v-i*W,n:1});while(blocks.length>1&&blocks.at(-2).s/blocks.at(-2).n>blocks.at(-1).s/blocks.at(-1).n){const b=blocks.pop();blocks.at(-1).s+=b.s;blocks.at(-1).n+=b.n}});let out=[];for(const b of blocks)for(let k=0;k<b.n;k++)out.push(b.s/b.n);return out.map((v,i)=>v+i*W)}
const avg=(ids,fb)=>ids.length?ids.reduce((t,id)=>t+x.get(id),0)/ids.length:fb
for(let it=0;it<10;it++){const both=it>=6,order=it%2?[...rows.keys()].reverse():[...rows.keys()]
for(const r of order){const row=rows[r],want=row.map(n=>avg(both?[...up.get(n.id),...down.get(n.id)]:it%2?down.get(n.id):up.get(n.id),x.get(n.id)));pack(want).forEach((v,i)=>x.set(row[i].id,v))}}
const all=[...x.values()],mid=(Math.min(...all)+Math.max(...all))/2
rows.forEach((r,j)=>r.forEach(n=>{n.x=Math.round(x.get(n.id)-mid);n.y=j*H}))}
function template(i){
let demo=i===-1;if(demo)i=0
let list=rosters[i],order=demo?[1,2,3,4,6,7,8,11,12]:i===0?[0,1,2,3,4,9,6,10,5,8,7,11,13,12,14,16,15,17]:i===5?[0,1,2,28,3,4]:list.map((_,j)=>j)
let f={id:uid(),name:demo?'Koromon family':packs[i],mode:+pen(i),nodes:[],edges:[]},ns={}
for(let j of order){ns[j]=node(list[j],0,0);f.nodes.push(ns[j])}
function add(a,b,c,t,s,w,type=0,partner=''){
if(!ns[a]||!ns[b])return
let range={};[c,t,s,w].forEach((v,k)=>{if(v!=null)range[['care','train','feed','wake'][k]]=typeof v==='number'?[v,null]:v})
let e=rule(f.mode,ns[a],ns[b],range,type,partner);f.edges.push(e);return e}
add(0,1)
if(i===5){
function path(b,cond,eff,slot=''){let e=add(1,b);e.range={cond,...(eff?{eff}:{})};e.slot=slot}
path(2,[1,null],[2,2]);path(2,[1,null],[3,null],'Slot 6 locked');path(28,[1,null],[3,null],'Slot 6 unlocked');path(3,[1,null],[0,1]);path(4,[0,0]);layout(f);return f}
let ok=[0,3],v=i===1,k=v?48:32
add(1,2,ok);add(1,3,4);add(2,4,ok,k);add(2,6,ok,[0,k-1])
if(!demo)add(3,6,ok,v?48:i===4?32:48)
if(i===0){add(2,5,4,[5,15],3,[4,5]);if(!demo)add(2,7,4,16,3,6)
add(3,7,ok,[0,47]);add(3,9,4,[8,31],[0,3],9);add(3,8,4,[8,31],4,[0,8])
add(14,17,null,null,null,null,1,'CresGarurumon')
}else if(v){add(2,5,4,[5,31],3,[4,5]);add(2,7,4,32,3,6);add(3,8,ok,[0,47]);add(3,7,4,[8,31],[0,5],6);add(3,9,4,32,6,4);add(15,17,null,null,null,null,1,'BlitzGreymon')}
else{add(2,5,4,[5,23],2,[0,2]);add(2,7,4,24,2,[0,4]);add(3,7,ok,[8,23],[0,3],3);add(3,8,ok,[0,31]).note='If the Tuskmon conditions are not met.';add(3,9,4,24,4,[0,2]);add(14,17,null,null,null,null,1,'Darkdramon');add(14,18,null,null,null,null,1,'Chimairamon')}
for(let a of [2,3])add(a,10,null,null,null,null,3)
for(let a of [4,6,i===0?9:8])add(a,11)
for(let a of [5,7,i===0?8:9])add(a,12)
add(10,13)
for(let a of [11,12,13])add(a,a+3)
layout(f);return f}
function chance(profile,w){return profile===1?w>=80?100:w>=60?50:w>=40?25:0:profile===2?w>=80?100:w>=70?70:w>=40?40:0:100}
