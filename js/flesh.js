// 皮肉材质：湿润反光、血管、毛孔、透光、会看人的眼睛、按压变形
import * as T from 'three';
export const shared = { uTime: { value: 0 }, uN: { value: null }, uB: { value: null }, uK: { value: null }, uCau: { value: 1 }, uTop: { value: 9 }, uRim: { value: 0 } };
export function noiseTex() {
  const S = 256, d = new Uint8Array(S * S * 4), H = []; let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const lat = n => Float32Array.from({ length: n * n }, R), L = {}; for (const n of [4, 8, 16, 32, 64, 128]) L[n] = [lat(n), lat(n)];
  const vn = (n, w, x, y) => { const g = L[n][w], u = x * n, v = y * n, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, r) => g[(p % n) + (r % n) * n]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  const cells = 22, pt = Array.from({ length: cells * cells }, () => [R(), R()]); const wor = (x, y) => { const u = x * cells, v = y * cells, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = pt[(i + p + cells) % cells + (j + q + cells) % cells * cells], e = Math.hypot(i + p + c[0] - u, j + q + c[1] - v); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return [a, b - a]; };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = i / S, y = j / S, o = (i + j * S) * 4; let f = 0, am = .5; for (const n of [4, 8, 16, 32, 64]) { f += vn(n, 0, x, y) * am; am *= .5; } const wx = x + (vn(8, 1, x, y) - .5) * .06 + 1, wy = y + (vn(8, 0, x, y) - .5) * .06 + 1, w = wor(wx % 1, wy % 1); let rd = 1 - Math.abs(vn(8, 1, wx % 1, wy % 1) * 2 - 1); rd = Math.max(rd ** 9, (1 - Math.abs(vn(16, 1, wx % 1, wy % 1) * 2 - 1)) ** 12 * .7); d[o] = f * 255; d[o + 1] = Math.min(1, w[1] * 1.6) * 255; d[o + 2] = rd * 255; d[o + 3] = Math.min(1, w[0]) * 255; }
  const t = new T.DataTexture(d, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// 岩石：层理和裂缝
export function rockTex(src) { const S = 256, a = src.image.data, G = (x, y, c) => a[(((x % S) + S) % S + (((y % S) + S) % S) * S) * 4 + c] / 255, H = (x, y) => { const w = Math.round(G(x, y, 0) * 40); return G(x, y * 2 + w, 0) * 1.5 + Math.abs(G(x + w, y * 3, 0) - .47) * 1.6 + G(x * 4, y * 4, 0) * .32 - G(x + w, y, 2) * .5; }, d = new Uint8Array(S * S * 4); const h = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) h[x + y * S] = H(x, y); const g = (x, y) => h[((x + S) % S) + ((y + S) % S) * S]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = (x + y * S) * 4, k = 2; d[o] = Math.max(0, Math.min(255, 128 + (g(x + 1, y) - g(x - 1, y)) * 127 * k)); d[o + 1] = Math.max(0, Math.min(255, 128 + (g(x, y + 1) - g(x, y - 1)) * 127 * k)); d[o + 2] = Math.min(255, h[x + y * S] * 110); d[o + 3] = 255; } const t = src.clone(); t.image = { data: d, width: S, height: S }; t.needsUpdate = true; return t; }
export function bumpTex(src) {
  const S = 256, a = src.image.data, H = (x, y) => { const o = (((x + S) % S) + ((y + S) % S) * S) * 4; return a[o + 1] / 255 * .5 + a[o] / 255 * 1.1 - a[o + 2] / 255 * .22; }, d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = (x + y * S) * 4, k = 2.4; d[o] = Math.max(0, Math.min(255, 128 + (H(x + 1, y) - H(x - 1, y)) * 127 * k)); d[o + 1] = Math.max(0, Math.min(255, 128 + (H(x, y + 1) - H(x, y - 1)) * 127 * k)); d[o + 2] = Math.min(255, H(x, y) * 160); d[o + 3] = 255; }
  const t = src.clone(); t.image = { data: d, width: S, height: S }; t.needsUpdate = true; return t;
}
// 皮肤种类：[图, 纹理大小, 凹凸, 清漆亮膜, 绒毛光, 斑驳]
const TL = new T.TextureLoader(), TX = {}, tex = n => { if (!TX[n]) { const t = TX[n] = TL.load('assets/skin/' + n + '.webp'); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; } return TX[n]; };
export const SKIN = { skin: ['skin', 2.5, .42, .28, .12, .5], mucus: ['mucus', 2.1, .5, 1, 0, .7], velvet: ['velvet', 1.9, 1.25, .12, 1, .55], chitin: ['chitin', 1.35, .55, .75, 0, .4], jelly: ['chitin', .9, .22, .9, 0, .35], raw: ['mucus', 1.9, .5, 1, 0, .6] };
export const setSkin = (u, k) => { const a = SKIN[k] || SKIN.skin; u.uB.value = tex(a[0]); u.uSk.value.set(a[1], a[2], a[3], a[4]); u.uMo.value = a[5]; u.uIri.value = k === 'chitin' ? 1 : 0; };
export const CAUSTIC = `uniform sampler2D uN;uniform float uTime,uCau,uTop;
float caus(vec3 w,vec3 n){vec2 p=w.xz*.085+w.y*.02;float a=texture2D(uN,p+vec2(uTime*.011,uTime*.007)).b,b=texture2D(uN,p*1.3-vec2(uTime*.009,-uTime*.012)).b;return pow(max(a,b)*.6+a*b*2.2,1.3)*smoothstep(-.1,.8,n.y)*uCau*(1.-smoothstep(uTop-.15,uTop+.02,w.y));}`;
const DEFORM = `
attribute vec3 aCol;attribute vec4 aM;attribute vec3 aQ;attribute vec4 aE;
uniform float uBulge,uStep,uT,uPer,uPul,uOpen,uPr,uLimb,uHinge,uAxis;uniform vec4 uWave;uniform vec3 uPn,uPp,uDn;uniform float uEng,uE1,uE2;
varying vec3 vC,vP,vQ,vW,vWN,vON;varying vec4 vM,vE;
vec3 deform(vec3 p,float limb,float part){
 float s=clamp((1.-(uAxis>.5?p.y:p.z))*.5,0.,1.);
 if(part>.01){float a=-uOpen*part;vec2 h=vec2(p.y,p.z-uHinge);p.y=h.x*cos(a)-h.y*sin(a);p.z=uHinge+h.x*sin(a)+h.y*cos(a);}
 float per=1.+uPer*sin(s*13.-uT*4.);p.xy*=per;
 if(uAxis>.5){float k=1.-uPul*(.5+.5*sin(uT*2.6-s*4.))*(.35+s*.75);p.xz*=k;p.y+=uPul*.35*sin(uT*2.6)*(1.-s);}
 float w=pow(s,1.25);p.x+=uWave.x*w*sin(s*uWave.y-uT*uWave.z);p.y+=uWave.w*sin(s*uWave.y-uT*uWave.z+1.);
 if(part<-.01){float f=uT*7.+part*6.2832;p.z+=limb*uStep*sin(f);p.y+=limb*uStep*.8*max(0.,cos(f));}
 else p+=limb*uLimb*vec3(sin(uT*1.9+p.z*5.+p.x*3.),.6*cos(uT*1.6+p.x*4.),sin(uT*1.3+p.y*4.));
 vec3 q=p-uPp;float g=exp(-dot(q,q)*7.);p-=uPn*g*uPr*.22;float al=dot(p,uPn);p+=(p-uPn*al)*uPr*.42*(1.+.25*sin(p.z*9.+p.x*7.))-uPn*al*uPr*.62;
 // 血被挤到没有被压住的两头，那里会胀起来
 float ax=uAxis>.5?p.y:p.z,sw=uEng*.34*smoothstep(.16,.6,abs(ax))*(1.-smoothstep(.95,1.5,abs(ax)))*(1.-min(1.,limb*1.6));if(part>-.01){if(uAxis>.5)p.xz*=1.+sw;else p.xy*=1.+sw;}
 return p;}
// 眼睛往外鼓；g 从 0 到 1 是整颗脱出来、垂下去。x>=0 的先掉
vec3 eyeOut(vec4 E){vec3 d=normalize(vec3(E.x,E.y+.001,E.z<-.3?E.z*.55:max(.12,E.z*.55)));float g=E.x>=-.001?uE1:uE2,k=E.w<.07?1.9:1.;return d*E.w*k*(uEng*.75+g*1.25)+uDn*E.w*k*g*g*1.9;}
float eyeBig(vec4 E){return 1.+(uEng*.38+max(uE1,uE2)*.05)*(E.w<.07?2.2:1.);}`;
export function fleshMaterial(o = {}) {
  const m = new T.MeshPhysicalMaterial({ roughness: .5, metalness: 0, clearcoat: 1, clearcoatRoughness: .16, transparent: !!o.clear, envMapIntensity: .9 });
  const u = m.userData.u = { ...shared, uT: { value: 0 }, uPer: { value: 0 }, uStep: { value: 0 }, uBulge: { value: 0 }, uPul: { value: 0 }, uOpen: { value: 0 }, uPr: { value: 0 }, uLimb: { value: 0 }, uHinge: { value: -.5 }, uAxis: { value: 0 }, uWave: { value: new T.Vector4(0, 0, 0, 0) }, uBk: { value: 1 }, uAlb: { value: 0 }, uShed: { value: 0 }, uFade: { value: 1 }, uPn: { value: new T.Vector3(0, 0, 1) }, uPp: { value: new T.Vector3() }, uGaze: { value: new T.Vector3(0, 0, 1) }, uBlink: { value: 0 }, uDead: { value: 0 }, uHurt: { value: 0 }, uEng: { value: 0 }, uE1: { value: 0 }, uE2: { value: 0 }, uCrk: { value: 0 }, uDn: { value: new T.Vector3(0, -1, 0) }, uBlo: { value: new T.Color('#5a0a0d') }, uB: { value: tex('skin') }, uF: { value: tex('facet') }, uSk: { value: new T.Vector4(1.7, .75, .22, .12) }, uMo: { value: .45 }, uIri: { value: 0 }, uClear: { value: o.clear || 0 }, uPupil: { value: o.pupil || 0 }, uGlow: { value: o.glow || 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEFORM).replace('#include <begin_vertex>', `vec3 transformed=aE.w>0.?deform(aE.xyz,aM.w,aQ.z)+eyeOut(aE)+(position-aE.xyz)*(1.+uBulge)*eyeBig(aE):deform(position,aM.w,aQ.z);vC=aCol;vP=position;vQ=aQ;vM=aM;vE=aE;vW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);vON=normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
${CAUSTIC}
uniform vec3 uGaze,uBlo;uniform float uEng,uE1,uE2,uCrk;uniform float uShed,uFade,uBk,uAlb,uRim,uBlink,uDead,uHurt,uClear,uPupil,uGlow;uniform sampler2D uB,uF;uniform vec4 uSk;uniform float uMo,uIri;uniform mat3 normalMatrix;varying vec3 vC,vP,vQ,vW,vWN,vON;varying vec4 vM,vE;float gH;float gEye;vec3 gN;
vec4 tri(vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;return texture2D(uN,p.yz)*b.x+texture2D(uN,p.xz)*b.y+texture2D(uN,p.xy)*b.z;}
// 一次取样同时拿坡度（xyz）和高度（w），手机省一半贴图读取
vec4 sk4(vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;vec3 x=texture2D(uB,p.yz).rgb,y=texture2D(uB,p.xz).rgb,z=texture2D(uB,p.xy).rgb;x.xy=x.xy*2.-1.;y.xy=y.xy*2.-1.;z.xy=z.xy*2.-1.;return vec4(vec3(0.,x.xy)*b.x+vec3(y.x,0.,y.y)*b.y+vec3(z.xy,0.)*b.z,x.z*b.x+y.z*b.y+z.z*b.z);}
vec4 fac(vec3 p,vec3 n){vec3 b=pow(abs(n),vec3(8.));b/=b.x+b.y+b.z;vec3 x=texture2D(uF,p.yz).rgb,y=texture2D(uF,p.xz).rgb,z=texture2D(uF,p.xy).rgb;return vec4(vec3(0.,x.xy*2.-1.)*b.x+vec3(y.x*2.-1.,0.,y.y*2.-1.)*b.y+vec3(z.xy*2.-1.,0.)*b.z,x.z*b.x+y.z*b.y+z.z*b.z);}
vec3 gS;float gK,gW;`)
      .replace('#include <color_fragment>', `
gN=normalize(vWN);vec4 a=tri(vP*.9+3.,normalize(vON)),b=tri(vP*2.6,normalize(vON));gEye=step(.001,vE.w);float soft=1.-vM.z;
vec3 on0=normalize(vON);vec4 s1=sk4(vP*uSk.x,on0),s2=sk4(vP*uSk.x*2.7+.37,on0);float cv=s1.w,cv2=s2.w;gS=s1.xyz+s2.xyz*.55;gK=gEye>.5?vM.x:0.;
gW=smoothstep(.22,.42,vC.r-vC.g)*(1.-vM.z)*(1.-uIri)*step(uSk.w,.5);vec3 c=pow(vC,vec3(1.55));float mott=(a.r-.5);c*=1.+mott*1.5*uMo*soft;c=mix(c,c*vec3(.74,.8,.62),smoothstep(.5,.75,a.a)*.5*uMo*soft);c=mix(c,c*vec3(1.16,.7,.64),smoothstep(.45,.75,b.r)*.9*uMo*soft);
// 皮沟里比较深、比较红；凸起的地方比较浅
c*=mix(vec3(1.),mix(vec3(.6,.46,.42),vec3(1.1),smoothstep(.2,.75,cv)),.75*soft*min(1.,uSk.y))*mix(1.,.82+.3*cv2,soft);c*=mix(1.,.72+.5*smoothstep(.15,.6,cv),vM.z*uIri*.6);
float ve=smoothstep(.3,.85,a.b)*vM.y;c=mix(c,vec3(.33,.05,.09),ve*.55);c=mix(c,vec3(.18,.16,.3),smoothstep(.45,.95,b.b)*vM.y*.35);
c*=mix(.5,1.,vQ.y);c=mix(c,c*vec3(.75,.42,.4),(1.-vQ.y)*soft);c=mix(c,c*vec3(.9,.84,.7)*(.72+.5*a.r),vM.z*.7);
gH=cv*soft+vM.z*b.r*.25;
if(gEye>.5){vec3 e=normalize(vP-vE.xyz);float d=acos(clamp(dot(e,normalize(uGaze)),-1.,1.));float gone=vE.x>=-.001?uE1:uE2;float ir=.55,pu=.2+uEng*.13-gone*.02;vec3 r=normalize(cross(uGaze,vec3(0,1,.01)));vec2 q=vec2(dot(e,r),dot(e,cross(r,normalize(uGaze))));if(uPupil>1.5){pu=step(abs(q.y),.09)*step(abs(q.x),.4)>0.?9.:0.;}else if(uPupil>.5){pu=length(q*vec2(3.6,1.))<.42?9.:0.;}
vec4 k=tri(e*.42+vE.xyz,e);if(gK>1.5){
// 黑珠子：蜗牛、鞭蛛、胚胎的眼，几乎全黑，边缘一圈暗色
vec3 rim=pow(vC,vec3(1.3));c=mix(vec3(.006,.005,.006),rim*(.35+.8*k.r),smoothstep(.75,1.25,d)*(1.-smoothstep(1.7,2.3,d)*.6));c=mix(c,vec3(.45,.02,.02),uEng*.45*smoothstep(.5,1.4,d));gH=0.;
}else if(gK>.5){
// 复眼：一格一格的小眼面，正对你的地方有一块黑（假瞳孔）
vec4 fc=fac(e*.62+.21,e);gS=fc.xyz;vec3 vo=normalize((vec4(cameraPosition-vW,0.)).xyz);float fd=dot(normalize(vWN),vo);c=pow(vC,vec3(1.4))*(.45+.85*fc.w)*(.75+.5*k.r);c=mix(c,vec3(.01),smoothstep(.93,.985,fd)*.85);c*=mix(1.,.35,smoothstep(.35,.05,fc.w));c=mix(c,c*vec3(1.3,.35,.3)+vec3(.05,0.,0.),uEng*.55);gH=0.;
}else{
float an=atan(q.y,q.x);vec4 f=texture2D(uN,vec2(an*.95,d*.22)),f2=texture2D(uN,vec2(an*2.6,d*.5+.3));vec3 ib=pow(vC,vec3(1.25));vec3 iris=ib*(.25+1.5*f.r*f.r*1.6+.55*f2.r);iris=mix(iris,ib*vec3(1.7,1.15,.55)*(.5+f2.r),smoothstep(.36,.22,d)*.55);iris*=mix(.45,1.35,smoothstep(-.35,.3,-q.y));iris*=smoothstep(ir+.01,ir-.13,d)*.9+.1;
float vs=smoothstep(.35,.85,k.b),vs2=smoothstep(.4,.9,tri(e*1.1+vE.yzx,e).b);vec3 scl=vec3(.74,.67,.58)*(.86+.2*k.r);scl=mix(scl,vec3(.62,.36,.26),smoothstep(.75,1.7,d)*.55);scl=mix(scl,vec3(.52,.05,.05),clamp(smoothstep(.2,.7,k.b)*smoothstep(.5,1.15,d)*.8*(1.-uEng*.7)+vs2*smoothstep(.6,1.3,d)*.6,0.,.9));scl*=mix(1.,.6,smoothstep(.1,.9,e.y)*.6);
// 血丝：从眼角往瞳孔爬，越捏越密；最后整片渗血
float rad=smoothstep(2.4,mix(2.2,.62,uEng),d);float wob=texture2D(uN,e.xy*.9+vE.xy*3.).r*2.2;float th=fract(an*2.7+wob+d*.25),v1=smoothstep(.09,.0,abs(th-.5))*rad,th2=fract(an*6.1-wob*1.6+d*.6),v2=smoothstep(.07,.0,abs(th2-.5))*rad*smoothstep(.3,.8,uEng);float pat=smoothstep(.62,.35,k.r+.25*(1.-uEng))*smoothstep(.45,1.,uEng);scl=mix(scl,vec3(.6,.03,.03),clamp((v1*.95+v2*.8)*uEng*1.5,0.,1.));scl=mix(scl,vec3(.42,.015,.02),pat*.4);iris=mix(iris,iris*vec3(1.1,.45,.4),uEng*.6);
c=mix(iris,scl,smoothstep(ir-.05,ir+.06,d));c=mix(vec3(.004),c,smoothstep(pu-.02,pu+.035,d));c=mix(c,vec3(.62,.62,.58),uDead*.75);float lid=1.-2.*uBlink+uEng*2.+gone*2.;if(e.y>lid||e.y<-1.-(lid-1.)*.3-.0){c=vec3(.5,.3,.27)*(.7+k.r*.6);gEye=0.;gH=k.g;}else gH=0.;}}
c=mix(c,vec3(dot(c,vec3(.4,.45,.15)))*vec3(.92,.96,.78),uDead*.7);c=mix(c,vec3(.45,.05,.07),uHurt*(.25+.5*b.r)*soft);
// 充血：先发红，血管鼓起来，再转紫，冒出血点，最后皮肤裂开
if(gEye<.5&&uEng>.001){vec3 bl=pow(uBlo,vec3(.6));vec3 fl=mix(vec3(.62,.07,.06),bl,.35),pu2=mix(vec3(.21,.02,.05),bl*.45,.35);float en=smoothstep(0.,.55,uEng);c=mix(c,dot(c,vec3(.35,.45,.2))*vec3(1.25,.92,.8),en*.72);c=mix(c,fl*(.55+.8*dot(c,vec3(.4,.4,.2))*1.6),en*.55*(.6+.6*a.r)*mix(.6,1.,soft));c=mix(c,pu2,smoothstep(.45,1.,uEng)*smoothstep(.35,.7,a.r+.2*b.g)*.7*mix(.5,1.,soft));
float vv2=smoothstep(.05,.0,abs(a.g-.5))*soft;c=mix(c,vec3(.2,.01,.07),vv2*smoothstep(.15,.7,uEng)*.85);gH+=vv2*uEng*.9;
float pt=smoothstep(.72,.8,tri(vP*7.,normalize(vON)).r)*smoothstep(.35,.8,uEng);c=mix(c,vec3(.35,.0,.02),pt*.8);
float w1=abs(b.a-.42+.12*(a.g-.5)),ck=smoothstep(.055*uCrk,.0,w1)*step(.01,uCrk);c=mix(c,bl*.32+vec3(.12,.0,.0),ck);gH-=ck*1.5;}
if(uAlb>.5){if(gEye>.5)c=mix(c,vec3(.75,.06,.09)*(.4+c.r),smoothstep(.75,.45,acos(clamp(dot(normalize(vP-vE.xyz),normalize(uGaze)),-1.,1.))));else c=mix(vec3(dot(c,vec3(.35,.45,.2)))*.8+vec3(.42,.36,.35),c,.12)*mix(vec3(1.),vec3(1.05,.82,.8),1.-vQ.x);}
diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gEye>.5?(gK>.5&&gK<1.5?.3:.08):(1.-.45*uEng)*mix(mix(.72,.4,uSk.z),mix(.5,.26,uSk.z),cv)*mix(1.,.72,vM.z)*mix(1.,.5,gW);')
      .replace('#include <normal_fragment_maps>', `if(gEye<.5){vec3 on=normalize(vON);vec3 sl=gS*uSk.y;sl*=1.-gW*.6;sl*=mix(1.,uIri>.5?.8:.18,vM.z);normal=normalize(normal-normalMatrix*sl*.7*uBk);}else if(gK>.5&&gK<1.5)normal=normalize(normal-normalMatrix*gS*.9);`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal=normalize(mix(nonPerturbedNormal,normal,gEye>.5?.0:.55));')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nfloat ccF=gEye>.5?1.:max(gW,mix(uSk.z,.7,vM.z))*(1.+uEng);material.clearcoat=clamp(ccF,0.,1.);material.clearcoatRoughness=gEye>.5?.05:mix(.3,.14,uSk.z);if(uIri>.5&&gEye<.5){float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);material.specularColor*=mix(vec3(1.),.7+.6*cos(6.283*(nv*1.3+vec3(0.,.33,.6))+cv*2.),.4);}')
      .replace('#include <opaque_fragment>', `
vec3 vv=normalize(vViewPosition),Lv=normalize((viewMatrix*vec4(.15,1.,.2,0.)).xyz);float fr=pow(1.-clamp(dot(normal,vv),0.,1.),2.2),thin=1.-vQ.x;
float back=pow(clamp(dot(vv,-normalize(Lv+normal*.5)),0.,1.),2.)*.9+.22*clamp(dot(normal,Lv)*.5+.5,0.,1.);vec3 bl=diffuseColor.rgb*vec3(1.5,.62,.5);
outgoingLight+=diffuseColor.rgb*uSk.w*pow(fr,1.3)*1.6*(1.-.8*uEng)*(1.-gEye)*(1.-vM.z);outgoingLight+=bl*vM.x*(back*(.35+1.3*thin)+fr*.28)*(1.-gEye)*(1.-uDead*.6);outgoingLight*=1.+caus(vW,gN)*1.5;outgoingLight+=diffuseColor.rgb*uGlow;outgoingLight+=(diffuseColor.rgb*.5+vec3(.9,1.,.92)*pow(fr,1.6)*(.35+.65*clamp(normal.y+.4,0.,1.)))*uRim*(1.-gEye);if(gEye>.5)outgoingLight+=vec3(.9,.95,.7)*uGlow*6.*pow(clamp(dot(normalize(vP-vE.xyz),normalize(uGaze)),0.,1.),10.);
if(uClear>0.)diffuseColor.a=mix(1.,clamp(.2+fr*.9+(1.-vM.x)*.75+gEye+vM.y*smoothstep(.3,.9,a.b)*.35,0.,1.),uClear);
if(uShed>.5){diffuseColor.a=(.1+fr*.6)*uFade;outgoingLight=outgoingLight*.5+vec3(.5,.44,.33)*fr*.5;}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'flesh2'; return m;
}

// 只输出「身体的哪一点」，给引线标注用
export const pickMaterial = (u, side) => new T.ShaderMaterial({ uniforms: u, side, vertexShader: DEFORM + `varying vec3 q;void main(){vec3 t=aE.w>0.?deform(aE.xyz,aM.w,aQ.z)+eyeOut(aE)+(position-aE.xyz)*(1.+uBulge)*eyeBig(aE):deform(position,aM.w,aQ.z);q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(t,1.);}`, fragmentShader: 'varying vec3 q;void main(){gl_FragColor=vec4(q/4.8+.5,1.);}' });
