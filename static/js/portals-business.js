(function(){
  const menu=document.querySelector('.pt-menu-toggle'), nav=document.querySelector('.pt-nav');
  if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');}));}
  const prices={basic:25000,vip:55000,vvip:95000}, annual=9000, depositRate=.5;
  const fmt=n=>'KES '+Math.round(n).toLocaleString('en-KE');
  const planInputs=[...document.querySelectorAll('input[name="pt-plan"]')], addons=[...document.querySelectorAll('.pt-addons input[type="checkbox"]')];
  function update(){
    if(!planInputs.length)return;
    const plan=planInputs.find(x=>x.checked)?.value||'basic';
    const extras=addons.filter(x=>x.checked).reduce((sum,x)=>sum+Number(x.dataset.cost||0),0);
    const build=prices[plan]+extras, dep=Math.ceil(build*depositRate), total=build+annual;
    document.getElementById('pt-onetime').textContent=fmt(build);
    document.getElementById('pt-hosting').textContent=fmt(annual);
    document.getElementById('pt-deposit').textContent=fmt(dep);
    document.getElementById('pt-total').textContent=fmt(total);
    const selected=addons.filter(x=>x.checked).map(x=>x.parentElement.querySelector('span').textContent.trim());
    const link=document.getElementById('pt-quote-link');
    const body=['Hello Toror Technology,','',`I would like to discuss a ${plan.toUpperCase()} school portal.`,`Development estimate: ${fmt(build)}`,`Annual hosting/maintenance guide: ${fmt(annual)}`,`First-year estimate: ${fmt(total)}`,`50% initial deposit guide: ${fmt(dep)}`,`Selected additions: ${selected.length?selected.join(', '):'None selected'}`,'','Please confirm the final scope, current rates and delivery terms.'].join('\n');
    link.href='mailto:tororinnovations@gmail.com?subject='+encodeURIComponent('School portal estimate — '+plan.toUpperCase())+'&body='+encodeURIComponent(body);
  }
  planInputs.forEach(x=>x.addEventListener('change',update));addons.forEach(x=>x.addEventListener('change',update));update();
  const year=document.getElementById('pt-year');if(year)year.textContent=new Date().getFullYear();
  const mapEl=document.getElementById('pt-kenya-map');
  if(mapEl&&window.L){
    const map=L.map(mapEl,{scrollWheelZoom:false,zoomControl:true}).setView([0.25,37.7],5.4);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:18}).addTo(map);
    const pins=[['Nairobi',-1.2864,36.8172,'Digital services & education'],['Nakuru',-0.3031,36.0800,'School and institution discovery'],['Kisumu',-0.0917,34.7680,'Regional services & discovery'],['Mombasa',-4.0435,39.6682,'Commerce and travel experiences'],['Eldoret',0.5143,35.2698,'Education and local discovery']];
    pins.forEach((p,i)=>{const icon=L.divIcon({className:'',html:'<span class="pt-map-marker"></span>',iconSize:[13,13],iconAnchor:[6,6]});L.marker([p[1],p[2]],{icon}).addTo(map).bindPopup('<b>'+p[0]+'</b><br>'+p[3]);});
    setTimeout(()=>map.invalidateSize(),250);
  }else if(mapEl){mapEl.innerHTML='<div style="height:100%;display:grid;place-items:center;color:#d8c99e;font:12px monospace;text-align:center;padding:30px">KENYA · LOCATION-AWARE DIGITAL EXPERIENCES<br><br>Nairobi · Nakuru · Kisumu · Mombasa · Eldoret<br><small style="color:#aaa">Map tiles unavailable — sample locations remain listed.</small></div>';}
})();
