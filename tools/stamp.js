// Regenerate shared navigation and search previews. Run with node tools/stamp.js.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file),'utf8').replace(/^\uFEFF/,'');
const {siteUrl,pages} = JSON.parse(read('pages.json'));
const escape = value => value.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
for (const [file,meta] of Object.entries(pages)) {
  const prefix = '../'.repeat(file.split('/').length-1);
  const shared = name => read('tools/templates/'+name+'.html').trim().replace(/href="([\w-][^":]*?\.html)(#[^"]*)?"/g,(_,url,hash='') =>
    'href="'+prefix+url+hash+'"'+(url===file && !hash?' aria-current="page"':''));
  const url = new URL(file==='index.html'?'':file,siteUrl).href;
  const image = new URL('assets/og/fct-default.webp',siteUrl).href;
  const graph=[
    {'@type':'Organization','@id':siteUrl+'#org',name:'FRIDRICK CYBER TECH',url:siteUrl,logo:siteUrl+'assets/image-1.png'},
    {'@type':'WebSite','@id':siteUrl+'#website',url:siteUrl,name:'FRIDRICK CYBER TECH',publisher:{'@id':siteUrl+'#org'}},
    {'@type':'WebPage','@id':url+'#page',url,name:meta.title,description:meta.description,isPartOf:{'@id':siteUrl+'#website'},inLanguage:'en-IN',about:meta.topic}
  ];
  if(file==='index.html'){
    graph[0].hasOfferCatalog={'@type':'OfferCatalog',name:'Cyber risk advisory',itemListElement:['revenue-trust-sprint','decision-defense','crq'].map(service=>({'@type':'Offer',itemOffered:{'@id':new URL(service+'.html#service',siteUrl).href}}))};
  }
  const attr=(key,name,value)=>'<meta '+key+'="'+name+'" content="'+escape(value)+'"/>';
  const tags=['<title>'+escape(meta.title)+'</title>',attr('name','description',meta.description),attr('name','robots',file==='404.html'?'noindex,follow':'index,follow,max-snippet:-1,max-image-preview:large'),'<link rel="canonical" href="'+url+'"/>'];
  tags.push('<link rel="manifest" href="'+prefix+'site.webmanifest">');
  tags.push('<noscript><style>main .reveal,main .caos-section{opacity:1;transform:none}form{display:none}</style></noscript>');
  for(const [key,value] of Object.entries({type:'website',site_name:'FRIDRICK CYBER TECH',locale:'en_IN',title:meta.title,description:meta.description,url,image,'image:width':'1200','image:height':'630','image:alt':'FRIDRICK CYBER TECH'})) tags.push(attr('property','og:'+key,value));
  for(const [key,value] of Object.entries({card:'summary_large_image',title:meta.title,description:meta.description,image})) tags.push(attr('name','twitter:'+key,value));
  tags.push('<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+'</script>');
  let html=read(file).replace(/<html lang="[^"]+"/,'<html lang="en-IN"')
    .replace(/<header\b[\s\S]*?<\/header>/,()=>shared('header')).replace(/<footer\b[\s\S]*?<\/footer>/,()=>shared('footer'))
    .replace(/<!-- fct-head -->[\s\S]*?<!-- end-fct-head -->\s*/,'')
    .replace(/<title>[\s\S]*?<\/title>\s*|<meta\b(?=[^>]*(?:name="description"|property="og:[^"]+"))[^>]*>\s*/g,'')
    .replace(/<\/head>/,'<!-- fct-head -->\n'+tags.join('\n')+'\n<link rel="stylesheet" href="'+prefix+'assets/fct-motion.css"/>\n<!-- end-fct-head -->\n</head>')
    .replace(/<div class="caos-scroll-bg">[\s\S]*?caos-scroll-orb--3"><\/div>\s*<\/div>/,'<div class="fx-bg" aria-hidden="true"></div>')
    .replace(/<script\b[^>]*src="[^"]*\/(?:scroll|reveal|fct-motion)\.js"[^>]*><\/script>\s*/g,'')
    .replace('</body>','<script src="'+prefix+'assets/fct-motion.js"></script>\n</body>')
    .replace(/(<main\b[\s\S]*?<section\b[^>]*?class=")([^"]*)"/,(_,start,classes)=>start+classes.replace(/\s+fx-hero\b/g,'')+' fx-hero"');
  if (!html.includes('assets/tokens.css')) html=html.replace(/<link\b[^>]*href="[^"]*assets\/site.css"[^>]*>/,'<link rel="stylesheet" href="'+prefix+'assets/tokens.css"/>\n$&');
  // Header image paths, like its navigation links, are relative to the current document.
  html=html.replace(/<(header|footer)\b[\s\S]*?<\/\1>/g,block=>block.replace(/src="assets\//g,'src="'+prefix+'assets/'));
  if(file==='404.html'){
    html=html.replace(/<script id="error-base">[\s\S]*?<\/script>\s*/,'');
    const basePath=new URL(siteUrl).pathname;
    const baseScript='<script id="error-base">if(location.protocol!=="file:"){const base=document.createElement("base");const prefix='+JSON.stringify(basePath)+';base.href=location.pathname.startsWith(prefix)?prefix:"/";document.head.prepend(base);}</script>';
    html=html.replace('<head>','<head>'+baseScript);
  }
  html=html.replace(/<script (?![^>]*\bdefer\b)([^>]*\bsrc="[^"]*"[^>]*)>/g,'<script defer $1>');
  if(file!=='decision-defense.html') html=html.replace(/<script[^>]*src="[^"]*risk-lines\.js"[^>]*><\/script>/g,'');
  if(!html.includes('class="decision-sequence')) html=html.replace(/<script[^>]*src="[^"]*decision-sequence\.js"[^>]*><\/script>/g,'');
  fs.writeFileSync(path.join(root,file),html);
}
require('node:child_process').execFileSync(process.env.PYTHON || 'python', [path.join(__dirname,'discovery.py')], {stdio:'inherit'});
