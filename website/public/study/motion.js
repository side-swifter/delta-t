(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => { x = clamp(x); return x*x*(3-2*x); };
  const scenes = Array.from(document.querySelectorAll('aside video'), video => {
    if (video.dataset.poster) {
      const load = () => { video.poster = video.dataset.poster; };
      if (!("IntersectionObserver" in window)) load();
      else {
        const observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) { load(); observer.disconnect(); }
        }, {rootMargin:"180% 0px"});
        observer.observe(video);
      }
    }
    // data-still: show the sharp poster render only, until a full-quality film exists.
    const still = video.hasAttribute('data-still');
    const film = !still && window.FilmFrames?.touch && !reduce.matches
      ? FilmFrames.create(video, {dir: video.dataset.frames, count: +video.dataset.count}) : null;
    const track = video.closest('figure,aside');
    const frame = track.firstElementChild;
    const scene = {video, film, still, track, frame, title: frame.querySelector('h2'), target:0};
    function seek() {
      if (film) return film.show(Math.round(scene.target*24));
      if (!video.seeking && video.readyState >= 1 && Math.abs(video.currentTime-scene.target) > .018)
        video.currentTime = scene.target;
    }
    video.addEventListener('loadedmetadata',seek);
    video.addEventListener('seeked',seek);
    scene.seek = seek;
    return scene;
  });
  let queued = false;
  function draw() {
    queued = false;
    if (reduce.matches) return;
    const h = innerHeight;
    // Read geometry in one pass so transforms never affect the next measurement.
    const bounds = scenes.map(s => s.track.getBoundingClientRect());
    scenes.forEach((scene,i) => {
      const {video,frame,title,track} = scene;
      const {top,bottom,height} = bounds[i];
      if (bottom < -h || top > 2.5*h) return;
      if (!scene.still && !scene.film && !video.hasAttribute('src')) {
        video.preload = 'auto';
        video.src = video.dataset.src;
      }
      const split = track.id === 'water';
      const progress = clamp((.65*h-top)/(split ? 1.15*h : height-.35*h));
      scene.target = Math.round(41*progress)/24;
      if (!scene.still) scene.seek();
      const reveal = ease((h-top)/(.68*h));
      if (!split) {
        const edge = (1-reveal)*(10);
        frame.style.clipPath = 'inset(0 '+edge+'%)';
      }
      title.style.transform = 'translateY('+((1-reveal)*22)+'%)';
    });
  }
  function request(){
    if(!queued && !reduce.matches){queued=true;requestAnimationFrame(draw);}
  }
  function configure(){
    root.classList.toggle('motion',!reduce.matches);
    if(reduce.matches){
      for (const s of scenes) {
        s.frame.style.clipPath='';
        s.title.style.transform='';
      }
    } else request();
  }
  reduce.addEventListener('change',configure);
  for(const event of ['scroll','resize','pageshow']) addEventListener(event,request,{passive:true});
  configure();
})();
