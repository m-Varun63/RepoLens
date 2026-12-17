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
test('folder map preserves individual edges and isolated root files',()=>{
 const nodes=L.graph({'main.ts':'','src/a.ts':"import './b';import './lib/c'",'src/b.ts':"import './lib/c'",'src/lib/c.ts':''})
 const groups=L.architecture(nodes)
 assert.equal(groups.length,3)
 assert.equal(groups[0].routes.get('src/lib').length,2)
 assert.deepEqual(groups[0].routes.get('src'),[{path:'src/a.ts',target:'src/b.ts'}])
 assert.equal(groups.find(g=>g.name==='(root)').routes.size,0)
})
test('health counts each flagged file once even when issues overlap',()=>{
 const g=L.graph({'a.js':"import './b';import './lost'",'b.js':"import './a'",'ok.ts':''})
 assert.deepEqual(L.health(g),{clean:1,score:33})
 assert.equal(L.health(L.graph({'ok.js':''})).score,100)
 assert.equal(L.health([]).score,null)
})
test('README escapes markup, reports issues and excludes source text',()=>{
 const g=L.graph({'a.js':"import './b';import './missing'; // private note",'b.ts':''})
 const md=L.readme('<img> [demo]',g)
 assert.ok(md.includes('&lt;img&gt;')&&md.includes('50/100')&&md.includes('./missing'))
 assert.ok(md.includes('a.js imports b.ts')&&!md.includes('private note'))
})
test('import boundaries include exactly 1,000 files, 2 MB per file and 50 MB total',()=>{
 const entries=Array.from({length:1000},(_,i)=>({path:i+'.ts',size:i<25?2000000:0}))
 L.validate(entries)
 assert.throws(()=>L.validate([]),/No supported/)
 assert.throws(()=>L.validate([...entries,entries[0]]),/1,000/)
 assert.throws(()=>L.validate([{path:'big.js',size:2000001}]),/big.js exceeds/)
 entries[999].size++
 assert.throws(()=>L.validate(entries),/50 MB/)
})
test('large imports bound simultaneous reads and report progress',async()=>{
 let active=0,peak=0,completed=0
 const files=await L.collect(Array.from({length:1000},(_,i)=>({path:i+'.js',size:1})),async()=>{
   peak=Math.max(++active,peak)
   await Promise.resolve()
   active--
   return 'x'
 },done=>completed=done)
 assert.equal(Object.keys(files).length,1000)
 assert.equal(completed,1000)
 assert.equal(peak,6)
})
test('tour takes a shortest directed route and stops at cycles',()=>{
 const g=L.graph({'a.js':"import './b';import './c'",'b.js':"import './d'",'c.js':"import './e'",'d.js':"import './e'",'e.js':"import './a'",'z.js':''})
 const r=L.routes(g,'a.js')
 assert.deepEqual(r.chain('e.js'),['a.js','c.js','e.js'])
 assert.equal(r.destinations.length,4)
 assert.deepEqual(r.chain('z.js'),[])
 assert.deepEqual(L.routes(g,'z.js').destinations,[])
})
test('reviews group cycles and identify missing paths and dependents',()=>{
 const g=L.graph({'a.js':"import './b';import './lost'",'b.js':"import './a'"})
 const items=L.recommendations(g,L.analyze(g))
 assert.equal(items.length,3)
 assert.ok(items.some(x=>x.text.includes('./lost')))
 assert.ok(items.every(x=>!x.text.includes('undefined')))
 const isolated=L.graph({'single.js':''})
 assert.deepEqual(L.recommendations(isolated,L.analyze(isolated)),[])
})
test('comparisons keep metadata only and distinguish paths from source edits',()=>{
 const snap=files=>{const g=L.graph(files);return L.snapshot('demo',g,L.analyze(g))}
 const before=snap({'a.js':'// private-text','b.js':''})
 const after=snap({'a.js':"import './c'",'c.js':''})
 const diff=L.compare(before,after)
 assert.deepEqual(diff.added,['c.js'])
 assert.deepEqual(diff.removed,['b.js'])
 assert.deepEqual(diff.rows[1],['Local imports',0,1,1])
 assert.ok(!JSON.stringify(before).includes('private-text'))
})
test('suggest shared modules without a detected direct test importer',()=>{
 const g=L.graph({'main.ts':"import './one';import './two'",'one.ts':'','two.ts':'','tests/check.ts':"import '../one'"})
 assert.deepEqual(L.opportunities(g),[{path:'two.ts',example:'main.ts'}])
})
test('Python packages, aliases, parent paths and multiline imports',()=>{
 const g=L.graph({'main.py':"import os, pkg.api as api\nfrom pkg import helper\nfrom pkg.api import run",
 'src/pkg/api.py':"from . import (\n helper as h, # note\n missing,\n)\nfrom .sub.worker import work",
 'src/pkg/sub/worker.py':'from .. import helper','src/pkg/helper.py':'','src/pkg/__init__.py':''})
 const node=p=>g.find(n=>n.path===p)
 assert.deepEqual(node('main.py').uses,['src/pkg/api.py','src/pkg/helper.py'])
 assert.deepEqual(node('src/pkg/api.py').missing,['from . import missing'])
 assert.deepEqual(node('src/pkg/sub/worker.py').uses,['src/pkg/helper.py'])
 assert.deepEqual(node('main.py').missing,[])
})
test('mixed imports stay separate and ignore Python docstrings, environments and tests',()=>{
 const g=L.graph({'a.py':'"""\nimport fake\n"""\n# import fake\nimport b','b.py':'import a','fake.py':'',
 'test_a.py':'import a','b_test.py':'import b','a.js':"import './b'",'b.ts':'','.venv/lib/foo.py':'','venv/x.py':''})
 assert.equal(g.length,7)
 assert.deepEqual(g.find(n=>n.path==='a.py').uses,['b.py'])
 assert.deepEqual(g.find(n=>n.path==='a.js').uses,['b.ts'])
 assert.deepEqual(L.analyze(g).get('a.py').cycle,['a.py','b.py'])
 assert.deepEqual(L.opportunities(g).map(n=>n.path),['b.ts'])
})
test('Java package, static and wildcard resolution ignores unused types and comments',()=>{
 const g=L.graph({'app/Main.java':'package app; import math.*; import static lib.Tools.run; import java.util.List; class Main { Helper h; Sum s; String t="Unused"; /* Unused */ }',
 'app/Helper.java':'package app; class Helper {}','math/Sum.java':'package math; public class Sum {}','math/Unused.java':'package math; class Unused {}','lib/Tools.java':'package lib; class Tools {}','target/Skip.java':''})
 assert.equal(g.length,5)
 assert.deepEqual(g.find(n=>n.path==='app/Main.java').uses.sort(),['app/Helper.java','lib/Tools.java','math/Sum.java'])
})
test('Java imports, duplicate modules, test naming and mixed languages',()=>{
 const g=L.graph({'Main.java':'import lib.Foo; import lib.Dup; class Main {Foo f;}','Foo.java':'package lib; class Foo {}','FooTest.java':'import lib.Foo; class FooTest {}','a/Dup.java':'package lib;','b/Dup.java':'package lib;','Foo.py':'','main.ts':''})
 assert.deepEqual(g.find(n=>n.path==='Main.java').uses,['Foo.java'])
 assert.deepEqual(L.opportunities(g),[])
})
test('complexity counts reciprocal links once and separates indirect impact',()=>{
 const g=L.graph({'a.js':"import './b'",'b.js':"import './a'",'c.js':"import './a'"})
 assert.deepEqual(L.complexity(g,L.analyze(g)).find(n=>n.path==='b.js'),{path:'b.js',incoming:1,outgoing:1,neighbors:1,affected:2,cycle:true})
})
test('Java IT suffix is case-sensitive for production files such as Audit.java',()=>{
 const g=L.graph({'Audit.java':'class Audit { Event event; }','Event.java':'class Event {}'})
 assert.deepEqual(L.opportunities(g),[{path:'Event.java',example:'Audit.java'}])
})
