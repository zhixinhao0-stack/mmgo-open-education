(()=>{
 if(window.__FLASH_CUSTOMER_CONTROLS__)return;window.__FLASH_CUSTOMER_CONTROLS__=true;
 let eco=true;try{if(localStorage.getItem('flash.lite.version')!=='14'){localStorage.setItem('flash.eco','on');localStorage.setItem('flash.lite.version','14');}eco=localStorage.getItem('flash.eco')!=='off';}catch{}
 function apply(){window.__FLASH_ECO__=eco;document.documentElement.classList.toggle('flash-eco',eco);}
 apply();
 function mount(){
  if(document.getElementById('classroom-tools'))return;
  const nav=document.createElement('nav');nav.id='classroom-tools';nav.setAttribute('aria-label','课堂快捷工具');
  const home=document.createElement('a');home.href='/';home.textContent='首页';nav.append(home);
  const build=document.createElement('a');build.href='/build';build.textContent='大转盘';nav.append(build);const photos=document.createElement("a");photos.href="/photos.html";photos.textContent="管理照片";nav.append(photos);
  const toggle=document.createElement('button');toggle.type='button';
  const label=()=>{toggle.textContent=eco?'流畅模式：开':'流畅模式：关';toggle.setAttribute('aria-pressed',String(eco));};
  label();toggle.onclick=()=>{if(document.querySelector('.ritual-wheel--spinning,.ritual-wheel--countdown')){toggle.textContent='请在本次揭晓后切换';return;}eco=!eco;apply();label();try{localStorage.setItem('flash.eco',eco?'on':'off');}catch{}};nav.append(toggle);
  const full=document.createElement('button');full.type='button';full.textContent='全屏投影';full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{full.textContent='请按 F11 全屏';}};nav.append(full);
  document.body.append(nav);
 }
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount,{once:true}):mount();
})();
