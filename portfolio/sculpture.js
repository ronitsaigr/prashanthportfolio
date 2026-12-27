// A rounded box mesh is shared by the 27 pieces. Only redraw during interaction.
function box() {
  const mesh = []
  const half = .5, r = .067, inner = half - r
  const steps = [0, .24, .45, .64, .81, 1].map(t => inner + t*r)
  const grid = [...steps.slice().reverse().map(t => -t), ...steps]
  function vertex(i,j,axis,sign) {
    const coords = [0,0,0]
    coords[axis] = half*sign
    coords[(axis+1)%3] = grid[i]
    coords[(axis+2)%3] = grid[j]
    const centre = coords.map(v => Math.min(inner,Math.max(-inner,v)))
    const d = coords.map((v,k) => v - centre[k])
    const len = Math.hypot(...d)
    mesh.push(...centre.map((v,k) => v+r*d[k]/len), ...d.map(v => v/len))
  }
  for (let axis=0;axis<3;axis++) for (const sign of [1,-1]) {
    for (let i=1;i<grid.length;i++) for(let j=1;j<grid.length;j++) {
      const a = sign===1 ? 1 : 0, b = 1-a
      vertex(i-1,j-1,axis,sign); vertex(i-b,j-a,axis,sign); vertex(i,j,axis,sign)
      vertex(i-1,j-1,axis,sign); vertex(i,j,axis,sign); vertex(i-a,j-b,axis,sign)
    }
  }
  return new Float32Array(mesh)
}

const vertexSource = `
attribute vec3 point, normal;
uniform vec3 centre, angles;
uniform float twist, zoom;
varying vec3 n, p, viewPos;
mat2 rot(float a) {float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 transform(vec3 v){
  v.xz=rot(angles.x + twist)*v.xz;
  v.yz=rot(angles.y)*v.yz;
  v.xy=rot(angles.z)*v.xy;
  return v;
}
void main(){
  n=transform(normal); p=point;
  viewPos=transform(centre+point);
  gl_Position=vec4(viewPos.xy*zoom, -viewPos.z*.1, 1.-viewPos.z*.034);
}`

const fragmentSource = `
precision highp float;
varying vec3 n, p, viewPos;
uniform vec3 centre, origin;
uniform float hot, spread;
float grain(vec2 v){
  vec3 x=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
  x+=dot(x, x.yzx+33.33);
  return fract((x.x+x.y)*x.z);
}
float studio(vec3 r, vec3 dir, float power){
  return pow(max(dot(r,normalize(dir)),0.),power);
}
void main(){
  vec3 N=normalize(n);
  vec3 V=normalize(vec3(0.,0.,29.4)-viewPos);
  vec3 R=reflect(-V,N);
  vec3 pos=p+centre;
  // Shadowing as a face approaches the gaps between adjacent blocks.
  vec3 distanceToEdge=vec3(.5)-abs(p);
  vec3 adjacent=1.-step(vec3(.5),origin*sign(p));
  vec3 close=adjacent*exp(-distanceToEdge*5.5);
  float ao=(1.-.43*close.x)*(1.-.46*close.y)*(1.-.43*close.z);
  ao=mix(ao,1.,.6*spread);
  float key=dot(N,normalize(vec3(-.64,.98,.52)));
  float light=max(0.,key)*.75+.14+N.y*.09+.05*viewPos.y-.026*viewPos.x;
  float top=studio(R,vec3(-.6,1.,-.4),4.);
  float side=studio(R,vec3(-1.,.32,.5),5.);
  float edge=studio(R,vec3(.9,.5,-.3),12.);
  float rim=pow(1.-max(dot(N,V),0.),3.);
  float gloss=.25*top+.11*side+.31*edge+.25*rim;
  float shine=studio(R,vec3(-.5,.73,.25),33.);
  float bounce=studio(R,vec3(.9,-.1,-.4),6.);
  float grit=grain(gl_FragCoord.xy)-.5;
  vec3 carbon=vec3(.038,.04,.047)+vec3(.216,.227,.236)*light;
  vec3 orange=vec3(.93,.156,.024)+vec3(.37,.17,.025)*light;
  float silver=step(1.5,hot);
  vec3 alloy=vec3(.49,.5,.515)+vec3(.49,.49,.49)*light+.16*side;
  vec3 c=mix(mix(carbon,orange,min(hot,1.)),alloy,silver);
  c+=vec3(gloss*(1.-min(hot,1.)*.53)+.32*shine+.07*bounce);
  c+=vec3(.083,.014,0.)*(1.-min(hot,1.))*max(0.,1.-length(pos-vec3(1.,1.,-1.))*.65);
  gl_FragColor=vec4(c*ao+grit*.044,1.);
}`

