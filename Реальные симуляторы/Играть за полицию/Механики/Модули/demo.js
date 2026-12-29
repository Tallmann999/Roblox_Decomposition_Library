(()=> {
  'use strict';
  const d=document.getElementById('demo'), card=window.card;
  if (!d || !card) return;
  const id=Number(card.id), num=String(id).padStart(2,'0');
  // Номер совпадает с папкой механики. Надписи ниже относятся к схеме.
  const cases=[
    null,
    ['Вызвать машину','Терминал у участка','Патрульная машина на парковке'],
    ['Сравнить условия','Свободная машина','Для Charger Classic осталось 475 XP'],
    ['Ответить на вызов','Предложение диспетчера','Статус изменился на En Route'],
    ['Сверить экипажи','Список происшествий','У взлома пока нет экипажа'],
    ['Открыть список','Текущий вызов','Для другого дела видна кнопка Switch'],
    ['Пройти поворот','Улица перед перекрёстком','Зелёная полоса ведёт через поворот'],
    ['Замедлиться','Участок перед въездом · 61 MPH','У ворот показания снижаются до 12 и 10 MPH'],
    ['Включить маяки','Патрульная машина','Красный и синий отблески'],
    ['Показать контакт','Преграда на пути','В точке удара видны обломки'],
    ['Сравнить освещение','Город днём','Ночью сильнее видны окна и фонари'],
    ['Выбрать сектор','Радиальное меню','Выделен сектор Transport'],
    ['Показать запись','Обычный обзор','Появилась индикация REC'],
    ['Следить за меткой','Дистанция до цели · 120 ft','Дистанция выросла до 170 ft и сократилась до 140 ft'],
    ['Задать вопрос','Разговор через окно','Рядом с ответом остаётся меню'],
    ['Подать команду','Персонаж в поле зрения','Персонаж поднимает руки'],
    ['Идти по следам','Цель уходит по парковке','На земле появляется цепочка следов'],
    ['Проверить действия','Цель на ногах','У лежащего персонажа доступны медики и арест'],
    ['Надеть наручники','Персонаж перед офицером','Меню меняется после фиксации'],
    ['Сопроводить','Офицер и задержанный','Персонажи движутся вместе'],
    ['Посадить в машину','Свободное заднее место','На месте виден пассажир'],
    ['Найти вход','Ворота у участка','Дверь Booking рядом со стойкой шин'],
    ['Показать оформление','Пункт приёмки','После оформления видна камера'],
    ['Открыть BOLO','Ориентировки в терминале','Номер автомобиля рядом с кнопкой Run'],
    ['Вызвать EMS','Ожидание у машины','Сначала видна команда помощи, позже на месте медики'],
    ['Проводить медиков','Медики на месте','Скорая уехала, дело всё ещё в списке'],
    ['Показать штраф','Машина у гидранта','В квитанции указано $75'],
    ['Показать экипажи','Вызов к банку','В карточке банка перечислены экипажи'],
    ['Найти транспорт','Меню задержанного','В эфире есть запрос, его связь с фургоном не доказана'],
    ['Проверить отметку','Персонаж на стоянке','У T. Evans одновременно видны CLEAR и Arrest'],
    ['Показать квитанцию','Напиток на пляже','В квитанции указано $75'],
    ['Сопоставить роли','Трое в одном деле','В рапорте один арест и два отпущенных свидетеля'],
    ['Прочитать рапорт','Дело на стоянке','В этом рапорте указано +325 XP'],
    ['Показать повышение','Прежнее звание','На экране появилось новое звание'],
    ['Открыть досье','Ранг и общий опыт','Видны отдельные счётчики за службу'],
    ['Проверить открытие','Машина в автопарке','В уведомлении указан Charger Classic'],
    ['Сменить жилет','Светлый дорожный жилет','Видна тёмная модель с карманами'],
    ['Выбрать предмет','Набор снаряжения','У выбранного предмета видна команда Remove'],
    ['Посмотреть условия','Закрытая вкладка SWAT','Цена пропуска видна, покупки нет'],
    ['Показать задержание','Второй слот снаряжения','За вспышкой в кадре появляются наручники'],
    ['Сопоставить команды','Задержанный у машины','Передача другому игроку и посадка показаны отдельно'],
    ['Открыть историю','Журнал MDT','У номера видна отметка ALPR HIT'],
    ['Проследить маршрут','До YEF C60 осталось 770 м','После отметки 170 м расстояние сократится до 5 м'],
    ['Показать эвакуацию','Машина у тротуара','Машина на платформе эвакуатора'],
    ['Показать извлечение','У двери доступно Pull Out','Персонаж на дороге рядом с машиной'],
    ['Подобрать картину','У картины есть команда Pick Up','Картина в руках, зачёт не показан'],
    ['Сменить ракурс','Наружный вид','Дорога видна из салона'],
    ['Проверить диалог','Свидетель с телефоном','Можно попросить показать видео'],
    ['Поднести портфель','На дороге есть команда Pick Up','Портфель по пути к окнам банка']
  ];
  // Короткое упражнение помогает отделить видимое состояние от предположений.
  const tests=[
    null,
    [true,'Для закреплённой машины есть команда Bring It Here.','У текущего автомобиля в автопарке видна именно эта команда.'],
    [false,'Чтобы получить Charger Classic, обязательно платить.','У карточки есть остаток по опыту и отдельная цена открытия. Платёж не показан.'],
    [true,'Расстояние до пляжа видно ещё до ответа на вызов.','В предложении рядом с адресом указано 0,5 мили. Рядом есть подсказка Y.'],
    [false,'За каждым вызовом может быть закреплён только один экипаж.','На кадре в 00:35 у взлома уже указаны два экипажа.'],
    [true,'Текущий вызов и доступные для переключения дела помечены разными командами.','Возле текущего дела видна кнопка Leave, у других есть Switch.'],
    [true,'Ориентир на дороге дублирует навигацию в углу экрана.','На дороге видна широкая зелёная линия, в углу остаётся мини-карта.'],
    [false,'По ролику можно точно вычислить время разгона от нуля до 60 миль в час.','Для такого замера нужен непрерывный старт с нуля на одном участке. Монтаж разрывает наблюдение.'],
    [false,'Все встречные машины уступают при включённых маяках.','Видимый световой сигнал сам по себе ничего не сообщает о правилах движения остальных машин.'],
    [false,'Столкновение автоматически списывает плату за ремонт.','Обломки видны, но связанного с ударом списания денег нет в данных эпизода.'],
    [true,'На ночных улицах фасады выделяются светящимися окнами.','Проверьте контраст башен с тёмным небом за оградой.'],
    [false,'Подсветка сектора доказывает, что служба уже приехала.','Выбор пункта, подтверждение в эфире и прибытие — три разных состояния.'],
    [false,'REC подтверждает запись отдельного видеофайла на компьютер.','Видна индикация камеры. Сохранение файла вне игры не демонстрируется.'],
    [true,'Расстояние над машиной в этом эпизоде указано в футах.','Возле метки читается ft. На другом экране GPS использует метры.'],
    [true,'У окна машины доступны и проверка документов, и команда выйти.','В меню у водителя видны Ask for ID и Step Out.'],
    [false,'Поднятые руки уже означают завершённый арест.','Рядом с персонажем по-прежнему видны дополнительные команды.'],
    [true,'В погоне на парковке траекторию показывают следы на земле.','Светлые отпечатки продолжаются по асфальту за бегущим персонажем.'],
    [false,'По одному падению можно установить точное здоровье персонажа.','Видна смена позы. Число очков здоровья в этом переходе не показано.'],
    [true,'В меню задержанного есть возможность снять наручники.','Видна команда Uncuff. Последствия её применения требуют отдельного наблюдения.'],
    [false,'Когда персонаж оказался в руках офицера, дело уже закрыто.','Перенос меняет положение персонажа. Итог дела проверяют отдельно по рапорту.'],
    [true,'У занятого заднего места есть действие Take Out.','Это подсказка для извлечения пассажира. Сравните с Seat in Car при посадке.'],
    [false,'Любой въезд в гараж автоматически выдаёт награду.','Въезд и оформление показаны отдельными эпизодами. Условие выдачи награды не установлено.'],
    [true,'Участок разделяет зону оформления и помещение с решётками.','В записи видны стойка приёмки, место для фото и отделённая решёткой камера.'],
    [true,'В ориентировке можно сопоставить описание машины и номер.','Модель, цвет, табличка и кнопка Run размещены в одной строке.'],
    [false,'Из ролика известно точное время прибытия медиков во всех вызовах.','Реплики диспетчера и смонтированный эпизод не устанавливают универсальный таймер.'],
    [true,'Уезд машины медиков можно увидеть при активном исходном вызове.','После отъезда проверьте список вызовов в правом верхнем углу.'],
    [false,'Штраф $75 подтверждает, что офицер сразу получил $75.','Номинал квитанции и изменение баланса игрока нужно проверять по отдельности.'],
    [true,'У вызова к банку одновременно указано несколько экипажей.','Число экипажей в списке меняется. На одном из кадров видно пять.'],
    [false,'Пункт Call Transport подтверждает завершённую перевозку.','В кадре есть команда вызова. Для подтверждения перевозки нужен кадр посадки и отъезда.'],
    [false,'Метка CLEAR закрывает все дела в районе.','Она расположена у конкретного персонажа. Список активных вызовов существует отдельно.'],
    [true,'В квитанции есть причина штрафа, связанная с напитком.','Видны Energy Drink on Beach и сумма $75.'],
    [true,'В одном рапорте есть участник и два свидетеля.','У одного человека указан арест, у двух свидетелей — освобождение.'],
    [false,'За каждый арест начисляют ровно 325 XP.','За драку в рапорте указано +325 XP. В двух банковских делах при двух арестах и одном побеге видны +75 и +250 XP (07:11 и 10:21). Формула неизвестна.'],
    [true,'Новое звание появляется поверх игрового мира.','В момент повышения видны плашка Promoted и название ранга.'],
    [false,'750 XP и 250 из 1000 XP обозначают один и тот же счётчик.','В досье показаны общий опыт и отдельная шкала продвижения внутри ранга.'],
    [false,'Открытие Charger Classic сразу заменило машину в движении.','Уведомление направляет игрока в автопарк. Мгновенная замена не подтверждена.'],
    [true,'В меню формы есть отдельная настройка головного убора.','Этот пункт подписан Headwear и отделён от жилета и формы.'],
    [true,'Уже экипированный предмет можно выбрать для снятия.','Для Baton видно действие Remove. Снизу расположены шесть ячеек снаряжения.'],
    [false,'Показ цены пропуска SWAT означает успешную покупку.','Доступна кнопка покупки. Чек, списание и выдача привилегий не показаны.'],
    [false,'Известна точная длительность действия электрошокера.','В кадре есть вспышка и смена инструмента. Монтаж не даёт надёжно измерить интервал до восстановления.'],
    [true,'Предложение передать задержанного и посадка в машину доступны одновременно.','На одном кадре справа есть выбор Y или N, а у двери — Seat in Car.'],
    [true,'В журнале номеров различаются отметки ALPR HIT и Pursuit.','В столбце примечаний рядом с номерами стоят разные типы событий.'],
    [false,'GPS по номеру YEF C60 показывает дистанцию в футах.','Именно эта метка использует метры, от 770 м до 5 м в показанных кадрах.'],
    [false,'Установлено, что каждый штраф автоматически вызывает эвакуатор.','Есть последовательность со штрафом и эвакуатором. Одного случая недостаточно, чтобы установить правило.'],
    [true,'У двери машины есть отдельная подсказка Pull Out.','Она появляется рядом с машиной до кадра, где персонаж лежит на дороге.'],
    [false,'За поднятую картину уже получена награда.','Видны команда Pick Up и затем картина в руках. Отдельного подтверждения награды нет.'],
    [true,'Зелёный маршрут можно видеть и из салона.','Он остаётся на дороге за лобовым стеклом.'],
    [false,'После разговора показано полное видео с телефона свидетеля.','Видны телефон и реплика с просьбой показать запись. Сам ролик не демонстрируется.'],
    [false,'Поднятый портфель сразу увеличил собственный баланс игрока на известную сумму.','Офицер несёт деньги к месту возврата. Даже благодарность за $54 000 в другом эпизоде (06:49) указывает на возвращённые средства. Личная выплата требует отдельной проверки.']
  ];
  const spec=cases[id];
  if (!spec) {d.textContent='Для этого эпизода схема не задана.';return;}
  const [label,opening,closing]=spec;
  const icons={
    play:'M6 4v16l13-8Z',pause:'M7 5v14M17 5v14',
    replay:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    reset:'M4 5v14M20 5v14L8 12Z',
    mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l5 6m0-6-5 6',
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q6 7 0 14'
  };
  const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
  d.dataset.case=num;
  d.setAttribute('role','region');
  d.setAttribute('aria-label','Интерактивная схема. '+card.title);
  d.innerHTML=`
    <div class="dp-head"><span class="dp-index">Схема действия · ${num}</span><span class="dp-stamp"></span></div>
    <div class="dp-display">
      <div class="dp-board">
        <div class="dp-stage" aria-hidden="true"></div>
        <div class="dp-status" role="status"></div>
      </div>
      <div class="dp-copy">
        <p class="dp-step"><span><strong>До</strong><span class="dp-before"></span></span></p>
        <p class="dp-step"><span><strong>Действие</strong><span class="dp-during"></span></span></p>
        <p class="dp-step"><span><strong>После</strong><span class="dp-after"></span></span></p>
        <div class="dp-actions">
          <button type="button" data-do="play"></button>
          <button type="button" data-do="reset" title="Остановить звук и вернуть начальное состояние">${icon('reset')} Сброс</button>
        </div>
      </div>
    </div>
    <div class="dp-marker" hidden><span></span><a target="_blank" rel="noopener" hidden>Открыть кадр ↗</a></div>
    <div class="dp-audio">
      <div class="dp-scrub">
        <div class="dp-track"><input type="range" min="0" max="1" value="0" step="0.01" aria-label="Позиция в записи, с"><span class="dp-tick"></span></div>
        <span class="dp-clock"></span>
      </div>
      <div class="dp-volume">
        <button type="button" data-do="mute" aria-label="Отключить звук"></button>
        <input type="range" min="0" max="100" step="1" value="60" aria-label="Громкость">
      </div>
      <audio preload="metadata" src="mix.mp3"></audio>
    </div>
    <div class="dp-alert" role="alert" hidden></div>
    <div class="dp-foot"><a href="mix.mp3" target="_blank" rel="noopener">Общий звук записи ↗</a> Речь, фон и игровые звуки на одной дорожке. Схема условная. Жёлтая метка показывает момент отклика в примере.</div>
    <details class="dp-check">
      <summary>Проверить наблюдение</summary>
      <div class="dp-exercise">
        <p>Подтверждает ли запись это утверждение?</p>
        <strong class="dp-question"></strong>
        <div class="dp-replies">
          <button type="button" data-choice="yes" aria-pressed="false">Да, подтверждает</button>
          <button type="button" data-choice="no" aria-pressed="false">Нет, не подтверждает</button>
        </div>
        <div class="dp-verdict" role="status"></div>
      </div>
    </details>`;
  const q=selector=>d.querySelector(selector);
  q('.dp-stamp').textContent=card.time;
  q('.dp-before').textContent=card.before;
  q('.dp-during').textContent=card.action;
  q('.dp-after').textContent=card.after;
  const marker=q('.dp-marker');
  if(card.feedback?.marker && card.feedback.effect){
    marker.hidden=false;
    q('.dp-marker span').textContent=card.feedback.marker+' · '+card.feedback.effect;
    const art=card.pics?.find(pic=>pic.time===card.feedback.marker);
    if(art && /^Кадры\/F[0-9]+\.jpg$/.test(art.file)){
      const link=q('.dp-marker a');link.href=art.file;link.hidden=false;
    }
  }
  const [yes,statement,explanation]=tests[id], verdict=q('.dp-verdict');
  q('.dp-question').textContent=statement;
  const replies=Array.from(d.querySelectorAll('[data-choice]'));
  function answer(selected) {
    replies.forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));
    if (!selected) {verdict.textContent='';return;}
    const correct=(selected.dataset.choice==='yes')===yes;
    verdict.dataset.correct=String(correct);
    verdict.textContent=(correct?'Верно. ':'Сверьте с кадром. ')+explanation;
  }
  replies.forEach(b=>b.addEventListener('click',()=>answer(b)));

  // Оригинальные векторные иллюстрации. Положение и время движения условны.
  const cyan='#62ecd1', blue='#76c1ff',orange='#ffc674',white='#eff7fc',
        red='#ff7585',ink='#0b1c2d',steel='#3e6683',slate='#23425a',dim='#adc6d8';
  const panel=(x,y,w,h,fill=ink,r=10,stroke='none',sw=2)=>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circle=(x,y,r,fill,stroke='none',sw=3)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const line=(path,color=white,width=3,fill='none',extra='')=>
    `<path d="${path}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}" ${extra}/>`;
  const txt=(x,y,value,size=23,color=white,anchor='middle')=>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
  const group=(x,y,content,s=1,opacity=1,angle=0)=>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})" opacity="${opacity}">${content}</g>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const pill=(x,y,w,value,color=cyan,size=21)=>
    panel(x-w/2,y-20,w,40,ink,9,color)+txt(x,y+7,value,size,color);
  const check=(x,y)=>circle(x,y,18,cyan)+line(`M${x-8} ${y}l6 6 11-13`,ink,4);
  const shield=(x,y,color=orange,s=1)=>group(x,y,
    line('M-42-34L0-48 42-34V-2Q41 35 0 51Q-41 35-42-2Z',color,4,ink)+
    line('M-27-6L0-22 27-6M-27 12L0-4 27 12',color,7),s);
  const road=()=>panel(0,84,620,148,'#142d40',0)+
    line('M0 92H620M0 224H620',steel,3)+line('M0 158H620','#547084',3,'none','stroke-dasharray="27 23"');
  function car(x,y,type='police',scale=1,sirens=0) {
    const van=type==='ems'||type==='van', police=type==='police';
    const color=police?'#172739':van?white:orange, roof=van?-59:-47;
    const lights=sirens>0?group(-21,roof-8,
      circle(-24,0,45,'#f6607d70')+circle(21,0,54,'#5eacff70')+
      line('M-42-16l-20-15M-18-20l-7-19',red,5)+line('M20-20l8-21M42-16l19-16',blue,5),
      1,sirens):'';
    const body=van?'M-101-59H32L65-17 100-10V29H-101Z':'M-101 25V-9L-70-17-44-47H25L59-17 98-10 103 25Z';
    return group(x,y,lights+line(body,'#91adc1',3,color)+
      (van?line('M-101 10H98',type==='ems'?red:steel,8)+
      (type==='ems'?line('M-53-44V-12M-69-28H-37',red,10):''):panel(-63,-13,120,36,police?white:orange,3)+
      line('M-62-20L-41-41H-13V-20Z',steel,2,steel))+
      line('M-6-20V-41H23L50-20Z',steel,2,steel)+
      (police?txt(-5,12,'ПАТРУЛЬ',17,ink)+panel(-45,roof-12,24,11,red,3)+panel(-21,roof-12,24,11,blue,3):'')+
      panel(82,-6,16,10,orange,3)+panel(-99,-5,9,13,red,2)+
      [-66,65].map(k=>circle(k,25,20,ink,'#7896ad',2)+circle(k,25,8,'#abbfd3')).join(''),scale);
  }
  function person(x,y,color=blue,scale=1,arms=0,angle=0,cap=false) {
    return group(x,y,
      circle(0,-62,19,'#ebc5a6')+(cap?line('M-20-67V-76Q-6-89 16-79L21-67Z',color,3,color)+line('M0-67H25',color,5):'')+
      line('M-12 0V39M12 0V39',dim,14)+panel(-23,-41,46,50,color,12)+
      [-1,1].map(s=>line(`M${s*20}-30L${s*34} ${-9-arms*34}L${s*34} ${6-arms*74}`,color,12)).join('')+
      (cap?panel(-21,-6,42,8,ink,2)+circle(10,-27,5,orange):''),scale,1,angle);
  }
  const cop=(x,y,s=1)=>person(x,y,blue,s,0,0,true);
  const cuffs=(x,y,s=1)=>group(x,y,circle(-24,0,15,ink,white,6)+circle(24,0,15,ink,white,6)+line('M-8 0H8',white,6),s);
  const terminal=(title,rows,active,f)=>panel(42,19,536,230,ink,18,steel)+
    txt(71,58,title,23,cyan,'start')+rep(3,i=>circle(495+i*22,49,5,i===2?cyan:steel))+
    rows.map(([name,value],i)=>{const y=75+i*54,sel=i===active&&f;
      return panel(61,y,498,46,sel?'#173e43':'#162f46',7,sel?cyan:'none')+
        txt(78,y+30,name,22,white,'start')+txt(540,y+30,value,22,sel?cyan:orange,'end');
    }).join('');
  const scanner=(x,y,r=50,color=cyan)=>group(x,y,
    line('M-28-50H-50V-28M28-50H50V-28M-28 50H-50V28M28 50H50V28',color,5),r/50);
  function buildings(night) {
    return rep(9,i=>{const h=43+(i*29%68);
      return panel(i*75-9,130-h,70,h,night?'#132c43':steel,3)+rep(6,j=>
        panel(i*75+j%3*20,139-h+Math.floor(j/3)*18,11,10,night&&((i+j)%3)?orange:'#6289a0',1));});
  }
  function picture(x,y,s=1) {
    return group(x,y,panel(-55,-62,110,124,'#cb9f58',2,orange,4)+
      panel(-45,-51,90,102,slate,0)+circle(16,-23,14,orange)+
      line('M-44 35L-16-16 5 15 18-3 44 31V50H-44Z','none',0,cyan),s);
  }
  function sketch(z,after,atCue) {
    const high=after?cyan:orange;
    const p=z*z*(3-2*z), flash=Math.sin(Math.PI*p);
    let g='';
    switch(id) {

      case 1:
        g=road()+panel(53,40,126,185,slate,8,steel)+panel(63,57,106,65,ink,3)+
          txt(116,97,'SPAWN',21,high)+rep(9,i=>panel(74+i%3*30,136+25*Math.floor(i/3),23,18,i===4?high:steel,3))+
          line('M220 78V227H569V78',steel,4)+group(395,158,car(0,0,'police',1.25),0.7+p*0.3,p);
        break;
      case 2:
        g=terminal('Автопарк · 25 XP',[['Explorer 2016','Бесплатно'],['Электровелосипед','Группа'],['Charger Classic','Ещё 475 XP']],after?2:0,true);
        break;
      case 3:
        g=panel(64,41,492,188,ink,15,steel)+circle(129,133,40,high)+txt(129,145,after?'✓':'Y',33,ink)+
          txt(193,91,'South Beach',29,white,'start')+txt(193,128,'Нарушение на пляже',24,dim,'start')+
          txt(193,184,after?'En Route · 0,6 мили':'Ответить · 0,5 мили',23,high,'start')+
          panel(193,144,307,5,slate,2)+panel(193,144,p*307,5,high,2);
        break;
      case 4:
        g=terminal('Очередь вызовов',[['Вручение ордера','2 экипажа'],['Взлом','0 экипажей'],['Вручение ордера','0 экипажей']],1,after);
        break;
      case 5:
        g=terminal('MDT · Вызовы',[['Ограбление банка','Leave'],['Вооружённый налёт','Switch'],['Спор о парковке','Switch']],after?1:0,true);
        break;
      case 6: {
        const path='M83 205H303V63H539';
        g=rep(12,i=>panel((i%4)*156-58,Math.floor(i/4)*144-60,112,100,slate,14))+
          line('M0 205H620M0 63H620M303 0V266M84 0V266M538 0V266','#45637a',24)+
          line(path,'#46bc8c',17)+line(path,white,3,'none','stroke-dasharray="6 17"')+
          circle(539,63,12,red,white)+txt(539,111,'Цель',21)+
          circle(83+Math.min(p*2,1)*220,205-Math.max(p*2-1,0)*142,19,ink,cyan,5)+
          group(83+Math.min(p*2,1)*220,205-Math.max(p*2-1,0)*142,line('M-6-9L10 0 -6 9Z',white,2,white),1,1,-90*Math.min(1,Math.max(0,p*10-4)));
        break;
      }
      case 7: {
        const speed=after?(atCue?12:10):61;
        g=road()+car(106+p*292,163,'police',.95)+circle(488,80,62,ink,steel)+
          line('M439 86A49 49 0 0 1 537 86',high,7,'none','stroke-dasharray="'+speed*1.9+' 200"')+
          txt(488,90,speed,32)+txt(488,121,'MPH',19,dim);
        break;
      }
      case 8:
        g=buildings(true)+road()+car(315,166,'police',1.56,Math.min(1,p*2));
        break;
      case 9:
        g=road()+car(125+p*229,164,'police',1.05)+line('M464 65V230',steel,17)+
          group(459,154,line('M-8 0L-49-33 -16-21 -23-65 3-34 25-62 17-11 38-20 23 10Z',orange,2,orange),1,p)+
          rep(5,i=>group(467+(i*19+18)*p,154+(i%2?34:-32)*p, panel(0,0,17,14,dim,2),1,p,i*15));
        break;
      case 10:
        g=panel(0,0,620,160,'#71b9ce',0)+circle(463,45,29,orange)+
          group(0,0,atCue?panel(0,0,620,160,'#d07856',0)+circle(440,64,35,orange):
          panel(0,0,620,160,'#17243c',0)+circle(463,45,29,white)+circle(477,39,26,'#17243c'),1,p)+
          buildings(after&&!atCue)+road()+car(277,172,'police',1.1)+line('M549 213V83H508',dim,7)+
          group(508,89,circle(0,0,13,orange)+line('M-8 0L-74 117H73L8 0Z','none',0,'#ffd6784b'),1,p);
        break;
      case 11:
        g=circle(207,133,119,ink,steel)+rep(12,i=>group(207,133,
          line('M-15-99H15',after&&i===9?cyan:steel,15),1,1,i*30))+
          group(207,133,line('M0 0L-103-27V27Z',cyan,2,'#62ecd142'),1,p)+
          circle(207,133,63,slate)+txt(207,141,after?'Transport':'Рация',20,high)+
          pill(455,94,198,'Поддержка',dim)+pill(455,158,198,'Перевозка',after?cyan:dim);
        break;
      case 12:
        g=road()+car(390,161,'police',1.18)+cop(166,173,1.08)+
          group(0,0,line('M33 87V34H91M529 34H587V87M33 181V234H91M529 234H587V181',white,5)+
          circle(79,72,10,red)+txt(133,81,'REC',26,white),1,p);
        break;
      case 13:
        g=road()+car(99,173,'police',.78)+car(282,173,'civil',.78)+car(472+47*flash,173,'civil',.78)+
          group(472+47*flash,60,pill(0,0,145,(after?(atCue?170:140):120)+' ft',orange,25)+line('M0 21V51',orange,3)+circle(0,51,6,red));
        break;
      case 14:
        g=car(158,171,'civil',1.28)+pill(164,57,266,after&&!atCue?'Ошибся поворотом':'Почему вы здесь?',high)+
          ['Запросить ID','Выйти из машины','Отпустить'].map((l,i)=>pill(436,73+i*59,258,l,after&&i===0?cyan:dim)).join('');
        break;
      case 15:
        g=cop(123,183,1.12)+person(310,183,orange,1.12,p)+scanner(310,150,78,high)+
          pill(494,120,190,'На землю',high)+pill(494,176,190,'Повернуться',dim);
        break;
      case 16:
        g=road()+cop(94+p*102,166,.9)+person(285+p*251,155,orange,.93)+
          rep(9,i=>group(248+i*29,195+12*Math.sin(i+1),panel(0,0,17,9,cyan,4),1,p*9>i?1:0,-11));
        break;
      case 17:
        g=road()+cop(110,184)+person(272,160+p*27,orange,1.06,0,p*90)+
          group(0,0,pill(474,106,199,'Call EMS',cyan)+pill(474,165,199,'Arrest',dim),1,p);
        break;
      case 18:
        g=cop(86+p*46,175)+person(237,175,orange)+group(237,171,cuffs(0,0,.92),1,p)+
          pill(437,104,219,after?'Взять · Grab':'Арест',high)+pill(437,161,219,after?'Снять · Uncuff':'Отпустить',dim);
        break;
      case 19:
        g=road()+car(516,145,'police',.85)+cop(95+145*p,172)+person(210+125*p,160,orange,.89,0,p*47)+
          cuffs(210+125*p,161,.73)+line('M135 231H409M390 218L409 231 390 244',cyan,5);
        break;
      case 20:
        g=car(348,166,'police',1.53)+scanner(293,118,32,high)+
          group(0,0,person(82+p*210,182-p*45,orange,1-p*.55),1,1-Math.max(0,5*p-4))+
          group(293,120,circle(0,-6,9,'#ebc5a6')+panel(-13,4,26,10,orange,5),1,Math.max(0,5*p-4))+
          pill(310,40,210,after?'Take Out':'Seat in Car',high);
        break;
      case 21:
        g=road()+panel(279,20,324,213,steel,4)+panel(297,72,198,161,ink,2)+txt(395,56,after?'BOOKING':'ГАРАЖ',22,high)+
          rep(2,i=>panel(304+i*95,76,88,150,'#825840',3)+panel(327+i*95,92,42,64,dim,1))+
          rep(2,i=>circle(546,116+i*68,35,ink,steel)+circle(546,116+i*68,14,dim))+car(105+p*78,181,'police',.93);
        break;
      case 22:
        g=panel(33,28,234,201,slate,9,steel)+txt(150,65,'BOOKING',24,white)+cop(152,176,.9)+
          panel(34,173,232,57,steel,3)+panel(355,30,229,199,ink,9,steel)+
          person(275+p*191,176,orange,1)+rep(6,i=>line('M'+(380+i*36)+' 36V226',dim,7));
        break;
      case 23:
        g=terminal('BOLO · Розыск',[['Угон · красный','SSM 0A7   ·   Run'],['Розыск владельца','AHK 4B7   ·   Run'],['Угон · серебристый','QFS V86   ·   Run']],1,after);
        break;
      case 24:
      case 25:
        g=road()+car(466,135,'civil',.86)+person(433,202,orange,.75,0,90)+
          car(id===24?-113+p*345:226+p*522,166,'ems',1.08,1)+
          group(0,0,person(343,180,red,.86),1,id===24?p:1-p)+
          pill(342,43,360,id===24?'Call EMS':'Дело в списке · 1 экипаж',id===24?cyan:orange);
        break;
      case 26:
      case 30: {
        const beach=id===30;
        g=(beach?line('M8 211Q64 185 116 211T239 211',blue,10)+person(117,151,orange,.95,1)+
            panel(163,73,25,48,cyan,5)+line('M163 82H187',white,3):
            car(108,167,'civil',.85)+panel(219,134,25,66,'#ffde54',8)+line('M212 158H251M214 198H250','#ffde54',10)+
            panel(217,130,29,13,blue,5))+
          group(0,0,panel(275,34,310,197,'#f3edda',8)+txt(303,78,'КВИТАНЦИЯ',22,ink,'start')+
          line('M304 98H557M304 162H557',steel,2)+txt(306,138,beach?'Напиток на пляже':'У гидранта',21,ink,'start')+
          txt(551,209,'$75',33,ink,'end'),1,p);
        break;
      }
      case 27:
        g=panel(381,77,205,127,slate,3,steel)+line('M362 77L483 20 605 77Z',dim,4,steel)+
          rep(4,i=>panel(393+i*54,88,16,104,dim,2))+txt(483,69,'БАНК',21)+
          car(359,205,'police',.68,1)+car(-69+p*227,188,'police',.85,1)+
          pill(176,63,266,after?(atCue?'Backup':'5 экипажей'):'Ограбление',high);
        break;
      case 28:
        g=person(141,167,orange,1.14)+cuffs(141,164)+group(0,0,pill(141,43,205,'1P74 · запрос',cyan),1,p)+
          ['Разговор','Запросить ID','Вызвать транспорт'].map((l,i)=>pill(402,74+i*59,271,l,i===2&&after?cyan:dim)).join('');
        break;
      case 29:
        g=panel(63,42,494,181,ink,14,steel)+person(157,157,orange,1.03)+scanner(157,139,70,high)+
          txt(273,93,'T. Evans',28,white,'start')+group(0,0,pill(322,157,115,'CLEAR',cyan)+pill(467,157,115,'Arrest',red),1,p);
        break;
      case 31:
        g=[['Свидетель','Отпущен'],['Участник','Арест'],['Свидетель','Отпущен']].map(([role,disposition],i)=>{
          const x=126+i*185;
          return person(x,141,i===1?orange:blue,.98)+txt(x,49,role,21)+
            (after?pill(x,219,164,disposition,i===1?orange:cyan):'');
        }).join('');
        break;
      case 32:
        g=panel(84,23,452,222,'#f5eddb',9)+panel(220,13,180,30,steel,8)+
          txt(111,80,'РАПОРТ',26,ink,'start')+line('M113 101H503M113 164H503',steel,2)+
          txt(111,141,'Драка на стоянке',25,ink,'start')+txt(111,214,'Арест',23,ink,'start')+
          group(0,0,pill(421,203,159,'+325 XP',cyan,25),1,p);
        break;
      case 33:
        g=circle(310,104,79,ink,high,3)+shield(310,106,high,1+flash*.33)+
          txt(310,228,after?'Probationary Officer':'Cadet',27,high);
        break;
      case 34:
        g=terminal('Ранг 2 / 12 · 750 XP',[['Закрыто дел','6'],['Аресты','3'],['Штрафы','1']],0,after);
        break;
      case 35:
        g=group(310,123,car(0,0,'police',1.39),1,.38+p*.62)+
          pill(310,215,356,after?'Charger Classic · открыто':'Charger Classic',high)+
          (after?check(488,88):'');
        break;
      case 36:
        g=person(147,171,blue,1.42,0,0,true)+panel(113,116,68,58,after?ink:'#ffee79',6,steel)+
          (after?panel(117,144,26,21,slate,3)+panel(151,144,26,21,slate,3):line('M116 132H178M116 157H178',white,6))+
          ['Traffic Vest','Plate Carrier','No Vest'].map((l,i)=>pill(405,76+i*58,244,l,i===(after?1:0)?high:dim)).join('');
        break;
      case 37:
        g=rep(6,i=>panel(39+92*i,170,79,69,ink,9,after&&4===i?high:steel)+txt(79+92*i,214,i+1,24))+
          panel(69,73,170,23,steel,8)+panel(70,73,63,23,dim,4)+line('M240 84H283',dim,7)+
          pill(444,86,219,after?'Remove':'Baton',high);
        break;
      case 38:
        g=terminal('SWAT · Пропуск',[['Оружие','5'],['Машины','7'],['Цена','999 R$']],2,after);
        break;
      case 39:
        g=road()+person(407,165+p*20,orange,.89,0,p*90)+cop(123,190)+
          group(276,159,line('M16-28L-9 5H8L-11 32 28-8H10Z',orange,3,orange),1.4,1-p)+
          group(276,159,cuffs(0,0,1.2),1,p)+pill(310,44,260,after?'Наручники':'Электрошокер',high);
        break;
      case 40:
        g=car(410,166,'police',1.21)+person(146,171,orange)+cuffs(146,167)+group(0,0,
          pill(185,50,299,'Передать?   Y  /  N',orange)+pill(470,50,205,'Seat in Car',cyan),1,p);
        break;
      case 41:
        g=terminal('MDT · История',[['XGS7E5 · 1 мин','Pursuit'],['USKW27 · 1 мин','ALPR HIT'],['QFSV86 · 3 мин','BOLO']],1,after);
        break;
      case 42:
        g=road()+car(95+p*220,170,'police',.85)+car(498,170,'civil',.78)+
          pill(432,50,309,after?(atCue?'GPS Live · 170 м':'GPS · YEF C60 · 5 м'):'GPS · YEF C60 · 770 м',cyan)+
          line('M495 70V105',cyan)+circle(495,107,6,cyan)+line('M88 235H543',slate,6)+line('M88 235H'+(88+p*451),cyan,6);
        break;
      case 43:
        g=road()+panel(405,94,68,84,white,6)+line('M460 95L502 136H542V180H458Z',white,3,white)+
          line('M448 106H462L485 133H448Z',steel,3,steel)+panel(413,80,54,12,orange,4)+
          line('M212 175H538',dim,17)+circle(278,199,22,ink,steel)+circle(482,199,22,ink,steel)+
          car(107+195*p,174-p*47,'civil',.85);
        break;
      case 44:
        g=road()+car(348,156,'civil',1.25)+person(367-p*230,140+p*52,blue,.58+p*.33,0,p*90)+
          group(0,0,pill(352,50,210,'E · Pull Out',orange),1,1-p);
        break;
      case 45:
        g=road()+cop(161,167,1.27)+picture(411-p*188,175-p*31,.68+p*.47)+
          group(0,0,pill(412,80,208,'E · Pick Up',orange),1,1-p);
        break;
      case 46:
        g=buildings(true)+line('M264 91H346L598 266H22Z','none',0,slate)+
          line('M310 266V154L365 130H345',cyan,11)+group(0,0,car(310,192,'police',1.06),1,1-p)+
          group(0,0,line('M0 0H620V204H0ZM62 35L120 170H498L559 35Z','none',0,ink,'fill-rule="evenodd"')+
          panel(0,199,620,74,ink,0)+circle(236,247,70,'none',steel,17)+
          line('M173 238L235 250 302 238M235 250V266',steel,12)+panel(397,192,132,52,slate,6,steel),1,p);
        break;
      case 47:
        g=cop(105+p*37,172)+person(465,171,orange)+panel(415,131,32,55,ink,6,white,3)+circle(430,142,5,blue)+
          group(0,0,pill(309,54,352,'Можно посмотреть запись?',cyan),1,p);
        break;
      case 48:
        g=panel(341,41,243,162,slate,3,steel)+txt(463,80,'БАНК',25)+rep(3,i=>panel(354+i*75,98,67,65,ink,4))+
          line('M339 164H586',dim,8)+cop(89+222*p,171)+
          group(177+209*p,210-p*52,panel(-19,-38,38,25,ink,4,cyan)+panel(-45,-26,90,54,ink,7,cyan)+txt(0,11,'$',31,cyan))+
          group(0,0,pill(162,48,202,'E · Pick Up',orange),1,1-p);
        break;
    }
    return `<svg viewBox="0 0 620 266" xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="dp-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#97cbdd" stroke-width="1" opacity=".14"/></pattern></defs>
      <rect width="620" height="266" fill="url(#dp-grid)"/>${g}</svg>`;
  }

  const a=q('audio'), toggle=q('[data-do=play]'), mute=q('[data-do=mute]'),
    volume=q('.dp-volume input'), seek=q('.dp-track input'), scene=q('.dp-stage'),
    steps=Array.from(d.querySelectorAll('.dp-step')), alert=q('.dp-alert');
  const cue=Number(card.cue) || .65;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const seconds=t=>t.toFixed(2).replace('.',',');
  let previousFrame='', previousPhase='', loop=0, generation=0, lastClock='';
  const duration=()=>Number.isFinite(a.duration) ? a.duration : 0;
  a.volume=+volume.value/100;

  function render(){
    const t=a.currentTime||0, event=t>=cue, span=duration();
    const phase=event?'after':t>0?'during':'before';
    const z=reduced.matches?Number(event):Math.round(30*Math.max(0,Math.min(1,t/cue)))/30;
    const atCue=event&&t<cue+1.25;
    const frame=phase+'-'+z+'-'+atCue;
    if (frame!==previousFrame) {
      marker.dataset.active=String(atCue);
      scene.innerHTML=sketch(z,event,atCue);
      previousFrame=frame;
    }
    if (previousPhase!==phase) {
      d.dataset.phase=phase;
      q('.dp-status').textContent=event?closing:phase==='during'?label+'…':opening;
      steps.forEach((s,i)=>s.dataset.active=String(i===(event?2:t>0?1:0)));
      previousPhase=phase;
    }
    const now=seconds(t)+' / '+(span?seconds(span):'—')+' с';
    if (lastClock!==now) {
      q('.dp-clock').textContent=lastClock=now;
      seek.value=t;
      seek.setAttribute('aria-valuetext',now);
    }
  }
  function tick() {
    render();
    if (!a.paused && !a.ended) loop=requestAnimationFrame(tick);
  }
  function state(){
    const playing=!(a.paused||a.ended), ended=a.ended || (duration()>0 && duration()-a.currentTime<.02);
    const caption=playing?'Пауза':ended?'Повторить':a.currentTime>.01?'Продолжить':label;
    toggle.innerHTML=icon(playing?'pause':ended?'replay':'play')+caption;
    toggle.dataset.mode=playing?'playing':ended?'end':a.currentTime>.01?'paused':'ready';
    cancelAnimationFrame(loop);
    tick();
  }
  function updateVolume(){
    const silent=a.muted||!a.volume;
    mute.innerHTML=icon(silent?'mute':'sound');
    mute.title=silent?'Включить звук':'Выключить звук';
    mute.setAttribute('aria-label',mute.title);
    mute.setAttribute('aria-pressed',String(silent));
    volume.setAttribute('aria-valuetext',Math.round(a.volume*100)+' %');
  }
  function showError(){
    alert.hidden=false;
    alert.textContent='Не удалось включить общий звук. Проверьте файл mix.mp3 рядом с карточкой.';
    state();
  }
  function reset(){
    generation++;
    a.pause();
    a.currentTime=0;
    answer(null);
    state();
  }
  function play(){
    if(!a.paused&&!a.ended) { a.pause();state();return; }
    if(a.ended||(duration()&&duration()-a.currentTime<.02)) a.currentTime=0;
    alert.hidden=true;
    const token=++generation;
    a.play().catch(err=>{ if(token===generation&&err.name!=='AbortError')showError(); });
    state();
  }
  function measure(){
    const span=duration();
    seek.max=span||1;
    seek.disabled=!span;
    q('.dp-tick').style.left=((span?Math.min(1,cue/span):0)*100)+'%';
    render();
  }
  function skip(){
    if(!duration())return;
    a.currentTime=Number(seek.value);
    state();
  }
  toggle.addEventListener('click',play);
  q('[data-do=reset]').addEventListener('click',reset);
  seek.addEventListener('input',skip);
  mute.addEventListener('click',()=>{
    if(a.volume===0){volume.value=60;a.volume=.6;a.muted=false;}
    else a.muted=!a.muted;
    updateVolume();
  });
  volume.addEventListener('input',()=>{a.volume=Number(volume.value)/100;a.muted=!a.volume;updateVolume();});
  ['pause','play','ended','seeked'].forEach(event=>a.addEventListener(event,state));
  a.addEventListener('error',showError);
  a.addEventListener('durationchange',measure);
  a.addEventListener('loadedmetadata',measure);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)a.pause();});
  window.addEventListener('pagehide',reset);
  measure();state();updateVolume();
})();

