(async()=>{
let D;
try{const r=await fetch('data.json');if(!r.ok)throw new Error(r.status);D=await r.json()}
catch(e){if(window.FALLBACK_DATA){D=window.FALLBACK_DATA;console.warn('data.json недоступний (file://?), використано резервні дані')}else{document.querySelector('main').innerHTML='<p class="font-bold" role="alert">Не вдалося завантажити дані. Оновіть сторінку або спробуйте пізніше.</p>';return}}
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chip='inline-flex items-center gap-2 px-3 py-2 rounded-md border border-ink/50 dark:border-mint/50 cursor-pointer has-[:checked]:bg-ink has-[:checked]:text-mint dark:has-[:checked]:bg-amber dark:has-[:checked]:text-ink has-[:disabled]:opacity-40';

/* theme */
const root=document.documentElement;
function setTheme(t){root.classList.toggle('dark',t==='dark');try{localStorage.setItem('theme',t)}catch(e){}}
let saved=null;try{saved=localStorage.getItem('theme')}catch(e){}
setTheme(saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('#theme').onclick=()=>setTheme(root.classList.contains('dark')?'light':'dark');

/* router */
function route(){
  const h=(location.hash||'#home').slice(1); const id=['home','builder','menu','contact'].includes(h)?h:'home';
  $$('.view').forEach(v=>v.classList.toggle('on',v.id===id));
  $$('[data-nav]').forEach(a=>{const on=a.dataset.nav===id;a.classList.toggle('bg-ink',on);a.classList.toggle('text-mint',on);a.setAttribute('aria-current',on?'page':'false')});
  scrollTo(0,0);
}
addEventListener('hashchange',route);

/* home */
$('#facts').innerHTML=D.facts.map(f=>`<li class="border-t-4 border-amber pt-3 font-medium">${esc(f)}</li>`).join('');

/* builder */
function group(id,items,type,name){
  $('#g-'+id).innerHTML=items.map((x,i)=>`<label class="${chip}"><input class="sr-only" type="${type}" name="${name}" value="${i}" ${type==='radio'&&i===0?'checked':''}>${esc(x.n)}<span class="text-xs opacity-70">${x.p?'+'+x.p+' ₴':''}</span></label>`).join('');
}
group('base',D.bases,'radio','base');group('size',D.sizes,'radio','size');group('milk',D.milks,'radio','milk');
group('syrup',D.syrups,'checkbox','syrup');group('extra',D.extras,'checkbox','extra');
D.bases.forEach((b,i)=>{ if(b.p===undefined)return; });
$('#g-base').insertAdjacentHTML('beforeend','');
$$('#g-base label').forEach((l,i)=>l.querySelector('span').textContent=D.bases[i].p+' ₴');

const cart=[];
function state(){
  const f=new FormData($('#bform')), b=D.bases[+f.get('base')], s=D.sizes[+f.get('size')];
  const needMilk=b.m===1, m=needMilk?D.milks[+f.get('milk')]:null;
  const sy=f.getAll('syrup').map(i=>D.syrups[+i]), ex=f.getAll('extra').map(i=>D.extras[+i]);
  const raw=$('#qty').value.trim(); const qty=/^\d+$/.test(raw)?parseInt(raw,10):NaN;
  const valid=qty>=1&&qty<=10;
  const unit=b.p+s.p+(m?m.p:0)+sy.reduce((a,x)=>a+x.p,0)+ex.reduce((a,x)=>a+x.p,0);
  const parts=[b.n,s.n,m&&m.n,...sy.map(x=>x.n),...ex.map(x=>x.n)].filter(Boolean);
  return{needMilk,qty,valid,unit,parts,price:valid?unit*qty:unit};
}
function update(){
  const st=state();
  $$('#g-milk input').forEach(i=>i.disabled=!st.needMilk);
  $('#milk-note').classList.toggle('hidden',st.needMilk);
  $('#qty-err').textContent=st.valid?'':'Введіть ціле число від 1 до 10.';
  $('#sum').textContent=st.parts.join(', ')+(st.valid?' × '+st.qty:'');
  $('#price').textContent=st.price; $('#add').disabled=!st.valid; $('#add').classList.toggle('opacity-50',!st.valid);
}
function renderCart(){
  $('#cart').innerHTML=cart.length?cart.map((c,i)=>`<li class="flex justify-between gap-2"><span>${esc(c.parts.join(', '))} × ${c.qty}</span><span class="shrink-0">${c.price} ₴ <button type="button" data-rm="${i}" class="underline ml-1" aria-label="Видалити позицію">×</button></span></li>`).join(''):'<li>Поки порожньо. Додай свій перший напій.</li>';
  $('#total').textContent=cart.reduce((a,c)=>a+c.price,0);
}
$('#bform').addEventListener('input',update);
$('#bform').addEventListener('submit',e=>e.preventDefault());
$('#add').onclick=()=>{const st=state();if(!st.valid)return;cart.push({parts:st.parts,qty:st.qty,price:st.price});renderCart()};
$('#cart').onclick=e=>{const i=e.target.dataset.rm;if(i!==undefined){cart.splice(+i,1);renderCart()}};
update();renderCart();

/* menu */
let cat='Усі';
const cats=['Усі',...new Set(D.menu.map(m=>m.c))];
function renderMenu(){
  $('#cats').innerHTML=cats.map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="${c===cat}" class="px-3 py-2 rounded-md border border-ink/50 dark:border-mint/50 ${c===cat?'bg-ink text-mint dark:bg-amber dark:text-ink':''}">${esc(c)}</button>`).join('');
  const q=$('#q').value.trim().toLowerCase();
  const list=D.menu.filter(m=>(cat==='Усі'||m.c===cat)&&(m.n+m.d).toLowerCase().includes(q));
  $('#menu-state').textContent=list.length?'':'Нічого не знайдено. Зміни категорію або пошуковий запит.';
  $('#menu-list').innerHTML=list.map(m=>`<li class="rounded-lg border border-ink/40 dark:border-mint/40 p-4"><div class="flex justify-between gap-3"><h3 class="font-head font-bold">${esc(m.n)}</h3><span class="font-bold">${m.p} ₴</span></div><p class="mt-1 text-sm">${esc(m.d)}</p></li>`).join('');
}
$('#cats').onclick=e=>{if(e.target.dataset.c){cat=e.target.dataset.c;renderMenu()}};
$('#q').oninput=renderMenu;renderMenu();

/* contact form */
const phone=$('#phone');
phone.addEventListener('input',()=>{
  let d=phone.value.replace(/\D/g,'');if(d.startsWith('380'))d=d.slice(3);else if(d.startsWith('0'))d=d.slice(1);
  d=d.slice(0,9);let o='+380';
  if(d.length)o+=' ('+d.slice(0,2);if(d.length>=2)o+=')';if(d.length>2)o+=' '+d.slice(2,5);if(d.length>5)o+='-'+d.slice(5,7);if(d.length>7)o+='-'+d.slice(7,9);
  phone.value=d.length?o:'';
});
const rules=[
  ['name',v=>/^[A-Za-zА-Яа-яІіЇїЄєҐґ’' -]{2,40}$/.test(v),'Імʼя: 2–40 літер, без цифр.'],
  ['email',v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),'Введіть email у форматі name@example.com.'],
  ['phone',v=>/^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/.test(v),'Телефон: +380 (XX) XXX-XX-XX.'],
  ['msg',v=>v.length>=10&&v.length<=500,'Повідомлення: від 10 до 500 символів.']
];
$('#cform').addEventListener('submit',e=>{
  e.preventDefault();let ok=true;
  rules.forEach(([id,test,msg])=>{const el=$('#'+id),good=test(el.value.trim());el.parentElement.querySelector('.err').textContent=good?'':msg;el.setAttribute('aria-invalid',!good);if(!good)ok=false});
  $('#ok').textContent=ok?'Дякуємо! Ми відповімо протягом доби.':'';
  if(ok)e.target.reset();else $$('[aria-invalid="true"]')[0].focus();
});
const rv=$('#rev .swiper-wrapper');
rv.innerHTML=D.reviews.map(r=>`<blockquote class="swiper-slide p-6 pb-10"><p class="text-lg">${esc(r.t)}</p><footer class="mt-2 text-sm font-bold">${esc(r.a)}</footer></blockquote>`).join('');
if(window.Swiper)new Swiper('#rev',{loop:true,autoplay:{delay:5000,pauseOnMouseEnter:true},pagination:{el:'.swiper-pagination',clickable:true}});
route();
})();
