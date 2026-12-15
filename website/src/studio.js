import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.min(1,Math.max(0,x))
const tau=2*Math.PI
const metal=(color,roughness=.32,metalness=.88)=>new T.MeshStandardMaterial({color,roughness,metalness})
const silver=metal(0xbac6d2), chrome=metal(0xc6d0d9,.19), dark=metal(0x222932,.38,.62)
const rubber=metal(0x13161a,.56,.08), copper=metal(0xc67e58,.33)
function mesh(parent,g,m,x=0,y=0,z=0){
 const item=new T.Mesh(g,m);item.position.set(x,y,z);parent.add(item);return item
}
function box(p,m,x,y,z,w,h,d,r){return mesh(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)}
function disk(p,m,x,y,z,r,h,n=96){return mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z)}
function ring(p,m,x,y,z,r,t){
 const a=mesh(p,new T.TorusGeometry(r,t,12,112),m,x,y,z);a.rotation.x=Math.PI/2
}
function base(p){
 box(p,dark,0,-.84,0,24,.2,22,.04)
 const fins=new T.InstancedMesh(new T.BoxGeometry(.075,.77,22),metal(0x677583,.42),144)
 for(let i=0;i<144;i++) fins.setMatrixAt(i,new T.Matrix4().makeTranslation((i-72)*.16,-.39,0))
 p.add(fins)
}
function plate(p){
 box(p,copper,0,.09,0,5.6,.18,4.8,.07)
 box(p,silver,0,.48,0,5.6,.61,4.8,.12)
 for(const x of [-2.4,2.4])for(const z of [-2,2]){
  disk(p,dark,x,.786,z,.204,.012)
  disk(p,chrome,x,.8,z,.176,.045)
  disk(p,rubber,x,.825,z,.084,.008,6)
 }
 for(const [x,z] of [[-1,.54],[1,-.54]]){
  disk(p,rubber,x,.83,z,.6,.1)
  disk(p,chrome,x,1,z,.61,.24,6)
  ring(p,dark,x,1.14,z,.45,.05)
  disk(p,chrome,x,1.48,z,.515,.61)
  ring(p,silver,x,1.22,z,.5,.044)
  ring(p,silver,x,1.75,z,.49,.045)
  disk(p,dark,x,1.795,z,.405,.01)
  const teeth=new T.InstancedMesh(new T.CylinderGeometry(.015,.015,.43,8),silver,108)
  for(let i=0;i<108;i++){
   const t=i*tau/108
   teeth.setMatrixAt(i,new T.Matrix4().makeTranslation(x+.516*Math.cos(t),1.48,z+.516*Math.sin(t)))
  }
  p.add(teeth)
  const hose=new T.CatmullRomCurve3([[x,1.79,z],[x,2.6,z],[1.17*x,4,z-.2],[2*x,7,z-2]].map(v=>new T.Vector3(...v)))
  mesh(p,new T.TubeGeometry(hose,64,.34,64),rubber)
 }
}
function fan(p){
 const hub=new T.Group();p.add(hub)
 ring(p,dark,0,.53,0,4,.14)
 disk(hub,dark,0,.58,0,1.27,1)
 disk(hub,silver,0,1.09,0,1.17,.04)
 disk(hub,dark,0,1.13,0,1.13,.055)
 ring(hub,chrome,0,1.16,0,.22,.012)
 const vertices=[],indices=[]
 for(let i=0;i<=56;i++)for(let j=0;j<=24;j++){
  const u=i/56,v=j/24,r=1+2.83*u-.2*(2*v-1)**4*u**5
  const a=.64*u*u+(.58-.15*u)*v
  vertices.push(r*Math.cos(a),.21+.59*v+.19*Math.sin(v*Math.PI),r*Math.sin(a))
  const n=vertices.length/3-1
  if(i*j)indices.push(n-26,n-25,n,n-26,n,n-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const finish=metal(0x555f6e,.31,.78);finish.side=T.DoubleSide
 for(let j=0;j<11;j++)mesh(hub,geo,finish).rotation.y=j*tau/11
 return hub
}
function build(img,i){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
 const canvas=renderer.domElement
 canvas.className='studio';canvas.setAttribute('aria-hidden','true')
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.14
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,70)
 scene.background=new T.Color(0x11171d)
 const env=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(env,.03).texture;env.dispose();pmrem.dispose()
 scene.environmentIntensity=.5
 const key=new T.DirectionalLight(0xe7efff,2.2)
 key.position.set(-4,7,-4);scene.add(key)
 base(scene)
 const rotor=i===1?fan(scene):plate(scene)
 const track=img.closest('figure,aside')
 img.after(canvas)
 canvas.addEventListener('webglcontextlost',()=>canvas.classList.remove('ready'))
 const resize=()=>{
  const w=img.clientWidth,h=img.clientHeight
  if(!w||!h)return
  const ratio=Math.min(Math.max(1.35,devicePixelRatio),2,Math.sqrt(5200000/(w*h)))
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
  camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 new ResizeObserver(resize).observe(img);resize()
 let progress,previous=0,id=0
 function draw(now){
  id=0
  if(reduce.matches||document.hidden)return
  const rect=track.getBoundingClientRect(),h=innerHeight, visible=img.getBoundingClientRect()
  if(visible.bottom<0||visible.top>h)return
  if(rotor&&now-previous<16){request();return}
  const dt=Math.min(.055,(now-previous)/1000);previous=now
  const target=clamp((h*.78-rect.top)/(rect.height-.15*h))
  progress=progress===undefined?target:progress+(target-progress)*(1-Math.exp(-dt*11))
  const t=progress*progress*(3-2*progress),portrait=camera.aspect<.85
  if(rotor){
   rotor.rotation.y-=dt*(.26+.86*document.querySelector('#speed').value/100)
   camera.position.set(3.4-5*t,6.1+3*t,4.3-2*t)
   camera.lookAt((portrait?.48:1.48)*(1-t),.6,-.92*(1-t))
  }else if(i===0){
   camera.position.set(5.1-5.6*t,6.7-1.5*t,6.4+1.1*t)
   camera.lookAt(portrait?-.5:0,.82+.36*t,.14)
  }else{
   camera.position.set(1.1-4.1*t,3.25-.85*t,3.7)
   camera.lookAt(-1,1.13+.49*t,.54)
  }
  key.position.x=-5+9*t
  scene.environmentRotation.y=.72*t
  renderer.render(scene,camera)
  canvas.classList.add('ready')
  if((rotor&&visible.bottom>0&&visible.top<h)||Math.abs(progress-target)>.0002)request()
 }
 function request(){if(!id)id=requestAnimationFrame(draw)}
 for(const name of ['scroll','resize','pageshow','visibilitychange'])window.addEventListener(name,request,{passive:true})
 reduce.addEventListener('change',()=>{canvas.hidden=reduce.matches;request()})
 request()
}
const scenes=[...document.querySelectorAll('.still')]
const observe=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting&&!reduce.matches){
  observe.unobserve(entry.target)
  try{build(entry.target,scenes.indexOf(entry.target))}catch(error){console.warn('Using still frame',error)}
 }
},{rootMargin:'35% 0px'})
function start(){if(!reduce.matches)scenes.forEach(img=>{if(!img.parentElement.querySelector('canvas'))observe.observe(img)})}
start();reduce.addEventListener('change',start)
const titles=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){e.target.classList.add('reveal');titles.unobserve(e.target)}
},{threshold:.18})
document.querySelectorAll('section h2,.fan h2,.copy h2,.intro p,.power>div,.end p').forEach(el=>titles.observe(el))
