// Stellar visual renderer extracted from the supplied reference bundle.
import * as Bt from "react";
import * as lt from "react/jsx-runtime";
import useStellarPassage from "./useStellarPassage";
import "./stellar-typography.css";
const s = (value) => value;
const P2=[],$2=s(p=>Array.from(p.normalize().trim().replace(/\s+/g," ").toUpperCase()).slice(0,12).join(""),"normalize"),vs=s(p=>Math.min(1,Math.max(0,p)),"clamp"),Yl=s(p=>vs(p)**2*(3-2*vs(p)),"smooth");

function Yd(p){return()=>(p=Math.imul(p,1664525)+1013904223>>>0)/4294967296}s(Yd,"randomStream");

function I2(p){const l=document.createElement("canvas");l.width=2048,l.height=420;

const u=l.getContext("2d",{willReadFrequently:!0});u.font='750 300px "Manrope Variable", sans-serif',u.letterSpacing="27px",u.textAlign="center",u.fillText(p,1024,310,2010);const{data:i}=u.getImageData(0,0,2048,420),r=[];let c=2048,h=0,d=420,_=0;for(let y=0;y<i.length/4;y++){if(i[y*4+3]<104)continue;

const T=y%2048,x=y>>11;c=Math.min(c,T),d=Math.min(d,x),h=Math.max(h,T),_=Math.max(_,x),r.push(y)}if(!r.length)return null;

const g=Math.min(2.66/(h-c),.55/(_-d));return{pixels:r,cx:(c+h)/2,cy:(d+_)/2,sx:g,sy:Math.min(g,.55/(_-d))}}s(I2,"glyphMask");

const tS=`
attribute vec4 orbit;
attribute vec4 letter;
uniform float t;
uniform float width;
uniform vec2 mouse;
varying vec3 light;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  float r=orbit.x, phase=orbit.w, z=orbit.z;
  float f=smoothstep(.275+.064*letter.x+.09*letter.z, .708+.061*letter.x+.094*letter.w,t);
  float m=4.*f*(1.-f);
  float a=orbit.y+t*3.+(.8+t)/(r+.44)+.06*sin(phase);
  vec2 p=r*vec2(cos(a),sin(a));
  vec2 yz=turn(1.10-.57*sin(t*3.958))*vec2(p.y,z);
  p=turn(-.26+.42*t)*vec2(p.x,yz.x)*4.017/(3.9-yz.y);
  p=mix(turn(m*(1.35-.44*r))*p,letter.xy,f);
  p.y+=m*.33*sin(.27*phase+letter.x*2.+t*4.);
  p*=4./(4.-mix(yz.y,0.,f)*m-.42*m*m*cos(phase));
  vec2 distance=p-mouse;
  float ripple=exp(-dot(distance,distance)*38.)*f;
  p+=ripple*(distance*.58+.045*vec2(cos(phase),sin(phase)));
  gl_Position=vec4(p.x*.5625,p.y,0.,1.);
  float shine=pow(.5+.5*sin(t*19.+phase),44.);
  float flare=pow(letter.z,48.);
  vec3 arm=mix(vec3(.05,.69,.74),vec3(1.,.64,.32),smoothstep(.1,.56, .65-.61*r+.16*sin(phase)));
  float sweep=exp(-pow(abs((t-.839)*6.-letter.x)*6.,2.));
  vec3 gold=mix(vec3(.92,.52,.24),vec3(1.,.98,.88),clamp(.58+1.5*letter.y+.48*shine,0.,1.));
  light=mix(arm,gold,f)*(.23+.59*letter.w+.45*shine+.48*flare)*(1.+sweep*.75);
  gl_PointSize=(2.25+letter.w*1.8+flare*5.)*width/1600.;
}`,eS=`
precision mediump float;
varying vec3 light;
void main(){
  vec2 q=gl_PointCoord-.5;
  float glow=exp(-dot(q,q)*21.);
  gl_FragColor=vec4(glow*light,1.);
}`;

