const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const root=path.resolve(__dirname,'../assets/downloads');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try {
  const page=await browser.newPage();
  for(const file of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){
   await page.goto(pathToFileURL(path.join(root,file)).href);
   await page.pdf({path:path.join(root,file.replace(/\.html$/,'.pdf')),preferCSSPageSize:true,printBackground:true});
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
