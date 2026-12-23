(()=>{
const soft=!location.search.includes('gl=1'); // skip 3D on devices with no usable GPU; ?gl=1 forces it for testing
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const hs=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};
const no=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y,o=4)=>{let s=0,a=.5;while(o--){s+=a*no(x,y);[x,y]=[1.6*x-1.2*y,1.2*x+1.6*y];a*=.5}return s};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function gl2(cv,o){const g=cv.getContext('webgl2',{...o,failIfMajorPerformanceCaveat:soft});if(!g||!soft)return g;
 const x=g.getExtension('WEBGL_debug_renderer_info'),r=g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);return /swiftshader|llvmpipe|software|basic render/i.test(r)?null:g}
function view(eye,at,fov,asp,ox,oy){const z=nz(sub(eye,at)),x=nz(cr([0,1,0],z)),y=cr(z,x),f=1/Math.tan(fov/2),n=.5,F=300;
 const V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,eye),-dt(y,eye),-dt(z,eye),1];
 const P=[f/asp,0,0,0,0,f,0,0,-ox,-oy,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0];
 const M=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)M[c*4+r]+=P[k*4+r]*V[c*4+k];return M}
function prog(g,v,f){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);g.compileShader(o);g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);return p}
function buf(g,loc,data,n){const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,n,g.FLOAT,false,0,0)}
function stage(cv,draw){let on=true,raf=0,t0=performance.now();
 const size=()=>{const d=Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.6),w=cv.clientWidth*d|0,h=cv.clientHeight*d|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
 let prev=0;const loop=now=>{raf=0;if(now-prev>30||still){prev=now;size();draw((performance.now()-t0)/1000)}if(on&&!still&&!document.hidden)raf=requestAnimationFrame(loop)};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
 new IntersectionObserver(e=>{prev=0;on=e[0].isIntersecting;if(on)kick()}).observe(cv);addEventListener('resize',kick);document.addEventListener('visibilitychange',kick);kick();return kick}
