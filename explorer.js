function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 const toggle=document.querySelector('#theme')
 toggle.textContent=dark?'☀ Light':'☾ Dark'
 toggle.setAttribute('aria-pressed',dark)
}
let preference
try{preference=localStorage.getItem('lens-theme')}catch{}
theme(preference?preference==='dark':matchMedia('(prefers-color-scheme: dark)').matches)
document.querySelector('#theme').onclick=()=>{
 const dark=!document.documentElement.classList.contains('dark')
 theme(dark)
 try{localStorage.setItem('lens-theme',dark?'dark':'light')}catch{}
}

function toolsRow(){
 const row=el('div','','row tools')
 const {clean,score}=Lens.health(graph,analysis)
 const health=el('button','Dependency health · '+score+'/100','health')
 const download=el('a','Download README.md','download')
 download.download='README.md'
 download.href='data:text/markdown;charset=utf-8,'+encodeURIComponent(Lens.readme($('#name').textContent,graph,analysis))
 const open=el('button','Explore graph →','primary')
 open.onclick=()=>{mode=6;render()}
 const note=el('p',clean+' of '+graph.length+' files have neither a detected import cycle nor an unresolved relative path. Score = this percentage, rounded. Missing assets can affect it. See Change impact for details.')
 note.hidden=true
 health.onclick=()=>{note.hidden=!note.hidden;health.setAttribute('aria-expanded',!note.hidden)}
 health.setAttribute('aria-expanded','false')
 const guide=el('button','Start tour')
 guide.onclick=()=>{mode=7;render()}
 const report=el('button','Compare & report')
 report.onclick=()=>{mode=8;render()}
 row.append(health,download,report,guide,open,note)
 return row
}

function explorer(center=false){
 const panel=el('section','','explorer')
 const controls=el('div','','row controls')
 const viewport=el('div','','viewport'),world=el('div','','world')
 const status=el('output'),detail=el('div','','row foot')
 const focus=el('input'),label=el('label','Selected links only')
 focus.type='checkbox';focus.checked=graph.length>30
 label.prepend(focus)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 function shape(tag,attrs,parent=svg){
   const item=document.createElementNS(svg.namespaceURI,tag)
   for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value)
   parent.append(item);return item
 }
 for(const [id,color] of [['link','#939ec2'],['out','#8678fa'],['in','#139d82']]){
   const marker=shape('marker',{id,markerWidth:7,markerHeight:7,refX:6,refY:3,orient:'auto'})
   shape('path',{d:'M0 0 L6 3 L0 6 Z',fill:color},marker)
 }
 world.append(svg)
 const nodes=[...graph].sort((a,b)=>a.path.localeCompare(b.path))
 const cols=Math.ceil(Math.sqrt(nodes.length*0.7))
 const width=cols*250,height=Math.ceil(nodes.length/cols)*144
 world.style.width=width+'px';world.style.height=height+'px'
 const points=new Map(),edges=[]
 for(const [i,n] of nodes.entries()){
   const x=125+i%cols*250,y=72+Math.floor(i/cols)*144
   const button=el('button','','vertex')
   const parts=n.path.split('/')
   button.append(el('b',parts.pop()),el('small',parts.join('/')||'root'))
   button.title=n.path
   button.style.left=x+'px';button.style.top=y+'px'
   button.onclick=()=>{current=n;highlight()}
   points.set(n.path,{x,y,button})
   world.append(button)
 }
 for(const n of nodes)for(const target of n.uses){
   const a=points.get(n.path),b=points.get(target)
   const dir=Math.sign(b.x-a.x)||1
   const vertical=a.x===b.x
   const x1=a.x+(vertical?0:dir*81),x2=b.x-(vertical?0:dir*81)
   const sign=Math.sign(b.y-a.y)||1
   const y1=a.y+(vertical?sign*29:0),y2=b.y-(vertical?sign*29:0)
   const bend=vertical?sign*120:0
   const d=a===b?'M'+a.x+' '+(a.y-29)+' c-60 -48 60 -48 32 0':
     'M'+x1+' '+y1+' C'+((x1+x2)/2+bend)+' '+(y1-dir*46)+' '+((x1+x2)/2+bend)+' '+(y2-dir*46)+' '+x2+' '+y2
   edges.push({from:n.path,to:target,line:shape('path',{d,fill:'none'})})
 }
 function highlight(){
   const {path,uses,parents}=current
   for(const [key,{button}] of points){
     button.className='vertex '+(key===path?'selected':uses.includes(key)?'out':parents.includes(key)?'in':'')
     button.setAttribute('aria-pressed',key===path)
   }
   for(const {from,to,line} of edges){
     const type=from===path?'out':to===path?'in':'link'
     line.style.display=focus.checked&&type==='link'?'none':''
     line.setAttribute('stroke',{out:'#8678fa',in:'#139d82',link:'#939ec2'}[type])
     line.setAttribute('stroke-width',type==='link'?1.4:2.5)
     line.setAttribute('marker-end','url(#'+type+')')
     if(type!=='link')svg.append(line)
   }
   const source=el('button','View source'),impact=el('button','Change impact')
   source.onclick=()=>{mode=1;render()}
   impact.onclick=()=>{mode=3;render()}
   detail.replaceChildren(el('b',path),el('span',parents.length+' incoming','incoming'),el('span',uses.length+' outgoing','outgoing'),source,impact)
 }
 let scale=1,x=0,y=0,drag
 function paint(){
   world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
   status.textContent=Math.round(scale*100)+'%'
 }
 function fit(){
   scale=Math.min(1,(viewport.clientWidth-12)/width,(viewport.clientHeight-12)/height)
   x=(viewport.clientWidth-width*scale)/2;y=(viewport.clientHeight-height*scale)/2;paint()
 }
 function zoom(factor,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){
   const next=Math.max(.05,Math.min(3,scale*factor))
   x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;paint()
 }
 viewport.onwheel=e=>{
   if(!e.ctrlKey&&!e.metaKey)return
   e.preventDefault()
   const rect=viewport.getBoundingClientRect()
   zoom(e.deltaY<0?1.2:1/1.2,e.clientX-rect.left,e.clientY-rect.top)
 }
 viewport.onpointerdown=e=>{
   if(e.target.closest('button'))return
   viewport.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y]
 }
 viewport.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];paint()}}
 viewport.onlostpointercapture=()=>{drag=null}
 const minus=el('button','−'),plus=el('button','+'),reset=el('button','Fit')
 minus.onclick=()=>zoom(0.8);plus.onclick=()=>zoom(1.25);reset.onclick=fit
 focus.onchange=highlight
 controls.append(minus,status,plus,reset,label,el('small','Drag to pan · Select a file to trace its imports'))
 viewport.append(world);panel.append(controls,viewport,detail)
 $('#view').replaceChildren(panel);highlight();fit()
 function locate(){
   const point=points.get(current.path)
   scale=1
   x=viewport.clientWidth/2-point.x
   y=viewport.clientHeight/2-point.y
   paint()
 }
 const centerButton=el('button','Center file')
 centerButton.onclick=locate
 controls.insertBefore(centerButton,label)
 const save=el('button','Export SVG')
 save.onclick=()=>saveArtifact('RepoLens-graph.svg','image/svg+xml',diagramSVG(svg,points,width,height,current.path))
 controls.append(save)
 if(center)locate()
}
