(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rub=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' ₽';
/* reveal */
const rv=$$('.rv');
if(RM||!('IntersectionObserver' in window))rv.forEach(e=>e.classList.add('in'));
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px',threshold:.06});rv.forEach(e=>io.observe(e))}
/* tabs */
$$('[data-tabs]').forEach(t=>{const bs=$$('button',t);bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-selected',x===b));const g=t.dataset.tabs;$$('[data-tabgroup="'+g+'"]').forEach(p=>p.hidden=p.dataset.tab!==b.dataset.tab)}))});
/* animated number */
function tween(el,to,pre){pre=pre||'';const id=(el._tw=(el._tw||0)+1);if(RM){el.textContent=pre+rub(to);el.dataset.v=to;return}const from=+el.dataset.v||0;el.dataset.v=to;const t0=performance.now(),d=450;const f=t=>{if(el._tw!==id)return;const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=pre+rub(from+(to-from)*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
/* phone mask */
function mask(v){let d=v.replace(/\D/g,'');if(!d)return'';if(d[0]==='8')d='7'+d.slice(1);if(d[0]!=='7')d='7'+d;d=d.slice(0,11);let s='+7';if(d.length>1)s+=' '+d.slice(1,4);if(d.length>4)s+=' '+d.slice(4,7);if(d.length>7)s+='-'+d.slice(7,9);if(d.length>9)s+='-'+d.slice(9,11);return s}
/* local time of the city (UTC offset from <html data-tz>) */
const TZ=+document.documentElement.dataset.tz||7;function cityNow(){return new Date(Date.now()+TZ*3600e3)}
function cityDays(n){const out=[],b=cityNow();for(let i=0;i<n;i++){const d=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+i));out.push(d)}return out}
const WD=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],MON=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const dlabel=d=>WD[d.getUTCDay()]+', '+d.getUTCDate()+' '+MON[d.getUTCMonth()];
/* wizard */
function Wizard(root,cfg){
  const st={},steps=cfg.steps,body=$('[data-wz-body]',root),list=$('[data-wz-steps]',root),bar=$('.bar i',root),top=$('[data-wz-top]',root);
  list.style.setProperty('--n',steps.length);
  list.innerHTML=steps.map((s,i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><em>'+esc(s.title)+'</em></li>').join('');
  let idx=0;
  function show(i,focus){idx=i;const s=steps[i];
    $$('li',list).forEach((li,j)=>{li.className=j===i?'on':(j<i?'ok':'');$('span',li).textContent=j<i?'✓':String(j+1).padStart(2,'0')});
    bar.style.width=((i)/steps.length*100)+'%';top.firstElementChild.textContent='Шаг '+(i+1)+' из '+steps.length;
    const pane=document.createElement(s.form?'form':'div');pane.className='pane';pane.dataset.pane=s.id;if(s.form)pane.noValidate=true;
    pane.innerHTML='<h3>'+esc(s.title)+'</h3>'+(s.sub?'<p class="sub">'+s.sub+'</p>':'')+'<div class="pane-body"></div><div class="nav-row">'+(i?'<button type="button" class="btn ghost" data-back>← Назад</button>':'<span></span>')+'<button class="btn" '+(s.form?'type="submit"':'type="button"')+' data-next>'+(s.nextLabel||'Дальше')+' <span class="ar">→</span></button></div>';
    body.replaceChildren(pane);const pb=$('.pane-body',pane),next=$('[data-next]',pane);
    const api={st,setValid:v=>{next.disabled=!v},next:()=>show(i+1,true),pane,pb};
    s.render(pb,st,api);
    $('[data-back]',pane)&&$('[data-back]',pane).addEventListener('click',()=>show(i-1,true));
    if(s.form)pane.addEventListener('submit',e=>{e.preventDefault();if(s.validate(pane,st))done()});
    else next.addEventListener('click',()=>{if(!next.disabled)show(i+1,true)});
    if(focus){const h=$('h3',pane);h.tabIndex=-1;h.focus({preventScroll:true});const r=root.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)root.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}
  }
  function done(){$$('li',list).forEach(li=>{li.className='ok';$('span',li).textContent='✓'});bar.style.width='100%';top.firstElementChild.textContent='Сценарий завершён';
    const rows=cfg.summary(st),msg=cfg.message(st);
    const pane=document.createElement('div');pane.className='pane tg-done';pane.dataset.pane='done';
    pane.innerHTML='<div class="done-ic">✓</div><h3>Заявка ушла в Telegram</h3><p class="sub"><b>Это демонстрация.</b> Ничего не отправлено. В рабочей версии '+esc(cfg.who)+' получит это сообщение в Telegram и свяжется с вами.</p><div class="sum">'+rows.map(r=>'<div><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>').join('')+'</div><details open><summary>Как выглядит сообщение в Telegram</summary><div class="tg" style="margin-top:10px">'+esc(msg)+'</div></details><div class="nav-row"><button type="button" class="btn ghost" data-restart>Пройти ещё раз</button><a class="btn" href="tel:'+cfg.tel+'">Позвонить <span class="ar">↗</span></a></div>';
    body.replaceChildren(pane);$('[data-restart]',pane).addEventListener('click',()=>{for(const k in st)delete st[k];show(0,true)});
    const h=$('h3',pane);h.tabIndex=-1;h.focus({preventScroll:true});
  }
  show(0,false);
}
/* shared steps */
function choice(pb,st,api,key,opts,cols){pb.innerHTML='<div class="opts">'+opts.map(o=>'<button type="button" class="opt" data-id="'+esc(o.id)+'" aria-pressed="'+(st[key]===o.id)+'"'+(o.off?' disabled':'')+'><b>'+esc(o.label)+'</b>'+(o.sub?'<small>'+o.sub+'</small>':'')+'</button>').join('')+'</div>';
  api.setValid(!!st[key]&&opts.some(o=>o.id===st[key]));
  $$('.opt',pb).forEach(b=>b.addEventListener('click',()=>{st[key]=b.dataset.id;$$('.opt',pb).forEach(x=>x.setAttribute('aria-pressed',x===b));api.setValid(true);pb.dispatchEvent(new CustomEvent('pick'))}))}
function contactsForm(pb,st,extra){pb.innerHTML='<div class="grid2"><label class="field" data-f="name">Как к вам обращаться<input name="name" required autocomplete="name" placeholder="Имя" value="'+esc(st.name||'')+'"><span class="err">Укажите имя</span></label><label class="field" data-f="tel">Телефон<input name="tel" type="tel" required inputmode="tel" autocomplete="tel" placeholder="+7 900 000-00-00" value="'+esc(st.tel||'')+'"><span class="err">Нужен номер из 11 цифр</span></label></div>'+(extra||'')+'<label class="check" data-f="ok"><input type="checkbox" name="ok" required> <span>Согласен на обработку персональных данных. В демо ничего не отправляется и не сохраняется.</span></label>';
  const t=$('input[type=tel]',pb);t.addEventListener('input',()=>{t.value=mask(t.value)});}
function validateContacts(pane,st){let ok=true;const n=$('input[name=name]',pane),t=$('input[name=tel]',pane),c=$('input[name=ok]',pane);
  const set=(f,bad)=>{const el=$('[data-f="'+f+'"]',pane);el.classList.toggle('bad',bad);if(bad){ok=false;el.classList.remove('shake');void el.offsetWidth}};
  set('name',n.value.trim().length<2);set('tel',t.value.replace(/\D/g,'').length!==11);set('ok',!c.checked);
  if(ok){st.name=n.value.trim();st.tel=t.value}else{const f=$('.bad input',pane);f&&f.focus()}return ok}
window.SW={$,$$,esc,rub,tween,mask,Wizard,choice,contactsForm,validateContacts,cityNow,cityDays,dlabel,WD,RM};
})();
/* shared steps for 17.11 batch: slots by schedule, car */
(()=>{const {$,$$,esc,cityNow,cityDays,dlabel,WD}=SW;
const pad=h=>String(h).padStart(2,'0')+':00';
function slotStep(pb,st,api,sched,note){
  const now=cityNow(),days=cityDays(8);
  const same=d=>d.getUTCFullYear()===now.getUTCFullYear()&&d.getUTCMonth()===now.getUTCMonth()&&d.getUTCDate()===now.getUTCDate();
  const avail=d=>{const s=sched[d.getUTCDay()];if(!s)return[];const out=[];for(let h=s[0];h<s[1];h++){if(same(d)&&h<=now.getUTCHours())continue;out.push(h)}return out};
  st.slot=null;st.dayI=null;
  pb.innerHTML='<p class="wgroup">День</p><div class="days chips" data-days>'+days.map((d,i)=>{const a=avail(d);return '<button type="button" class="chip day" data-i="'+i+'"'+(a.length?'':' disabled')+'>'+(same(d)?'Сегодня':WD[d.getUTCDay()])+'<b>'+d.getUTCDate()+'</b>'+(a.length?'':'<small>'+(sched[d.getUTCDay()]?'нет окон':'вых.')+'</small>')+'</button>'}).join('')+'</div><p class="wgroup">Время</p><div class="chips slots" data-slots><span class="note" style="margin:0">Сначала выберите день</span></div>'+(note?'<p class="note">'+note+'</p>':'');
  const S=$('[data-slots]',pb);
  $$('[data-days] .chip',pb).forEach(c=>c.addEventListener('click',()=>{const d=days[+c.dataset.i];st.dayI=+c.dataset.i;st.dayL=dlabel(d);st.slot=null;$$('[data-days] .chip',pb).forEach(x=>x.setAttribute('aria-pressed',x===c));
    S.innerHTML=avail(d).map(h=>'<button type="button" class="chip slot" data-h="'+h+'">'+pad(h)+'</button>').join('');api.setValid(false);
    $$('.slot',S).forEach(b=>b.addEventListener('click',()=>{st.slot=pad(+b.dataset.h);$$('.slot',S).forEach(x=>x.setAttribute('aria-pressed',x===b));api.setValid(true)}))}));
  api.setValid(false)}
function carStep(pb,st,api,o){o=o||{};
  pb.innerHTML='<div class="grid2"><label class="field" data-f="car">Марка и модель<input name="car" autocomplete="off" placeholder="Например: Toyota Corolla" value="'+esc(st.car||'')+'"><span class="err">Укажите марку и модель</span></label><label class="field">Год выпуска<input name="year" type="number" inputmode="numeric" min="1970" max="2027" placeholder="2012" value="'+esc(st.year||'')+'"></label></div>'+
   (o.vin?'<label class="field" data-f="vin">VIN или номер кузова'+(o.vinReq?'':' (необязательно)')+'<input name="vin" autocomplete="off" placeholder="Например: JTDBR32E720123456" value="'+esc(st.vin||'')+'" style="text-transform:uppercase"><span class="err">Нужен VIN (17 символов) или номер кузова</span></label>':'')+
   '<label class="field">'+esc(o.cmLabel||'Что беспокоит (необязательно)')+'<textarea name="cm" maxlength="400" placeholder="'+esc(o.cmPh||'Например: стук спереди справа на неровностях')+'">'+esc(st.cm||'')+'</textarea></label>';
  const car=$('input[name=car]',pb),vin=$('input[name=vin]',pb),yr=$('input[name=year]',pb),cm=$('textarea',pb);
  const okVin=v=>{v=v.trim().toUpperCase();return /^[A-HJ-NPR-Z0-9]{17}$/.test(v)||/^[A-Z0-9]{2,8}-?[0-9]{5,8}$/.test(v)};
  const val=()=>{st.car=car.value.trim();st.year=yr.value.trim();st.cm=cm.value.trim();if(vin)st.vin=vin.value.trim().toUpperCase();
    api.setValid(st.car.length>=2&&(!o.vinReq||okVin(vin.value)))};
  [car,yr,cm,vin].forEach(x=>x&&x.addEventListener('input',val));val()}
SW.slotStep=slotStep;SW.carStep=carStep;
})();

(()=>{const {$,$$,esc,Wizard,choice,contactsForm,validateContacts,slotStep}=SW;
const chips=(k,a)=>'<div class="chips" data-'+k+'>'+a.map(v=>'<button type="button" class="chip" data-v="'+esc(v)+'">'+esc(v)+'</button>').join('')+'</div>';
function spec(pb,st,api,o){
 const ins=o.inputs||[];
 let h=o.groups.map(g=>'<p class="wgroup">'+g[1]+'</p>'+chips(g[0],g[2])).join('');
 h+=ins.map(i=>'<label class="field">'+i[1]+(i[3]?'':' (необязательно)')+(i[4]==='t'?'<textarea name="'+i[0]+'" maxlength="300" placeholder="'+esc(i[2])+'">'+esc(st[i[0]]||'')+'</textarea>':'<input name="'+i[0]+'" autocomplete="off" placeholder="'+esc(i[2])+'" value="'+esc(st[i[0]]||'')+'">')+'</label>').join('');
 if(o.total)h+='<div class="total"><span>'+o.total[0]+'</span><b>'+esc(o.total[1])+'</b></div>';
 if(o.note)h+='<p class="note">'+o.note+'</p>';
 pb.innerHTML=h;
 const need=o.groups.map(g=>g[0]);
 const upd=()=>{ins.forEach(i=>{st[i[0]]=$('[name='+i[0]+']',pb).value.trim()});api.setValid(need.every(k=>st[k])&&ins.every(i=>!i[3]||st[i[0]].length>=(i[5]||3)))};
 need.forEach(k=>{const box=$('[data-'+k+']',pb);$$('.chip',box).forEach(b=>{b.setAttribute('aria-pressed',st[k]===b.dataset.v);b.addEventListener('click',()=>{st[k]=b.dataset.v;$$('.chip',box).forEach(x=>x.setAttribute('aria-pressed',x===b));upd()})})});
 $$('input,textarea',pb).forEach(e=>e.addEventListener('input',upd));upd()}
const WK=[["Выравнивание стен визуальное", 150, "м²"], ["Грунтование, шпаклёвка и шкурение стен (финишное выравнивание)", 400, "м²"], ["Окраска стен в 2 слоя", 150, "м²"], ["Оклеивание стен обоями простыми", 170, "м²"], ["Окраска потолка в 2 слоя", 180, "м²"], ["Монтаж натяжного потолка", 300, "м²"], ["Настил ламината", 380, "м²"], ["Настил линолеума", 180, "м²"], ["Облицовка пола плиткой и керамогранитом (Россия), цементная затирка", 810, "м²"], ["Монтаж плинтуса пластикового", 110, "м.п."]];
const D=[{id:'rep',label:'Ремонт квартир, отделка',sub:'Расчёт по прейскуранту сайта (без материалов)'},{id:'roof',label:'Кровля или ремонт кровли',sub:'Цена <span class="tbd">уточняется</span>, считает мастер на замере'},{id:'fac',label:'Фасадные работы',sub:'Отделка, утепление, гидроизоляция стен · цена <span class="tbd">уточняется</span>'},{id:'win',label:'Окна ПВХ',sub:'Установка, ремонт, регулировка · цена <span class="tbd">уточняется</span>'},{id:'fire',label:'Камин или барбекю',sub:'Цена <span class="tbd">уточняется</span>'}];
const fm=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
const dr=st=>D.find(x=>x.id===st.dir);
const sum=st=>(st.items||[]).reduce((a,x)=>a+WK[x.i][1]*x.q,0);
function calc(pb,st,api){
 if(st.dir==='rep'){
  pb.innerHTML='<div class="crows">'+WK.map((w,i)=>'<label class="crow"><input type="checkbox" data-i="'+i+'" aria-label="'+esc(w[0])+'"><span>'+esc(w[0])+'<small>'+fm(w[1])+' за '+w[2]+'</small></span><input type="number" min="0" step="any" inputmode="decimal" data-q="'+i+'" placeholder="'+w[2]+'" aria-label="Объём, '+w[2]+'"></label>').join('')+'</div><div class="total"><span>Работы по прейскуранту<small>без материалов; окончательно считает мастер</small></span><b>—</b></div>';
  const T=$('.total b',pb);
  const upd=()=>{st.items=[];$$('[data-i]',pb).forEach(c=>{const i=+c.dataset.i,q=parseFloat(($('[data-q="'+i+'"]',pb).value||'').replace(',','.'));if(c.checked&&q>0)st.items.push({i,q})});const s=sum(st);T.textContent=s?fm(s):'—';api.setValid(s>0)};
  $$('[data-q]',pb).forEach(q=>q.addEventListener('input',()=>{const c=$('[data-i="'+q.dataset.q+'"]',pb);c.checked=parseFloat(q.value)>0;upd()}));
  $$('[data-i]',pb).forEach(c=>c.addEventListener('change',upd));upd()}
 else spec(pb,st,api,{groups:[],inputs:[['area','Площадь или размеры','Например: кровля 120 м², 6 окон',0,'i'],['cm','Что нужно сделать','Опишите задачу',1,'t',3]],total:['Ориентир стоимости','уточняется'],note:'Цены на кровлю, фасады, окна и камины на сайте не указаны — рассчитывает мастер на замере.'})}
const det=st=>st.dir==='rep'?(st.items||[]).length+' поз. · '+fm(sum(st))+' без материалов':(st.area?st.area+' · ':'')+st.cm;
const steps=[
{id:'dir',title:'Что нужно',sub:'Направления — с сайта maximumclass.ru.',render(pb,st,api){choice(pb,st,api,'dir',D)}},
{id:'calc',title:'Объём работ',sub:'Расчёт — ориентир, окончательную стоимость считает мастер.',render:calc},
{id:'obj',title:'Адрес объекта',sub:'Куда выехать на замер.',render(pb,st,api){spec(pb,st,api,{groups:[],inputs:[['obj','Адрес объекта','Улица, дом, квартира',1,'i',5]]})}},
{id:'time',title:'День и время замера',sub:'Ежедневно 8:00–20:00 по карточке Яндекса, время местное.',render(pb,st,api){const r=[8,20];slotStep(pb,st,api,{0:r,1:r,2:r,3:r,4:r,5:r,6:r},'Режим — из карточки на Яндекс Картах, на сайте часы не указаны. Время в демо — пример.')}},
{id:'contacts',title:'Контакты',form:1,nextLabel:'Записаться на замер',sub:'Мастер подтвердит время выезда.',render(pb,st){contactsForm(pb,st)},validate:validateContacts}];
Wizard($('#booking'),{steps,who:'замерщик',tel:'+79836082990',
 summary:st=>[['Направление',dr(st).label],['Объём',det(st)],['Объект',st.obj],['Замер',st.dayL+', '+st.slot],['Телефон',st.tel]],
 message:st=>'Maximum Class · замер (ДЕМО, не отправлено)\nНаправление: '+dr(st).label+'\nОбъём: '+det(st)+'\nОбъект: '+st.obj+'\nЗамер: '+st.dayL+', '+st.slot+'\nИмя: '+st.name+'\nТелефон: '+st.tel});
})();