function initialise(host) {
  const canvas = host.querySelector('canvas')
  const gl = canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true})
  if(!gl) return
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return
  gl.useProgram(program)
  const vertices = box()
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
  for(const [name,offset] of [['point',0],['normal',12]]) {
    const index=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index,3,gl.FLOAT,false,24,offset)
  }
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  const u=Object.fromEntries(['angles','twist','centre','origin','hot','zoom','spread'].map(k=>[k,gl.getUniformLocation(program,k)]))
  const rest=[.689,.522,-.119]
  let [yaw,pitch,roll]=rest
  let spread=0, raf=0, drag=null
  function draw(){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(u.angles,yaw,pitch,roll)
    gl.uniform1f(u.spread,spread)
    gl.uniform1f(u.zoom,.293-.063*spread)
    const gap=1.145+spread*.48
    for(let y=-1;y<=1;y++) for(let x=-1;x<=1;x++) for(let z=-1;z<=1;z++) {
      const raised=x===1 && y===1 && z===-1
      const hot=raised || (y===1 && x===-1 && z===0) || (y===0 && x===1 && z===1) || (y===-1 && x===-1 && z===1) || (y===-1 && x===1 && z===-1)
      const lift=raised ? .78*(1-spread) : 0
      gl.uniform3f(u.origin,x,y,z)
      gl.uniform3f(u.centre,x*gap+lift*.5,y*gap+lift,z*gap-lift*.37)
      const silver=(x===0 && z===1 && y===0) || (x===1 && z===0 && y===1) || (x===-1 && z===1 && y===-1)
      gl.uniform1f(u.hot,hot ? 1 : silver ? 2 : 0)
      gl.uniform1f(u.twist,y===1 ? .023 : y===0 ? -.072 : 0)
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/6)
    }
  }
  function resize(){
    const size=Math.min(1400,Math.round(canvas.clientWidth*Math.max(1.5,Math.min(2.4,devicePixelRatio))))
    if(!size) return
    canvas.width=canvas.height=size
    gl.viewport(0,0,size,size)
    draw()
  }
  const button=host.querySelector('button')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function animate(to){
    cancelAnimationFrame(raf)
    const start=performance.now(), from=[yaw,pitch,roll,spread]
    function frame(now){
      const t=motion.matches ? 1 : Math.min(1,(now-start)/620)
      const k=1-Math.pow(1-t,4)
      ;[yaw,pitch,roll,spread]=from.map((n,i)=>n+(to[i]-n)*k)
      draw()
      raf=t<1 ? requestAnimationFrame(frame) : 0
    }
    frame(start)
  }
  function reset(){
    animate([...rest,0])
    button.setAttribute('aria-pressed','false')
  }
  function toggle(){
    const exploded=button.getAttribute('aria-pressed')==='true'
    if(exploded) reset()
    else {
      animate([yaw+.36,.52,.03,1])
      button.setAttribute('aria-pressed','true')
    }
  }
  button.addEventListener('click',toggle)
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    cancelAnimationFrame(raf)
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId) return
    const speed=4/canvas.clientWidth
    yaw=drag.yaw-(e.clientX-drag.x)*speed
    pitch=Math.min(1.38,Math.max(-1.38,drag.pitch-(e.clientY-drag.y)*speed))
    cancelAnimationFrame(raf)
    raf=requestAnimationFrame(draw)
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  canvas.addEventListener('pointerup',e=>{
    if(drag && drag.id===e.pointerId && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5) toggle()
    drag=null
  })
  canvas.addEventListener('keydown',e=>{
    const step=.26
    switch(e.key){
      case 'ArrowLeft': animate([yaw+step,pitch,roll,spread]); break
      case 'ArrowRight': animate([yaw-step,pitch,roll,spread]); break
      case 'ArrowUp': animate([yaw,Math.min(1.38,pitch+step),roll,spread]); break
      case 'ArrowDown': animate([yaw,Math.max(-1.38,pitch-step),roll,spread]); break
      case 'Home': case 'Escape': reset(); break
      case 'Enter': case ' ': toggle();break
      default: return
    }
    e.preventDefault()
  })
  function fallback(){
    cancelAnimationFrame(raf)
    host.classList.remove('ready')
    canvas.tabIndex=-1
    observer.disconnect()
  }
  const observer=new ResizeObserver(resize)
  canvas.addEventListener('webglcontextlost',fallback)
  resize()
  observer.observe(canvas)
  canvas.tabIndex=0
  host.classList.add('ready')
  if(!motion.matches){
    yaw-=.46
    spread=.84
    animate([...rest,0])
  }
}
const sculpture=document.querySelector('.sculpture')
if(sculpture) initialise(sculpture)
