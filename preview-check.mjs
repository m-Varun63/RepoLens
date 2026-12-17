import './build.mjs'
import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
const files=readdirSync('dist')
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0]
 const name=path==='/'?'index.html':path.slice(1)
 if(!files.includes(name)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
 res.end(readFileSync('dist/'+name))
})
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/'
 const check=spawn(process.execPath,['browser-check.mjs',...process.argv.slice(2)],{
   stdio:'inherit',env:{...process.env,LENS_URL:url}
 })
 check.on('exit',code=>{server.close();process.exitCode=code??1})
})
