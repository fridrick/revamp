
(function(){
  var list=document.getElementById('tbChecks');if(!list)return;
  var boxes=[].slice.call(list.querySelectorAll('input')),out=document.getElementById('tbScore'),
      bands=[].slice.call(document.querySelectorAll('#tbBands [data-band]')),reset=document.getElementById('tbReset');
  function update(){
    var n=boxes.filter(function(b){return b.checked;}).length;out.textContent=n;
    var k=n>=8?2:(n>=5?1:0);
    bands.forEach(function(d,i){d.classList.toggle('on',n>0&&i===k);});
  }
  boxes.forEach(function(b){b.addEventListener('change',update);});
  if(reset)reset.addEventListener('click',function(){boxes.forEach(function(b){b.checked=false;});update();});
  update();
})();