function nS(p,l){const u=I2(l),i=p.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,preserveDrawingBuffer:!0});if(!u||!i)return null;

const r=i.createProgram();for(const[x,S]of[[i.VERTEX_SHADER,tS],[i.FRAGMENT_SHADER,eS]]){const A=i.createShader(x);i.shaderSource(A,S),i.compileShader(A),i.attachShader(r,A),i.deleteShader(A)}if(i.linkProgram(r),!i.getProgramParameter(r,i.LINK_STATUS))return i.deleteProgram(r),null;

const c=Yd(8206),h=s(()=>2*(c()+c()+c())-3,"normal"),d=Math.round(Math.min(104e3,Math.max(21e3,u.pixels.length*u.sx*u.sy*245e3))),_=new Float32Array(d*8);for(let x=0;x<d;x++){const S=.03+1.15*c(),A=h(),E=h(),z=.028+.085*S+.25*c()**4,L=x%4*Math.PI/2-4.8*Math.log(.41+S)+A*z*1.55,Y=u.pixels[Math.floor(c()*u.pixels.length)],k=(Y%2048-u.cx)*u.sx,q=(u.cy-(Y>>11))*u.sy;_.set([S,L,E*z*.39,c()*Math.PI*2,k,q,c(),c()],x*8)}i.useProgram(r);

const g=i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,g),i.bufferData(i.ARRAY_BUFFER,_,i.STATIC_DRAW);for(const[x,S]of["orbit","letter"].entries()){const A=i.getAttribLocation(r,S);i.enableVertexAttribArray(A),i.vertexAttribPointer(A,4,i.FLOAT,!1,32,x*16)}i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE);

const y=i.getUniformLocation(r,"t"),T=i.getUniformLocation(r,"mouse");return i.uniform1f(i.getUniformLocation(r,"width"),p.width),{draw(x,S,A){return i.isContextLost()?!1:(i.clear(i.COLOR_BUFFER_BIT),i.uniform1f(y,x),i.uniform2f(T,S,A),i.drawArrays(i.POINTS,0,d),!0)},dispose(){i.deleteBuffer(g),i.deleteProgram(r)}}}s(nS,"typeEngine");

function lS(p){const l=getComputedStyle(p),u=l.getPropertyValue("--st-ice").trim(),i=l.getPropertyValue("--st-honey").trim(),r=l.getPropertyValue("--st-spark").trim(),c=p.getContext("2d"),h=Yd(6512),d=Array.from({length:360},(T,x)=>({x:h(),y:h(),z:h(),a:h()*6.28,r:x%24===0?1.1+h()*.9:.3+h()*.6,ink:x%3===0?i:x%3===1?u:r})),_=document.createElement("canvas");_.width=_.height=96;

const g=_.getContext("2d"),y=g.createRadialGradient(48,48,0,48,48,48);return y.addColorStop(0,r),y.addColorStop(.055,"PapayaWhip"),y.addColorStop(.14,"color-mix(in srgb, "+i+" 41%, transparent)"),y.addColorStop(.4,"color-mix(in srgb, "+i+" 13%, transparent)"),y.addColorStop(1,"transparent"),g.fillStyle=y,g.fillRect(0,0,96,96),g.fillStyle=r,g.globalAlpha=.76,g.beginPath(),g.fillRect(46.8,14,2.4,68),g.fillRect(4,47.2,88,1.6),(T,x,S)=>{const A=p.clientWidth,E=p.clientHeight;if(!A||!E)return;

const z=Math.min(1.65,window.devicePixelRatio);(p.width!==Math.round(A*z)||p.height!==Math.round(E*z))&&(p.width=Math.round(A*z),p.height=Math.round(E*z)),c.setTransform(z,0,0,z,0,0),c.clearRect(0,0,A,E),c.globalCompositeOperation="lighter";for(const L of d){const{z:Y,a:k,r:q}=L,w=A*L.x+Math.cos(k+T*.14)*6*Y,F=E*L.y+Math.sin(k+T*.17)*8*Y,U=x-w,P=S-F,K=1/(1+(U*U+P*P)/2600),Q=w+U*K*Y*.76,rt=F+P*K*Y*.76,J=.36+.34*Math.sin(T*(.72+Y)+k);if(c.globalAlpha=Math.min(1,J+K*2.7),q>1||K>.62){const it=(9+6*Y+7*K)*q;c.drawImage(_,Q-it/2,rt-it/2,it,it)}else c.fillStyle=L.ink,c.beginPath(),c.arc(Q,rt,q,0,2*Math.PI),c.fill()}}}s(lS,"skyLights");

