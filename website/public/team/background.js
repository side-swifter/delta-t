// Reuse the home page Heat film, playing out and back independently of the pointer.
const video = document.querySelector('.scene video')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let frames, timer, previous = 0, elapsed = 0, reverse = false
const enabled = () => !document.hidden && !reduced.matches && !navigator.connection?.saveData
function animate(now) {
  if (!enabled()) return
  const delta = previous ? Math.min(100, now - previous) : 0
  previous = now
  elapsed += delta
  if (frames) {
    const step = Math.floor(elapsed * .016) % 178
    frames.show(Math.min(step, 178-step))
  } else if (reverse && !video.seeking) {
    const remaining = video.duration - elapsed / 1500
    video.currentTime = Math.max(0,remaining)
    if (remaining <= 0) {
      reverse = false
      video.play().catch(()=>{})
      return
    }
  }
  timer = requestAnimationFrame(animate)
}
video.onended = () => {
  if (reverse || !enabled()) return
  reverse = true
  previous = elapsed = 0
  timer = requestAnimationFrame(animate)
}
function sync() {
  cancelAnimationFrame(timer)
  previous = 0
  if (!enabled()) { video.pause(); return }
  if (window.FilmFrames?.touch) {
    frames ??= FilmFrames.create(video,{dir:'/study/frames/heat-v2/',count:90,focus:.45})
  }
  if (frames || reverse) timer = requestAnimationFrame(animate)
  else {
    if (!video.hasAttribute('src')) video.src='/study/heat-v3.mp4'
    video.playbackRate = 2/3
    video.play().catch(()=>{})
  }
}
document.addEventListener('visibilitychange',sync)
reduced.addEventListener('change',sync)
sync()
