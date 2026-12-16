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
test('ignore inline comments, strings and object methods',()=>{
 const code = `const text = "require('./fake')"; // import './fake'
 object.require('./fake'); import /* webpack */ './real'`
 const g=L.graph({'a.js':code,'fake.js':'','real.ts':''})
 assert.deepEqual(g.find(n=>n.path==='a.js').uses,['real.ts'])
})
test('resolve TypeScript extensions and report missing imports',()=>{
 const g=L.graph({'a.ts':"import './x.mjs'; import './y.cjs'; import './lost'; import './lost'",'x.mts':'','y.cts':''})
 assert.deepEqual(g[0].uses,['x.mts','y.cts'])
 assert.deepEqual(g[0].missing,['./lost'])
})
test('transitive callers exclude the file itself and isolate cycle members',()=>{
 const g=L.graph({'a.js':"import './b'",'b.js':"import './c'",'c.js':"import './b'",'d.js':''})
 const info=L.analyze(g)
 assert.deepEqual(info.get('c.js').callers.sort(),['a.js','b.js'])
 assert.deepEqual(info.get('c.js').cycle,['b.js','c.js'])
 assert.deepEqual(info.get('a.js').cycle,[])
 assert.deepEqual(info.get('d.js').callers,[])
})
