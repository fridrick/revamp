const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root=path.resolve(__dirname,'..');
const pages=Object.keys(require('../pages.json').pages);
(async()=>{
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return;}
    res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  const failures=[];
  try {
    for(const protocol of ['file','http']) {
      const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
      await page.route(/^https:\/\//,route=>route.abort());
      page.on('pageerror',e=>failures.push(page.url()+' '+e.message));
      for(const file of pages) {
        const url=protocol==='file'?pathToFileURL(path.join(root,file)).href:'http://127.0.0.1:'+server.address().port+'/'+file;
        await page.goto(url);
        const errors=await page.evaluate(()=>{
          const errors=[];
          for (const sel of ['main h1','main .fx-hero','.fx-bg','link[rel=canonical]','script[type="application/ld+json"]','body > header','body > footer']) if(document.querySelectorAll(sel).length!==1)errors.push(sel);
          JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
          if(document.documentElement.scrollWidth>innerWidth+1)errors.push('page overflow');
          const toggle=document.querySelector('#navToggle');
          toggle.click();
          if(toggle.getAttribute('aria-expanded')!=='true')errors.push('mobile navigation');
          const item=document.querySelector('.nav-trigger'); item.click();
          if(item.getAttribute('aria-expanded')!=='true')errors.push('submenu');
          if(document.querySelector('.workflow-node--two')){
            document.querySelector('.workflow-node--two').click();
            if(document.querySelector('#stage-current').textContent!=='02')errors.push('Trust Center selector');
          }
          return errors;
        });
        if(errors.length) failures.push(file+': '+errors.join(', '));
      }
      await page.close();
    }
  } finally {await browser.close();server.close();}
  console.log(pages.length+' pages on file and HTTP. '+failures.length+' failures.');
  if(failures.length){console.log(failures.join('\n'));process.exitCode=1;}
})().catch(e=>{console.error(e);process.exit(1);});
