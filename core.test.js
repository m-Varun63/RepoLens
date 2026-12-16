const {test}=require('node:test'),assert=require('node:assert/strict'),L=require('./core')
test('URL validation',()=>{
 assert.equal(L.repo('https://github.com/a/b.git/'),'a/b')
 assert.throws(()=>L.repo('https://other.com/a/b'))
})
test('relative imports, index, deduplication and cycles',()=>{
 const g=L.graph({'src/main.ts':"import '../lib'; require('../lib'); import 'react'",'lib/index.ts':"export * from '../src/main.js'",'dist/out.js':''})
 assert.equal(g.length,2)
 for(const n of g){assert.equal(n.parents.length,1);assert.deepEqual(n.parents,n.uses)}
})
test('dynamic import and isolated files',()=>{
 const g=L.graph({'a.js':"import('./b')",'b.jsx':'','x.js':"// import './b'"})
 assert.deepEqual(g[0].uses,['b.jsx'])
 assert.deepEqual(g.find(n=>n.path==='x.js').uses,[])
})
