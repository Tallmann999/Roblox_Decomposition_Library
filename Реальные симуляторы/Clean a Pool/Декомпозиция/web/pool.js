'use strict'
function poolStop(root){
  for(const a of root.querySelectorAll('video,audio'))a.pause()
}
function poolStart(doc,id){
  const detail=div('poolDetail'),rail=div('poolRail'),count=el('small',''),rows=div('poolRows')
  const q=el('input');q.type='search';q.placeholder='Найти действие или звук';q.setAttribute('aria-label',q.placeholder)
  const filter=el('select');filter.setAttribute('aria-label','Раздел механик')
  for(const group of ['Все разделы',...new Set(POOL.map(r=>r.group))])filter.append(new Option(group,group))
  rail.append(q,filter,count,rows)
  const shell=div('poolGrid',rail,detail)
  doc.replaceChildren(shell)
  let current=POOL.find(r=>r.id===id)||POOL[0]
  function load(r,idx=0,start=false){
    poolStop(detail);current=r
    for(const b of rows.children)b.setAttribute('aria-pressed',String(b.dataset.n===r.id))
    const clip=r.clips[idx],player=el('video','poolVideo')
    player.controls=true;player.playsInline=true;player.preload='metadata';player.src=clip.path
    player.setAttribute('aria-label',r.title+' · '+clip.scene)
    if(idx===0)player.poster=r.path+'preview.jpg'
    const bar1=bar(label(r.group+'  /  '+r.id),sub(clip.stamp+' · '+clip.length+' с'))
    const controls=bar(),actions=bar()
    r.clips.forEach((v,j)=>{
      const b=btn(v.scene+' · '+v.stamp,()=>load(r,j,true));b.setAttribute('aria-pressed',String(idx===j));controls.append(b)
    })
    const replay=btn('↻ Сначала',()=>{player.currentTime=0;player.play().catch(()=>{})},'primary')
    const loop=btn('По кругу',()=>{player.loop=!player.loop;loop.setAttribute('aria-pressed',String(player.loop))})
    loop.setAttribute('aria-pressed','false')
    actions.append(replay,loop,btn('Стоп',()=>{player.pause();player.currentTime=0}),dl('↓ MP4',clip.path,r.id+'-'+(idx+1)+'.mp4'),anchor('Вся карточка ↗',r.path+'index.html','btn'))
    const state=div('poolState',el('b','',r.before),el('span','','→'),el('b','',r.after))
    const sound=div('poolSound',el('strong','','Общий звук записи · '+r.mark),el('p','',r.note),anchor('Прослушать отрывок '+r.stamp+' ↗','audio.html#'+r.aid))
    const facts=div('meta')
    for(const [k,v] of r.facts)facts.append(el('b','',k),el('span','',v))
    detail.replaceChildren(bar1,head(r.title),controls,player,actions,state,facts,sound)
    player.onerror=()=>{if(player.isConnected)player.replaceWith(anchor('Открыть эпизод на YouTube ↗',clip.url,'btn'))}
    if(start)player.play().catch(()=>{})
  }
  function draw(){
    const text=q.value.toLocaleLowerCase().trim().replaceAll('ё','е')
    const list=POOL.filter(r=>(!filter.selectedIndex||filter.value===r.group)&&[r.title,r.id,r.group,r.note,r.before,r.after,...r.facts.flat()].join(' ').toLocaleLowerCase().replaceAll('ё','е').includes(text))
    count.textContent='Найдено '+list.length+' из '+POOL.length
    rows.replaceChildren()
    for(const r of list){
      const b=btn('',()=>{history.replaceState(null,'','#mechanics-'+r.id);load(r);if(matchMedia('(max-width:780px)').matches)detail.scrollIntoView({block:'start'})})
      b.dataset.n=r.id
      b.append(el('small','',r.id+'  /  '+r.group+'  ·  '+r.clips[0].stamp),el('strong','',r.title))
      rows.append(b)
    }
    poolStop(detail)
    if(list.length){
      if(!list.includes(current))current=list[0]
      load(current)
      rows.scrollTop=rows.querySelector('[aria-pressed=true]').offsetTop
    }else detail.replaceChildren(head('Ничего не найдено'),sub('Попробуйте «ведро», «звон» или «опыт».'),btn('Очистить фильтры',()=>{filter.selectedIndex=0;q.value='';draw()}))
  }
  q.oninput=filter.onchange=draw;draw()
}
function poolResults(doc){
  const grid=div('poolResults')
  const intro=div('poolHeading',el('div','readLabel','ДВА ЗАКАЗА  /  ИТОГИ'),head('От одной чаши к трём'),el('p','prose','Во втором заказе бригада вымыла на 46 секций больше. На итоговых экранах разница во времени составляет 27 секунд. Монтаж и работа напарника не позволяют вычислить скорость отдельного игрока.'))
  for(const [name,n,index,stats,cap] of [
    ['Двор',36,1,['1 чаша','79 секций','07:30'],'Уровень 2 · 50 из 300 XP'],
    ['Пальмовая баня',45,2,['3 чаши','125 секций','07:57'],'Уровень 3 · 150 из 400 XP']
  ]){
    const row=POOL[n-1],video=el('video','poolVideo'),clip=row.clips[index]
    video.controls=true;video.preload='metadata';video.playsInline=true;video.src=clip.path;video.poster=n===36?'video/keyframes/596.jpg':'video/keyframes/1120.6.jpg'
    video.setAttribute('aria-label',name+' · итог заказа')
    video.onplay=()=>{for(const other of grid.querySelectorAll('video'))if(other!==video)other.pause()}
    grid.append(div('poolResult',el('h3','',name),bar(...stats.map(label)),video,div('spread',el('strong','',cap),anchor(clip.stamp+' ↗','#mechanics-'+row.id))))
  }
  const matrix=el('table','poolMatrix')
  for(const [i,row] of [
    ['Показатель','Двор','Пальмовая баня','Разница'],
    ['Монеты за пистолет','250','350','+100'],
    ['Цена в Robux','49','49','0'],
    ['Изумруды','10','20','+10'],
    ['Опыт уровня','250','400','+150'],
    ['Пределы сети по веткам','2 / 2 / 2','4 / 4 / 3','+2 / +2 / +1']
  ].entries())matrix.append(el('tr','',...row.map((v,j)=>el(i&&j?'td':'th','',v))))
  const notes=div('poolHeading',head('Что меняет следующий заказ'),el('p','prose','В начале второго заказа сеть снова вмещает 25 предметов. Покупки для уборки приходится повторять, а уровень профиля растёт. Бонус +150 относится к пропуску и не входит в +250 опыта профиля. Сохранение после выхода в записи не проверено.'),
  bar(anchor('Сброс снаряжения','#mechanics-37','btn'),anchor('Сравнить сети','#mechanics-59','btn'),anchor('Награда пропуска','#mechanics-58','btn'),anchor('Таблицы и CSV','balance.html','btn primary')))
  doc.replaceChildren(intro,grid,div('poolScroll',matrix),notes)
}
