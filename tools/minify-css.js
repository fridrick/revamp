const fs = require('node:fs');
const path = require('node:path');
const css = require(process.env.LIGHTNINGCSS_MODULE || 'lightningcss');
const root = path.join(__dirname,'..','assets');
const {code}=css.transform({filename:'site.css',code:fs.readFileSync(path.join(root,'site.css')),minify:true});
fs.writeFileSync(path.join(root,'site.min.css'),code);
