'use strict';
(()=>{
const D=window.SWARM, single=document.body.dataset.single==='1', $=sel=>document.querySelector(sel), $$=sel=>Array.from(document.querySelectorAll(sel));
const root=$('#main'),modal=$('#modal'),fileStart={index:'idea',balance:'calc',assets:'screen',audio:'sounds','02_Атлас':'home','04_Экран_и_зоны':'plans'}[document.body.dataset.page];
const fmt=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2}), pad=n=>String(n).padStart(2,'0'), tm=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60)), sec=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=x=>String(x).toLowerCase().replaceAll('ё','е'), match=(a,b)=>norm(a).includes(norm(b.trim()));
const dict=Object.fromEntries(D.scenes.map(x=>[x.id,x])), eid=n=>String(n).startsWith('E')?n:'E'+String(n).padStart(3,'0');
const time=n=>dict[eid(n)]?.time||D.ev[eid(n)]?.start.slice(3,8);
const file=(name,url)=>single?'data:'+(name.endsWith('mp4')?'video/mp4':name.endsWith('png')?'image/png':'image/webp')+';base64,'+document.getElementById('file-'+name).textContent:url;
const shot=n=>{const id=eid(n);return file(id+'.webp',dict[id]?dict[id].dir+'screen.jpg':'keyframes/'+D.ev[id].frame+'.png')};
const clip=id=>file(id+'.mp4','../Механики/Видео/'+id.slice(1)+'.mp4'),sound=id=>single?clip(id):dict[id].dir+'mix.mp3';
const playerIcon='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.8v16.4a1.2 1.2 0 0 0 1.9 1L21 13a1.2 1.2 0 0 0 0-2L7.9 2.8a1.2 1.2 0 0 0-1.9 1Z"/></svg>';
const btn=(n,title='')=>`<button class="stamp" data-e="${eid(n)}">${dict[eid(n)]?playerIcon:''}${esc(title||time(n))}</button>`;
const fig=(n,caption='',className='')=>`<figure class="${className}"><button data-e="${eid(n)}" class="pic" aria-label="Открыть эпизод ${time(n)}"><img src="${shot(n)}" alt="${esc(dict[eid(n)]?.title||D.ev[eid(n)].statement)}" loading="lazy"><span>${dict[eid(n)]?playerIcon:''}${time(n)}</span></button>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
const textLinks=s=>esc(s).replace(/\bE\d{3}\b/g,k=>D.ev[k]?btn(k,k):k);
function save(data,name,type='text/plain;charset=utf-8'){
 let url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const tags={screen:'Кадр',voice:'Слова автора',calculation:'Расчёт',inference:'Гипотеза'};
const chapters={idea:'Идея',loop:'Механика',risk:'Риск',growth:'Развитие',goals:'Цели'};
const groups=[
 ['Начало',{home:'Как устроен улей',calc:'Проверка баланса',screen:'Экраны и арт'}],
 ['Путь игрока',{stages:'Прогрессия',quests:'Задания обучения',plot:'Сюжетные задачи',skills:'Навыки и эффекты',history:'Обновления'}],
 ['Карта и риск',{zones:'Зоны и сбросы',raids:'Рейды',spawns:'Спаун добычи'}],
 ['Ресурсы и бой',{items:'Предметы',rarity:'Редкость',gear:'Игровой урон',enemies:'Противники',base:'База и крафт',limits:'Условия установки',economy:'Экономика',offers:'Монетизация',shop:'Витрина клиента'}],
 ['Визуальная библиотека',{icons:'Графика и UI',prefabs:'Экраны Unity',pictures:'Галерея',plans:'Экран и зоны',effects:'Визуальные эффекты',sounds:'Звуки'}],
 ['Разбор видео',{mechanics:'Механики',timeline:'Хронология',questions:'15 вопросов',events:'События',tables:'Все таблицы',report:'Геймдизайн'}],
 ['Проверка',{origin:'Паспорт APK',refs:'Источники'}]
];
const names=Object.assign({},...groups.map(g=>g[1]));
const none={history:'В эпизоде нет списка обновлений и номера версии игры. Смена игрового дня не даёт даты патча.',raids:'Захват чужой базы и правила рейдов в этом эпизоде не показаны. Общий бой с боссом разобран в разделе «События».',prefabs:'Эпизод записан в Roblox. Данных о сценах Unity и файлах интерфейса нет. Расположение видимых элементов размечено в разделе «Экран и зоны».',origin:'Источник разбора — MP4 с прохождением Roblox. Установочный пакет не предоставлен. Подпись, версия клиента и состав пакета неизвестны.'};
let page='',onScroll=()=>{};
const logo=`<svg aria-hidden="true" viewBox="0 0 46 46" width="40" height="40" fill="none" stroke="#154d3e" stroke-width="2.2" stroke-linejoin="round"><path fill="#ffc352" d="M23 2 33 8v11l-10 6-10-6V8Z"/><path d="m11 21 10 6v11L11 44 1 38V27Zm24 0 10 6v11l-10 6-10-6V27Z"/><path stroke-width="3" d="M18 11h10m-10 5h10"/></svg>`;
function top(isConcept){
 $('#top').innerHTML=`<div class="wrap mast"><a class="brand" href="#idea">${logo}<span>Bee Swarm Simulator<small>Архив игры</small></span></a><div class="actions">
 <a href="${isConcept?'#home':'#idea'}">${isConcept?'Атлас':'Концепт'}</a><a href="#calc">Баланс</a>
 <details id="files"><summary>Все файлы</summary><div class="filelist">${[['idea','05 · Концепт игры'],['home','02 · Атлас'],['plans','04 · Экран и зоны'],['report','Геймдизайн'],['tables','Таблицы и экспорт'],['pictures','Галерея'],['mechanics','Механики'],['sounds','Звуки'],['timeline','Хронология'],['refs','Источники']].map(([k,t])=>`<a href="#${k}">${t}</a>`).join('')}${single?'':'<a href="05_Концепт.html" download>Скачать единый HTML</a><a href="report.docx" download>Отчёт Word</a>'}</div></details><button class="primary" data-print title="Печать или сохранение в PDF">Печать / PDF</button></div></div>`;
 $('#foot').innerHTML=`<div class="wrap foot"><a href="#idea">Концепт игры</a><a href="#home">Атлас геймдизайнера</a><a href="#refs">Источники</a><button data-up>К началу ↑</button></div>`;
}
const refs=(ids,links)=>`<div class="refs"><span>В записи</span>${ids.map(n=>btn(n)).join('')}<span class="related">В атласе</span>${links.map(k=>`<a href="#${k}">${names[k]}</a>`).join('')}</div>`;
const label=t=>`<div class="label">${t}</div>`;
const steps=[
[15,'Свести задачи','Слева несколько счётчиков. Если цвет и поле подходят сразу двум просьбам, один маршрут продвинет обе.','На каком поле я закрою больше целей?'],
[14,'Пройти по цветам','Инструмент собирает пыльцу перед героем. Клетки темнеют, над полем растут числа, рюкзак наполняется.','Где ещё остались цветы?'],
[58,'Свернуть за жетоном','У паутины появляется россыпь. После подбора круг света накрывает сразу несколько клеток. Маршрут меняется за секунду.','Успею забрать ещё один?'],
[20,'Разгрузить рюкзак','Вернувшись к сотам, игрок запускает Make Honey. Запас пыльцы снижается, мёда становится больше. Можно прервать переработку.','Ждать до конца или вылетать?'],
[32,'Выбрать улучшение','За 22 000 мёда предлагают контейнер. Если купить его, в следующем вылете можно дольше не возвращаться домой. Те же сбережения нужны для яйца.','Что сейчас тормозит мой рой?']];
function concept(){
 root.className='concept';
 root.innerHTML=`<nav class="chapter" aria-label="Главы концепта"><div class="wrap">${Object.entries(chapters).map(([k,v],i)=>`<a href="#${k}"><span>0${i+1}</span>${v}</a>`).join('')}</div></nav>
 <div class="wrap">
 <section id="idea">
 <div class="hero"><img src="${shot(38)}" alt="Билет, банка и мёд на цветочном поле"><div class="copy">
 ${label('Bee Swarm Simulator &nbsp; / &nbsp; Концепт игры')}
 <h1>Ещё один вылет<br> <em>за мёдом</em></h1>
 <p>Вы заселяете первую пчелу в пустой улей. Пока вы собираете пыльцу, рой сражается и оставляет жетоны. Дома добыча превращается в мёд. Потратить его на новую пчелу или на рюкзак побольше?</p></div>
 <button data-e="E038" class="heroPlay">${playerIcon}07:20 · Гонка за добычей</button></div>
 <div class="intro"><div>${label('Первые минуты')}<h2>От яйца до первого помощника</h2><p>На белом круге игрок занимает улей. Стоит перенести яйцо на свободную ячейку, и в ней появляется лицо. На соседней стене таких лиц десятки. Цель видна ещё до первого задания.</p>
 <p>На поле одуванчиков один взмах наполняет рюкзак и продвигает поручение Black Bear. За сдачу игрок получает 500 мёда. Следующая просьба уже даёт повод снова выйти из улья.</p></div>
 ${fig(3,'Первая пчела занимает одну соту. Оставшееся пространство показывает, насколько может вырасти рой.')}</div>
 <div class="tint"><h3>Как одно лакомство меняет следующий вылет</h3>
 <div class="strip">${[[22,'Находка','На поле среди добычи попадается Treat.'],[68,'Расход','Все 35 порций уходят Riley Bee. В журнале появляется +350 связи.'],[69,'Новая цель','На шкале 3 680 из 4 000. Осталось заработать 320 единиц связи.']].map(([n,h,p])=>`<article>${fig(n)}<h4>${h}</h4><p>${p}</p></article>`).join('')}</div>
 <p class="insight">Игрок видит, что корм сработал, и сразу знает, сколько не хватило. Остановиться можно сейчас, но следующий вылет уже получил цель.</p></div>
 ${refs([2,3,8,16,68,69],['quests','items','questions'])}</section>
 <section id="loop">${label('02 &nbsp; / &nbsp; Механика')}<h2>Как проходит один вылет</h2><p class="lead">Игрок выбирает путь по полю, пока пчёлы работают рядом. Рюкзак задаёт момент возвращения, а жетоны и враги раз за разом меняют дорогу.</p>
 <ol class="steps">${steps.map(([n,h,s,q],i)=>`<li>${fig(n)}<div><small>0${i+1}</small><h3>${h}</h3><p>${s}</p><p class="ask">${q}</p></div></li>`).join('')}</ol>
 <aside class="dark"><h3>Почему одно поле ощущается по-разному</h3><div class="pair"><div><h4>Поле для себя</h4><p>Пока цель — обычная пыльца, можно выбирать темп. Автор вспоминает, как приятно было спокойно собирать её под музыку, не следя за рейтингом.</p>${btn(214,'24:04 · Слова автора')}</div><div><h4>Поле с общим ростком</h4><p>Сначала нужен сосед, чтобы быстрее разбить росток. Как только награды рассыпаются, тот же помощник бежит за ближайшим жетоном. Спокойный сбор сменяется гонкой.</p>${btn(38,'07:20 · Повтор')}</div></div></aside>
 ${refs([15,18,20,37,38],['mechanics','zones','spawns'])}</section>
 <section id="risk">${label('03 &nbsp; / &nbsp; Риск')}<h2>Забрать жетон или отступить?</h2><p class="lead">Цветная отметка на земле требует решения. В одном событии она ведёт к добыче. В другом промедление оставляет героя прямо под ударом.</p>
 <div class="tint scenario"><div class="switch" id="choice"><button data-risk="0" aria-pressed="true">Метеор</button><button data-risk="1" aria-pressed="false">Шипы</button></div><div id="dilemma" aria-live="polite"></div></div>
 <h3 class="spaced">Что происходит после гибели</h3><div class="pair"><div>${fig(170)}<h4>Вылет оборвался</h4><p>В 33:57 появляется сообщение о гибели. Камера возвращается к улью, пчёлы восстанавливаются. Сколько пыльцы потеряно, из записи установить нельзя.</p></div><div>${fig(102)}<h4>Цель осталась</h4><p>Автор опять бежит к ростку. Возвращение прямо к знакомому месту помогает быстро продолжить дело. Время восстановления в игре по склейке измерить нельзя.</p></div></div>
 ${refs([78,79,100,170,221,102],['enemies','events','effects'])}</section>
 <section id="growth">${label('04 &nbsp; / &nbsp; Развитие')}<h2>От полного рюкзака до большого роя</h2><div class="intro flush"><div><p>Маленький рюкзак заставляет бросать поле на полпути. В 09:30 полоса уже красная при 18 750 единицах пыльцы. Через двадцать секунд записи предел равен 37 500.</p><p>Более вместительная сумка даёт дольше оставаться у цели. Новая пчела помогает иначе — собирает, вступает в бой и может открыть доступ к следующей зоне. Игрок решает, чего ему не хватает сейчас.</p></div>${fig(132,'18 750 из 18 750. До следующей разгрузки свободного места нет.')}</div>
 <div class="math"><div class="row"><h3>Сколько раз лететь к улью?</h3><div class="switch" id="bag">${[3500,18750,37500].map((n,i)=>`<button data-size="${n}" aria-pressed="${i===1}">${fmt(n)}</button>`).join('')}</div></div>
 <p>Выберите вместимость рюкзака. Для сравнения возьмём цель медали в 250 000 пыльцы и пустую сумку на старте.</p><div id="loads" class="totals" aria-live="polite"></div><p class="note">Расчёт включает последнюю разгрузку. Предполагаем, что вся пыльца попадает в сумку, без конверсии на поле и бонусов. У медали свой счётчик сбора.</p></div>
 <div class="intro"><div>${label('Количество и разнообразие')}<h3>Почему 25 пчёл ещё мало</h3><p>В 44:00 в улье 25 пчёл, но открыто только 24 вида. По словам автора, для красной пушки не хватает типа. Новое яйцо может дать дубликат, а желе заменяет уже занятую ячейку.</p></div>${fig(128,'Улей и каталог отвечают на разные вопросы. Сколько пчёл работает и сколько видов удалось найти?')}</div>
 ${refs([7,132,48,71,128,209],['calc','stages','economy','rarity'])}</section>
 <section id="goals">${label('05 &nbsp; / &nbsp; Цели')}<h2>Зачем возвращаться к знакомым полям?</h2><p class="lead">Даже когда одно поручение выполнено, другое почти готово. За тем же маршрутом могут стоять четыре разные цели.</p>
 <div class="paths">${[[75,'Довести медаль до порога','На поле роз собрано 249 279 из 250 000. До награды не хватает 721 пыльцы. Почти полная шкала превращает обычный проход в последний рывок.'],[88,'Собрать урожай','Пока пчеловод занят другими задачами, в поле остаётся кашпо. Вернуться можно за добычей. Созревание за время вне игры не подтверждено.'],[70,'Успеть на событие','Общее испытание Stick Bug уже идёт. У него свои таймер, уровень и счёт. Можно на время оставить личную цель и присоединиться.'],[115,'Договориться с другим игроком','Лишняя наклейка превращается в повод для разговора. Выбрать предмет, проверить предложение и подтвердить сделку приходится вместе.']].map(([n,h,p])=>`<article>${fig(n)}<h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
 <div class="intro"><div>${label('Следующая цель')}<h3>Снова за пыльцой</h3><p>В конце серии у героя уже большой рой. Но на вершине он видит следующее снаряжение и снова может оценить, сколько нужно заработать. Дальняя цель возвращает к знакомому движению по цветам.</p></div>${fig(130,'Верхний магазин задаёт следующий ориентир для накоплений.')}</div>
 <aside class="dark"><h3>Что считать победой</h3><p>В начале достаточно оживить одну соту. К концу серии игрок подбирает собственный состав роя и цвет улья. Успех виден на стене, а проверяется в следующем вылете — стало ли удобнее играть так, как хочется?</p><p>Это наблюдение по одному смонтированному прохождению опытного игрока. Его цель в 50 пчёл выходит за пределы эпизода.</p></aside>
 ${refs([75,88,70,115,130,215],['stages','questions','refs'])}</section></div>`;
 function risk(i){
  const [id,h,a,b,c]=i?[100,'Из красных кругов вырастают шипы','Выйти из зоны','Отойти за границу и оставить рой рядом с целью. Атака продолжается, пока игрок ищет безопасное место.','Прямой путь к предмету может пройти через место удара. В кадре пики выше персонажа.']:[78,'Вспышка оставляет добычу','Дождаться падения','Следить за кругами. Когда площадка вспыхнет, пройти по появившимся жетонам.','Можно продолжить личное поручение, но тогда часть россыпи успеют подобрать другие.'];
  $('#dilemma').innerHTML=`<div class="pair">${fig(id)}<div><h3>${h}</h3><h4>${a}</h4><p>${b}</p><h4>${i?'Побежать напрямик':'Остаться на маршруте'}</h4><p>${c}</p></div></div>`;
  $$('[data-risk]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.risk===i))
 }
 function loads(n){
  let k=Math.ceil(250000/n);$('#loads').innerHTML=stats([[fmt(n),'места в сумке'],[k,'вылетов с разгрузкой'],[fmt(250000-(k-1)*n),'в последней партии']]);
  $$('[data-size]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.size===n))
 }
 $('#choice').onclick=e=>{if(e.target.dataset.risk)risk(+e.target.dataset.risk)};risk(0);
 $('#bag').onclick=e=>{if(e.target.dataset.size)loads(+e.target.dataset.size)};loads(18750);
 onScroll=()=>{let k=Object.keys(chapters).filter(x=>$('#'+x).getBoundingClientRect().top<=112).pop()||'idea';
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)k='goals';
 $$('.chapter a').forEach(x=>x.hash.slice(1)===k?x.setAttribute('aria-current','location'):x.removeAttribute('aria-current'))}
}
function stats(arr){return arr.map(([num,name])=>`<div><b>${num}</b><span>${name}</span></div>`).join('')}


const topics={
 stages:['Улей растёт сразу в трёх направлениях. Количество помощников открывает маршрут, связь усиливает отдельную пчелу, а каталог учитывает разные виды. Дубликат помогает первой цели, но может не продвинуть третью.',[3,25,134,135,68,153,128,145]],
 quests:['Сначала игра предлагает заселить улей и провести инструментом по цветам. Затем прежние действия получают адресата, счётчик и награду. Зелёная строка подсказывает, к кому вернуться.',[1,2,148,8,12,15,35,16]],
 plot:['В эпизоде видны цепочки поручений медведей. Полный сценарий, концовка и порядок всех заданий неизвестны. Личная цель автора собрать красный улей существует отдельно.',[27,42,47,52,80,140,108,110]],
 skills:['На экране способности пчёл можно заранее прочитать эффект. На поле его нужно распознать и вовремя изменить траекторию. Рост счётчика во время нескольких усилений нельзя приписать одному из них.',[29,56,57,58,139,142,149,167]],
 zones:['Улей связывает сбор с переработкой. Числа над воротами предлагают более длинный маршрут. Время следующей попытки иногда видно в мире, но общая периодичность сбросов не установлена.',[44,133,134,135,89],'level'],
 spawns:['Одни жетоны лежат за препятствием. Другие рассыпаются после совместной работы или короткого события. На пути к добыче приходится решить, стоит ли терять время на крюк. Вероятности выпадения неизвестны.',[6,10,18,38,51,79,119,174]],
 rarity:['Тип пчелы, статус Gifted и число занятых ячеек считаются отдельно. Витрины и единичные результаты дают примеры, но не позволяют вычислить шансы.',[13,53,99,103,111,125,162,169]],
 gear:['Игрок уходит от атаки, рой бьёт противника. В карточке пчелы указан Attack, а в бою заметны промахи. Данных для формулы попадания и урона в секунду недостаточно.',[69,136,28,100,159]],
 enemies:['У паука опасна близость, у шипов — отмеченные участки. Перед гибелью автор называет оборотня. Таблица здоровья и сопротивлений не показана.',[11,23,28,66,100,170,157]],
 base:['В улье важны свободные ячейки и положение героя при переработке. В мастерской появляется команда Craft Item. Полные рецепты и стоимость каждого компонента не читаются.',[2,148,20,161,65,113,160]],
 limits:['Яйцо переносится на свободную соту. Для посадки игрок выбирает поле. Разница между доступным и занятым местом видна в отдельных действиях. Общие лимиты установки и расстояния неизвестны.',[148,3,41,122,171]],
 items:['Один предмет может участвовать в разных решениях. Корм приближает уровень. Желе меняет пчелу. Наклейку можно показать, отдать или безвозвратно вложить в усиление.',[68,99,117,129],'items'],
 economy:['Мёд поступает при конверсии, за поручения и из жетонов. На него конкурируют новые пчёлы, снаряжение и мини-игра. Билеты нужны в том числе для альбома. Код и коллективные события ускоряют это прохождение.',[20,16,45,98],'balance'],
 offers:['В кадре есть предложения за билеты. Автор сам ограничивает расходы Robux. Подтверждённой оплаты за реальные деньги нет. Доля плательщиков, выручка и курс валют неизвестны.',[60,98,156],'monetization'],
 shop:['Цена на кнопке означает предложение. Списание без отдельной проверки не подтверждено. Витрина показывает модель, свойства, текущую экипировку и причину отказа.',[32,43,77,104],'shops'],
 events:['Личная задача, общий таймер и чужое действие могут совпасть на одном поле. Время на экране относится к монтажу. Его нельзя считать периодом события.',[70,78,100,168],'events']
};
const labels={balance:'Баланс',shops:'Магазины',monetization:'Монетизация',items:'Предметы',events:'События',mechanics:'Механики',ui:'Интерфейс',level:'Зоны',palette:'Палитра'};
const cols={status:'Основание',evidence:'Эпизод',metric:'Показатель',value:'Значение',unit:'Единица',condition:'Условие',note:'Примечание',shop:'Место',item:'Предмет',price:'Цена',currency:'Валюта',extra_cost:'Доп. расход',offer:'Предложение',benefit:'Выгода',duration:'Срок',acquisition:'Получение',effect:'Эффект',limits:'Границы',event:'Событие',category:'Тип',observed_trigger:'Условие',reward:'Награда',mechanic:'Механика',input_state:'До',action:'Действие',result_state:'Результат',feedback:'Отклик',edge_case:'Ограничение',element:'Элемент',screen:'Экран',location:'Место',state:'Состояние',friction:'Трудность',connects_to:'Связь',landmark:'Ориентир',access:'Доступ',object_role:'Роль',role:'Образец',hex:'HEX',frame:'Кадр',x:'X',y:'Y',radius:'Радиус',lighting:'Освещение',id:'ID',time:'Время',title:'Название',cat:'Категория',sound:'Слышно в записи'};
const status={observed:'В записи',derived:'Расчёт',unknown:'Неизвестно'};
const txt=v=>status[v]||v||'—';
function csv(rows,name){
 if(!rows.length)return;
 let keys=Object.keys(rows[0]),data=[keys.map(k=>cols[k]||k),...rows.map(r=>keys.map(k=>status[r[k]]||r[k]))];
 save('\uFEFF'+data.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n'),name+'.csv','text/csv;charset=utf-8')
}
function table(container,key='balance',all=false){
 let found=[],num=0;
 container.innerHTML=`<div class="row tablehead">${all?`<select aria-label="Таблица" id="tableKey">${Object.entries(labels).map(([k,v])=>`<option value="${k}">${v} · ${D.tabs[k].length}</option>`).join('')}</select>`:`<h3>${labels[key]}</h3>`}<button id="export" class="outline">Выборка CSV ↓</button></div><div class="row filters"><input type="search" placeholder="Поиск по таблице" aria-label="Поиск по таблице" id="rowQuery"><button id="reset">Сбросить</button></div><div id="tablebox"></div>`;
 function render(){
  let keys=['evidence',...Object.keys(D.tabs[key][0]).filter(k=>!['evidence','status'].includes(k)),'status'];
  found=D.tabs[key].filter(r=>match(Object.values(r).map(txt).join(' ')+' '+time(r.evidence),$('#rowQuery').value));
  $('#export').disabled=!found.length;
  $('#tablebox').innerHTML=`<div class="scroll"><table><thead><tr>${keys.map(k=>`<th>${cols[k]}</th>`).join('')}</tr></thead><tbody>${found.slice(num*15,num*15+15).map(r=>'<tr>'+keys.map(k=>`<td>${k==='evidence'?btn(r[k]):esc(txt(r[k]))}</td>`).join('')+'</tr>').join('')}</tbody></table></div>${pager(found,num,15)}`;
  connect(n=>{num=n;render();container.scrollIntoView({block:'start'})})
 }
 $('#rowQuery').oninput=()=>{num=0;render()};$('#reset').onclick=()=>{$('#rowQuery').value='';num=0;render()};
 if(all){$('#tableKey').value=key;$('#tableKey').onchange=e=>{key=e.target.value;$('#reset').click()}}
 $('#export').onclick=()=>csv(found,labels[key]);render()
}
function pager(list,num,size){
 return `<div class="row pager"><span aria-live="polite">${list.length?`${num*size+1}–${Math.min(list.length,(num+1)*size)} из ${list.length}`:'Ничего не найдено. Измените условия поиска.'}</span><div><button data-pg="${num-1}" ${num===0?'disabled':''}>← Назад</button><button data-pg="${num+1}" ${(num+1)*size>=list.length?'disabled':''}>Дальше →</button></div></div>`
}
const connect=f=>$$('[data-pg]').forEach(x=>x.onclick=()=>f(+x.dataset.pg));
const gallery=ids=>`<div class="gallery">${ids.map(n=>fig(n,esc(dict[eid(n)]?.title||D.ev[eid(n)].statement))).join('')}</div>`;
function atlas(k){
 root.className='atlas wrap';root.innerHTML=`<aside id="side"><button id="menu">☰ Разделы атласа</button><nav aria-label="Разделы атласа"><input type="search" id="findSection" placeholder="Найти раздел" aria-label="Найти раздел">${groups.map(([g,links])=>`<div><h4>${g}</h4>${Object.entries(links).map(([key,title])=>`<a href="#${key}" ${k===key?'aria-current="page"':''}>${title}${none[key]?'<small>нет данных</small>':''}</a>`).join('')}</div>`).join('')}</nav></aside>
 <article id="read">${label('Атлас &nbsp; / &nbsp; '+groups.find(([g,a])=>a[k])[0])}<h1>${names[k]}</h1><div id="content"></div></article>`;
 $('#menu').onclick=()=>$('#side').classList.toggle('open');$('#findSection').oninput=e=>{$$('#side a').forEach(x=>x.hidden=!match(x.textContent,e.target.value));$$('#side nav div').forEach(el=>el.hidden=!el.querySelector('a:not([hidden])'))};
 let a=$('#content');
 if(none[k]){a.innerHTML=`<div class="tint"><h3>В записи нет данных</h3><p>${none[k]}</p><p><a href="#refs">Границы анализа</a> · <a href="#home">Все разделы</a></p></div>`;return}
 if(topics[k]){let [p,ids,key]=topics[k];a.innerHTML=`<p>${p}</p>${k==='economy'?'<a class="call" href="#calc">Открыть графики и расчёты →</a>':''}${k==='zones'?'<a class="call" href="#plans">Исследовать схему →</a>':''}<div id="dataset"></div>${gallery(ids)}`;if(key)table($('#dataset'),key);return}
 if(k==='home'){
 a.innerHTML=`<p class="lead">${D.game.concept}</p><div class="totals">${stats([[175,'сцен с повторами'],[46,'интервалов'],[9,'таблиц']])}</div><div class="contents">${groups.map(([h,l])=>`<div><h3>${h}</h3>${Object.keys(l).map(key=>`<a href="#${key}">${l[key]} ${none[key]?'<small>нет данных</small>':'→'}</a>`).join('')}</div>`).join('')}</div>`;
 }else if(k==='calc')balance(a);
 else if(k==='tables')table(a,'balance',true);
 else if(k==='questions'){
 a.innerHTML=`<button class="outline" id="openAll">Раскрыть все</button>${D.qa.map(([n,h,p])=>`${[1,4,10].includes(+n)?`<h3 class="spaced">${({1:'Первое впечатление',4:'Интерес внутри сессии',10:'Возврат и проверка прототипом'})[n]}</h3>`:''}<details class="faq" ${n==='1'?'open':''}><summary>${n}. ${esc(h)}</summary><p>${textLinks(p)}</p></details>`).join('')}`;
 $('#openAll').onclick=e=>{let v=!!$('.faq:not([open])');$$('.faq').forEach(x=>x.open=v);e.target.textContent=v?'Свернуть все':'Раскрыть все'}
 }else if(k==='refs'){
 a.innerHTML=`<p>${esc(D.game.source)}</p><p>1280 × 720, 60 кадров/с, один звуковой поток. Время от начала монтажа. Пояснения основаны на записи и словах автора, без самостоятельного прохождения. Время между покупками не равно длительности игры.</p>
 <div class="tint"><h3>Как проверять выводы</h3><p>Идентификаторы E001–E175 открывают карточку, кадр и пятисекундный повтор. Ключевое событие попадает примерно на вторую секунду. В других записях отдельно отмечены слова автора, расчёты и гипотезы.</p><p>${single?'В автономный документ встроены компактные копии кадров и видео. Вкладка звука воспроизводит ту же дорожку без изображения.':'Кадры и повторы загружаются из папок этой игры. Звуковые фрагменты даны в моно.'} Английские субтитры распознаны автоматически и могут содержать ошибки.</p></div>
 <div class="row"><button id="srt">Субтитры SRT ↓</button><button id="saveData">Данные JSON ↓</button></div>
 <h3 class="spaced">Свидетельства · ${Object.keys(D.ev).length}</h3><input id="evFilter" type="search" placeholder="ID, время или содержание" aria-label="Поиск по свидетельствам"><div id="evList"></div>`;
 $('#srt').onclick=()=>save(D.srt,'Episode-1.srt');$('#saveData').onclick=()=>save(JSON.stringify(D,null,2),'Bee Swarm Simulator.json','application/json');
 const filter=()=>$('#evList').innerHTML=Object.values(D.ev).filter(r=>match([r.id,time(r.id),r.statement,tags[r.kind]].join(' '),$('#evFilter').value)).map(r=>`<div class="evi">${btn(r.id,r.id+' · '+time(r.id))}<div><small>${tags[r.kind]}</small><p>${esc(r.statement)}</p></div></div>`).join('')||'Ничего не найдено.';
 $('#evFilter').oninput=filter;filter()
 }else if(k==='report')report(a);
 else if(k==='timeline')timeline(a);
 else if(['pictures','mechanics','sounds'].includes(k))library(a,k);
 else visuals(a,k)
}
function balance(a){
 const charts=[
 ['Яйцо','мёда',[[40,23670],[210,272151],[211,612527],[212,2067580]],'Последняя видимая цена в 87,35 раза выше первой. Между кадрами были другие покупки. Четыре наблюдения не дают формулу роста или скорость заработка.'],
 ['Рюкзак','пыльцы',[[6,200],[7,3500],[132,18750],[48,37500]],'Предел в последних двух кадрах удвоился. При одинаковом сборе это позволяет реже возвращаться к улью. Влияние каждого усиления по отдельности не измерено.'],
 ['Альбом','билетов',[[98,20],[213,50]],'Расширение с 16 до 24 мест стоит 20 билетов, следующая ступень до 32 — 50. За восемь дополнительных мест просят в 2,5 раза больше.']];
 a.innerHTML=`<p>Сравните цены и вместимость в конкретные моменты ролика. Высота столбца показывает значение на экране. Нажмите на столбец, чтобы проверить кадр.</p>
 <div class="switch" id="chartChoice">${charts.map(([h],i)=>`<button data-chart="${i}">${h}</button>`).join('')}</div><div id="graph"></div>
 <h2>Хватит ли мёда?</h2><p>На отметке 05:35 доступно 24 375 мёда. Сравнение ниже подставляет этот запас к предложениям из разных моментов эпизода.</p>
 <div class="math"><div class="pair"><label>Запас мёда<input type="number" id="wallet" min="0" max="1000000000" step="1" value="24375"></label><label>Цель<select id="cost"></select></label></div><div id="change" aria-live="polite"></div><button id="restore">К исходным значениям</button></div>
 <h2>Сколько даёт улучшение?</h2><p>Для сравнения задайте, сколько пыльцы нужно принести домой, и выберите две сумки. Можно оценить экономию времени, если известна длительность дороги туда и обратно.</p>
 <div class="math"><div class="pair"><label>Цель в пыльце<input type="number" id="pollen" value="250000" min="1" max="1000000000"></label><label>Дорога за рейс, секунд<input type="number" id="seconds" placeholder="Не измерено" min="0" max="86400"></label>
 ${['До','После'].map((h,i)=>`<label>${h} улучшения<select id="cap${i}">${charts[1][2].map(([n,v],j)=>`<option value="${v}" ${j===i+2?'selected':''}>${fmt(v)} · ${time(n)}</option>`).join('')}</select></label>`).join('')}</div><div id="trips" aria-live="polite"></div><p class="note">Число рейсов округлено вверх. Считаем полные сумки и последнюю партию. Конверсия на поле, бонусы, время сбора и разгрузки исключены. Длительность дороги вводит читатель.</p></div>
 <h2>Наблюдения и расчёты</h2><div id="dataset"></div><a href="#events" class="call">События и награды →</a>`;
 function chart(i){
 let [name,unit,values,note]=charts[i],max=Math.max(...values.map(t=>t[1]));
 $$('[data-chart]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.chart===i));
 $('#graph').innerHTML=`<p class="note">${name} · ${unit}</p><div class="plot">${values.map(([id,n])=>`<button class="bar" data-e="${eid(id)}"><strong>${fmt(n)}</strong><i style="height:${Math.max(1,n/max*145)}px"></i><span>${time(id)}</span></button>`).join('')}</div><p class="insight">${note}</p>`
 }
 $$('[data-chart]').forEach(b=>b.onclick=()=>chart(+b.dataset.chart));chart(0);
 let prices=D.tabs.shops.filter(x=>x.currency==='мёд'&&Number(x.price)>0);
 $('#cost').innerHTML=prices.map((x,i)=>`<option value="${i}">${esc(x.item)} · ${fmt(x.price)} · ${time(x.evidence)}</option>`).join('');
 function update(){
 let x=prices[+$('#cost').value],n=$('#wallet').valueAsNumber,rem=n-Number(x.price);
 $('#change').innerHTML=Number.isInteger(n)&&$('#wallet').checkValidity()?`<h3>${rem<0?'Не хватает':'Останется'} ${fmt(Math.abs(rem))} мёда</h3><p>${fmt(n)} − ${fmt(x.price)} = ${fmt(rem)} ${btn(x.evidence)}</p>`:'Укажите целое число от 0 до 1 000 000 000.';
 let target=$('#pollen').valueAsNumber,seconds=$('#seconds').value,before=Math.ceil(target/Number($('#cap0').value)),after=Math.ceil(target/Number($('#cap1').value)),diff=before-after;
 $('#trips').innerHTML=Number.isInteger(target)&&$('#pollen').checkValidity()&&$('#seconds').checkValidity()?`<div class="totals">${stats([[fmt(before),'рейсов до'],[fmt(after),'рейсов после'],[seconds===''?'—':fmt(Math.abs(diff)*seconds)+' с',diff<0?'дополнительная дорога':'экономия на дороге']])}</div>`:'Проверьте значения. Нужна положительная целая цель и неотрицательное время пути.'
 }
 $$('#content input,#content select').forEach(c=>c.oninput=update);$('#restore').onclick=()=>{$('#wallet').value=24375;$('#cost').value='0';update()};update();table($('#dataset'),'balance',true)
}


function visuals(a,k){
 if(k==='screen'){
 a.innerHTML=`<p>Шесть способов прочитать состояние игры по кадру. Откройте снимок, чтобы увидеть движение до и после. Все изображения получены из эпизода.</p>
 <a href="#plans" class="call">Открыть интерактивную разметку и карту →</a>
 ${gallery([70,68,32,115,128,30])}<h2>Палитра поля</h2><p>Образцы взяты из кадра 05:10. Медиана области 9 × 9 пикселей. Выберите цвет, чтобы найти его в кадре.</p><div class="palette">${D.tabs.palette.map((p,i)=>`<button data-tone="${i}"><i style="background:${p.hex}"></i><b>${p.hex}</b> ${esc(p.role)}</button>`).join('')}</div>
 <div class="sourcepic"><img src="${shot(30)}" alt="Цветы и семя"><span id="pin"></span></div><p id="tone" aria-live="polite"></p>`;
 function tone(i){let p=D.tabs.palette[i];$('#pin').style.cssText=`top:${p.y/720*100}%;left:${p.x/1280*100}%`;$('#tone').textContent=p.role+' · '+p.hex+' · X '+p.x+', Y '+p.y;$$('[data-tone]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.tone===i))}
 $$('[data-tone]').forEach(x=>x.onclick=()=>tone(+x.dataset.tone));tone(0);return
 }
 if(k==='icons'){a.innerHTML=`<p>Личные цели и общее испытание видны одновременно. На небольшом экране больше всего места требуют список задач и всплывающие сообщения.</p><a class="call" href="#plans">Исследовать зоны экрана →</a>${fig(70)}<div id="dataset"></div>`;table($('#dataset'),'ui');return}
 if(k==='effects'){a.innerHTML=`<p>В ролике есть монтажные увеличения. У каждого примера можно открыть короткий повтор и сопоставить форму сигнала с действием.</p>${D.effects.map((p,i)=>`<div class="study"><h3>${['Числа над клетками','Область действия','Предупреждение и удар','Перегруженное поле','Согласие и результат'][i]}</h3><p>${esc(p)}</p><div class="pair">${[[14,30],[57,58],[100,139],[83,144],[93,115]][i].map(id=>fig(id)).join('')}</div></div>`).join('')}<a class="call" href="#mechanics">Отклик всех 175 сцен →</a>`;return}
 a.innerHTML=`<div class="row"><select id="layer" aria-label="Экран или схема"><option>Экран игрока</option><option>Маршруты от улья</option></select><button id="mark">Скрыть метки</button><button id="minus" aria-label="Отдалить">−</button><button id="plus" aria-label="Приблизить">+</button><button id="fit">Вписать</button></div><p class="note" id="note"></p>
 <div class="viewport"><div class="sourcepic" id="plan"></div></div><div class="key" id="key"></div><div id="annotation" class="tint"></div>`;
 let zoom=100,show=true;
 const desc=['Слева поручения. Завершение окрашивает строку и указывает, к кому идти за наградой.','Сверху деньги и заполненность рюкзака. Один счётчик подсказывает покупку, второй — возвращение.','Таймер и уровень испытания видны справа. Игрок может решить, отвлекаться ли от задания.','Справа внизу видно, что получено. Длинная серия выдач быстро вытесняет предыдущие строки.','Нижняя полоса оставляет расходники под рукой. Процесс назначения не показан.','Индикатор на рюкзаке позволяет заметить заполнение, не отрывая взгляда от героя.'];
 const resize=()=>{$('#plan').style.width=zoom+'%';$('#minus').disabled=zoom<=100;$('#plus').disabled=zoom>=300};
 function draw(){
  const map=$('#layer').selectedIndex===1,entries=map?D.level.nodes:D.hud.regions;
  $('#note').textContent=map?'Выберите точку маршрута, чтобы открыть связанный эпизод.':D.hud.note;
  $('#plan').innerHTML=`<img src="${map?file('level.png','level.png'):shot(70)}" alt="${map?'Схема маршрутов':'Интерфейс в 18:30'}">`+entries.map(({bbox:b,label:l},i)=>{
   let [x,y,w,h]=b.map((n,j)=>100*n/(map?(j%2?790:1320):1));
   return `<button class="hot" data-area="${i}" style="top:${y}%;left:${x}%;height:${h}%;width:${w}%" aria-label="${l}" ${show?'':'hidden'}><b>${i+1}</b></button>`}).join('');
  $('#key').innerHTML=entries.map((x,i)=>`<button data-area="${i}">${i+1} · ${esc(x.label)}</button>`).join('');
  function choose(i){let r=entries[i];$('#annotation').innerHTML=`<h3>${esc(r.label)}</h3><p>${esc(map?dict[r.evidence].result_state:desc[i])}</p>${btn(r.evidence,'Проверить · '+time(r.evidence))}`;$$('[data-area]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.area===i))}
  $$('[data-area]').forEach(x=>x.onclick=()=>choose(+x.dataset.area));choose(0);zoom=100;resize()
 }
 $('#mark').onclick=e=>{show=!show;$$('.hot').forEach(x=>x.hidden=!show);e.target.textContent=show?'Скрыть метки':'Показать метки'};
 $('#minus').onclick=()=>{zoom-=50;resize()};$('#plus').onclick=()=>{zoom+=50;resize()};$('#fit').onclick=()=>{zoom=100;resize()};$('#layer').onchange=draw;draw()
}
function library(a,k){
 const audio=k==='sounds',pics=k==='pictures',group=audio?'cat':'group';
 let all=D.scenes.slice(),num=0,found,per=audio?10:12;
 if(pics)all=all.concat(Object.values(D.ev).filter(r=>r.frame&&!dict[r.id]).map(r=>({id:r.id,group:'Дополнительные кадры',title:r.statement,time:time(r.id)}))).sort((x,y)=>x.time.localeCompare(y.time));
 let groups=[...new Set(all.map(x=>x[group]))];
 const family=D.families.map(([h,p])=>`<p><b>${esc(h)}.</b> ${esc(p).replace(/\d\d:\d\d/g,t=>{let m=D.scenes.find(x=>x.time===t);return m?btn(m.id):t})}</p>`).join('');
 a.innerHTML=`<p>${audio?'В 12 из 175 фрагментов различим вероятный игровой сигнал. В 121 его выделить не удалось. На записи одновременно слышны игра, музыка, голос и монтаж. Образцы содержат общий звук.':pics?'182 кадра из ролика. По нажатию доступны увеличенный кадр и связанные материалы.':'175 наблюдений включают отдельные стадии и состояния одних и тех же систем. Выберите сцену, чтобы сравнить действие, отклик и результат.'}</p>
 ${audio?`<details class="faq"><summary>Семь повторяющихся звуков и таймкоды</summary>${family}</details><details class="faq"><summary>Голос, монтаж и ограничения</summary>${D.voices.filter(t=>!t.startsWith('##')).map(t=>`<p>${esc(t)}</p>`).join('')}</details>`:''}
 <div class="row filters" id="libbar"><input id="query" type="search" placeholder="Поиск по названию, времени, ID" aria-label="Поиск по сценам"><select id="kind" aria-label="Раздел"><option value="">Все · ${all.length}</option>${groups.map(g=>`<option value="${esc(g)}">${esc(g)} · ${all.filter(x=>x[group]===g).length}</option>`).join('')}</select><button id="reset">Сбросить</button>${audio?'<button id="audioExport">CSV ↓</button>':''}</div>
 <div id="listing"></div>`;
 function draw(){
 found=all.filter(x=>(!$('#kind').value||x[group]===$('#kind').value)&&match(Object.values(x).join(' '),$('#query').value));
 let list=found.slice(num*per,(num+1)*per);
 $('#listing').innerHTML=(audio?list.map(c=>`<div class="audioRow"><div>${btn(c.id)} <small>${esc(c.cat)}</small><h4>${esc(c.title)}</h4><p>${esc(c.sound)}</p></div><audio controls preload="none" src="${sound(c.id)}" aria-label="${esc(c.title)}"></audio></div>`).join(''):`<div class="gallery">${list.map(x=>`<div>${fig(x.id)}<small>${x.id} · ${esc(x.group)}</small><h4>${esc(x.title)}</h4>${pics?'':`<p>${esc(x.action)}</p>`}</div>`).join('')}</div>`)+pager(found,num,per);
 if(audio)$('#audioExport').disabled=!found.length;
 connect(n=>{num=n;draw();$('#libbar').scrollIntoView()})
 }
 if(audio){$('#kind').value='Вероятно игра';$('#audioExport').onclick=()=>csv(found.map(({id,title,time,cat,sound})=>({id,title,time,cat,sound})),'Звуки')}
 $('#reset').onclick=()=>{$('#kind').value='';$('#query').value='';num=0;draw()};
 $('#kind').onchange=$('#query').oninput=()=>{num=0;draw()};draw()
}
function timeline(a){
 a.innerHTML=`<p>Выберите одну из 15 частей или откройте нужную минуту. На листе видны кадры исходника. Короткие повторы доступны под ним.</p>
 <label>Часть<select id="chapter">${D.chapters.map((c,i)=>`<option value="${i}">${pad(i+1)} · ${esc(c.theme)}</option>`).join('')}</select></label>
 <div class="row filters"><button id="prev" aria-label="Предыдущая минута">←</button><select id="minute" aria-label="Минута">${D.minutes.map((s,i)=>`<option value="${i}">${tm(i*60)}–${i===45?'45:12':tm(i*60+60)}</option>`).join('')}</select><button id="next" aria-label="Следующая минута">→</button></div>
 <div id="sheet"></div><h3 class="spaced">Найти минуту</h3><input id="cc" type="search" placeholder="Слово из описания или английской речи" aria-label="Поиск по хронологии"><div id="ccresults"></div>`;
 function go(i,part){
  $('#minute').value=i;$('#chapter').value=part??D.chapters.findIndex(c=>i*60>=+c.start_s&&i*60<+c.end_s);
  $('#prev').disabled=i===0;$('#next').disabled=i===45;
  let m=D.minutes[i],sc=D.scenes.filter(c=>Math.floor(sec(c.time)/60)===i),chapter=D.chapters[+$('#chapter').value];
  $('#sheet').innerHTML=`<div class="label">Часть ${+$('#chapter').value+1} · ${tm(chapter.start_s)}–${tm(chapter.end_s)}</div><p>${esc(m.notes)}</p><button class="full" data-image="${m.segment}" aria-label="Открыть лист кадров"><img src="${file(m.segment+'.webp','sheets/'+m.segment+'.jpg')}" alt="Кадры за минуту ${i+1}"></button>
  ${sc.map(c=>btn(c.id,c.time+' · '+c.title)).join(' ')||'<p class="note">У этого интервала есть лист кадров. Отдельных коротких повторов нет.</p>'}`
 }
 $('#chapter').onchange=e=>go(Math.floor(+D.chapters[e.target.value].start_s/60),+e.target.value);
 $('#minute').onchange=e=>go(+e.target.value);$('#prev').onclick=()=>go(+$('#minute').value-1);$('#next').onclick=()=>go(+$('#minute').value+1);go(0);
 $('#cc').oninput=e=>{let q=e.target.value.trim();let items=[...D.minutes.map((m,i)=>[tm(i*60),m.notes]),...D.cc].filter(([t,s])=>match(t+' '+s,q));
 $('#ccresults').innerHTML=q?`<p>Совпадений · ${items.length}. Распознавание речи автоматическое.</p>`+items.map(([t,s])=>`<button class="line" data-min="${Number(t.slice(0,2))}">${t} · ${esc(s)}</button>`).join(''):'';
 $$('[data-min]').forEach(b=>b.onclick=()=>{go(+b.dataset.min);$('#chapter').scrollIntoView()})}
}
function report(a){
 const block=t=>textLinks(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
 a.innerHTML=D.report.map(t=>{
 if(t.startsWith('![')){let x=t.match(/!\[(.*?)\]\((.*?)\)/);return `<figure><img alt="${esc(x[1])}" src="${file(x[2],x[2])}"><figcaption>${esc(x[1])}</figcaption></figure>`}
 if(t.startsWith('|'))return '<div class="scroll"><table>'+t.split('\n').filter(l=>!l.startsWith('| ---')).map(l=>'<tr>'+l.slice(1,-1).split('|').map(v=>'<td>'+block(v)+'</td>').join('')+'</tr>').join('')+'</table></div>';
 if(t.startsWith('#'))return t.startsWith('###')?'<h3 class="spaced">'+esc(t.slice(4))+'</h3>':'<h2>'+esc(t.replace(/^#+ /,''))+'</h2>';
 if(t.startsWith('[Поминутный'))return '<p><a href="#timeline">Хронология</a> · <a href="#tables">Таблицы</a> · <a href="#refs">Источники</a></p>';
 return t.split('\n').map(l=>'<p>'+block(l.replace(/^- /,''))+'</p>').join('')
 }).join('')
}


let trail=[];
function pauseAll(except){$$('video,audio').forEach(x=>{if(x!==except&&!x.paused)x.pause()})}
document.addEventListener('play',e=>pauseAll(e.target),true);
function openBox(title,body){
 pauseAll();modal.innerHTML=`<div class="row modalbar">${trail.length>1?'<button id="back">←</button>':''}<h3 id="modalName">${esc(title)}</h3><button data-close aria-label="Закрыть">✕</button></div><div class="inside">${body}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('locked');
 if($('#back'))$('#back').onclick=()=>{trail.pop();evidence(trail.pop())}
}
function evidence(id){
 let c=dict[id],e=D.ev[id];
 if(!e)return;trail.push(id);
 let kind=tags[e.kind]||e.kind;
 if(!c){
 openBox(id+' · '+time(id)+' · '+kind,`${e.frame?`<img src="${shot(id)}" alt="${esc(e.statement)}">`:''}<p>${textLinks(e.statement)}</p>${e.kind==='voice'?`<details class="faq"><summary>Фрагмент автоматической расшифровки</summary>${D.cc.filter(([t])=>sec(t)>=sec(time(id))-3&&sec(t)<=sec(e.end.slice(3,8))).map(([t,s])=>`<p>${t} · ${esc(s)}</p>`).join('')}</details>`:''}`);return
 }
 openBox(c.time+' · '+c.title,`<div class="media"><video id="video" controls playsinline preload="none" poster="${shot(id)}" src="${clip(id)}"></video><img id="still" hidden src="${shot(id)}" alt="${esc(c.title)}"></div>
 <div class="row tools"><button class="primary" id="replay">${playerIcon} Повтор · 5 с</button><button id="photo">Стоп-кадр</button><button id="stop">Стоп</button><small>${id} · ${e.start.slice(3,8)}–${e.end.slice(3,8)}</small></div>
 <p class="insight">${esc(c.feedback)}</p>
 <dl>${[['Условие',c.input_state],['Действие',c.action],['Результат',c.result_state],['Ощущение и границы',c.edge_case],['Звук · '+c.cat,c.sound]].map(([h,v])=>`<dt>${esc(h)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 <audio controls preload="none" src="${sound(id)}" aria-label="Только звук"></audio>
 <p class="note">Звук общей дорожки. Визуальный момент — примерно на второй секунде.</p>
 <div class="row">${single?'':`<a href="${c.dir}index.html">Отдельная карточка ↗</a><a href="${c.dir}mix.mp3" download>MP3 ↓</a>`}<a href="${shot(id)}" download="${id}.${single?'webp':'jpg'}">Кадр ↓</a><a href="${clip(id)}" download="${id}.mp4">Видео ↓</a></div>`);
 let v=$('#video'),s=$('#still'),a=$('#modal audio');
 const show=bool=>{s.hidden=!bool;v.hidden=bool;$('#photo').textContent=bool?'К видео':'Стоп-кадр'};
 $('#replay').onclick=()=>{show(false);a.pause();a.currentTime=0;v.currentTime=0;v.play().catch(()=>{})};
 $('#stop').onclick=()=>{pauseAll();a.currentTime=0;v.currentTime=0;show(true)};
 $('#photo').onclick=()=>{v.pause();show(s.hidden)}
}
modal.addEventListener('close',()=>{pauseAll();modal.replaceChildren();trail=[];document.body.classList.remove('locked')});
modal.onclick=e=>{if(e.target===modal&&e.target===document.elementFromPoint(e.clientX,e.clientY)){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
document.addEventListener('click',e=>{
 let t=e.target.closest('button,a');if(!t)return;
 if($('#files')&&(!t.closest('#files')||t.tagName==='A'))$('#files').open=false;
 if(t.dataset.e)evidence(t.dataset.e);
 if(t.dataset.image){let name=t.dataset.image;openBox('Лист кадров · '+name,`<img src="${file(name+'.webp','sheets/'+name+'.jpg')}" alt="Контактный лист">`)}
 if(t.hasAttribute('data-print'))window.print();
 if(t.hasAttribute('data-up'))window.scrollTo(0,0);
 if(t.hasAttribute('data-close'))modal.close();
 if(t.id==='skip'){e.preventDefault();root.focus();return}
 if(t.tagName==='A'&&t.hash&&t.hash===location.hash){e.preventDefault();route()}
});
document.addEventListener('click',e=>{if(!e.target.closest('#files'))$('#files').open=false});
window.addEventListener('scroll',()=>onScroll(),{passive:true});window.addEventListener('resize',()=>onScroll());
function route(){
 let key=location.hash.slice(1)||fileStart;
 if(!Object.hasOwn(chapters,key)&&!Object.hasOwn(names,key))key=fileStart;
 const isConcept=Object.hasOwn(chapters,key);
 const sideY=$('#side')?.scrollTop||0;
 if(modal.open)modal.close();
 pauseAll();$('#files')?.removeAttribute('open');
 if(!isConcept||!Object.hasOwn(chapters,page)){onScroll=()=>{};top(isConcept);isConcept?concept():atlas(key)}
 if($('#side')){let side=$('#side'),active=$('#side a[aria-current]');side.scrollTop=sideY;if(active&&(active.offsetTop<side.scrollTop||active.offsetTop>side.scrollTop+side.clientHeight-active.offsetHeight))side.scrollTop=active.offsetTop-side.clientHeight/2}
 page=key;document.title='Bee Swarm Simulator · '+(isConcept?'Концепт игры':names[key]);
 if(isConcept&&key!=='idea')$('#'+key).scrollIntoView();else window.scrollTo(0,0);onScroll()
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',route);route();
})();
