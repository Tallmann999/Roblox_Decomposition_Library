(()=>{
const el=id=>document.getElementById(id),v=el('v'),a=el('wave'),status=el('status')
function stop(){
 for(const p of [v,a]){p.pause();p.currentTime=0}
 status.textContent='Остановлено'
}
function play(name){
 stop()
 if(v.getAttribute('src')!==name)v.src=name
 v.play().catch(e=>{if(e.name!=='AbortError')status.textContent='Откройте каталог через «Открыть.cmd» или распакуйте Видео.zip рядом с карточкой.'})
}
v.onplay=()=>{a.pause();status.textContent=(v.getAttribute('src')==='moment.mp4'?'Короткий момент · '+v.dataset.short:'Эпизод · '+v.dataset.full)+' · общий звук записи'}
a.onplay=()=>{v.pause();status.textContent='WAV · '+v.dataset.short+' · общий звук записи'}
el('local').onclick=()=>play('episode.mp4')
el('short').onclick=()=>play('moment.mp4')
el('stop').onclick=stop
el('repeat').onclick=()=>{v.loop=!v.loop;el('repeat').setAttribute('aria-pressed',String(v.loop));el('repeat').textContent=v.loop?'↻ Включено':'↻ По кругу'}
})()