function aS(p,l,u){let i=[];

const r=p.getContext("2d"),c=document.createElement("canvas");c.width=512,c.height=288;

const h=c.getContext("2d",{willReadFrequently:!0}),d=["aliceblue","papayawhip","lightcyan","peachpuff","white"],_=Array.from({length:12},()=>[]),g=[];let y=0,T=0,x=1,S=!1;

function A(){y=p.clientWidth,T=p.clientHeight,i=typeof u=="function"?u(y,T):u,S=!1,x=Math.min(devicePixelRatio,1.55,2300/Math.max(y,T,1)),p.width=Math.max(1,Math.floor(y*x)),p.height=Math.max(1,Math.floor(T*x)),r.setTransform(x,0,0,x,0,0)}s(A,"measure"),A();

function E(){const F=l.querySelector("video"),U=l.querySelector(".st-scene"),P=l.querySelector(".st-letters"),K=l.querySelector(".st-title"),rt=U.dataset.type==="live"&&Number(U.style.getPropertyValue("--write"))>.5?P:K||F,J=U.getBoundingClientRect(),it=l.getBoundingClientRect(),st=J.left-it.left+J.width/2,ot=J.top-it.top+J.height/2,D=Yd(35469),G=[];try{h.drawImage(rt,0,0,512,288);

const at=h.getImageData(0,0,512,288).data;for(let v=0;v<at.length;v+=4){const j=(at[v]+at[v+1]+at[v+2])/3;j>28&&D()*190<j&&G.push(v/4)}}catch{}g.length=0,_.forEach(at=>at.length=0);

const tt=i.length+(y<660?1800:4800);for(let at=0;at<tt;at++){const v=G[Math.floor(D()*G.length)],j=G.length?(J.left-it.left+(v%512+D())/512*J.width)/y:D(),I=G.length?(J.top-it.top+(Math.floor(v/512)+D())/288*J.height)/T:.34+D()*.24;if(at<i.length){const[$,nt]=i[at],pt=(at%14===0?1.64:.55)+D()**2*.88;g.push({x:j,y:I,tx:$,ty:nt,delay:D()*.13,size:pt*(y<640?.85:1)})}else{const $=j*y-st,nt=I*T-ot,pt=D()*2*Math.PI,ut=(.06+.52*D()**2)*Math.min(y,T),At=.18+.52*D();_[Math.floor(D()*_.length)].push({x:j*y,y:I*T,vx:$*At+Math.cos(pt)*ut,vy:nt*At+Math.sin(pt)*ut,vz:D()*.82,delay:.018+.09*D()+.08*Math.abs($)/y})}}S=!0}s(E,"capture");

const z=document.createElement("canvas");z.width=z.height=64;

const L=z.getContext("2d"),k=getComputedStyle(p).getPropertyValue("--st-ice").trim(),q=L.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"white"),q.addColorStop(.08,"ivory"),q.addColorStop(.19,"color-mix(in srgb, "+k+" 37%, transparent)"),q.addColorStop(1,"transparent"),L.fillStyle=q,L.fillRect(0,0,64,64),L.strokeStyle="Cornsilk",L.globalAlpha=.32,L.beginPath(),L.moveTo(32,10),L.lineTo(32,54),L.moveTo(0,32),L.lineTo(64,32),L.stroke();

