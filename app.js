const javaDemo={
 'shop/Main.java':"package shop;\nimport shop.pricing.Cart;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Cart.total(1200));\n    }\n}",
 'shop/pricing/Cart.java':"package shop.pricing;\nimport static shop.rules.Discount.apply;\n\npublic class Cart {\n    public static int total(int cents) {\n        return Tax.add(apply(cents));\n    }\n}",
 'shop/pricing/Tax.java':"package shop.pricing;\n\nclass Tax {\n    static int add(int cents) { return cents + cents / 10; }\n}",
 'shop/rules/Discount.java':"package shop.rules;\n\npublic class Discount {\n    public static int apply(int cents) {\n        return cents >= 1000 ? cents - 100 : cents;\n    }\n}",
 'tests/CartTest.java':"package tests;\nimport shop.pricing.Cart;\n\nclass CartTest {\n    public static void main(String[] args) {\n        assert Cart.total(1200) == 1210;\n    }\n}"
}
const pythonDemo={
 'main.py':"from ledger.summary import total\n\nprint(total(['12.50', '7.50']))",
 'ledger/__init__.py':'"""Small expense ledger."""',
 'ledger/summary.py':"from .money import amount\n\ndef total(values):\n    return sum(amount(value) for value in values)",
 'ledger/money.py':"from decimal import Decimal\n\ndef amount(value):\n    return Decimal(value).quantize(Decimal('0.01'))",
 'tests/test_summary.py':"from ledger.summary import total\n\ndef test_empty():\n    assert total([]) == 0"
}
const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('nav button')]
const demo={'src/main.ts':"import {board} from './board'\nconsole.log(board())",'src/preview.ts':"export {board} from './board'",'src/board.ts':"import {tasks} from './store'\nimport {sort} from './utils/sort'\nimport {format} from './utils/format'\nexport const board = () => sort(tasks).map(format)",'src/store.ts':"export const tasks = ['Write tests', 'Build demo']",'src/utils/sort.ts':"export const sort = (items: string[]) => [...items].sort()",'src/utils/format.ts':"export const format = (task: string) => '• ' + task",'tests/format.test.ts':"import {format} from '../src/utils/format'\nconsole.assert(format('A') === '• A')"}
let graph,analysis,files,current,mode=0,version=0
function el(tag,value,cls){const e=document.createElement(tag);e.textContent=value??'';e.className=cls||'';return e}
function select(path){current=graph.find(n=>n.path===path);render()}
function fileButton(path,short=false){
 const b=el('button',short?path.split('/').pop():path,path===current.path?'chosen':'')
 if(short)b.append(el('small',path.includes('/')?path.slice(0,path.lastIndexOf('/')):'root'))
 b.onclick=()=>select(path);return b
}
function draw(){
 const svg=$('.diagram svg'),center=$('.focus button')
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
function impact(area){
 const a=el('article'),{callers,cycle}=analysis.get(current.path)
 const unresolved=graph.filter(n=>n.missing.length)
 const cycles=new Map()
 for(const n of graph){
   const group=analysis.get(n.path).cycle
   if(group.length)cycles.set(group[0],group)
 }
 const cards=el('div','','metrics')
 for(const [count,label] of [[callers.length,'Dependent files'],[cycles.size,'Cycle groups'],[unresolved.length,'Files with unresolved imports']]){
   const card=el('div')
   card.append(el('b',count),el('small',label));cards.append(card)
 }
 a.append(el('h2',current.path),cards,el('h3','What could a change affect?'))
 function links(paths){
   const row=el('div','','row')
   for(const p of paths)row.append(fileButton(p))
   a.append(row)
 }
 if(!callers.length)a.append(el('p','No other files depend on this file through detected imports.'))
 for(const [label,paths] of [['Direct',current.parents.filter(p=>p!==current.path)],['Indirect',callers.filter(p=>!current.parents.includes(p))]]){
   if(paths.length){a.append(el('p',label));links(paths)}
 }
 a.append(el('hr'),el('h3','Repository-wide checks'))
 if(cycle.length)a.append(el('p','The selected file is part of a cycle.'))
 for(const group of cycles.values()){
   a.append(el('p','These files can reach one another through imports.'))
   links(group)
 }
 for(const n of unresolved){
   const row=el('div','','row')
   row.append(fileButton(n.path),el('code',n.missing.join(', ')))
   a.append(row)
 }
 a.append(el('p',unresolved.length?'Unresolved paths can include styles, assets or files outside the selected folder.':'All detected local paths resolved.'))
 if(!cycles.size)a.append(el('p','No circular dependencies detected.'))
 area.append(a)
}
function render(center=false){
 if(activeAI)activeAI.abort()
 activeAI=null
 $('#search').hidden=mode===4||mode>=6
 tabs.forEach((t,i)=>{t.className=i===mode?'active':'';t.setAttribute('aria-pressed',i===mode)})
 if(mode===9)return complexityView()
 if(mode===8)return reports()
 if(mode===7)return tour()
 if(mode===4)return overview()
 if(mode===6)return explorer(center)
 const layout=el('div','','layout'),area=el('div')
 layout.append(el('aside'),area);$('#view').replaceChildren(layout);list()
 const {path,parents,uses}=current
 if(mode===5)return explain(area)
 if(mode===3)return impact(area)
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
     const root=graph.find(n=>/\b(main|app|index|__main__)\.(?:[jt]sx?|py|java)$/i.test(n.path)&&!n.parents.length)||graph[0]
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
   const data=await get((done,total)=>{
     if(id!==version)throw Error('Import replaced')
     $('#status').textContent='Reading source files · '+done+' / '+total
   })
   if(id!==version)return
   finder.close()
   graph=Lens.graph(data.files);analysis=Lens.analyze(graph);files=data.files;$('.welcome').hidden=files!==demo&&files!==pythonDemo&&files!==javaDemo;mode=baseline?8:4;$('#search').value=''
   const sample=files===pythonDemo?'python':files===javaDemo?'java':files===demo?'typescript':''
   $('#journey').hidden=sample!=='python'
   $('#sampleLink').hidden=!sample
   $('#sampleLink').href='?demo='+sample
   for(const [key,id] of Object.entries(samples))$(id).setAttribute('aria-pressed',key===sample)
   $('#name').textContent=data.name;$('#status').textContent=''
   const counts=new Map()
   for(const {path} of graph){
     const lang=path.endsWith('.java')?'Java':path.endsWith('.py')?'Python':/\.[cm]?tsx?$/i.test(path)?'TypeScript':'JavaScript'
     counts.set(lang,(counts.get(lang)||0)+1)
   }
   $('#languages').textContent=[...counts].map(([lang,count])=>lang+' '+count).join(' · ')
   $('#stats').textContent=graph.length+' files · '+graph.reduce((sum,n)=>sum+n.uses.length,0)+' local imports'
   select(files===javaDemo?'shop/Main.java':files===demo?'src/board.ts':files===pythonDemo?'main.py':graph[0].path)
 }catch(err){if(id===version)$('#status').textContent=err.message}
}
tabs.forEach((t,i)=>t.onclick=()=>{mode=i;render()})
$('#search').oninput=list
$('#javaDemo').onclick=()=>load(()=>({name:'Checkout · Java demo',files:javaDemo}))
$('#pythonDemo').onclick=()=>load(()=>({name:'Ledger · Python demo',files:pythonDemo}))
$('#demo').onclick=()=>load(()=>({name:'Taskboard · Demo',files:demo}))
$('#importer').onsubmit=e=>{e.preventDefault();load(progress=>Lens.github($('#url').value,progress))}
$('#folder').onchange=e=>load(async progress=>{
 const entries=[...e.target.files].map(file=>({
   path:file.webkitRelativePath.split('/').slice(1).join('/'),size:file.size,file
 })).filter(entry=>Lens.supported(entry.path))
 e.target.value=''
 const files=await Lens.collect(entries,entry=>entry.file.text(),progress)
 return {name:entries[0].file.webkitRelativePath.split('/')[0],files}
})
window.onresize=draw
const samples={python:'#pythonDemo',java:'#javaDemo',typescript:'#demo'}
$('#rounding').onclick=()=>{mode=7;select('main.py');$('.steps').scrollIntoView({block:'center'})}
$('#reviewMoney').onclick=()=>{mode=3;$('#search').value='';select('ledger/money.py')}
const requested=new URLSearchParams(location.search).get('demo')
$(Object.hasOwn(samples,requested)?samples[requested]:'#demo').click()

