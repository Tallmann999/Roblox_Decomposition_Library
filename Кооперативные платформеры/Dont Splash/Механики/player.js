(()=>{
const el=id=>document.getElementById(id), v=el('v'), state=el('status'), box=el('online'), list=el('queue');
let yt,ready=false,playing=false,range=null,saved=null,queue=[],watch=null;
const cue=document.querySelector('audio');
function reset(){
 if(cue){cue.pause();cue.currentTime=0}
 queue=[];range=null;playing=false;clearInterval(watch);
 if(ready)yt.pauseVideo();
 v.pause();v.hidden=true;box.hidden=true;
}
function fail(msg){reset();v.hidden=false;state.textContent=msg}
function next(){
 if(!queue.length){playing=false;state.textContent='Конец фрагмента. Нажмите ещё раз для повтора.';return}
 range=queue.shift();let [start,end]=range;
 state.textContent='Общий звук записи · '+Math.floor(start/60)+':'+String(start%60).padStart(2,'0')+' · '+(end-start)+' с';
 if(saved){
 v.hidden=false;v.currentTime=start;v.play().catch(()=>fail('Проверьте файл и нажмите воспроизведение.'));
 }else if(ready){
 playing=false;yt.loadVideoById({videoId:'_P3i4nuOz9Q',startSeconds:start,endSeconds:end});
 }
}
function finish(){
 if(!range)return;
 range=null;playing=false;
 if(saved)v.pause();else if(ready)yt.pauseVideo();
 if(queue.length)setTimeout(()=>{if(queue.length&&!range)next()},380);
 else next();
}
function launch(items){
 reset();queue=items;
 if(!saved&&location.protocol==='file:'){
  let start=items[0][0];fail('Для автоостановки запустите «Открыть.cmd» в каталоге. Вкладка YouTube открыта на нужной секунде.');
  window.open('https://www.youtube.com/watch?v=_P3i4nuOz9Q&t='+start+'s','_blank','noopener');return;
 }
 watch=setInterval(()=>{
 if(!range)return;
 if(saved){if(v.currentTime>=range[1])finish()}
 },45);
 if(saved){next();return}
 box.hidden=false;
 if(ready){next();return}
 state.textContent='Загружаем проигрыватель YouTube…';
 if(yt)return;
 window.onYouTubeIframeAPIReady=()=>{yt=new YT.Player('yt',{height:'100%',width:'100%',playerVars:{playsinline:1,rel:0,origin:location.origin},events:{
 onReady:()=>{ready=true;if(queue.length)next()},
 onStateChange:e=>{if(e.data===1&&range)playing=true;if(e.data===0&&playing)finish()},
 onError:e=>fail('YouTube недоступен в этом окне ('+e.data+'). Откройте ссылку на ролик ниже.')
 }})};
 let api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';api.onerror=()=>fail('Нет связи с YouTube. Используйте ссылку под плеером.');document.head.append(api);
}
for(let button of document.querySelectorAll('button[data-clip]'))button.onclick=()=>launch([button.dataset.clip.split(',').map(Number)]);
if(list)list.onclick=()=>launch(JSON.parse(list.dataset.items));
el('local').onclick=()=>{reset();if(saved){URL.revokeObjectURL(saved);saved=null;el('file').value=''}
 v.src='episode.mp4';
 v.hidden=false;state.textContent='Кадры ролика без звука · локальный повтор';v.currentTime=0;v.play().catch(()=>fail('Распакуйте Видео.zip рядом с карточкой или откройте каталог через «Открыть.cmd».'))};
el('stop').onclick=()=>{reset();state.textContent='Остановлено';if(!saved)v.src=cue?'moment.mp4':'episode.mp4';v.currentTime=0;v.hidden=false};
if(cue)cue.onplay=()=>{v.pause();queue=[];range=null;playing=false;if(ready)yt.pauseVideo()};
v.onplay=()=>{if(cue)cue.pause()};
el('file').onchange=e=>{let f=e.target.files[0];if(!f)return;reset();if(saved)URL.revokeObjectURL(saved);saved=URL.createObjectURL(f);v.src=saved;v.hidden=false;state.textContent='Личный файл выбран. Нажмите «Эпизод» или «Звук». Файл остаётся на устройстве.'};
})();
