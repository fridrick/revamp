
(function(){
 const header=document.querySelector('.site-header'), rail=document.createElement('nav');
 rail.id='section-rail';rail.setAttribute('aria-label','On this page');
 rail.innerHTML='<button class="rail-toggle" type="button" aria-label="Jump to section" aria-controls="rail-list" aria-expanded="false"><i></i><i></i><i></i></button><div class="rail-list" id="rail-list" inert></div>';
 document.body.append(rail);
 const toggle=rail.firstElementChild,list=rail.lastElementChild,reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let stops=[],observer,queued=false;
 function mark(row){
 if(!row||row.parentNode!==list)return;
 list.style.setProperty('--row-y',row.offsetTop+'px');
 list.style.setProperty('--row-h',row.offsetHeight+'px');
 }
 list.onpointermove=e=>mark(e.target.closest('button'));
 list.onfocusin=e=>mark(e.target.closest('button'));
 function open(value){list.inert=!value;rail.classList.toggle('expanded',value);
 if(value)requestAnimationFrame(()=>mark(list.querySelector('button[aria-current]')||list.querySelector('button')));toggle.setAttribute('aria-expanded',String(value))}
 function sync(){queued=false;
 const scroller=document.scrollingElement;
 const distance=scroller.scrollHeight-scroller.clientHeight;
 const progress=distance>0?Math.min(1,Math.max(0,scroller.scrollTop/distance)):0;
 toggle.style.setProperty('--rail-offset',(progress*16)+'px');
 let current=0;stops.forEach((el,i)=>{if(el.getBoundingClientRect().top<=header.offsetHeight+innerHeight*.25)current=i});Array.from(list.children).forEach((b,i)=>i===current?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'))}
 function queue(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 function build(){
 const page=document.querySelector('.page.is-active')||document.querySelector('main')||document.body;
 observer?.disconnect();open(false);list.replaceChildren();
 const headings=Array.from(page.querySelectorAll('h1,h2')).filter(h=>h.getClientRects().length);
 stops=[];headings.forEach(h=>{const section=h.closest('section')||h;if(stops.includes(section))return;stops.push(section);const btn=document.createElement('button');btn.type='button';btn.textContent=h.textContent.trim().replace(/\s+/g,' ');btn.onclick=()=>{open(false);section.tabIndex=-1;section.focus({preventScroll:true});window.scrollTo({top:scrollY+section.getBoundingClientRect().top-header.offsetHeight,behavior:reduce.matches?'instant':'smooth'})};list.append(btn)});
 if(!stops.length){stops=[page];const b=document.createElement('button');b.textContent='Page overview';b.onclick=()=>{open(false);window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})};list.append(b)}
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){observer.unobserve(e.target);if(!reduce.matches)e.target.animate([{opacity:.45,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.2,.7,.2,1)'})}}),{threshold:.12});headings.filter(h=>h.tagName==='H2'&&!h.closest('.reveal')).forEach(h=>observer.observe(h))}
 sync()}
 toggle.onclick=()=>{open(list.inert);if(!list.inert)list.firstElementChild?.focus()};
 rail.onpointerenter=e=>{if(e.pointerType==='mouse')open(true)};rail.onpointerleave=()=>{if(!rail.contains(document.activeElement))open(false)};
 rail.onfocusout=e=>{if(!rail.contains(e.relatedTarget))open(false)};
 document.addEventListener('pointerdown',e=>{if(!rail.contains(e.target))open(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.inert){open(false);toggle.focus()}});
 function resize(){document.documentElement.style.setProperty('--mast',header.offsetHeight+'px');queue()}
 const layoutObserver=new ResizeObserver(resize);layoutObserver.observe(header);layoutObserver.observe(document.body);window.addEventListener('scroll',queue,{passive:true});window.addEventListener('hashchange',()=>requestAnimationFrame(build));window.addEventListener('load',build);resize();build();
})();
