const fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8').replace(/<script src="(core|dashboard|explorer|reports|app).js"><\/script>/g,(_,name)=>'<script>'+fs.readFileSync(name+'.js','utf8')+'</script>')
process.stdout.write(html.replace(/<\/html>\s*$/ ,`<script>
setTimeout(()=>{
 const check=ok=>{if(!ok)throw Error('Browser assertion failed')}
 check(document.querySelectorAll(".group").length===3)
 tabs[0].click()
 check(document.querySelectorAll('.diagram svg path').length===5)
 $('.lane:nth-child(3) button').click()
 check($('.focus button').textContent.includes('store.ts'))
 tabs[1].click()
 check($('pre').textContent.includes('Write tests'))
 tabs[2].click()
 check(decodeURIComponent($('article a').href).includes('src/store.ts'))
 $('#search').value='main';$('#search').dispatchEvent(new Event('input'))
 check(document.querySelectorAll('aside button').length===1)
 document.title='BROWSER PASS'
},0)
</script></html>`))
