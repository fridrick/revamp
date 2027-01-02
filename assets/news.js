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
  function thumb(p,cls,base){
    var v=el('div',cls+(p.image?' has-img':''));v.style.setProperty('--a',col(p));
    if(p.image){var im=el('img');im.src=/^https?:/.test(p.image)?p.image:(base==='en/'?'':'../')+p.image;im.alt='';im.loading='lazy';im.decoding='async';v.appendChild(im);}
    else v.setAttribute('aria-hidden','true');
    return v;
  }
  function mrow(p,base,withSum){
    var a=el('a','mo-row');a.href=base+p.slug+'.html';a.style.setProperty('--a',col(p));
    a.appendChild(thumb(p,'mo-th',base));
    var t=el('div','mo-tx');t.appendChild(el('span','mo-cat',p.category));t.appendChild(el('h3',null,p.title));
    if(withSum)t.appendChild(el('p','mo-sum',p.summary));
    t.appendChild(meta(p,false));a.appendChild(t);return a;
  }
  /* Newsletter issues whose date has been reached, newest first. */
  var NL=(D.newsletters||[]).filter(function(n){return Date.parse(n.published)<=now;})
    .sort(function(a,b){return Date.parse(b.published)-Date.parse(a.published);});
  function nfeat(n){
    var g=el('div','nf-grid');g.style.setProperty('--a','#0a6b1c');
    var c=el('a','nf-cover');c.href=n.pdf;c.target='_blank';c.rel='noopener';
    c.setAttribute('aria-label','Open '+n.title+' as a PDF (opens in a new tab)');
    if(n.image){var im=el('img');im.src=n.image;im.alt='';im.loading='lazy';im.decoding='async';c.appendChild(im);}
    c.appendChild(el('span','nf-badge','Issue '+('0'+n.no).slice(-2)));
    var b=el('div','nf-body');
    b.appendChild(el('span','mo-cat','The Trust Brief \u00B7 Monthly newsletter'));
    var h=el('h3'),ha=el('a',null,n.title);ha.href=n.pdf;ha.target='_blank';ha.rel='noopener';h.appendChild(ha);b.appendChild(h);
    b.appendChild(el('p','mo-sum',n.summary));
    var m=el('p','ni-meta'),t=el('time',null,fmt(n.published,false));t.setAttribute('datetime',n.published);m.appendChild(t);m.appendChild(document.createTextNode(' \u00B7 PDF'));b.appendChild(m);
    var act=el('p','nf-act'),r=el('a','nf-b nf-b--p','Read the issue');r.href=n.pdf;r.target='_blank';r.rel='noopener';
    var d=el('a','nf-b','Download PDF');d.href=n.pdf;d.setAttribute('download','');
    var s=el('a','nf-b','Subscribe by email');s.href='#subscribe';
    act.appendChild(r);act.appendChild(d);act.appendChild(s);b.appendChild(act);
    var kws=(n.keywords||'').split(',').map(function(x){return x.trim();}).filter(function(x){return x&&!/fridrick|trust brief/i.test(x);}).slice(0,6);
    if(kws.length){
      var tw=el('div','nf-topics');tw.appendChild(el('h4','nf-h','Topics in this issue'));
      var ul=el('ul','nf-chips');kws.forEach(function(k){ul.appendChild(el('li',null,k));});tw.appendChild(ul);b.appendChild(tw);
    }
    b.appendChild(el('p','nf-fmt','Monthly \u00B7 one short issue \u00B7 for founders, CTOs, CFOs and first-time CISOs'));
    var cards=el('div','nf-cards');
    [['01','What it covers',['Security review and questionnaire delays in enterprise deals','Who should own each cyber risk, and what a good answer looks like','Regulation dates that affect buyers, such as DPDP and the EU AI Act']],
     ['02','Why leaders read it',['Turns cyber risk into a business decision, not a technical report','A short read that a CEO, CFO or board member can act on','Points to the evidence a buyer or investor will ask for']],
     ['03','For sales and buyers',['Sales: fewer stalled deals and faster answers to security questions','Buyers: what to ask a vendor and what good evidence looks like']]].forEach(function(s){
      var cd=el('div','nf-card');cd.appendChild(el('span','nf-no',s[0]));cd.appendChild(el('h4','nf-ch',s[1]));
      var fl=el('ul','nf-facts');s[2].forEach(function(x){fl.appendChild(el('li',null,x));});cd.appendChild(fl);cards.appendChild(cd);
    });
    g.appendChild(c);g.appendChild(b);
    var wrap=el('div','nf-wrap');wrap.appendChild(g);wrap.appendChild(cards);return wrap;
  }
  function mosaic(list,base){
    var w=el('section','ni-mos');w.setAttribute('aria-labelledby',NL.length?'niTabA':'niFeat');
    var tabs=null,panA=null,panN=null;
    if(NL.length){
      tabs=el('div','ni-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Latest from FCT');
      var tA=el('button','ni-tab','Latest articles'),tN=el('button','ni-tab','Latest newsletter');
      tA.type=tN.type='button';tA.id='niTabA';tN.id='niTabN';
      tA.setAttribute('role','tab');tN.setAttribute('role','tab');
      tA.setAttribute('aria-controls','niPanA');tN.setAttribute('aria-controls','niPanN');
      if(Date.now()-Date.parse(NL[0].published)<=45*864e5){tN.appendChild(document.createTextNode(' '));tN.appendChild(el('span','ni-new','New'));}
      tabs.appendChild(tA);tabs.appendChild(tN);w.appendChild(tabs);
      var pick=function(n,focus){
        var a=n===0;
        tA.setAttribute('aria-selected',a?'true':'false');tN.setAttribute('aria-selected',a?'false':'true');
        tA.tabIndex=a?0:-1;tN.tabIndex=a?-1:0;panA.hidden=!a;panN.hidden=a;
        if(focus)(a?tA:tN).focus();
      };
      tA.addEventListener('click',function(){pick(0);});tN.addEventListener('click',function(){pick(1);});
      tabs.addEventListener('keydown',function(e){
        var k=e.key;if(k==='ArrowRight'||k==='ArrowLeft'||k==='Home'||k==='End'){e.preventDefault();pick(k==='Home'?0:k==='End'?1:(tA.getAttribute('aria-selected')==='true'?1:0),true);}
      });
      w._pick=pick;
    }else{
      w.appendChild(el('h2','ni-label','Latest articles')).id='niFeat';
    }
    var g=el('div','mo-grid'),big=list[0];
    var b=el('a','mo-big');b.href=base+big.slug+'.html';b.style.setProperty('--a',col(big));
    b.appendChild(thumb(big,'mo-bimg',base));b.appendChild(el('span','mo-cat',big.category));
    b.appendChild(el('h3',null,big.title));b.appendChild(el('p','mo-sum',big.summary));b.appendChild(meta(big,false));
    g.appendChild(b);
    var mid=el('div','mo-mid');list.slice(1,3).forEach(function(p){mid.appendChild(mrow(p,base,true));});g.appendChild(mid);
    var sm=el('div','mo-small');list.slice(3,6).forEach(function(p){sm.appendChild(mrow(p,base,false));});g.appendChild(sm);
    if(NL.length){
      panA=el('div','ni-pan');panA.id='niPanA';panA.setAttribute('role','tabpanel');panA.setAttribute('aria-labelledby','niTabA');panA.appendChild(g);
      panN=el('div','ni-pan');panN.id='niPanN';panN.setAttribute('role','tabpanel');panN.setAttribute('aria-labelledby','niTabN');panN.appendChild(nfeat(NL[0]));
      w.appendChild(panA);w.appendChild(panN);w._pick(0);
    }else w.appendChild(g);
    return w;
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
      if(lab){lab.textContent=filtering?(list.length+(list.length===1?' article':' articles')+(term?' for \u201C'+q.value.trim()+'\u201D':' in '+cat)):(list.length>=6?'More articles ('+(list.length-6)+')':'All articles ('+list.length+')');}
      if(!list.length){grid.appendChild(el('p','ni-empty',(posts.length?'No articles match. Clear the search or choose another topic.':'New articles are coming soon.')));more.hidden=true;return;}
      var rest=list;
      if(!filtering&&list.length>=6){latestBox.appendChild(mosaic(list,base));rest=list.slice(6);}else if(!filtering){latestBox.appendChild(card(list[0],base,true));rest=list.slice(1);}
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
    if(feat.length&&feat.length<5){posts.slice(6).forEach(function(p){if(feat.length<5&&feat.indexOf(p)<0)feat.push(p);});}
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


/* Topic hubs: build the topic rail and show one reading path at a time (without JavaScript every path stays visible). */
(function(){
  var box=document.getElementById('topics');if(!box)return;
  var hubs=[].slice.call(box.querySelectorAll('.nx-hub')),rail=document.getElementById('nxRail');
  if(hubs.length<2||!rail)return;
  rail.setAttribute('role','tablist');rail.setAttribute('aria-label','Topics');
  var btns=hubs.map(function(h,i){
    var b=document.createElement('button');b.type='button';b.className='nx-rb';b.setAttribute('role','tab');
    b.id='nxTab'+(i+1);b.setAttribute('aria-controls',h.id);
    b.innerHTML='<span class="nx-rn" aria-hidden="true">'+h.getAttribute('data-num')+'</span><span class="nx-rx"><strong></strong><small>'+h.getAttribute('data-count')+' articles · '+h.getAttribute('data-mins')+' min</small></span>';
    b.querySelector('strong').textContent=h.getAttribute('data-hub');
    h.setAttribute('role','tabpanel');h.setAttribute('aria-labelledby',b.id);
    rail.appendChild(b);return b;
  });
  function show(n,focus){
    hubs.forEach(function(h,i){h.hidden=i!==n;btns[i].setAttribute('aria-selected',i===n?'true':'false');btns[i].tabIndex=i===n?0:-1;});
    if(focus)btns[n].focus();
  }
  btns.forEach(function(b,i){
    b.addEventListener('click',function(){show(i);});
    b.addEventListener('keydown',function(e){
      var k=e.key,n=-1;
      if(k==='ArrowDown'||k==='ArrowRight')n=(i+1)%btns.length;else if(k==='ArrowUp'||k==='ArrowLeft')n=(i+btns.length-1)%btns.length;
      else if(k==='Home')n=0;else if(k==='End')n=btns.length-1;
      if(n>-1){e.preventDefault();show(n,true);}
    });
  });
  box.classList.add('nx-js');show(0);
})();

/* Newsletter archive: an issue dated in the future stays hidden until its publish date. */
(function(){
  var box=document.querySelector('.nl-issues');if(!box)return;
  var now=Date.now(),vis=0;
  [].forEach.call(box.querySelectorAll('.nl-card'),function(a){if(Date.parse(a.getAttribute('data-pub'))>now)a.hidden=true;else{if(!vis)a.classList.add('is-lead');vis++;}});
  if(!vis&&!box.querySelector('.nl-empty')){var p=document.createElement('p');p.className='nl-empty';p.textContent='The first issue is on its way. Subscribe below and you will be told when it is published.';box.appendChild(p);return;}
  /* Search by title, topic or date, filter by month, and load older issues 3 at a time. */
  var cards=[].filter.call(box.querySelectorAll('.nl-card'),function(a){return !a.hidden;}),PAGE=3,shown=PAGE;
  var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function ym(a){var d=new Date(Date.parse(a.getAttribute('data-pub')));return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);}
  var bar=document.createElement('div');bar.className='nl-tools';
  var lab=document.createElement('label');lab.className='nl-sr';lab.setAttribute('for','nlQ');lab.textContent='Search past issues';
  var q=document.createElement('input');q.type='search';q.id='nlQ';q.placeholder='Search past issues by title, topic or month';q.autocomplete='off';
  var sl=document.createElement('select');sl.id='nlM';sl.setAttribute('aria-label','Filter by month');
  var o0=document.createElement('option');o0.value='';o0.textContent='All dates';sl.appendChild(o0);
  var seen={};cards.forEach(function(a){var k=ym(a);if(seen[k])return;seen[k]=1;var o=document.createElement('option');o.value=k;o.textContent=MN[+k.slice(5)-1]+' '+k.slice(0,4);sl.appendChild(o);});
  var cnt=document.createElement('p');cnt.className='nl-count';cnt.setAttribute('role','status');cnt.setAttribute('aria-live','polite');
  var more=document.createElement('button');more.type='button';more.className='nl-more';more.textContent='Load more issues';
  bar.appendChild(lab);bar.appendChild(q);bar.appendChild(sl);
  var h=box.querySelector('.nl-h');(h?h.after(bar):box.prepend(bar));bar.after(cnt);box.appendChild(more);
  var none=document.createElement('p');none.className='nl-empty';none.hidden=true;none.textContent='No issues match your search. Try a different word or choose All dates.';box.insertBefore(none,more);
  function apply(reset){
    if(reset)shown=PAGE;
    var t=q.value.trim().toLowerCase(),m=sl.value,hit=cards.filter(function(a){
      var d=new Date(Date.parse(a.getAttribute('data-pub')));
      var txt=(a.textContent+' '+MN[d.getMonth()]+' '+d.getFullYear()).toLowerCase();
      return (!m||ym(a)===m)&&(!t||t.split(/\s+/).every(function(w){return txt.indexOf(w)>-1;}));
    });
    cards.forEach(function(a){a.hidden=hit.indexOf(a)<0||hit.indexOf(a)>=shown;});
    none.hidden=hit.length>0;more.hidden=hit.length<=shown;
    cnt.textContent=hit.length?'Showing '+Math.min(shown,hit.length)+' of '+hit.length+(hit.length===1?' issue':' issues'):'';
  }
  q.addEventListener('input',function(){apply(true);});sl.addEventListener('change',function(){apply(true);});
  more.addEventListener('click',function(){shown+=PAGE;apply(false);});
  apply(true);
})();
