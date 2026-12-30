'use strict'
window.mountRanch=function(doc,section,raw){
 const data=window.RANCH, search=raw.split('/'), core=section==='core'
 const set=document.createElement('section')
 set.className='pasture'
 set.setAttribute('aria-label','Интерактивные циклы ранчо')
 if(section==='concept'){
  set.className='pasture meadow'
  set.innerHTML='<div><small>ОТ ЗАДАНИЯ К СВОЕЙ ФЕРМЕ</small><h2>Что делать с первым урожаем?</h2><p>Пройдите рабочий день, сравните пути продажи и переработки или проверьте, что мешает вырасти хозяйству.</p></div><div class="choices"><a href="#core">11 маршрутов →</a><a href="#core/milk/1">Коровник</a><a href="#core/start/1">Начало игры</a><a href="#topic-22">Проверка концепта</a></div>'
  doc.prepend(set);return
 }
 doc.prepend(set)
 let active=data.find(c=>c.key===search[1])||data[core?0:data.length-1]
 let i=Math.min(active.steps.length-1,Math.max(0,(Number(search[2])||1)-1))|0
 set.innerHTML='<div class="trail"><small>RANCH SIMULATOR　/　ЦИКЛЫ</small><a href="balance.html#table-27">Все переходы ↗</a></div><div class="picks"></div><div class="farm"><div class="turn"><small></small><h2></h2><p></p></div><div class="track"></div><div class="scene"><figure><a class="magnify" target="_blank" rel="noopener"><img alt=""></a><figcaption><a class="watch" target="_blank" rel="noopener"></a><a class="zoom" target="_blank" rel="noopener">1920 × 1080 ↗</a></figcaption></figure><div class="inspect" aria-live="polite"><small></small><h3></h3><p></p><a class="test"></a><div class="fork"></div><div class="act"><button class="back" aria-label="На шаг назад">←</button><button class="go"></button></div></div></div><div class="return"><div><small>ЧТО ИЗМЕНИТСЯ К СЛЕДУЮЩЕМУ РАЗУ</small><p></p></div><button></button></div><details><summary>Как читать схему</summary>Каждая фотография ведёт к полному кадру. Имя под кадром открывает оригинал с нужной секунды. Порядок шагов иллюстрирует решение игрока по четырём записям, снятым в разное время. В разных прохождениях цены и состав хозяйства меняются. Нумерация шагов не задаёт длительность или обязательный сценарий.</details></div>'
 const $=s=>set.querySelector(s),put=(s,v)=>$(s).textContent=v
 function tabs(list,sel,box,choose){
  list.forEach((a,n)=>{
   let b=document.createElement('button')
   b.textContent=(box==='.track'?String(n+1).padStart(2,'0')+'  ':'')+a.name
   b.type='button';b.setAttribute('aria-pressed',String(sel===n));b.onclick=()=>choose(n)
   $(box).append(b)
  })
 }
 function activate(key){
  active=data.find(c=>c.key===key);i=0
  $('.picks').replaceChildren()
  tabs(data,data.indexOf(active),'.picks',n=>{activate(data[n].key); $('.picks button[aria-pressed=true]').focus({preventScroll:true});set.scrollIntoView({block:'start'})})
  put('.turn small','МАРШРУТ '+String(data.indexOf(active)+1).padStart(2,'0')+'　/　'+data.length)
  put('.turn h2',active.title);put('.turn p',active.rule)
  put('.return p',active.back);put('.return button',active.choice+' →')
  $('.return button').onclick=()=>{activate(active.other);set.scrollIntoView({block:'start'});$('.picks button[aria-pressed=true]').focus({preventScroll:true})}
  $('.track').replaceChildren()
  tabs(active.steps,0,'.track',n=>show(n))
  show(0,false)
 }
 function show(n,remember=true){
  const steps=active.steps, step=steps[n];i=n
  if(remember){try{history.replaceState(null,'','#'+section+'/'+active.key+'/'+(i+1))}catch{}}
  $('.track').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  $('.magnify').href=$('.zoom').href=$('img').src=step.file
  $('img').alt=step.caption
  $('.watch').href=step.url;put('.watch',step.label+' ↗')
  put('.inspect small','ШАГ '+(i+1)+' ИЗ '+steps.length+'　/　'+step.name.toUpperCase())
  put('.inspect h3',step.act);put('.inspect p',step.out)
  put('.test','Карточка '+step.id+' · '+step.caption+' ↗');$('.test').href=step.card
  const choices={d07:[['Оставить для вывода','eggs',6],['Продать','trade',1],['Вложить в рецепт','cook',1]],d10:[['Сдать молоко','trade',2],['На кухню','cook',1]],d12:[['Продать сейчас','trade',1],['Занять полку','cook',3]],c06:[['Строить дом','build',2],['Разводить птицу','eggs',1]],c10:[['Вернуться к стройке','build',2],['Осмотреть ферму','day',1]],d19:[['Обустроить проход','build',5],['Сверить спрос','trade',2]],b2055:[['Вывезти партию','trade',1],['Доставить тару','coop',1]]}
  const actions=$('.fork');actions.replaceChildren()
  for(let [text,k,no] of choices[step.id]||[]){const a=document.createElement('a');a.href='#core/'+k+'/'+no;a.textContent=text+' ↗';actions.append(a)}
  put('.go',i===steps.length-1?(active.key==='start'?'Рабочий день →':'Пройти снова ↻'):steps[i+1].name+' →')
  $('.back').onclick=()=>show((i+steps.length-1)%steps.length)
  $('.go').onclick=()=>{if(i===steps.length-1&&active.key==='start'){activate('day');set.scrollIntoView()}else show((i+1)%steps.length)}
 }
 const first=i
 activate(active.key);show(first,false)

 set.addEventListener('click',e=>{if(e.target.closest('button'))try{history.replaceState(null,'','#'+section+'/'+active.key+'/'+(i+1))}catch{}})
}
