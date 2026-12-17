let baseline=null
function saveArtifact(name,type,text){
 const a=el('a')
 a.href=URL.createObjectURL(new Blob([text],{type}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function diagramSVG(svg,points,width,height,selected){
 const copy=svg.cloneNode(true)
 copy.setAttribute('viewBox',[0,0,width,height].join(' '))
 copy.setAttribute('width',width)
 copy.setAttribute('height',height)
 function add(tag,attrs,value){
   const node=document.createElementNS(svg.namespaceURI,tag)
   for(const [key,v] of Object.entries(attrs))node.setAttribute(key,v)
   if(value)node.textContent=value
   copy.append(node)
   return node
 }
 copy.prepend(add('rect',{width,height,fill:'#f6f8ff'}))
 for(const [path,{x,y}] of points){
   const parts=path.split('/'),file=parts.pop()
   const active=path===selected
   const rect=add('rect',{x:x-81,y:y-29,width:162,height:58,rx:10,fill:active?'#302e78':'white',stroke:'#939ec2'})
   rect.append(add('title',{},path))
   for(const [label,dy] of [[file,-3],[parts.join('/')||'root',16]]){
     add('text',{x,y:y+dy,'text-anchor':'middle','font-family':'monospace','font-size':12,fill:active?'white':'#242f59'},label.length>20?'…'+label.slice(-19):label)
   }
 }
 return new XMLSerializer().serializeToString(copy)
}
function reportBody(now){
 const body=el('div','','reportBody')
 body.append(el('h2',now.name))
 const table=el('table')
 function row(values,tag='td'){
   const tr=el('tr')
   for(const value of values)tr.append(el(tag,value))
   table.append(tr)
 }
 if(baseline){
   const diff=Lens.compare(baseline,now)
   body.append(el('p','Baseline · '+baseline.name))
   row(['Metric','Base','Current','Change'],'th')
   for(const [key,a,b,d] of diff.rows)row([key,a,b,d>0?'+'+d:d])
   body.append(table)
   for(const [title,paths] of [['Only in current',diff.added],['Only in baseline',diff.removed]]){
     const group=el('details')
     group.append(el('summary',title+' · '+paths.length),el('pre',paths.join('\n')||'None'))
     body.append(group)
   }
   body.append(el('p','Paths are compared by exact name. Changes within matching files are not shown.'))
 }else{
   row(['Metric','Current'],'th')
   for(const pair of Object.entries(now.counts))row(pair)
   body.append(table)
 }
 body.append(el('p','Health is the percentage of files without a detected cycle or unresolved relative import.'),el('h2','Contribution ideas'))
 const ideas=Lens.opportunities(graph)
 body.append(el('p',ideas.length?'No direct import from a recognized test file was found for these modules. Check existing coverage before adding tests.':'No test suggestions for this selection.'))
 for(const item of ideas){
   const card=el('section')
   card.append(el('b',item.path),el('p','Read '+item.example+' to see how it uses this module. Find a boundary case and add a regression test if it is missing.'))
   const button=jump(item.path,1)
   button.textContent='View source →'
   card.append(button);body.append(card)
 }
 body.append(el('h2','Review checklist'))
 const reviews=Lens.recommendations(graph,analysis)
 for(const item of reviews)body.append(el('b',item.title+' · '+item.path),el('p',item.text))
 if(!reviews.length)body.append(el('p','No additional import checks suggested.'))
 return body
}
function reportHTML(body){
 const copy=body.cloneNode(true)
 copy.querySelectorAll('button').forEach(b=>b.remove())
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RepoLens report</title><style>body{max-width:780px;margin:auto;padding:5%;font:16px/1.6 system-ui;color:#17284a;overflow-wrap:anywhere}table{width:100%;text-align:left}td,th,section,summary{padding:10px;background:#edf1fa}section,details{margin:10px 0}pre{white-space:pre-wrap}</style><body><strong>RepoLens · Static analysis</strong>'+copy.outerHTML+'</body></html>'
}
function reports(){
 const now=Lens.snapshot($('#name').textContent,graph,analysis)
 const page=el('article','','reports'),actions=el('div','','row'),body=reportBody(now)
 const pin=el('button',baseline?'Replace baseline':'Set baseline')
 pin.id='pin'
 pin.onclick=()=>{baseline=now;reports()}
 const clear=el('button','Clear baseline')
 clear.hidden=!baseline
 clear.onclick=()=>{baseline=null;reports()}
 const download=el('button','Download HTML report','primary')
 download.onclick=()=>saveArtifact('RepoLens-report.html','text/html;charset=utf-8',reportHTML(body))
 actions.append(pin,clear,download)
 page.append(el('h2','Compare repositories'),el('p',baseline?'Import another repository or folder above to compare it with '+baseline.name+'. Reloading clears the baseline.':'Set this project as the baseline, then import a second GitHub repository or local folder. Only counts and paths are retained for comparison.'),actions,el('small','Reports include names, paths and review notes. Review before sharing. Source code is excluded.'),el('hr'),body)
 $('#view').replaceChildren(page)
}
