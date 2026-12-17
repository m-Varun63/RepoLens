// Run with Node 22+ and Chrome. Pass --live to include the public GitHub check.
import {spawn} from 'node:child_process'
import {existsSync,readFileSync,mkdtempSync,writeFileSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const temp=mkdtempSync(join(tmpdir(),'lens-'))
async function downloaded(name){
 const path=join(temp,name)
 for(let i=0;i<100&&!existsSync(path);i++)await new Promise(r=>setTimeout(r,50))
 return readFileSync(path,'utf8')
}
const folder=join(temp,'sample')
mkdirSync(folder)
writeFileSync(join(folder,'main.ts'),"import './one'; import './lost'")
writeFileSync(join(folder,'one.ts'),"import './two'")
writeFileSync(join(folder,'two.ts'),"import './one'")
const chrome=spawn(process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'google-chrome'),
 ['--headless','--no-first-run','--user-data-dir='+join(temp,'profile'),'--remote-debugging-pipe'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending=new Map()
let id=0,sessionId,buffer=''
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 const parts=(buffer+chunk).split('\0')
 buffer=parts.pop()
 for(const part of parts){
   const msg=JSON.parse(part)
   pending.get(msg.id)?.(msg)
   pending.delete(msg.id)
 }
})
function send(method,params={}){
 return new Promise((resolve,reject)=>{
   pending.set(++id,msg=>msg.error?reject(Error(msg.error.message)):resolve(msg.result))
   chrome.stdio[3].write(JSON.stringify({method,params,id,sessionId})+'\0')
 })
}
async function evaluate(expression){
 const response=await send('Runtime.evaluate',{expression,returnByValue:true})
 if(response.exceptionDetails)throw Error(response.exceptionDetails.text)
 return response.result.value
}
async function waitFor(expression){
 for(let i=0;i<200;i++){
   if(await evaluate(expression))return
   await new Promise(r=>setTimeout(r,100))
 }
 throw Error('Timed out waiting for '+expression+' '+await evaluate("document.querySelector('#status')?.textContent"))
}
const timeout=setTimeout(()=>chrome.kill(),60000)
try{
 const {targetId}=await send('Target.createTarget',{url:'about:blank'})
 sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await send('Page.navigate',{url:process.env.LENS_URL||pathToFileURL('index.html').href})
 await waitFor("document.querySelector('.group')")
 assert.equal(await evaluate("document.querySelectorAll('.group').length"),3)
 assert.match(await evaluate("$('.health').textContent"),/100\/100/)
 assert.match(await evaluate("decodeURIComponent($('.download').href)"),/Folder dependencies/)
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 for(const i of [4,0,1,2,3,6,8,9,7]){
   await evaluate('tabs['+i+'].click()')
   assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'mobile overflow in tab '+i)
 }
 await evaluate("$('.flow button').click();$('.connections button').click();$('.steps .primary').click()")
 assert.equal(await evaluate("$('.steps b').textContent"),'Step 2 of 2')
 await evaluate("$('.steps button').click();$('.selectors select').value='src/main.ts';$('.selectors select').onchange()")
 assert.equal(await evaluate("$('.steps b').textContent"),'Step 1 of 3')
 await evaluate("$('.steps .primary').click()")
 assert.equal(await evaluate("$('.steps h3').textContent"),'src/board.ts')
 await send('Emulation.clearDeviceMetricsOverride')
 await evaluate('tabs[4].click()')
 console.log('Mobile width checks passed')
 const dark=await evaluate("document.documentElement.classList.contains('dark')")
 assert.equal(await evaluate("$('#theme').click();document.documentElement.classList.contains('dark')"),!dark)
 await evaluate("$('.tools .primary').click()")
 assert.equal(await evaluate("document.querySelectorAll('.vertex').length"),7)
 assert.equal(await evaluate("document.querySelectorAll('.world svg > path').length"),6)
 await send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:temp})
 await evaluate("$('.controls button:last-child').click()")
 const svg=await downloaded('RepoLens-graph.svg')
 assert.equal((svg.match(/<title>/g)||[]).length,7)
 assert.ok(await evaluate("new DOMParser().parseFromString("+JSON.stringify(svg)+",'image/svg+xml').documentElement.localName==='svg'"))
 const fit=await evaluate("$('output').textContent")
 assert.notEqual(await evaluate("document.querySelectorAll('.controls button')[1].click();$('output').textContent"),fit)
 assert.equal(await evaluate("document.querySelectorAll('.controls button')[2].click();$('output').textContent"),fit)
 await evaluate("$('.vertex').click();$('.foot button').click()")
 assert.ok(await evaluate("!!$('pre')"))
 await evaluate("$('#theme').click();tabs[4].click()")
 console.log('Health, README, theme, graph navigation and zoom passed')
 await evaluate("$('.group summary').click();$('.trace .jump').click()")
 await waitFor("document.querySelector('.focus button')")
 await evaluate('tabs[5].click()')
 await waitFor("!$('article [role=status]').textContent.startsWith('Checking')")
 console.log('Chrome AI status:',await evaluate("$('article [role=status]').textContent"))
 if(await evaluate("!$('article form').hidden && $('article form button').textContent==='Explain locally'")){
   await evaluate("$('article form').requestSubmit()")
   await waitFor("$('article pre').textContent.length>0")
   console.log('Real local model returned an explanation')
 }
 // Simulate two capability states without downloading a model in CI.
 await evaluate("Object.defineProperty(globalThis,'LanguageModel',{configurable:true,value:undefined});tabs[5].click()")
 await waitFor("$('[role=status]:not(#status)').textContent.includes('unavailable')")
 await evaluate(`globalThis.mock={availability:async()=>'available',create:async()=>({
   prompt:async text=>text.includes('Data:')?'Mock reply':'Missing context',destroy:()=>{}
 })};Object.defineProperty(globalThis,'LanguageModel',{configurable:true,value:mock});tabs[5].click()`)
 await waitFor("!$('article form').hidden")
 await evaluate("$('article form').requestSubmit()")
 await waitFor("$('article pre').textContent==='Mock reply'")
 console.log('Folder navigation, fallback and simulated AI response passed')
 await evaluate("tabs[8].click();$('#pin').click()")
 assert.ok(await evaluate("!!$('.reportBody section')"))
 const {root}=await send('DOM.getDocument')
 const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector:'#folder'})
 await send('DOM.setFileInputFiles',{nodeId,files:[folder]})
 await waitFor("$('#name').textContent==='sample'")
 assert.equal(await evaluate("$('#stats').textContent"),'3 files · 3 local imports')
 assert.equal(await evaluate("$('.reportBody tr:nth-child(2) td:last-child').textContent"),'-4')
 await evaluate("$('.reports .primary').click()")
 const html=await downloaded('RepoLens-report.html')
 assert.ok(html.includes('Taskboard')&&html.includes('sample')&&!html.includes("import './one'")&&!html.includes('<script'))
 await evaluate("$('#pin + button').click();tabs[4].click()")
 console.log('Comparison, contribution suggestions and downloaded HTML and SVG passed')
 assert.match(await evaluate("$('.health').textContent"),/0\/100/)
 await evaluate('tabs[7].click()')
 assert.equal(await evaluate("document.querySelectorAll('.review').length"),3)
 assert.match(await evaluate("$('.tour').textContent"),/lost/)
 await evaluate("$('.review summary').click();$('.review button').click()")
 assert.equal(await evaluate('mode'),3)
 console.log('Tour, file routes and recommendations passed')
 assert.match(await evaluate("$('article').textContent"),/\.\/lost/)
 await evaluate("document.querySelectorAll('aside button')[1].click()")
 assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.metrics b'),b=>b.textContent)"),['2','1','1'])
 console.log('Folder import, cycle, indirect impact and unresolved path passed')
 await evaluate("$('#pythonDemo').click()")
 await waitFor("$('#languages').textContent==='Python 5'")
 assert.equal(await evaluate("$('#stats').textContent"),'5 files · 3 local imports')
 await evaluate("tabs[7].click();$('.steps .primary').click();$('.steps .primary').click()")
 assert.equal(await evaluate("$('.steps h3').textContent"),'ledger/money.py')
 writeFileSync(join(folder,'main.py'),'import utils')
 writeFileSync(join(folder,'utils.py'),'')
 await send('DOM.setFileInputFiles',{nodeId,files:[folder]})
 await waitFor("$('#stats').textContent==='5 files · 4 local imports'")
 assert.match(await evaluate("$('#languages').textContent"),/Python 2/)
 console.log('Python tour and mixed folder passed')
 await evaluate("$('#javaDemo').click()")
 await waitFor("$('#languages').textContent==='Java 5'")
 assert.equal(await evaluate("$('#stats').textContent"),'5 files · 4 local imports')
 await evaluate("tabs[9].click()")
 assert.match(await evaluate("$('.complexity .jump').textContent"),/Cart.java/)
 assert.equal(await evaluate("$('.complexity .jump b').textContent"),'4')
 await evaluate("$('.complexity select').value='affected';$('.complexity select').onchange()")
 assert.equal(await evaluate("$('.complexity .jump b').textContent"),'3')
 await evaluate("$('.complexity input[type=checkbox]').click()")
 assert.equal(await evaluate("document.querySelectorAll('.complexity .jump').length"),0)
 await evaluate("$('.complexity input[type=checkbox]').click();$('.complexity .jump').click()")
 assert.equal(await evaluate("mode"),3)
 console.log('Java demo, dependency ranking, cycle filter and impact navigation passed')
 const large=join(temp,'large')
 mkdirSync(large)
 for(let i=0;i<1000;i++){
   const code=i===0?'//'+'.'.repeat(1999997)+"\n":"import './0'"
   writeFileSync(join(large,i+'.ts'),code)
 }
 await send('DOM.setFileInputFiles',{nodeId,files:[large]})
 await waitFor("$('#name').textContent==='large'")
 assert.equal(await evaluate("$('#stats').textContent"),'1000 files · 999 local imports')
 await evaluate("$('.tools .primary').click()")
 assert.equal(await evaluate("document.querySelectorAll('.vertex').length"),1000)
 await evaluate("$('#jump').click();query.value='999.ts';matchFiles();matches.firstChild.click()")
 assert.equal(await evaluate("$('.vertex.selected').title"),'999.ts')
 assert.equal(await evaluate("$('output').textContent"),'100%')
 assert.ok(await evaluate("Math.abs($('.vertex.selected').getBoundingClientRect().x+81-($('.viewport').getBoundingClientRect().x+$('.viewport').clientWidth/2))<2"))
 console.log('File finder and graph centering passed')
 console.log('Large folder and graph passed: 1,000 files, 2 MB largest, 999 connections')
 if(process.argv.includes('--live')){
   await evaluate("$('#url').value='sindresorhus/is';$('#importer').requestSubmit()")
   await waitFor("$('#name').textContent==='sindresorhus/is'")
   console.log('GitHub import passed',await evaluate("$('#stats').textContent"))
   await evaluate("$('#url').value='psf/requests';$('#importer').requestSubmit()")
   await waitFor("$('#name').textContent==='psf/requests'")
   assert.ok(await evaluate("graph.some(n=>n.path.endsWith('requests/api.py')&&n.uses.some(p=>p.endsWith('sessions.py')))"))
   console.log('Python GitHub import passed',await evaluate("$('#stats').textContent"))
   await evaluate("$('#url').value='spring-projects/spring-petclinic';$('#importer').requestSubmit()")
   await waitFor("$('#name').textContent==='spring-projects/spring-petclinic'")
   assert.ok(await evaluate("graph.some(n=>n.path.endsWith('/OwnerController.java')&&n.uses.some(p=>p.endsWith('/OwnerRepository.java')))"))
   console.log('Java GitHub import passed',await evaluate("$('#stats').textContent"))
 }
 const base=process.env.LENS_URL||pathToFileURL('index.html').href
 for(const [sample,language] of [['python','Python 5'],['java','Java 5'],['typescript','TypeScript 7'],['constructor','TypeScript 7']]){
   await send('Page.navigate',{url:base+'?demo='+sample})
   await waitFor("location.search==='?demo="+sample+"' && document.querySelector('#languages')?.textContent==='"+language+"'")
   if(sample==='python'){
     await evaluate("$('#rounding').click();$('.steps .primary').click();$('.steps .primary').click()")
     assert.equal(await evaluate('current.path'),'ledger/money.py')
     await evaluate("$('#reviewMoney').click()")
     assert.equal(await evaluate("$('.metrics b').textContent"),'3')
   }
 }
 console.log('Demo deep links, invalid sample fallback and guided impact passed')
}finally{
 clearTimeout(timeout)
 chrome.kill()
}
