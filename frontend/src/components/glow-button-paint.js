// Paint functions and animation curves from the supplied Glow Button bundle.
const f = (value) => value;
const Yu=163,Bn={white:[[0,10],[12,15],[20,33],[30,87],[40,166],[48,206],[56,274],[62,351],[66,363],[70,381],[80,513],[88,567],[96,630],[104,689],[110,707],[124,716],[140,722],[152,727]],lead:[[0,89],[16,91],[24,88],[32,76],[40,64],[48,60],[56,56],[64,49],[72,47],[80,46],[88,38],[96,26],[110,30],[140,42],[148,46],[152,62],[156,80],[160,90]],tint:[[0,1],[30,1],[50,.85],[54,.7],[57,.9],[62,.5],[68,.45],[76,.7],[84,.22],[94,.1],[100,0],[142,0],[148,.3],[154,.75],[160,1]],bright:[[0,0],[14,.05],[24,.5],[36,1],[140,1],[150,.6],[158,.15],[162,0]]},rv=[[0,1,0,0],[.165,1,0,0],[.22,.8,.15,0],[.27,.62,.18,0],[.32,.48,.15,.05],[.37,.38,.15,.07],[.42,.28,.2,.1],[.47,.2,.2,.1],[.52,.15,.2,.08],[.62,.1,.2,.05],[.72,.07,.17,.03],[.87,.03,.15,.02],[1.03,0,.14,.01],[1.2,0,.08,0],[1.32,0,0,0]],vv=[[0,1.2,0,0],[.31,1.2,0,0],[.37,.85,.05,.2],[.42,.55,.05,.45],[.47,.32,.15,.5],[.52,.18,.3,.45],[.57,.1,.4,.35],[.62,.06,.55,.2],[.67,.05,.45,.12],[.72,.06,.25,.08],[.77,.08,.1,.03],[.82,.06,.07,.02],[.88,.04,.05,0],[.99,.015,.01,0],[1.07,0,0,0]],hv=[[-1.1,0,0,0],[-.96,0,.27,0],[-.83,0,.6,0],[-.69,0,.95,0],[-.56,0,1,0],[-.43,0,1,.12],[-.36,0,.9,.3],[-.3,0,.5,.6],[-.23,0,.3,.8],[-.165,.03,.05,1],[.23,.03,.05,1],[.3,0,.15,.8],[.36,0,.3,.6],[.43,0,.45,.35],[.5,0,.55,.22],[.56,0,.45,.18],[.69,0,.37,.17],[.83,0,.33,.15],[.96,0,.17,.15],[1.09,0,.17,.1],[1.36,0,.12,.07],[1.62,0,.07,.04],[2.15,0,0,0]],yv=8;

function Gn(E,U=0){const M=[...E.slice(-2).map(([q,_])=>[q-Yu,_-U]),...E,...E.slice(0,2).map(([q,_])=>[q+Yu,_+U])],r=M.length,D=M.slice(0,-1).map((q,_)=>M[_+1][0]-q[0]),N=M.slice(0,-1).map((q,_)=>(M[_+1][1]-q[1])/D[_]),Z=M.map((q,_)=>_===0?N[0]:_===r-1?N[r-2]:N[_-1]*N[_]<=0?0:3*(D[_-1]+D[_])/((2*D[_]+D[_-1])/N[_-1]+(D[_]+2*D[_-1])/N[_]));return q=>{let _=0;for(;_<r-2&&M[_+1][0]<=q;)_++;

const S=(q-M[_][0])/D[_],R=S*S,K=R*S;return(2*K-3*R+1)*M[_][1]+(K-2*R+S)*D[_]*Z[_]+(-2*K+3*R)*M[_+1][1]+(K-R)*D[_]*Z[_+1]}}f(Gn,"periodic");

const Xn={white:Gn(Bn.white,720),lead:Gn(Bn.lead),tint:Gn(Bn.tint),bright:Gn(Bn.bright)};

