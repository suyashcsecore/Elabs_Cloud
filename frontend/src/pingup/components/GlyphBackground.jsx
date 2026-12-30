import { useEffect, useRef } from 'react';

const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const vertex = `attribute vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}`;
const fragment = `
precision highp float;
uniform sampler2D atlas;
uniform vec2 size,cell;
uniform float dpr,time,activity;
uniform vec4 waves[24],trail[12];
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float outline(float kind,float angle,float phase){
  if(kind<.5) return 1.;
  if(kind<1.5){
    float s=sin(angle),c=cos(angle);
    return (2.-2.*s+s*sqrt(abs(c))/(s+1.4))*.42;
  }
  return 1.+.14*sin(3.*angle+phase)+.08*sin(5.*angle-phase*1.3);
}
void main(){
  vec2 pixel=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  vec2 index=floor(pixel/cell),point=(index+.5)*cell/dpr;
  float ring=0.,hover=0.;
  for(int i=0;i<12;i++){
    vec4 a=waves[i*2],b=waves[i*2+1];
    if(a.w<=0.) continue;
    vec2 v=point-a.xy;
    float angle=atan(-v.y,v.x);
    float shape=mix(1.,outline(b.x,angle,b.z),b.y);
    shape*=1.+.07*sin(3.*angle+b.z+b.w)+.05*sin(5.*angle-b.z*1.7-b.w*1.3)+.03*sin(9.*angle+b.w*2.1);
    float d=length(v)-a.z*shape;
    float k=d>0.?d/10.:d/30.;
    ring=max(ring,exp(-k*k)*a.w);
  }
  for(int i=0;i<12;i++){
    vec4 t=trail[i];
    if(t.w<=0.) continue;
    vec2 v=point-t.xy;
    hover+=t.w*exp(-dot(v,v)/(2.*t.z*t.z));
  }
  mat2 turn=mat2(.82,.57,-.57,.82);
  vec2 q=turn*(point-vec2(-30.,12.)*time);
  float blob=noise2(q/vec2(140.,80.)+vec2(time*.04,0.))*.62+noise2(q/vec2(62.,36.)+vec2(3.7,time*.06))*.38;
  float grain=noise2(q/vec2(30.,14.)+vec2(time*.2,7.3));
  float mask=pow(smoothstep(.47-.2*activity,.84,blob*(.82+.24*grain)),2.6);
  float seed=hash(index);
  float epoch=floor(time*.08*(.4+seed)+seed*97.);
  float character=floor(hash(index+epoch*.137)*62.);
  vec2 local=fract(pixel/cell);
  float ink=pow(texture2D(atlas,vec2((character+local.x)/62.,local.y)).a,1.7);
  float grey=ink*clamp(.1*mask*(1.+.3*activity)+.3*min(hover,1.)*(.6+.4*mask),0.,1.);
  float blue=ink*ring*.72;
  gl_FragColor=vec4(vec3(.90)*grey*(1.-blue)+vec3(.28,.65,1.)*blue,grey+blue-grey*blue);
}`;

