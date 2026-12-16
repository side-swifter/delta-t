// Serves the built site. Sends plain-http visits to https and adds security headers,
// so browsers never show "Not secure" for this domain.
const HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.protocol === 'http:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
      url.protocol = 'https:'
      return Response.redirect(url.toString(), 301)
    }
    const res = await env.ASSETS.fetch(request)
    const media = /\.(mp4|webm)$/.test(url.pathname)
    const out = media && res.status === 200 ? await ranged(request, res) : new Response(res.body, res)
    for (const [k, v] of Object.entries(HEADERS)) out.headers.set(k, v)
    if (url.pathname.startsWith('/assets/')) out.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    else if (url.pathname.startsWith('/study/') && /\.(mp4|webm|webp)$/.test(url.pathname))
      out.headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
    return out
  },
}

// The static assets binding answers Range requests with the whole file (200). Safari and
// iOS will not play or seek a video unless the server returns 206 partial content, so the
// films are sliced here. They are a few MB each, small enough to buffer in the Worker.
async function ranged(request, res) {
  const range = request.headers.get('Range')
  const headers = new Headers(res.headers)
  headers.set('Accept-Ranges', 'bytes')
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim())
  if (!m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers })
  const head = request.method === 'HEAD'
  const body = head ? null : await res.arrayBuffer()
  const size = head ? +res.headers.get('Content-Length') : body.byteLength
  if (head && !size) return new Response(null, { status: 200, headers })
  let start, end
  if (m[1]) { start = +m[1]; end = m[2] ? Math.min(+m[2], size - 1) : size - 1 }
  else { start = Math.max(0, size - +m[2]); end = size - 1 }
  if (start >= size || start > end) {
    headers.set('Content-Range', `bytes */${size}`)
    headers.delete('Content-Length')
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(head ? null : body.slice(start, end + 1), { status: 206, headers })
}
