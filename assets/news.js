(function(){
  'use strict';
  var D=window.FCT_NEWS; if(!D||!D.posts)return;
  var now=Date.now();
  var posts=D.posts.filter(function(p){return Date.parse(p.published)<=now;})
    .sort(function(a,b){return Date.parse(b.published)-Date.parse(a.published);});
  var COL=['#0f6f6f','#2f5d8a','#7a4e9c','#a0562b','#3d7a3a'];
  var cats=[];posts.forEach(function(p){if(cats.indexOf(p.category)<0)cats.push(p.category);});
  function col(p){return COL[cats.indexOf(p.category)%COL.length];}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function fmt(iso,time){
    var d=new Date(iso),o={day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'};
    var s=d.toLocaleDateString('en-IN',o);
    if(time)s+=', '+d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'})+' IST';
    return s;
  }
  function meta(p,time){var m=el('p','ni-meta');var t=el('time',null,fmt(p.published,time));t.setAttribute('datetime',p.published);m.appendChild(t);m.appendChild(document.createTextNode(' · '+p.read+' min read'));return m;}
  function card(p,base,big){
    var a=el('a','ni-art'+(big?' ni-latest':''));a.href=base+p.slug+'.html';a.style.setProperty('--a',col(p));
    var v=el("div","ni-vis"+(p.image?" has-img":""));
    if(p.image){var im=el("img");im.src=/^https?:/.test(p.image)?p.image:(base==="en/"?"":"../")+p.image;im.alt=p.title;im.loading=big?"eager":"lazy";im.decoding="async";v.appendChild(im);}
    else v.setAttribute("aria-hidden","true");
    v.appendChild(el("span",null,p.category));
    var b=el('div','ni-body');
    if(big)b.appendChild(el('span','ni-badge','Latest article'));
    b.appendChild(meta(p,big));
    b.appendChild(el(big?'h2':'h3',null,p.title));
    b.appendChild(el('p','ni-sum',p.summary));
    b.appendChild(el('span','ni-go','Read article'));
    a.appendChild(v);a.appendChild(b);return a;
  }
  var root=document.getElementById('niRoot');
  if(root){
    var base=root.getAttribute('data-base')||'en/';
    var latestBox=document.getElementById('niLatest'),grid=document.getElementById('niGrid'),
        chips=document.getElementById('niChips'),q=document.getElementById('niSearch'),
        more=document.getElementById('niMore'),top=document.getElementById('niTop'),topBox=document.getElementById('niTopBox');
    var cat='All',step=6,shown=step;
    function render(){
      var term=(q.value||'').toLowerCase().trim();
      var filtering=cat!=='All'||term;
      var list=posts.filter(function(p){
        return (cat==='All'||p.category===cat)&&(!term||(p.title+' '+p.summary+' '+p.category).toLowerCase().indexOf(term)>-1);
      });
      latestBox.textContent='';grid.textContent='';
      var lab=document.getElementById('niLabel');
      if(lab){lab.textContent=filtering?(list.length+(list.length===1?' article':' articles')+(term?' for \u201C'+q.value.trim()+'\u201D':' in '+cat)):'All articles ('+list.length+')';}
      if(!list.length){grid.appendChild(el('p','ni-empty',(posts.length?'No articles match. Clear the search or choose another topic.':'New articles are coming soon.')));more.hidden=true;return;}
      var rest=list;
      if(!filtering){latestBox.appendChild(card(list[0],base,true));rest=list.slice(1);}
      rest.slice(0,shown).forEach(function(p){grid.appendChild(card(p,base,false));});
      more.hidden=rest.length<=shown;
    }
    ['All'].concat(cats).forEach(function(c){
      var b=el('button','ni-chip',c);b.type='button';b.setAttribute('aria-pressed',c==='All'?'true':'false');
      b.addEventListener('click',function(){cat=c;shown=step;[].forEach.call(chips.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});render();});
      chips.appendChild(b);
    });
    q.addEventListener('input',function(){shown=step;render();});q.addEventListener('keydown',function(e){if(e.key==='Escape'&&q.value){q.value='';shown=step;render();}});
    more.addEventListener('click',function(){shown+=step;render();});
    var feat=posts.filter(function(p){return p.rank>0;}).sort(function(a,b){return a.rank-b.rank;}).slice(0,5);
    if(feat.length){
            document.getElementById('niTopMonth').textContent="Most read this month";
      feat.forEach(function(p){var li=el('li');var a=el('a',null,p.title);a.href=base+p.slug+'.html';li.appendChild(a);li.appendChild(el('small',null,p.category));top.appendChild(li);});
    } else topBox.hidden=true;
    render();
  }
  var rel=document.getElementById('niRel');
  if(rel){
    var self=document.body.getAttribute('data-slug');
    var others=posts.filter(function(p){return p.slug!==self;}).slice(0,3);
    var g=rel.querySelector('.ni-grid');
    others.forEach(function(p){g.appendChild(card(p,'',false));});
    if(!others.length)rel.hidden=true;
  }
})();
