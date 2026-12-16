// Assemble the transfer-sized media parts for both Vite dev and production.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const clip = Buffer.concat(Array.from({length:8},(_,i)=>readFileSync(new URL('../media/heat-0'+i,import.meta.url))))
if(createHash('sha256').update(clip).digest('hex')!=='3ff5541d99f25dca913b147b6ea1fe7937ad1e83c0e720ca6056a18b985b0b5a') throw Error('Incomplete Heat film')
writeFileSync(new URL('../public/study/heat-v3.mp4',import.meta.url),clip)
