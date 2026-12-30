let anim=0;const $=s=>document.querySelector(s), a=$('audio'), im=$('img'), prev=$('#from'), next=$('#to'), play=$('#play'), meter=$('.lane div');
function select(b){im.src=b.dataset.img;im.alt=b.dataset.title;$('#full').href=im.src;$('#status').textContent=b.dataset.title;for(let x of [prev,next])x.setAttribute('aria-pressed',String(b===x))}
for(let x of [prev,next])x.onclick=()=>{a.pause();select(x)};
function tick(){if(a.paused)return;let p=a.currentTime/4;meter.style.width=p*100+'%';const btn=p>=.5?next:prev;if(btn.getAttribute('aria-pressed')!=='true')select(btn);anim=requestAnimationFrame(tick)}
a.onplay=()=>{cancelAnimationFrame(anim);play.textContent='Пауза';tick()};a.onpause=()=>{cancelAnimationFrame(anim);play.textContent='Повтор и сравнение'};a.onended=()=>{select(next);meter.style.width='100%'};
play.onclick=()=>{if(!a.paused){a.pause();return}a.currentTime=0;select(prev);a.play().catch(()=>{$('#status').textContent='Нажмите воспроизведение на панели звука'})};select(prev)
for(const sound of document.querySelectorAll("audio"))sound.addEventListener("play",()=>{for(const other of document.querySelectorAll("audio"))if(sound!==other)other.pause()})
