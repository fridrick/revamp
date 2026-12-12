const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(pathToFileURL(path.join(root,'resources.html')).href);
  const filter=page.getByRole('button',{name:'Leadership',exact:true});
  await filter.click();
  const panel=page.locator('#downloads details:visible').first();
  await panel.locator('summary').click();
  const form=panel.locator('form');
  await form.locator('button').click();
  assert.equal(await form.evaluate(f=>f.checkValidity()),false);
  for(const [name,value] of Object.entries({name:'Test Reader',company:'Example',email:'reader@example.com'})) await form.locator('[name='+name+']').fill(value);
  await form.locator('select').selectOption({label:'Finance'});
  await form.locator('[name=consent]').check();
  const submit=form.locator('button');
  const result=form.locator('.download-result');
  await submit.click();assert.equal(await result.isVisible(),false);
  assert.match(await form.locator('[role=status]').innerText(),/awaiting connection/);
  await page.evaluate(()=>{window.FCT_CONFIG.formEndpoint='https://example.test/mock';});
  for(const code of [503,200]){
   await page.route('https://example.test/mock',route=>route.fulfill({status:code,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{}'}));
   await submit.click();
   await page.waitForFunction(()=>!document.querySelector('details[open] form button').disabled);
   assert.equal(await result.isVisible(),code===200);
   await page.unroute('https://example.test/mock');
  }
  await page.goto(pathToFileURL(path.join(root,'calculator.html')).href);
  await page.locator('#exposure-currency').selectOption('INR');
  assert.match(await page.locator('#exposure-context').innerText(),/INR/);
  console.log('Passed topic filter, required fields, disconnected delivery, server rejection, confirmed delivery and currency switch.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
