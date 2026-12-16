// Browser checks for the home page: Heat film scroll sync, reverse scroll, playback,
// grain, layout overflow and console errors, plus screenshots for visual review.
//
//   npm run build && npx vite preview --port 4173 &
//   node scripts/visual-check.mjs [url] [outDir]
//
// Needs Playwright and a Chrome build with H.264 (channel "chrome"); plain Chromium
// cannot decode the MP4 films. Exits 1 if any check fails.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = process.argv[2] || 'http://localhost:4173/'
const out = process.argv[3] || 'visual-check'
mkdirSync(out, { recursive: true })

const viewports = {
  desktop: { viewport: { width: 1440, height: 900 } },
  laptop: { viewport: { width: 1280, height: 720 } },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  landscape: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
}
const FPS = 24, FRAMES = 90
const failures = []
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg) }

const browser = await chromium.launch({ channel: 'chrome' })

// Scroll so the Heat track sits at progress t (0..1) and wait for the film to settle.
async function heatAt(page, t) {
  await page.evaluate(t => {
    const root = document.querySelector('#heat'), frame = root.querySelector('section')
    const top = scrollY + root.getBoundingClientRect().top
    scrollTo({ top: top + t * (root.offsetHeight - frame.offsetHeight), behavior: 'instant' })
  }, t)
  await page.waitForFunction(() => {
    const v = document.querySelector('#heat video')
    return v.readyState >= 2 && !v.seeking
  }, null, { timeout: 15000 })
  await page.waitForTimeout(250)
  return page.evaluate(() => document.querySelector('#heat video').currentTime)
}
const frameOf = s => Math.floor(s * FPS)

for (const [name, opts] of Object.entries(viewports)) {
  const page = await browser.newPage(opts)
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('requestfailed', r => errors.push('request failed ' + r.url()))
  await page.goto(base, { waitUntil: 'load' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${out}/${name}-0-top.png` })

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  check(overflow <= 0, `${name}: no horizontal overflow (${overflow}px)`)

  // Forward scrub, then reverse: the film frame must follow the scroll position both ways.
  for (const [i, t] of [0, 0.25, 0.5, 0.75, 1, 0.6, 0.2, 0].entries()) {
    const time = await heatAt(page, t)
    const want = Math.min(FRAMES - 1, Math.round(t * (FRAMES - 1)))
    check(Math.abs(frameOf(time) - want) <= 1, `${name}: heat ${t} shows frame ${frameOf(time)} (want ${want})`)
    if (i < 5 && [0, 0.5, 1].includes(t))
      await page.screenshot({ path: `${out}/${name}-1-heat-${t}.png` })
  }

  // Grain slider drives the overlay opacity.
  const grain = await page.evaluate(() => {
    const g = document.querySelector('#grain'), c = document.querySelector('#heat canvas'), r = []
    for (const x of [0, 100, 26]) { g.value = x; g.dispatchEvent(new Event('input', { bubbles: true })); r.push(+getComputedStyle(c).opacity) }
    return r
  })
  check(grain[0] === 0 && grain[1] > grain[2] && grain[2] > 0, `${name}: grain slider 0/100/26 -> ${grain.join(' / ')}`)

  // Playback: Play advances the film and the page together; Pause stops both.
  await heatAt(page, 0.1)
  const before = await page.evaluate(() => [scrollY, document.querySelector('#heat video').currentTime])
  await page.click('#play')
  await page.waitForTimeout(1500)
  const during = await page.evaluate(() => [scrollY, document.querySelector('#heat video').currentTime, document.querySelector('#play').textContent])
  check(during[0] > before[0] && during[1] > before[1] && during[2] === 'Pause', `${name}: play scrolls ${Math.round(during[0] - before[0])}px and advances ${(during[1] - before[1]).toFixed(2)}s`)
  await page.click('#play')
  await page.waitForTimeout(300)
  const paused = await page.evaluate(() => [scrollY, document.querySelector('#heat video').paused, document.querySelector('#play').textContent])
  await page.waitForTimeout(400)
  const still = await page.evaluate(() => scrollY)
  check(paused[1] && paused[2] === 'Play' && still === paused[0], `${name}: pause stops the film and the scroll`)

  // Play to the end lands on the last frame with the outro shown.
  await page.evaluate(() => { const s = document.querySelector('#seek'); s.value = 940; s.dispatchEvent(new Event('input', { bubbles: true })) })
  await page.click('#play')
  await page.waitForFunction(() => document.querySelector('#play').textContent === 'Play', null, { timeout: 8000 }).catch(() => {})
  const end = await page.evaluate(() => [document.querySelector('#heat video').currentTime, +getComputedStyle(document.querySelector('#outro')).opacity])
  check(frameOf(end[0]) >= FRAMES - 2 && end[1] > 0.95, `${name}: playback ends on frame ${frameOf(end[0])}, outro opacity ${end[1]}`)

  // The other sections and their films still load and render.
  for (const id of ['air', 'water']) {
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id)
    await page.evaluate(() => scrollBy(0, innerHeight * 0.4))
    await page.waitForTimeout(900)
    const ok = await page.evaluate(id => { const v = document.querySelector(`#${id} video`); return v.readyState >= 2 }, id)
    check(ok, `${name}: ${id} film loaded`)
    await page.screenshot({ path: `${out}/${name}-2-${id}.png` })
  }
  await page.evaluate(() => document.querySelector('.end').scrollIntoView({ behavior: 'instant', block: 'end' }))
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${out}/${name}-3-end.png` })

  // Calculators still respond.
  const calc = await page.evaluate(() => {
    const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }
    set('speed', 80); const w = document.getElementById('w').textContent
    set('temp', 30); set('rh', 80); const f = document.getElementById('floor').textContent
    document.getElementById('reset').click()
    return [w, f]
  })
  check(calc[0] === '51.2%' && calc[1] === '28.2°C', `${name}: calculators (${calc.join(', ')})`)

  check(errors.length === 0, `${name}: no console errors${errors.length ? ' — ' + errors.join(' | ') : ''}`)
  await page.close()
}

for (const [path, label] of [['rig.html', 'rig'], ['team.html', 'team']]) {
  for (const vp of ['desktop', 'phone']) {
    const page = await browser.newPage(viewports[vp])
    const errors = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto(new URL(path, base).href, { waitUntil: 'load' })
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `${out}/${vp}-9-${label}.png` })
    check(errors.length === 0, `${vp}: ${label} page has no script errors${errors.length ? ' — ' + errors.join(' | ') : ''}`)
    await page.close()
  }
}

await browser.close()
console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed')
process.exit(failures.length ? 1 : 0)
