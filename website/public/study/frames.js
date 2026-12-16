// Scroll films on touch devices. Phones won't reliably scrub a paused <video>: iOS skips
// loading video in Low Power Mode and often won't paint a seek until the video has played.
// So on touch screens each film is drawn on a canvas from still frames exported from the
// same approved Blender film. Desktop keeps the <video>.
window.FilmFrames = (() => {
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches
  const name = i => String(i + 1).padStart(2, '0') + '.webp'
  // Load the first frame, then coarse to fine so any scroll position has a near frame early.
  const order = n => {
    const out = [0, n - 1], seen = new Set(out)
    for (let step = 16; step >= 1; step >>= 1)
      for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); out.push(i) }
    return out
  }

  function create(video, opts) {
    // opts: {dir, count, focus (0..1 horizontal, optional), active (bool fn, optional)}
    const style = getComputedStyle(video)
    const canvas = document.createElement('canvas')
    canvas.className = 'film'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', video.getAttribute('aria-label') || '')
    canvas.style.filter = style.filter
    // Until the first frame arrives, show the poster where the video would have.
    if (video.poster) canvas.style.background = `url("${video.poster}") ${style.objectPosition} / cover no-repeat`
    video.before(canvas)
    video.style.display = 'none'
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    let dir = opts.dir, focus = opts.focus, images = [], index = 0, drawn = -1, started = false, w = 0, h = 0

    function nearest(i) {
      for (let d = 0; d < images.length; d++) {
        if (images[i - d]?.ready) return i - d
        if (images[i + d]?.ready) return i + d
      }
      return -1
    }
    function draw(force) {
      const k = nearest(index)
      if (k < 0 || (k === drawn && !force)) return
      const img = images[k], iw = img.naturalWidth, ih = img.naturalHeight
      const s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s
      const fx = focus ?? parseFloat(style.objectPosition) / 100
      ctx.drawImage(img, (w - dw) * (isNaN(fx) ? .5 : fx), (h - dh) / 2, dw, dh)
      drawn = k
      canvas.dataset.frame = k
    }
    function size() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1)
      const nw = Math.round(r.width * dpr), nh = Math.round(r.height * dpr)
      if (nw && nh && (nw !== w || nh !== h)) { canvas.width = w = nw; canvas.height = h = nh; ctx.imageSmoothingQuality = 'high'; draw(true) }
    }
    function load() {
      if (started) return
      started = true
      images = Array.from({ length: opts.count }, () => null)
      const queue = order(opts.count), from = dir
      let busy = 0
      const next = () => {
        while (busy < 4 && queue.length) {
          const i = queue.shift(), img = new Image()
          busy++
          img.decoding = 'async'
          img.onload = () => {
            const done = () => { if (from !== dir) return; img.ready = true; images[i] = img; busy--; next(); if (Math.abs(i - index) <= Math.abs(drawn - index)) draw(true) }
            img.decode ? img.decode().then(done, done) : done()
          }
          img.onerror = () => { busy--; next() }
          img.src = dir + name(i)
        }
      }
      next()
    }
    addEventListener('resize', size, { passive: true })
    size()
    return {
      canvas,
      load,
      // Show frame i (0-based). Draws the nearest frame that has loaded so far.
      show(i) { index = Math.max(0, Math.min(opts.count - 1, i)); load(); size(); draw() },
      // Swap to another frame set (e.g. portrait to landscape) for the same film.
      use(newDir, newFocus) {
        if (newDir === dir) return
        dir = newDir; focus = newFocus; started = false; drawn = -1; load()
      },
    }
  }
  return { touch, create }
})()
