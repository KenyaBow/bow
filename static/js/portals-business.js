(function(){
  const menu=document.querySelector('.pt-menu-toggle'), nav=document.querySelector('.pt-nav');
  if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');}));}

  // Every package has a published development floor and ceiling. The full
  // package starts at the ceiling; each removed pair reduces the estimate by KES 2,000.
  const plans={
    basic:{min:15000,max:25000,label:'Basic'},
    vip:{min:45000,max:55000,label:'VIP'},
    vvip:{min:85000,max:95000,label:'VVIP'}
  };
  const annual=9000, depositRate=.5, bundleStep=2000;
  const fmt=n=>'KES '+Math.round(n).toLocaleString('en-KE');
  const bundlesByPlan={
    basic:{
      admissions:['Admissions upgrade','Guided application forms + applicant tracking'],
      communication:['Parent communication upgrade','Broadcast notices + message history'],
      academic_reports:['Enhanced academic reporting','Printable progress reports + report exports'],
      staff_operations:['Staff administration upgrade','Detailed staff directory + access review reports'],
      school_services:['School presentation upgrade','Event calendar + photo gallery']
    },
    vip:{
      admissions:['Admissions workflow','Applicant documents + review stages'],
      communication:['Family engagement','Parent contacts + broadcast notices'],
      academic_reports:['Management reporting','Analytics + department summaries'],
      staff_operations:['Staff operations','Staff directory + attendance tools'],
      school_services:['Department services','Library register + transport allocation']
    },
    vvip:{
      admissions:['Admissions & reception','Applicant processing + visitor management'],
      communication:['Collaboration tools','Groups + moderated discussions'],
      academic_reports:['Examination suite','Exam management + question bank'],
      staff_operations:['Workforce operations','Staff assignments + oversight tools'],
      school_services:['Digital learning','E-learning spaces + learning materials']
    }
  };
  const planInputs=[...document.querySelectorAll('input[name="pt-plan"]')];
  const addons=[...document.querySelectorAll('.pt-addons input[type="checkbox"][data-bundle]')];
  function update(){
    if(!planInputs.length)return;
    const planKey=planInputs.find(x=>x.checked)?.value||'basic';
    const plan=plans[planKey]||plans.basic;
    const planBundles=bundlesByPlan[planKey]||bundlesByPlan.basic;
    const activeAddons=addons.filter(input=>Object.prototype.hasOwnProperty.call(planBundles,input.dataset.bundle));
    addons.forEach(input=>{
      const bundle=planBundles[input.dataset.bundle];
      const label=input.closest('label');
      if(bundle&&label){
        const title=label.querySelector('.pt-bundle-title');
        const detail=label.querySelector('.pt-bundle-detail');
        if(title)title.textContent=bundle[0];
        if(detail)detail.textContent=bundle[1];
      }
    });
    // Five paired upgrades map exactly across each KES 10,000 bracket:
    // none selected = floor; all five selected = ceiling. Each selection adds KES 2,000.
    const selectedAddons=activeAddons.filter(x=>x.checked);
    const maxSteps=Math.floor((plan.max-plan.min)/bundleStep);
    const includedSteps=Math.min(maxSteps,selectedAddons.length);
    const build=Math.min(plan.max,plan.min+(includedSteps*bundleStep));
    const deposit=Math.round(build*depositRate), firstYear=build+annual;
    const onetime=document.getElementById('pt-onetime');
    const hosting=document.getElementById('pt-hosting');
    const depositEl=document.getElementById('pt-deposit');
    const total=document.getElementById('pt-total');
    if(onetime)onetime.textContent=fmt(build);
    if(hosting)hosting.textContent=fmt(annual);
    if(depositEl)depositEl.textContent=fmt(deposit);
    if(total)total.textContent=fmt(firstYear);
    const selected=selectedAddons.map(x=>{
      const label=x.closest('label');
      return label ? label.querySelector('span').innerText.replace(/\s+/g,' ').trim() : x.value;
    });
    const formPackage=document.getElementById('pt-form-package');
    const formConfiguration=document.getElementById('pt-form-configuration');
    const formService=document.getElementById('pt-form-service');
    const capNote=document.getElementById('pt-cap-note');
    const budget=document.getElementById('pt-form-budget');
    if(formPackage)formPackage.value=plan.label.toUpperCase();
    const removed=activeAddons.filter(x=>!x.checked).map(x=>x.closest('label')?.querySelector('span')?.innerText.replace(/\s+/g,' ').trim()||x.value);
    if(formConfiguration)formConfiguration.value=`${plan.label} development estimate ${fmt(build)} within the published ${fmt(plan.min)}–${fmt(plan.max)} bracket; each removed paired upgrade reduces the price by ${fmt(bundleStep)}; annual hosting and maintenance guide ${fmt(annual)} shown separately; first-year estimate ${fmt(firstYear)}; included paired scope upgrades: ${selected.length?selected.join('; '):'none beyond core'}; simplified / removed: ${removed.length?removed.join('; '):'none'}`;
    if(formService)formService.value='School website and management portal';
    if(budget)budget.value=`${fmt(plan.min)} – ${fmt(plan.max)}`;
    if(capNote)capNote.textContent=`${plan.label} development bracket: ${fmt(plan.min)}–${fmt(plan.max)}. All ${maxSteps} upgrades selected: ${fmt(plan.max)}. Each unchecked upgrade reduces the estimate by ${fmt(bundleStep)}; none selected: ${fmt(plan.min)}. Essential portal functions remain included; annual hosting is separate.`;
  }
  planInputs.forEach(input=>input.addEventListener('change',update));
  addons.forEach(input=>input.addEventListener('change',update));
  update();

  const quoteLink=document.getElementById('pt-quote-link');
  if(quoteLink)quoteLink.addEventListener('click',()=>{
    const form=document.getElementById('project-enquiry-form');
    if(form){setTimeout(()=>{const first=form.querySelector('input[name=full_name]');if(first)first.focus({preventScroll:true});},350);}
  });
  const formService=document.getElementById('pt-form-service');
  if(formService){
    const requested=new URLSearchParams(window.location.search).get('service');
    if(requested){const match=[...formService.options].find(o=>o.value.toLowerCase()===requested.toLowerCase()||o.text.toLowerCase()===requested.toLowerCase());if(match)formService.value=match.value;}
  }
  const year=document.getElementById('pt-year');if(year)year.textContent=new Date().getFullYear();
  const mapEl=document.getElementById('pt-kenya-map');
  if(mapEl&&window.L){
    const map=L.map(mapEl,{scrollWheelZoom:false,zoomControl:true}).setView([0.25,37.7],5.4);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:18}).addTo(map);
    const pins=[['Nairobi',-1.2864,36.8172,'Digital services & education'],['Nakuru',-0.3031,36.0800,'School and institution discovery'],['Kisumu',-0.0917,34.7680,'Regional services & discovery'],['Mombasa',-4.0435,39.6682,'Commerce and travel experiences'],['Eldoret',0.5143,35.2698,'Education and local discovery']];
    pins.forEach(p=>{const icon=L.divIcon({className:'',html:'<span class="pt-map-marker"></span>',iconSize:[13,13],iconAnchor:[6,6]});L.marker([p[1],p[2]],{icon}).addTo(map).bindPopup('<b>'+p[0]+'</b><br>'+p[3]);});
    setTimeout(()=>map.invalidateSize(),250);
  }else if(mapEl){mapEl.innerHTML='<div style="height:100%;display:grid;place-items:center;color:#d8c99e;font:12px monospace;text-align:center;padding:30px">KENYA · LOCATION-AWARE DIGITAL EXPERIENCES<br><br>Nairobi · Nakuru · Kisumu · Mombasa · Eldoret<br><small style="color:#aaa">Map tiles unavailable — sample locations remain listed.</small></div>';}
})();