function w(F,U,P){if(!y||!T)return;if(r.clearRect(0,0,y,T),F<=.001){S=!1;return}S||E();

const K=Yl(F/.135)*(1-Yl((F-.36)/.42));if(r.globalCompositeOperation="source-over",K>0)for(let J=0;J<_.length;J++){r.lineWidth=(y<660?.78:1)*(.64+.38*(J%3)),r.lineCap="round",r.globalAlpha=K*(.34+.16*(J%4)),r.strokeStyle=P?d[J%5]:"midnightblue",r.beginPath();for(const it of _[J]){const st=vs((F-it.delay)/(.8-it.delay)),ot=st/(1-it.vz*st),D=it.x+it.vx*ot,G=it.y+it.vy*ot;if(D<-48||D>y+48||G<-48||G>T+48)continue;

const tt=.001+.034*Math.sin(st*Math.PI)*(J%4===0?1:.36);r.moveTo(D,G),r.lineTo(D-it.vx*tt,G-it.vy*tt)}r.stroke()}const Q=P?1:Yl((F-.38)/.28),rt=Q===1?d:d.map(J=>"color-mix(in srgb, "+J+" "+Q*100+"%, midnightblue)");for(let J=0;J<g.length;J++){const it=g[J],st=Yl((F-.05-it.delay)/.77),ot=Math.sin(st*Math.PI),D=(it.x+(it.tx-it.x)*st+Math.sin(J*11)*.085*ot)*y,G=(it.y+(it.ty-it.y)*st-.082*ot)*T,tt=it.size*(1+.48*ot);r.globalAlpha=Yl(F/.17)*(.74+.25*Math.sin(U*(1.1+.7*it.size)+34*J)),r.fillStyle=rt[J%rt.length],r.beginPath(),r.arc(D,G,tt*.76,0,Math.PI*2),r.fill();

const at=4.6*tt*(Yl((it.size-1.06)/.38)+.6*ot);at>1&&r.drawImage(z,D-at,G-at,at*2,at*2)}}return s(w,"render"),{measure:A,render:w}}s(aS,"passage");
const uS={moon:lt.jsx("path",{d:"M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"}),sun:lt.jsxs(lt.Fragment,{children:[lt.jsx("circle",{cx:"12",cy:"12",r:"4"}),lt.jsx("path",{d:"M12 1.5v2M12 20.5v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4"})]}),replay:lt.jsx("path",{d:"M4 10a8.25 8.25 0 1 1 1.8 7.6M4 4v6h6"}),arrow:lt.jsx("path",{d:"M12 3v18m-7-7 7 7 7-7"}),close:lt.jsx("path",{d:"m6 6 12 12M18 6 6 18"}),play:lt.jsx("path",{d:"M7 4 20 12 7 20Z",fill:"currentColor"})};

function jr({name:p}){return lt.jsx("svg",{"aria-hidden":"true",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:uS[p]})}s(jr,"Icon");