const NOISE=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .55*n(p)+.3*n(p*2.1)+.15*n(p*4.3);}`;

/* ---------- hero: live open pit ---------- */
function pit(cv){const g=gl2(cv,{alpha:false,antialias:true,powerPreference:'low-power'});if(!g)return;
 const wob=(x,z)=>(fbm(x*.11+4,z*.11+9,3)-.45)*7;
 const H=(x,z)=>{const r=Math.hypot(x,z)+wob(x,z),t=(r-5)/3.6,k=Math.floor(t);let s=Math.min(6,Math.max(0,k+sm(.66,.95,t-k)));
  let y=-10+s*1.65;const o=sm(29,55,r);y+=o*Math.pow(fbm(x*.045,z*.045,5),2.2)*34+o*(fbm(x*.16,z*.16,3)-.4)*3;return y+(fbm(x*.7,z*.7,2)-.4)*.3};
 const N=innerWidth<700?150:230,S=170,P=new Float32Array((N+1)*(N+1)*3),Nm=new Float32Array(P.length),I=new Uint32Array(N*N*6);
 let k=0;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=(i/N-.5)*S,z=(j/N-.5)*S,e=S/N*.6;P.set([x,H(x,z),z],k*3);Nm.set(nz([H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)]),k*3);k++}
 k=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.set([a,b,a+1,a+1,b,b+1],k);k+=6}
 const fog=`const vec3 HAZE=vec3(.19,.12,.085);`;
 const T=prog(g,`layout(location=0)in vec3 p;layout(location=1)in vec3 m;uniform mat4 M;out vec3 P,Nn;void main(){P=p;Nn=m;gl_Position=M*vec4(p,1);}`,
 NOISE+fog+`in vec3 P,Nn;out vec4 o;uniform vec3 E;uniform float t;void main(){vec3 N=normalize(Nn),L=normalize(vec3(.7,.42,.3));
 float st=smoothstep(.12,.45,1.-N.y),band=n(vec3(P.y*2.6,n(P*.13)*3.,1.));
 vec3 fl=mix(vec3(.25,.16,.095),vec3(.43,.29,.16),fb(P*.35)),rk=mix(vec3(.13,.085,.065),vec3(.52,.31,.15),band)*(.7+.6*fb(P*vec3(1.6,.5,1.6)));
 vec3 c=mix(fl,rk,st);float v=smoothstep(.028,0.,abs(fb(P*.21+vec3(2.,P.y*.2,5.))-.5))*st*step(length(P.xz),27.)*smoothstep(.42,.62,n(P*.12));
 float d=max(dot(N,L),0.);c*=vec3(1.9,1.3,.72)*d+vec3(.2,.22,.32)*(.6+.4*N.y);c*=mix(.55,1.,smoothstep(-11.,-1.,P.y));
 c+=vec3(1.,.72,.16)*v*(.55+.35*sin(t*1.6+P.x*.5+P.z*.3));
 float f=1.-exp(-pow(distance(P,E)/125.,2.2));c=mix(c,HAZE,f);o=vec4(pow(c/(1.+c*.35),vec3(.72)),1);}`);
 const vt=g.createVertexArray();g.bindVertexArray(vt);buf(g,0,P,3);buf(g,1,Nm,3);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);
 /* haul trucks on the benches + dust */
 const trucks=[];for(let i=0;i<22;i++){const lv=i%5,R=5+lv*3.6+4.9;trucks.push({R,a:i*2.39,v:(i%2?1:-1)*(.55+hs(i,3)*.35)/R})}
 const radius=(R,a)=>{let r=R;for(let i=0;i<6;i++)r=r*.5+.5*(R-wob(Math.cos(a)*r,Math.sin(a)*r));return r};
 for(const u of trucks){u.p=[];for(let i=0;i<360;i++){const a=i/360*6.2832,r=radius(u.R,a),x=Math.cos(a)*r,z=Math.sin(a)*r;u.p.push([x,H(x,z)+.35,z])}}
 const ND=420,dust=new Float32Array(ND*4);for(let i=0;i<ND;i++)dust.set([(hs(i,1)-.5)*70,hs(i,2)*20-8,(hs(i,3)-.5)*70,hs(i,4)],i*4);
 const D=prog(g,`layout(location=0)in vec4 p;uniform mat4 M;uniform float t,sz,drift;out float a;void main(){vec3 q=p.xyz;q.y=mod(q.y+8.+t*drift*(.4+p.w),20.)-8.;q.x+=drift*sin(t*.3+p.w*30.);gl_Position=M*vec4(q,1);gl_PointSize=sz*(.5+p.w)*40./gl_Position.w;a=p.w;}`,
  `in float a;uniform float k;uniform vec3 col;out vec4 o;void main(){float d=length(gl_PointCoord-.5);o=vec4(col,smoothstep(.5,.05,d)*k);}`);
 const vd=g.createVertexArray();g.bindVertexArray(vd);buf(g,0,dust,4);
 const vr=g.createVertexArray();g.bindVertexArray(vr);const tb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,tb);const td=new Float32Array(trucks.length*4);g.bufferData(g.ARRAY_BUFFER,td,g.DYNAMIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);
 const U=(p,n)=>g.getUniformLocation(p,n);const tu=['M','E','t'].map(n=>U(T,n)),du=['M','t','sz','drift','k','col'].map(n=>U(D,n));
 let yaw=.6,drag=null,extra=0,mx=0;
 const host=cv.parentNode;host.addEventListener('pointerdown',e=>{if(e.target.closest('a'))return;drag=e.clientX});addEventListener('pointerup',()=>drag=null);
 host.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;if(drag!==null){extra+=(e.clientX-drag)*.006;drag=e.clientX;kick()}});
 const kick=stage(cv,t=>{const W=cv.width,Ht=cv.height,asp=W/Ht,wide=asp>1.15,sc=Math.min(1,scrollY/Math.max(1,cv.clientHeight));
  const a=yaw+t*.045+extra+mx*.18,R=(wide?50:66)-sc*12,eye=[Math.sin(a)*R,(wide?21:34)+sc*14,Math.cos(a)*R];
  const M=view(eye,[0,-6,0],.78,asp,wide?.36:0,wide?.02:.34);
  g.viewport(0,0,W,Ht);g.clearColor(.19,.12,.085,1);g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.useProgram(T);g.uniformMatrix4fv(tu[0],false,M);g.uniform3fv(tu[1],eye);g.uniform1f(tu[2],t);g.bindVertexArray(vt);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_INT,0);
  trucks.forEach((u,i)=>{let q=((u.a+t*u.v)/6.2832%1+1)%1*360;const j=q|0,f=q-j,A=u.p[j],B=u.p[(j+1)%360];td.set([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*f,.5],i*4)});
  g.bindBuffer(g.ARRAY_BUFFER,tb);g.bufferSubData(g.ARRAY_BUFFER,0,td);
  g.useProgram(D);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE);g.depthMask(false);g.uniformMatrix4fv(du[0],false,M);g.uniform1f(du[1],t);
  const px=Ht/900;g.bindVertexArray(vr);g.uniform1f(du[3],0);for(const[s,k,c]of[[26,.28,[1,.6,.15]],[8,1,[1,.93,.7]]]){g.uniform1f(du[2],s*px);g.uniform1f(du[4],k);g.uniform3fv(du[5],c);
   /* w=.5 keeps the point at rest */ g.drawArrays(g.POINTS,0,trucks.length)}
  g.bindVertexArray(vd);g.uniform1f(du[3],.6);g.uniform1f(du[2],3.2*px);g.uniform1f(du[4],.5);g.uniform3f(du[5],1,.76,.35);g.drawArrays(g.POINTS,0,ND);
  cv.classList.add('on')})}

/* ---------- rock -> crushed ore -> gold bar ---------- */
function forge(box){const cv=box.querySelector('canvas'),g=gl2(cv,{antialias:true,alpha:true});if(!g){box.querySelector('.stage3d').hidden=true;box.querySelector('.lead').textContent='Three stages of the work.';return}
 const n=26,A=[],B=[],C=[];
 const faces=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]];
 const rock=c=>{const u=nz(c),r=1.35*(.72+.75*fbm(u[0]*1.7+u[2]*.9+3,u[1]*1.7-u[2]*1.3+7,4));return[u[0]*r*1.12,u[1]*r*.92,u[2]*r]};
 const bar=c=>{const m=Math.pow(c[0]**12+c[1]**12+c[2]**12,1/12),x=c[0]/m,y=c[1]/m,z=c[2]/m,w=1-.24*(y+1)/2;return[x*2.1*w,y*.56,z*w]};
 let id=0;for(const[f,s,t]of faces)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const pt=(a,b)=>[0,1,2].map(q=>f[q]+s[q]*(a/n*2-1)+t[q]*(b/n*2-1)),q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
  const chunk=(Math.floor(i/4)*7+Math.floor(j/4)*13+faces.findIndex(x=>x[0]===f)*31),cc=pt(Math.floor(i/4)*4+2,Math.floor(j/4)*4+2),ctr=rock(cc),out=1.55+hs(chunk,5)*.6,ang=hs(chunk,9)*6.28,ca=Math.cos(ang),sa=Math.sin(ang);
  for(const v of[0,1,2,0,2,3]){const c=q[v],r=rock(c);A.push(...r);
   const d=sub(r,ctr),e=[d[0]*ca-d[1]*sa,d[0]*sa+d[1]*ca,d[2]];B.push(ctr[0]*out+e[0]*.8,ctr[1]*out*.8+e[1]*.8+(hs(chunk,2)-.5)*.5,ctr[2]*out+e[2]*.8);C.push(...bar(c))}}
 const p=prog(g,`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 c;uniform mat4 M;uniform float s,t;out vec3 P,O;out float G;
 void main(){float k1=clamp(s,0.,1.),k2=clamp(s-1.,0.,1.);vec3 q=mix(a,b,k1);q=mix(q,c,k2);G=k2;O=a;float ca=cos(t),sa=sin(t);q.xz=mat2(ca,-sa,sa,ca)*q.xz;P=q;gl_Position=M*vec4(q,1);}`,
 NOISE+`in vec3 P,O;in float G;out vec4 o;uniform vec3 E;void main(){vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=normalize(E-P),L=normalize(vec3(.6,.8,.5)),L2=normalize(vec3(-.8,.1,-.3)),R=reflect(-V,N);
 float d=max(dot(N,L),0.),d2=max(dot(N,L2),0.),vein=smoothstep(.06,.0,abs(fb(O*2.3)-.5))+step(.9,n(O*9.))*.6;
 vec3 rk=vec3(.17,.15,.14)*(.6+.8*fb(O*5.))*(.35+1.9*d)+vec3(.16,.11,.06)*d2;rk=mix(rk,vec3(1.,.72,.2)*(.35+1.1*d+pow(max(dot(R,L),0.),18.)*2.),clamp(vein,0.,1.));
 float env=smoothstep(-.3,.9,R.y)*.7+.5*pow(max(dot(R,L),0.),28.)+.35*pow(max(dot(R,L2),0.),6.)+.12*n(R*3.);
 vec3 au=vec3(1.,.74,.24)*(.18+.45*d+env)+vec3(1.,.95,.75)*pow(max(dot(R,L),0.),90.);
 au+=vec3(.5,.36,.1)*smoothstep(.55,1.,sin(P.x*1.6+P.z*1.2+P.y*2.))*(.3+d);vec3 col=mix(rk,au,G);o=vec4(pow(col/(1.+col*.25),vec3(.8)),1);}`);
 const va=g.createVertexArray();g.bindVertexArray(va);[A,B,C].forEach((d,i)=>buf(g,i,new Float32Array(d),3));
 const u=['M','s','t','E'].map(x=>g.getUniformLocation(p,x)),tabs=[...box.querySelectorAll('[data-s]')];let want=0,s=0,last=0,hold=0,shown=-1,prev=0;
 tabs.forEach((b,i)=>b.onclick=()=>{want=i;hold=performance.now()+9000;kick()});
 const kick=stage(cv,t=>{const now=performance.now();if(!still&&now>hold&&now-last>3200){if(last)want=(want+1)%3;last=now}
  s=still?want:s+(want-s)*(1-Math.exp(-Math.min(.5,(now-(prev||now))/1000)*3.6));prev=now;if(want!==shown){shown=want;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===want))}
  const asp=cv.width/cv.height,d=asp<1?10.5/Math.max(asp,.75):9.4,z=d*(1-.18*Math.max(0,s-1)),eye=[0,z*.42,z];
  g.viewport(0,0,cv.width,cv.height);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(p);g.bindVertexArray(va);
  g.uniformMatrix4fv(u[0],false,view(eye,[0,0,0],.62,asp,0,0));g.uniform1f(u[1],s);g.uniform1f(u[2],t*.45+.5);g.uniform3fv(u[3],eye);g.drawArrays(g.TRIANGLES,0,A.length/3)})}

/* ---------- site showcase ---------- */
const pn=[...document.querySelectorAll('.pn')];pn.forEach(p=>p.onpointerenter=p.onclick=p.onfocus=()=>pn.forEach(q=>q.classList.toggle('on',q===p)));
/* ---------- card tilt ---------- */
if(!still&&matchMedia('(hover:hover)').matches)document.querySelectorAll('.c').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateX(${-y*9}deg) rotateY(${x*9}deg) translateY(-4px)`};c.onpointerleave=()=>c.style.transform=''});
const start=()=>{const a=document.getElementById('pit');if(a)try{pit(a)}catch(e){console.warn(e)}
 const b=document.getElementById('forge');if(b){const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();try{forge(b)}catch(x){console.warn(x)}}},{rootMargin:'300px'});io.observe(b)}};
if(document.readyState==='complete')setTimeout(start,100);else addEventListener('load',()=>setTimeout(start,100));
})();
