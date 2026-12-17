// Publish only these static assets, keeping local reports and fixtures private.
import {copyFileSync,mkdirSync,readdirSync} from 'node:fs'
const assets=['index.html','core.js','app.js','dashboard.js','explorer.js','reports.js']
mkdirSync('dist',{recursive:true})
if(readdirSync('dist').some(name=>!assets.includes(name)))throw Error('Unexpected files in dist. Review before publishing.')
for(const name of assets)copyFileSync(name,'dist/'+name)
console.log('Static site ready in dist/')