function rS(p){const[l,u]=Bt.useState("dark"),[i,r]=Bt.useState("");Bt.useEffect(()=>{var g;

const h=matchMedia("(prefers-color-scheme:dark)"),d=s(()=>{var x,S;

const y=(S=(x=p.current)==null?void 0:x.parentElement)==null?void 0:S.closest(".dark,.light,[data-theme=dark],[data-theme=light],[data-mode=dark],[data-mode=light]"),T=y?y.matches(".dark,[data-theme=dark],[data-mode=dark]")?"dark":"light":h.matches?"dark":"light";u(T),r("")},"read"),_=new MutationObserver(d);for(let y=(g=p.current)==null?void 0:g.parentElement;y;y=y.parentElement)_.observe(y,{attributes:!0,attributeFilter:["class","data-theme","data-mode"]});return d(),h.addEventListener("change",d),()=>{_.disconnect(),h.removeEventListener("change",d)}},[p]);

const c=i||l;return[c,()=>r(c==="dark"?"light":"dark")]}s(rS,"usePalette");export default function StellarTypography({assetBase:p="https://automateflows-stellar-media.vercel.app/stellar-typography",word:l="STELLAR",brand:u="AutomateFlows",caption:i="Written in the stars.",accent:r,children:c,scrollLabel:h="Scroll to explore",skyPoints:d=P2,speed:_=1,showTheme:g=!0,className:y="",headerAction,autoplayOnly=false,skyImage,posterImage}){const T=p.replace(/\/+$/,""),x=Bt.useRef(null),S=Bt.useRef(null),A=Bt.useRef(null),E=Bt.useRef(null),z=Bt.useRef(null),L=Bt.useRef(null),Y=Bt.useRef(null),k=Bt.useId(),q=Bt.useId(),[w,F]=rS(x),U=$2(l)||"STELLAR",[P,K]=Bt.useState(!1);useStellarPassage(x,!!c,d,K,aS);const[Q,rt]=Bt.useState("play"),[J,it]=Bt.useState(!1),[st,ot]=Bt.useState(!1),[D,G]=Bt.useState(!1),[tt,at]=Bt.useState(!1),[v,j]=Bt.useState(0),I=Bt.useRef({x:-1e3,y:-1e3}),$=U!=="STELLAR",nt=J&&!tt&&!P,pt=nt&&Q==="play";Bt.useEffect(()=>{const gt=x.current.querySelector(".st-panel"),Tt=matchMedia("(prefers-reduced-motion: reduce)");let ht=!("IntersectionObserver"in window);

const Gt=s(()=>{ot(Tt.matches),Tt.matches&&rt("hold")},"motion"),te=s(()=>it(!document.hidden&&ht),"visibility"),ee=ht?null:new IntersectionObserver(([H])=>{ht=H.isIntersecting,te()});return ee==null||ee.observe(gt),Gt(),te(),Tt.addEventListener("change",Gt),document.addEventListener("visibilitychange",te),()=>{ee==null||ee.disconnect(),Tt.removeEventListener("change",Gt),document.removeEventListener("visibilitychange",te)}},[]),Bt.useEffect(()=>{const gt=A.current;gt.muted=true,gt.playbackRate=Math.min(2,Math.max(.5,_))},[T,_,v]),Bt.useEffect(()=>{const gt=A.current,Tt=E.current;let ht=null,Gt=!1,te=0;

const ee=matchMedia("(prefers-reduced-motion: reduce)").matches,H=matchMedia("(max-width: 760px)").matches,Qe=T+(H?"/mobile.mp4":"/stellar.mp4");gt.getAttribute("src")!==Qe&&(gt.src=Qe),gt.pause(),gt.currentTime=0,rt(ee&&v===0?"hold":"play"),G(!1);

const Mn=L.current;if(Tt.dataset.type="none",Tt.style.setProperty("--write","0"),$){Tt.dataset.type="fallback";

const Qt=s(()=>{Gt||(ht=nS(Mn,U),ht&&(Tt.dataset.type="live"))},"build");document.fonts.load('750 120px "Manrope Variable"').then(Qt,Qt)}let An=-1;

const Pt=s(()=>{if(Gt)return;

const Qt=Tt.dataset.final==="true",Zt=Qt?1:vs(gt.currentTime/8);if(An!==Zt&&(Tt.style.setProperty("--wide",String(1-Yl((Zt-.29)/.39))),$&&Tt.style.setProperty("--write",String(Yl((Zt-.216)/.15))),An=Zt),ht&&Zt>.215){const zn=Tt.getBoundingClientRect(),_e=(I.current.x-zn.left-zn.width/2)*2/zn.height,wl=(zn.top+zn.height/2-I.current.y)*2/zn.height;ht.draw(Zt,_e,wl)||(ht.dispose(),ht=null,Tt.dataset.type="fallback")}!Qt&&!gt.paused&&!gt.ended&&(te=requestAnimationFrame(Pt))},"update"),Ze=s(()=>{cancelAnimationFrame(te),te=requestAnimationFrame(Pt)},"draw"),On=new MutationObserver(Ze);On.observe(Tt,{attributes:!0,attributeFilter:["data-final","data-type"]});

const ol=["play","playing","seeked","pause","ended","loadeddata"];ol.forEach(Qt=>gt.addEventListener(Qt,Ze));

const he=x.current,Ie=s(Qt=>{I.current={x:Qt.clientX,y:Qt.clientY},$&&gt.paused&&!ee&&!he.hasAttribute("data-leaving")&&Ze()},"point"),Ut=s(()=>{I.current={x:-1e3,y:-1e3},$&&gt.paused&&Ze()},"leave");return he.addEventListener("pointermove",Ie),he.addEventListener("pointerleave",Ut),Ze(),()=>{Gt=!0,cancelAnimationFrame(te),ol.forEach(Qt=>gt.removeEventListener(Qt,Ze)),he.removeEventListener("pointermove",Ie),he.removeEventListener("pointerleave",Ut),On.disconnect(),ht==null||ht.dispose()}},[U,v,T,$]),Bt.useEffect(()=>{const gt=A.current;if(!pt){gt.pause();return}let Tt=!1;return gt.play().catch(ht=>{!Tt&&ht.name!=="AbortError"&&rt("pause")}),()=>{Tt=!0,gt.pause()}},[pt,v,U,T]),Bt.useEffect(()=>{if(!nt)return;

const gt=z.current,Tt=lS(gt);let ht=0,Gt=-100;

const te=s(ee=>{if(ee-Gt>32){const H=gt.getBoundingClientRect();Tt(ee/1e3,I.current.x-H.left,I.current.y-H.top),Gt=ee}!st&&Q!=="pause"&&(ht=requestAnimationFrame(te))},"draw");return ht=requestAnimationFrame(te),()=>cancelAnimationFrame(ht)},[nt,st,Q]);

function ut(){var gt;D&&((gt=A.current)==null||gt.load()),rt("play"),j(Tt=>Tt+1)}s(ut,"replay");

function At(){Q==="hold"||D?ut():rt(Q==="play"?"pause":"play")}s(At,"toggle");

function Mt(){const gt=S.current;if(!gt)return;

const Tt=x.current.querySelector(".st-track"),ht=Tt.getBoundingClientRect().top+window.scrollY+Tt.querySelector(".st-panel").offsetHeight;window.scrollTo({top:ht,behavior:st?"instant":"smooth"}),st&&gt.focus({preventScroll:!0})}s(Mt,"advance");

const fe=D?"Retry":Q==="hold"?"Replay":Q==="play"?"Pause":"Play",gn=st&&Q==="hold";return lt.jsxs("div",{ref:x,className:"stellar-typo "+y,"data-palette":w,"data-leaving":P||void 0,children:[lt.jsx("div",{className:"st-track",children:lt.jsxs("div",{className:"st-frame",children:[lt.jsxs("section",{className:"st-panel","aria-labelledby":k,children:[lt.jsxs("div",{className:"st-sky","aria-hidden":"true",children:[lt.jsx("img",{className:"st-atlas",alt:"",src:skyImage||T+"/sky.webp",fetchPriority:"high"}),lt.jsxs("div",{ref:E,className:"st-scene","data-final":D||gn,children:[lt.jsx("video",{ref:A,crossOrigin:"anonymous",muted:!0,playsInline:!0,preload:st?"none":"auto",src:st?undefined:T+(matchMedia("(max-width: 760px)").matches?"/mobile.mp4":"/stellar.mp4"),poster:posterImage||T+"/galaxy.webp",onEnded:s(()=>rt("hold"),"onEnded"),onError:s(()=>{G(!0),rt("hold")},"onError")},T),gn&&!$&&!D&&lt.jsx("img",{crossOrigin:"anonymous",className:"st-title",src:T+"/title.webp",alt:""}),lt.jsx("canvas",{className:"st-letters",ref:L,width:"1600",height:"900"}),lt.jsx("div",{className:"st-word",style:{fontSize:"min(20cqw,"+122/Math.max(1,U.length)+"cqw)"},children:U})]}),lt.jsx("canvas",{className:"st-dust",ref:z})]}),!autoplayOnly&&lt.jsx("button",{type:"button",className:"st-field",onClick:At,"aria-label":fe+" star animation",children:Q==="pause"&&lt.jsx("span",{children:lt.jsx(jr,{name:"play"})})}),lt.jsxs("header",{className:"st-head",children:[lt.jsx("div",{className:"st-brand",children:u}),headerAction ?? lt.jsxs("div",{className:"st-tools",children:[lt.jsx("button",{type:"button",className:"st-replay","aria-label":D?"Retry animation":"Replay from the beginning",onClick:ut,children:lt.jsx(jr,{name:"replay"})}),lt.jsx("button",{type:"button",className:"st-about",onClick:s(()=>{var gt;(gt=Y.current)==null||gt.showModal(),at(!0)},"onClick"),"aria-haspopup":"dialog",children:"About"}),g&&lt.jsx("button",{type:"button",className:"st-round",onClick:F,"aria-label":"Switch to "+(w==="dark"?"light":"dark")+" theme",children:lt.jsx(jr,{name:w==="dark"?"sun":"moon"})})]})]}),lt.jsxs("footer",{className:"st-bottom",children:[lt.jsxs("h1",{id:k,children:[lt.jsxs("span",{className:"st-reader","aria-live":"polite",children:[U,". "]}),i,r&&" "+r]}),lt.jsxs("div",{className:"st-actions",children:[c&&lt.jsxs("button",{type:"button",className:"st-advance",onClick:Mt,children:[h,lt.jsx("span",{className:"st-round",children:lt.jsx(jr,{name:"arrow"})})]}),D&&lt.jsx("p",{role:"status",children:autoplayOnly?"The star animation could not load.":"The film couldn’t load. Tap replay to try again."})]})]}),lt.jsx("dialog",{ref:Y,"aria-labelledby":q,onClose:s(()=>at(!1),"onClose"),onClick:s(gt=>{gt.target===Y.current&&Y.current.close()},"onClick"),children:lt.jsxs("article",{children:[lt.jsx("button",{type:"button",className:"st-round","aria-label":"Close",onClick:s(()=>{var gt;return(gt=Y.current)==null?void 0:gt.close()},"onClick"),children:lt.jsx(jr,{name:"close"})}),lt.jsx("h2",{id:q,children:"Stellar Typography"}),lt.jsx("p",{children:"The opening spiral is made of 246,000 points of light. Watch the arms of the galaxy unravel into letters."}),lt.jsxs("p",{children:["We rendered the original STELLAR sequence in C++. ",typeof d=="function"||d.length>0?"As you scroll, a few stars leave the letters and find a place in the next sky.":""]}),lt.jsx("p",{children:"Tap the sky to pause or resume the film."})]})})]}),c&&lt.jsx("canvas",{"aria-hidden":"true",className:"st-flight"})]})}),c&&lt.jsx("div",{className:"st-next",ref:S,tabIndex:-1,children:c})]})}
const q1="(max-aspect-ratio: 4/5)",oS={aspect:2,ridge:[.211,.206,.236,.322,.358,.352,.316,.327,.376,.43,.442,.46,.49,.529,.545,.493,.495,.47,.463,.475]},hS={aspect:941/1672,ridge:[.358,.339,.338,.352,.38,.399,.398,.42,.435,.45,.467,.462,.466,.483,.498,.498,.483,.478,.475,.48]};export function stellarSkyPoints(p,l){const{ridge:u,aspect:i}=matchMedia(q1).matches?hS:oS,r=Math.max(p,i*l),c=r/i,h=[],d=Math.min(310,Math.max(105,Math.round(p*l/4200)));for(let _=0;_<d;_++){const g=.018+.964*((_*.618034+.091)%1),y=(g*p+(r-p)*.735)/r,T=(u[Math.floor(y*u.length)]*c-(c-l)*.46)/l,x=.018+.405*((Math.sin(_*27.713)*4789.3%1+1)%1);x<T&&h.push([g,x])}return h}
