const Lens = (() => {
 const supported = p => /\.[cm]?[jt]sx?$/i.test(p) && !/(^|\/)(node_modules|dist|coverage|build|vendor|\.git)\/|\.min\.js$|\.d\.ts$/.test(p)
 function repo(input){
   const m=input.trim().match(/^(?:https:\/\/github\.com\/)?([\w-]+)\/([\w.-]+?)\/?$/i)
   if(!m || /^\.+$/.test(m[2])) throw Error('Use a public GitHub URL or owner/repository.')
   return m[1]+'/'+m[2].replace(/\.git$/,'')
 }
 function graph(files){
   const paths=Object.keys(files).filter(supported)
   const nodes=new Map(paths.map(path=>[path,{path,uses:[],parents:[]}]))
   for(const [path,node] of nodes){
     const code=files[path].replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm,'')
     for(const [,spec] of code.matchAll(/\b(?:from\s*|import\s*\(?\s*|require\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)){
       const parts=path.split('/').slice(0,-1)
       for(const part of spec.split('/')){
         if(part==='..'){if(!parts.length){parts.push('..');break}parts.pop()}
         else if(part && part!=='.') parts.push(part)
       }
       const base=parts.join('/')
       const ends=['','.ts','.tsx','.js','.jsx','.mjs','.cjs','.mts','.cts']
       const target=[base,base+'/index',base.replace(/\.js$/,'')].flatMap(b=>ends.map(e=>b+e)).find(p=>nodes.has(p))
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
 return {supported,repo,graph,github}
})()
if(typeof module!=='undefined') module.exports=Lens
