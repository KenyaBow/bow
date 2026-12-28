(function(){
  function closeNav(){ document.body.classList.remove('rp-nav-open'); }
  document.querySelectorAll('[data-rp-menu]').forEach(function(btn){
    btn.addEventListener('click',function(e){e.stopPropagation();document.body.classList.toggle('rp-nav-open');});
  });
  document.querySelectorAll('[data-rp-close]').forEach(function(el){el.addEventListener('click',closeNav);});
  document.addEventListener('click',function(e){
    if(document.body.classList.contains('rp-nav-open') && !e.target.closest('.rp-sidebar') && !e.target.closest('[data-rp-menu]')) closeNav();
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeNav();});
  document.querySelectorAll('.rp-sidebar a').forEach(function(a){a.addEventListener('click',function(){closeNav();});});
})();
