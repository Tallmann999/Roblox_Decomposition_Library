(()=>{
const el=id=>document.getElementById(id),v=el('v'),a=el('wave'),b=el('altwave'),status=el('status')
const files={local:'episode.mp4',short:'moment.mp4',alt:'alternative.mp4'}
function stop(){
 v.onended=null
 for(const p of [v,a,b]){p.pause();p.currentTime=0}
 status.textContent='Остановлено'
}
function loop(enabled){
 v.loop=enabled;el('repeat').setAttribute('aria-pressed',String(enabled));el('repeat').textContent=enabled?'↻ Включено':'↻ По кругу'
}
function play(name,pair=false){
 stop()
 if(v.getAttribute('src')!==files[name])v.src=files[name]
 if(pair){loop(false);v.onended=()=>{if(v.ended)play('alt')}}
 v.play().catch(e=>{if(e.name!=='AbortError')status.textContent='Откройте каталог через «Открыть.cmd» или распакуйте Видео.zip рядом с карточкой.'})
}
v.onplay=()=>{
 a.pause();b.pause()
 const name=v.getAttribute('src')
 for(const [id,file] of Object.entries(files))el(id).setAttribute('aria-pressed',String(name===file))
 status.textContent=name===files.alt?'B · '+v.dataset.short+' · только эффекты':(name===files.short?'A · '+v.dataset.short:'Эпизод · '+v.dataset.full)+' · звук записи'
}
for(const p of [a,b])p.onplay=()=>{
 v.pause();v.onended=null;(p===a?b:a).pause()
 status.textContent='WAV · '+v.dataset.short+(p===a?' · A · звук записи':' · B · без голосов')
}
for(const id in files)el(id).onclick=()=>play(id)
el('pair').onclick=()=>play('short',true)
el('stop').onclick=stop
el('repeat').onclick=()=>{v.onended=null;loop(!v.loop)}
})()