function ii(E,U,M,r){if(U<=E[0][0]||U>=E[E.length-1][0])return;let D=1;for(;E[D][0]<U;)D++;

const N=E[D-1],Z=E[D],q=(U-N[0])/(Z[0]-N[0]);for(let _=1;_<4;_++)M[_-1]+=r*(N[_]+(Z[_]-N[_])*q)}f(ii,"light");

function y1(E,U){const M=U/2,r=Math.max(E-U,0),D=2*r+2*Math.PI*M;

function N(q){return q=(q%D+D)%D,q<r/2?[q,-M]:(q-=r/2,q<Math.PI*M?[r/2+M*Math.sin(q/M),-M*Math.cos(q/M)]:(q-=Math.PI*M,q<r?[r/2-q,M]:(q-=r,q<Math.PI*M?[-r/2-M*Math.sin(q/M),M*Math.cos(q/M)]:[-r/2+q-Math.PI*M,-M])))}f(N,"point");

function Z(q){const _=Math.floor(q/360),S=(q-_*360)*Math.PI/180,R=Math.sin(S),K=-Math.cos(S),P=Math.abs(K)>1e-9?M/Math.abs(K):1/0;let L;if(Math.abs(P*R)<=r/2){const al=P*R;L=K<0?al>=0?al:D+al:r/2+Math.PI*M+(r/2-al)}else{const al=R>0?r/2:-r/2,Dl=R*al,w=Dl+Math.sqrt(Dl*Dl-al*al+M*M),jl=w*R-al,xl=w*K;L=R>0?r/2+M*Math.atan2(jl,-xl):1.5*r+Math.PI*M+M*Math.atan2(-jl,xl)}return L+_*D}return f(Z,"along"),{P:D,point:N,along:Z}}f(y1,"pill");

function m1(E,U){const M=/^#?([\da-f]{3}|[\da-f]{6})$/i.exec(E.trim());if(!M)return U;

const r=M[1].length===3?M[1].replace(/./g,"$&$&"):M[1];return[0,2,4].map(D=>parseInt(r.slice(D,D+2),16))}f(m1,"hex");

function g1(E,U,M,r){const D=f(_=>Xn.white(_)+(r?Xn.lead(_):0),"deg"),N=D(M),Z=Math.abs(E.along(D(M+.5))-E.along(D(M-.5)))/U,q=.65+.35*Math.abs(Math.cos(N*Math.PI/180));return{s:E.along(N),scale:q*(1+1.6*Z),gain:1/(1+(Z/.5)**4)}}f(g1,"shape");

function mv(E,U,M,r,D){const N=f(w=>Math.min(1,Math.max(0,w)),"clamp"),Z=N(Xn.bright(M)),q=N(Xn.tint(M)),_=g1(E,U,M,0),S=g1(E,U,M,1),R=Math.ceil(E.P/(U/20)),K=f(w=>((w+E.P/2)%E.P+E.P)%E.P-E.P/2,"wrap"),P=[],L=[],al=[];for(let w=0;w<=R;w++){const jl=w/R*E.P,[xl,sl]=E.point(jl);al.push(w===R?360:(Math.atan2(xl,-sl)*180/Math.PI+360)%360);

const zl=[0,0,0],$=Math.abs(K(jl-_.s))/(U*_.scale);ii(rv,$,zl,(1-Z)*_.gain),ii(vv,$,zl,Z*_.gain),ii(hv,K(jl-S.s)/(U*S.scale),zl,q*S.gain);

const ol=[0,1,2].map(Ml=>Math.min(255,255*zl[0]+r[Ml]*zl[1]+D[Ml]*zl[2])),Sl=Math.max(...ol)/255;L.push(Sl>.004),P.push(Sl>.004?`rgb(${ol.map(Ml=>Math.round(Ml/Sl)).join(" ")} / ${Sl.toFixed(3)})`:"transparent")}const Dl=[];for(let w=0;w<=R;w++)(w===0||w===R||L[w]||L[w-1]||L[w+1])&&Dl.push(`${P[w]} ${al[w].toFixed(2)}deg`);return`conic-gradient(${Dl.join(",")})`}f(mv,"paint");
export { Yu as cycleLength, yv as hoverStart, y1 as measurePill, mv as paintGlow };
