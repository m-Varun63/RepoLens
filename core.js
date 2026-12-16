const Lens = (() => {
 function architecture(nodes){
   const folder=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')):'(root)'
   const groups=new Map()
   for(const {path,uses} of nodes){
     const name=folder(path)
     if(!groups.has(name)) groups.set(name,{name,paths:[],routes:new Map()})
     const group=groups.get(name)
     group.paths.push(path)
     for(const target of uses){
       const dest=folder(target)
       if(!group.routes.has(dest))group.routes.set(dest,[])
       group.routes.get(dest).push({path,target})
     }
   }
   return [...groups.values()].sort((a,b)=>b.paths.length-a.paths.length||a.name.localeCompare(b.name))
 }
 const supported = p => /\.[cm]?[jt]sx?$/i.test(p) && !/(^|\/)(node_modules|dist|coverage|build|vendor|\.git)\/|\.min\.js$|\.d\.ts$/.test(p)
 function repo(input){
   const m=input.trim().match(/^(?:https:\/\/github\.com\/)?([\w-]+)\/([\w.-]+?)\/?$/i)
   if(!m || /^\.+$/.test(m[2])) throw Error('Use a public GitHub URL or owner/repository.')
   return m[1]+'/'+m[2].replace(/\.git$/,'')
 }
 function* imports(code){
   // Consume comments and quoted text before interpreting module specifiers.
   const tokens = /\/\/[^\n\r]*|\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|[\w$]+|[^\s]/g
   let last,prev,before
   for(const [token] of code.matchAll(tokens)){
     if(token.startsWith('//')||token.startsWith('/*')) continue
     if(/^['"]\.{1,2}\//.test(token)){
       const direct=(last==='from'||last==='import')&&prev!=='.'
       const call=last==='('&&(prev==='import'||prev==='require')&&before!=='.'
       if(direct||call) yield token.slice(1,-1)
     }
     before=prev;prev=last;last=token
   }
 }
 function analyze(nodes){
   const byPath=new Map(nodes.map(n=>[n.path,n]))
   const upstream=new Map(nodes.map(n=>{
     const visited=new Set(n.parents)
     for(const p of visited)for(const parent of byPath.get(p).parents)visited.add(parent)
     return [n.path,visited]
   }))
   return new Map(nodes.map(({path})=>{
     const paths=[...upstream.get(path)]
     const cycle=paths.filter(p=>upstream.get(p).has(path)).sort()
     return [path,{callers:paths.filter(p=>p!==path),cycle}]
   }))
 }
 function graph(files){
   const paths=Object.keys(files).filter(supported)
   const nodes=new Map(paths.map(path=>[path,{path,uses:[],parents:[],missing:[]}]))
   for(const [path,node] of nodes){
     for(const spec of imports(files[path])){
       const parts=path.split('/').slice(0,-1)
       for(const part of spec.split('/')){
         if(part==='..'){if(!parts.length){parts.push('..');break}parts.pop()}
         else if(part && part!=='.') parts.push(part)
       }
       const base=parts.join('/')
       const ends=['','.ts','.tsx','.js','.jsx','.mjs','.cjs','.mts','.cts']
       const variants={'.js':['.ts','.tsx'],'.jsx':['.tsx'],'.mjs':['.mts'],'.cjs':['.cts']}
       const ext=base.slice(base.lastIndexOf('.'))
       const candidates=[base,...(variants[ext]||[]).map(e=>base.slice(0,-ext.length)+e)]
       for(const e of ends.slice(1))candidates.push(base+e)
       for(const e of ends.slice(1))candidates.push((base?base+'/':'')+'index'+e)
       const target=candidates.find(p=>nodes.has(p))
       if(!target&&!node.missing.includes(spec))node.missing.push(spec)
       if(target && !node.uses.includes(target)){node.uses.push(target);nodes.get(target).parents.push(path)}
     }
   }
   return [...nodes.values()].sort((a,b)=>a.parents.length-b.parents.length||b.uses.length-a.uses.length||a.path.localeCompare(b.path))
 }
 async function github(input){
   const name=repo(input)
   async function get(url){
     const res=await fetch(url)
     if(!res.ok) throw Error('GitHub returned '+res.status+'. Check repository visibility or import a local folder.')
     return res
   }
   const api='https://api.github.com/repos/'+name
   const {sha}=await (await get(api+'/commits/HEAD')).json()
   const {tree,truncated}=await (await get(api+'/git/trees/'+sha+'?recursive=1')).json()
   if(truncated) throw Error('Tree too large. Choose a local subfolder.')
   const sources=tree.filter(f=>f.type==='blob'&&supported(f.path))
   if(!sources.length||sources.length>100||sources.some(f=>f.size>250000)) throw Error('Choose a folder with 1–100 JS/TS files under 250 KB each.')
   const files=Object.create(null)
   await Promise.all(Array.from({length:5},async()=>{
     while(sources.length){
       const {path}=sources.shift()
       files[path]=await (await get('https://raw.githubusercontent.com/'+name+'/'+sha+'/'+path.split('/').map(encodeURIComponent).join('/'))).text()
     }
   }))
   return {name,files}
 }
 return {supported,repo,graph,github,analyze,architecture}
})()
if(typeof module!=='undefined') module.exports=Lens
