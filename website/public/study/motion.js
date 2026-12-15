(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => { x = clamp(x); return x*x*(3-2*x); };
  const scenes = Array.from(document.querySelectorAll('video'), video => {
    const track = video.closest('figure,aside');
    const frame = track.firstElementChild;
    const scene = {video, track, frame, title: frame.querySelector('h2'), target:0};
    function seek() {
      if (!video.seeking && video.readyState >= 1 && Math.abs(video.currentTime-scene.target) > .018)
        video.currentTime = scene.target;
    }
    video.addEventListener('loadedmetadata',seek);
    video.addEventListener('seeked',seek);
    scene.seek = seek;
    return scene;
  });
  const captions = [...document.querySelectorAll('article>div,.intro p,section p,.end img')];
  let queued = false;
  function draw() {
    queued = false;
    const h = innerHeight;
    for (const {track,frame,video,title,seek} of scenes) {
      const rect = track.getBoundingClientRect();
      const split = track.id === 'water';
      const pinned = getComputedStyle(frame).position === 'sticky';
      const reveal = ease((h-rect.top)/(.8*h));
      const p = clamp((.35*h-rect.top)/(pinned ? Math.max(.4*h,rect.height-.65*h):.95*h));
      if (rect.top < h*1.5 && rect.bottom > -h && !video.hasAttribute('src')) {
        video.preload='auto';
        video.src=video.dataset.src;
      }
      const scene=scenes.find(s=>s.video===video);
      scene.target = Math.round(41*p)/24;
      seek();
      if (!split) {
        const edge = (1-reveal)*(track.id==='air'?16:4);
        frame.style.clipPath='inset(0 '+edge+'% 0 '+edge+'%)';
        video.style.transform='scale('+(1+.09*(1-reveal))+')';
      } else {
        video.style.clipPath='inset(0 0 '+(100*(1-reveal))+'% 0)';
      }
      const entry=ease((p-.04)/.26);
      const exit=split?0:ease((p-.76)/.24);
      title.style.transform='translateY('+((1-entry)*70-exit*45)+'%)';
      title.style.clipPath='inset('+(100*exit)+'% 0 '+(100*(1-entry))+'% 0)';
    }
    captions.forEach(el=>{
      const k=ease((h-el.getBoundingClientRect().top)/(.23*h));
      el.style.opacity=k;
      el.style.translate='0 '+(1-k)*20+'px';
    });
  }
  function request(){ if(!queued && !reduce.matches){queued=true;requestAnimationFrame(draw);} }
  function configure(){
    root.classList.toggle('motion',!reduce.matches);
    if(reduce.matches){
      for (const s of scenes) for(const el of [s.video,s.frame,s.title]) el.removeAttribute('style');
      captions.forEach(el=>el.removeAttribute('style'));
    } else request();
  }
  reduce.addEventListener('change',configure);
  for(const event of ['scroll','resize','pageshow']) addEventListener(event,request,{passive:true});
  configure();
})();
