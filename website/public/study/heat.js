(() => {
 const root=document.querySelector('#heat'), frame=root.querySelector('section')
 const q=s=>frame.querySelector(s), v=q('video'), play=q('#play'), seek=q('#seek'), grain=q('#grain')
 const c=q('canvas'),ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height)
 for(let i=0;i<data.data.length;i+=4){const n=Math.random()*255;data.data.set([n,n,n,255],i)}
 ctx.putImageData(data,0,0)
 grain.oninput=()=>c.style.opacity=grain.value*.003
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const span=()=>root.offsetHeight-frame.offsetHeight
 const position=()=>clamp(-root.getBoundingClientRect().top/Math.max(1,span()))
 // 90 Blender frames at 24 fps. Seek to the middle of a frame so the decoder never
 // lands on the frame before, and skip seeks that would show the same frame again.
 const FPS=24,LAST=89
 const frameAt=t=>Math.round(clamp(t)*LAST)
 const shown=()=>Math.min(LAST,Math.floor(v.currentTime*FPS+1e-3))
 let goal=0,running=false,id=0,queued=false
 function load(){
   if(!v.hasAttribute('src')){v.preload='auto';v.src=v.dataset.src}
 }
 function show(t){
   seek.value=Math.round(t*1000);seek.style.setProperty('--at',100*t+'%')
   const a=clamp((t-.36)/.22),b=clamp((t-.64)/.24)
   for(const e of [q('h2'),q('p')]){
     e.style.opacity=1-a
     e.style.transform=reduce.matches?'none':'translateY('+(-a*55)+'px)'
   }
   q('#outro').style.opacity=b
   q('#outro').style.transform=reduce.matches?'none':'translateY('+((1-b)*45)+'px)'
 }
 function sync(){
   if(running||v.seeking||v.readyState<1)return
   const n=frameAt(goal)
   if(n!==shown()||v.currentTime>=v.duration)v.currentTime=(n+.5)/FPS
 }
 function manual(){
   queued=false
   if(running||reduce.matches)return
   const rect=root.getBoundingClientRect()
   if(rect.top>innerHeight*1.3||rect.bottom<0)return
   load();goal=position();show(goal);sync()
 }
 function request(){if(!queued){queued=true;requestAnimationFrame(manual)}}
 function place(t){
   goal=t
   if(!reduce.matches)scrollTo({top:scrollY+root.getBoundingClientRect().top+t*span(),behavior:'instant'})
   show(t)
 }
 function stop(){
   if(!running)return
   running=false;cancelAnimationFrame(id);v.pause()
   play.classList.remove('running');play.textContent='Play'
 }
 function tick(){
   if(!running)return
   place(clamp((v.currentTime*FPS-.5)/LAST));id=requestAnimationFrame(tick)
 }
 play.onclick=async()=>{
   if(running)return stop()
   load()
   if(frameAt(goal)>=LAST){v.currentTime=.5/FPS;goal=0}
   running=true;play.classList.add('running');play.textContent='Pause'
   v.playbackRate=.65
   try{await v.play();tick()}catch{stop()}
 }
 v.onended=()=>{stop();place(1)}
 v.onseeked=sync;v.onloadedmetadata=sync
 seek.oninput=()=>{const t=seek.value/1000;stop();load();place(t);sync()}
 for(const name of ['touchstart','wheel','pointerdown','keydown'])addEventListener(name,e=>{
   if(!e.target.closest?.('#controls')||name==='wheel')stop()
 },{passive:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 for(const name of ['scroll','resize','pageshow'])addEventListener(name,request,{passive:true})
 reduce.addEventListener('change',()=>{stop();goal=0;show(0);sync();request()})
 manual()
})()