const finder=$('#finder'),query=$('#query'),matches=$('#matches')
function matchFiles(){
 const term=query.value.trim().toLowerCase()
 const candidates=graph.filter(n=>n.path.toLowerCase().includes(term))
 const rank=n=>n.path.split('/').pop().toLowerCase().startsWith(term)?0:1
 candidates.sort((a,b)=>rank(a)-rank(b)||a.path.localeCompare(b.path))
 matches.replaceChildren()
 for(const n of candidates.slice(0,50)){
   const button=el('button',n.path)
   button.onclick=()=>{
     finder.close()
     $('#search').value=''
     current=n
     if(mode===4||mode===2||mode>=8)mode=1
     render(true)
   }
   matches.append(button)
 }
 if(!candidates.length)matches.append(el('p','No matching files. Try a shorter path.'))
 if(candidates.length>50)matches.append(el('small','Showing 50 of '+candidates.length+' matches. Refine your search.'))
 matches.scrollTop=0
}
$('#jump').onclick=()=>{
 if(!graph)return
 query.value='';matchFiles();finder.showModal();query.focus()
}
$('#dismiss').onclick=()=>finder.close()
query.oninput=matchFiles
query.onkeydown=e=>{
 if(e.key==='Enter'){e.preventDefault();matches.querySelector('button')?.click()}
 if(e.key==='ArrowDown'){e.preventDefault();matches.querySelector('button')?.focus()}
}
finder.addEventListener('keydown',e=>{
 if(!matches.contains(e.target))return
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault()
   const next=e.key==='ArrowUp'?e.target.previousElementSibling||query:e.target.nextElementSibling
   next?.focus()
 }
})
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();$('#jump').click()
 }
})
