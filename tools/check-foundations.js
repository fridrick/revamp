// Run with PLAYWRIGHT_MODULE and CHROME_PATH set for a local Chromium installation.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const baseline = process.argv.includes('--baseline');
const samples = ['index','revenue-trust-sprint','caos','industries/saas','podcast','trust-center'];
(async () => {
  const output = path.join(root,'qa','screenshots',baseline ? 'before' : 'after');
  fs.mkdirSync(output,{recursive:true});
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  try {
    for (const width of baseline ? [1440] : [390,768,1440]) {
      const page = await browser.newPage({viewport:{width,height:840},deviceScaleFactor:1});
      await page.route(/^https?:/,r=>r.abort());
      for (const name of samples) {
        await page.goto(pathToFileURL(path.join(root,name+'.html')).href);
        await page.addStyleTag({content:'html,body{scroll-behavior:auto!important}'});
        const stops = !baseline && width===1440 ? [0,.25,.5,.75,1,1,.75,.5,.25,0] : [0];
        for (const [i,fraction] of stops.entries()) {
          await page.evaluate(f => window.scrollTo(0,f*(document.documentElement.scrollHeight-innerHeight)),fraction);
          await page.waitForTimeout(baseline ? 100 : 650);
          if (!baseline) {
            const progress = await page.evaluate(()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--p')));
            if(Math.abs(progress-fraction)>.075) throw Error(name+' progress '+progress+' expected '+fraction);
          }
          await page.screenshot({type:'jpeg',quality:65,path:path.join(output,name.replace('/','-')+'-'+width+'-'+i+'.jpg')});
        }
      }
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
