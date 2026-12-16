(() => {
 // The Heat film is driven only by scroll: the page position picks the frame.
 const root=document.querySelector('#heat'), frame=root.querySelector('section')
 const q=s=>frame.querySelector(s), v=q('video')
 // Fixed film grain over the render.
 const c=q('canvas.grain'),ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height)
 for(let i=0;i<data.data.length;i+=4){const n=Math.random()*255;data.data.set([n,n,n,255],i)}
 ctx.putImageData(data,0,0)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const span=()=>root.offsetHeight-frame.offsetHeight
 const position=()=>clamp(-root.getBoundingClientRect().top/Math.max(1,span()))
 // 90 Blender frames at 24 fps. Seek to the middle of a frame so the decoder never
 // lands on the frame before, and skip seeks that would show the same frame again.
 const FPS=24,LAST=89
 const frameAt=t=>Math.round(clamp(t)*LAST)
 const shown=()=>Math.min(LAST,Math.floor(v.currentTime*FPS+1e-3))
 let goal=0,queued=false
 // Touch screens draw still frames on a canvas (see frames.js); desktop scrubs the video.
 const portrait=()=>innerWidth<innerHeight
 const set=()=>portrait()?['/study/frames/heat-portrait/',.5]:['/study/frames/heat-v2/',undefined]
 const film=window.FilmFrames?.touch&&!reduce.matches?FilmFrames.create(v,{dir:set()[0],focus:set()[1],count:LAST+1}):null
 if(film)addEventListener('resize',()=>film.use(...set()),{passive:true})
 function load(){
   if(film)return
   if(!v.hasAttribute('src')){v.preload='auto';v.src=v.dataset.src}
 }
 function show(t){
   const a=clamp((t-.36)/.22),b=clamp((t-.64)/.24)
   for(const e of [q('h2'),q('p')]){
     e.style.opacity=1-a
     e.style.transform=reduce.matches?'none':'translateY('+(-a*55)+'px)'
   }
   q('#outro').style.opacity=b
   q('#outro').style.transform=reduce.matches?'none':'translateY('+((1-b)*45)+'px)'
 }
 function sync(){
   if(film)return film.show(frameAt(goal))
   if(v.seeking||v.readyState<1)return
   const n=frameAt(goal)
   if(n!==shown()||v.currentTime>=v.duration)v.currentTime=(n+.5)/FPS
 }
 function update(){
   queued=false
   if(reduce.matches)return
   const rect=root.getBoundingClientRect()
   if(rect.top>innerHeight*1.3||rect.bottom<0)return
   load();goal=position();show(goal);sync()
 }
 function request(){if(!queued){queued=true;requestAnimationFrame(update)}}
 v.onseeked=sync;v.onloadedmetadata=sync
 for(const name of ['scroll','resize','pageshow'])addEventListener(name,request,{passive:true})
 reduce.addEventListener('change',()=>{goal=0;show(0);sync();request()})
 update()
})()
