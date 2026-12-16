const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('nav button')]
const demo={'src/main.ts':"import {board} from './board'\nconsole.log(board())",'src/preview.ts':"export {board} from './board'",'src/board.ts':"import {tasks} from './store'\nimport {sort} from './sort'\nimport {format} from './format'\nexport const board = () => sort(tasks).map(format)",'src/store.ts':"export const tasks = ['Write tests', 'Build demo']",'src/sort.ts':"export const sort = (items: string[]) => [...items].sort()",'src/format.ts':"export const format = (task: string) => '• ' + task",'tests/format.test.ts':"import {format} from '../src/format'\nconsole.assert(format('A') === '• A')"}
let graph,files,current,mode=0,version=0
function el(tag,value,cls){const e=document.createElement(tag);e.textContent=value??'';e.className=cls||'';return e}
function select(path){current=graph.find(n=>n.path===path);render()}
function fileButton(path,short=false){
 const b=el('button',short?path.split('/').pop():path,path===current.path?'chosen':'')
 if(short)b.append(el('small',path.includes('/')?path.slice(0,path.lastIndexOf('/')):'root'))
 b.onclick=()=>select(path);return b
}
function draw(){
 const svg=$('svg'),center=$('.focus button')
 if(!svg||!center)return
 const box=svg.getBoundingClientRect()
 svg.replaceChildren()
 for(const b of document.querySelectorAll('.lane:not(.focus) button')){
   const [a,z]=(b.closest('.lane').matches(':first-child')?[b,center]:[center,b]).map(e=>e.getBoundingClientRect())
   const x=a.right-box.left,y=a.top+a.height/2-box.top,u=z.left-box.left,v=z.top+z.height/2-box.top,m=(x+u)/2
   const p=document.createElementNS(svg.namespaceURI,'path')
   p.setAttribute('d','M'+x+' '+y+' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v+' m-6 -4 l6 4 -6 4')
   p.setAttribute('stroke','#8289cc');p.setAttribute('stroke-width','1.6');p.setAttribute('fill','none');svg.append(p)
 }
}
function list(){
 const side=$('aside');side.replaceChildren()
 for(const n of graph)if(n.path.toLowerCase().includes($('#search').value.toLowerCase()))side.append(fileButton(n.path))
 if(!side.children.length)side.append(el('p','No matching files'))
}
function render(){
 tabs.forEach((t,i)=>t.className=i===mode?'active':'')
 const layout=el('div','','layout'),area=el('div')
 layout.append(el('aside'),area);$('#view').replaceChildren(layout);list()
 const {path,parents,uses}=current
 if(mode===0){
   const canvas=el('div','','canvas'),d=el('div','','diagram')
   for(const [title,paths] of [['Imported by',parents],['Selected file',[path]],['Imports',uses]]){
     const lane=el('div','','lane'+(title==='Selected file'?' focus':''))
     lane.append(el('strong',title))
     for(const p of paths)lane.append(fileButton(p,true))
     if(!paths.length)lane.append(el('small','None detected'))
     d.append(lane)
   }
   d.append(document.createElementNS('http://www.w3.org/2000/svg','svg'))
   canvas.append(d);area.append(canvas,el('div','Select a file to explore its neighbors. Arrows point to imported files.','foot'));draw()
 }else{
   const a=el('article');area.append(a)
   if(mode===1)a.append(el('h3',path),el('pre',files[path]))
   else{
     const root=graph.find(n=>/\b(main|app|index)\.[jt]sx?$/i.test(n.path)&&!n.parents.length)||graph[0]
     const hub=[...graph].sort((a,b)=>b.parents.length-a.parents.length)[0]
     const guide=['# '+$('#name').textContent,'1. Start with '+root.path+' as a possible entry point. It imports '+root.uses.length+' local files.','2. Trace '+path+' into '+(uses.join(', ')||'its source directly. No local dependencies detected')+'.','3. Before editing '+path+', review '+(parents.join(', ')||'the project entry points. No direct callers detected')+'.','4. First contribution: add a regression test for an exported behavior in '+hub.path+' ('+hub.parents.length+' direct importers). Check existing tests and project instructions first.']
     a.append(el('h2','Reading guide'))
     guide.slice(1).forEach(line=>a.append(el('p',line)))
     const dl=el('a','Download guide (.md)');dl.download='onboarding.md';dl.href='data:text/plain;charset=utf-8,'+encodeURIComponent(guide.join('\n\n'));a.append(dl)
   }
 }
}
async function load(get){
 const id=++version;$('#status').textContent='Reading source files…'
 try{
   const data=await get()
   if(id!==version)return
   graph=Lens.graph(data.files);files=data.files;mode=0;$('#search').value=''
   $('#name').textContent=data.name;$('#status').textContent=''
   $('#stats').textContent=graph.length+' files · '+graph.reduce((sum,n)=>sum+n.uses.length,0)+' local imports'
   select(files===demo?'src/board.ts':graph[0].path)
 }catch(err){if(id===version)$('#status').textContent=err.message}
}
tabs.forEach((t,i)=>t.onclick=()=>{mode=i;render()})
$('#search').oninput=list
$('#demo').onclick=()=>load(()=>({name:'Taskboard · Demo',files:demo}))
$('#importer').onsubmit=e=>{e.preventDefault();load(()=>Lens.github($('#url').value))}
$('#folder').onchange=e=>load(async()=>{
 const entries=[...e.target.files].filter(f=>Lens.supported(f.webkitRelativePath))
 e.target.value=''
 if(!entries.length||entries.length>100||entries.some(f=>f.size>250000))throw Error('Choose 1–100 JS/TS files up to 250 KB each in a folder.')
 return {name:entries[0].webkitRelativePath.split('/')[0],files:Object.fromEntries(await Promise.all(entries.map(async f=>[f.webkitRelativePath.split('/').slice(1).join('/'),await f.text()])))}
})
window.onresize=draw
$('#demo').click()
