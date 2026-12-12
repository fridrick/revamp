const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const pages = Object.keys(require('../pages.json').pages);
let checked=0, errors=[];
for(const file of pages) {
  const html=fs.readFileSync(path.join(root,file),'utf8').replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi,'$1</script>');
  for(const [,raw] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if(/^(?:[\w+.-]+:|\/\/)/.test(raw)) continue;
    const [url,fragment]=raw.split('#');
    const target=url ? path.resolve(root,path.dirname(file),decodeURIComponent(url.split('?')[0])) : path.join(root,file);
    checked++;
    if(!fs.existsSync(target)) errors.push(file+' -> '+raw);
    else if(fragment && target.endsWith('.html') && !fs.readFileSync(target,'utf8').includes('id="'+decodeURIComponent(fragment)+'"')) errors.push(file+' -> '+raw);
  }
}
console.log(pages.length+' pages, '+checked+' local references, '+errors.length+' unresolved.');
if(errors.length){console.log(errors.join('\n'));process.exitCode=1;}