function renderer(gl) {
  const program = gl.createProgram();
  if (!program) return null;
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  function dispose() {
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  }
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    if (!shader) { dispose(); return null; }
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!buffer || !texture || !gl.getProgramParameter(program,gl.LINK_STATUS)) {
    dispose();
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const at = key => gl.getUniformLocation(program,key);
  const uniforms = Object.fromEntries(['size','cell','time','activity','waves','trail','dpr'].map(key=>[key,at(key)]));
  return {
    dispose,
    resize(width,height,ratio) {
      const art = document.createElement('canvas');
      const ctx = art.getContext('2d');
      const font = 10*ratio+'px Menlo, Consolas, monospace';
      ctx.font=font;
      const w=Math.round(ctx.measureText('0').width), h=Math.round(12.5*ratio);
      art.width=w*alphabet.length;
      art.height=h;
      ctx.font=font;
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillStyle='white';
      for(let i=0;i<alphabet.length;i++) ctx.fillText(alphabet[i],(i+.5)*w,h/2);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
      gl.viewport(0,0,width,height);
      gl.uniform2f(uniforms.size,width,height);
      gl.uniform2f(uniforms.cell,w,h);
      gl.uniform1f(uniforms.dpr,ratio);
    },
    draw(time,activity,waves,trail) {
      gl.uniform1f(uniforms.time,time/1000);
      gl.uniform1f(uniforms.activity,activity);
      gl.uniform4fv(uniforms.waves,waves);
      gl.uniform4fv(uniforms.trail,trail);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
  };
}

export default function GlyphBackground() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.parentElement;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!window.ResizeObserver || !window.IntersectionObserver) return;
    const gl = canvas.getContext('webgl',{antialias:false,premultipliedAlpha:true});
    if (!gl) return;
    let gpu = renderer(gl);
    if (!gpu) return;

    const waves = new Float32Array(96);
    const trail = new Float32Array(48);
    const clicks = [];
    const points = [];
    let energy = 0;
    let activeAt = 0;
    let time = 0;
    let previous = 0;
    let frame = 0;
    let inView = false;
    function draw() {
      if (!gpu || !canvas.width || !canvas.height) return;
      waves.fill(0);
      trail.fill(0);
      clicks.forEach((w,i) => {
        const age = (time-w.at)/1000;
        if (age<=0 || age>=4) return;
        const radius = 560*age/(1+.66*age);
        const fade = Math.min(1,age/.05)*Math.exp(-Math.max(0,age-.4)/1.3)*Math.min(1,(4-age)/.5);
        waves.set([w.x,w.y,radius,fade*w.power,w.kind,.12+.5*Math.min(1,age/2.2),w.phase,age*3],i*8);
      });
      points.forEach((p,i) => {
        const age = (time-p.at)/700;
        if (age<1) trail.set([p.x,p.y,40+25*age,.3*(1-age)**2],i*4);
      });
      gpu.draw(time,energy*Math.exp(-(time-activeAt)/900),waves,trail);
    }
    function tick(now) {
      if (now-previous>=32) {
        time+=Math.min(64,now-previous);
        previous=now;
        draw();
      }
      frame=requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame=0;
      if (!gpu || !inView || document.hidden) return;
      if (motion.matches) {
        clicks.length=points.length=energy=0;
        draw();
      } else {
        previous=performance.now();
        frame=requestAnimationFrame(tick);
      }
    }
    function resize() {
      if (!gpu) return;
      const ratio=Math.min(2,window.devicePixelRatio || 1);
      canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
      canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
      gpu.resize(canvas.width,canvas.height,ratio);
      draw();
    }
    function interact(e) {
      if (!frame || !e.isPrimary) return;
      const rect=canvas.getBoundingClientRect();
      const x=e.clientX-rect.left, y=e.clientY-rect.top;
      if (x<0 || y<0 || x>rect.width || y>rect.height) return;
      if (e.type==='pointerdown') {
        const kind=1+Math.floor(Math.random()*2), phase=Math.random()*Math.PI*2;
        clicks.push({x,y,kind,phase,at:time,power:1},{x,y,kind,phase,at:time+300,power:.55});
        if (clicks.length>12) clicks.splice(0,2);
        return;
      }
      const last=points.at(-1);
      const distance=last ? Math.hypot(x-last.x,y-last.y) : 0;
      energy=Math.min(1,energy*Math.exp(-(time-activeAt)/900)+distance/600);
      activeAt=time;
      if (last && distance<18 && time-last.at<700) return;
      points.push({x,y,at:time});
      if (points.length>12) points.shift();
    }
    function lost(e) {
      e.preventDefault();
      gpu=null;
      sync();
    }
    function restore() {
      gpu=renderer(gl);
      resize();
      sync();
    }
    const observer=new ResizeObserver(resize);
    const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();});
    observer.observe(canvas);
    visibility.observe(canvas);
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',restore);
    host.addEventListener('pointermove',interact,{passive:true});
    host.addEventListener('pointerdown',interact,{passive:true});
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    window.addEventListener('resize',resize);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('webglcontextrestored',restore);
      host.removeEventListener('pointermove',interact);
      host.removeEventListener('pointerdown',interact);
      document.removeEventListener('visibilitychange',sync);
      motion.removeEventListener('change',sync);
      window.removeEventListener('resize',resize);
      gpu?.dispose();
    };
  },[]);
  return <canvas ref={ref} aria-hidden="true" data-slot="glyph-background"
    className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />;
}
