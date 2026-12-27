import{a as e,i as t,r as n}from"./EditorialPortfolioPage-CUzz-1ls.js";import{A as r,C as i,D as a,E as o,F as s,I as c,M as l,N as u,O as d,P as f,R as p,S as m,T as h,_ as g,a as _,b as v,c as ee,j as y,k as b,v as x,w as S,x as C,y as w}from"./bancadaScene-Bkm__15G.js";var T={eye:new c(-1.42,5.23,7.86),target:new c(.05,1.12,-.35),lens:34,aspect:1.6},E={height:.75,below:.05},D=new c(0,1.4,-.35),O=new c(-1.1,.55,1.5),k={target:new c(0,2.1,-1.05),from:new c(0,4.75,7.25),span:3,follow:.75},A={x:.6,y:.25};function te(e,t){let n=new a(30,T.aspect,.1,60),r=new c,i=new c,o=new c,s=new c;function l(i,a){n.aspect=i/a;let o=18/T.lens;n.fov=2*Math.atan(o/T.aspect)*180/Math.PI;let s=e.getBoundingClientRect(),c=t.getBoundingClientRect(),l=Math.max(1,T.aspect*.565/n.aspect,E.height*a/c.height);r.copy(T.eye).sub(T.target).multiplyScalar(l).add(T.target);let u=c.top+c.height/2-(s.top+s.height/2)-E.below*a/l;n.setViewOffset(i,a,0,-u,i,a)}function u({carriage:e,close:t,away:a,lean:c}){let l=k.span/(2*Math.tan(n.fov*Math.PI/360)*Math.min(n.aspect,1.4));i.copy(k.from).setLength(l).add(k.target),o.copy(k.target),i.x=o.x=e*k.follow,n.position.lerpVectors(r,i,t),n.position.addScaledVector(O,a*(1-t)),n.position.x+=c.x*A.x,n.position.y+=c.y*A.y,s.lerpVectors(D,o,t),n.lookAt(o.lerpVectors(T.target,o,t))}return{camera:n,focus:s,fit:l,aim:u}}var j=.1,M=1,N=.45,P=`0.85`,F=`varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,I=`vec3 lightOf(vec3 color) {
  color *= color;
  return color / (1.0 - ${P} * max(color.r, max(color.g, color.b)));
}
vec3 screenOf(vec3 light) { return sqrt(light / (1.0 + ${P} * max(light.r, max(light.g, light.b)))); }`,L=`uniform sampler2D uPicture, uDepth;
uniform vec2 uPixel, uClip;
uniform float uFocus, uSpread, uLargest;
varying vec2 vUv;
${I}
float blurAt(vec2 offset) {
  float depth = texture2D(uDepth, vUv + offset * uPixel).x;
  float away = uClip.x * uClip.y / (uClip.y - depth * (uClip.y - uClip.x));
  return (1.0 / uFocus - 1.0 / away) * uSpread;
}
float sharper(float a, float b) { return abs(a) < abs(b) ? a : b; }
// Each sample below copies what it finds: a line one pixel wide came out as a mesh of lines. Whatever is out of
// focus is therefore softened over four pixels first, without leaving its own surface.
vec3 softened(float blur) {
  vec3 sum = lightOf(texture2D(uPicture, vUv).rgb);
  float count = 1.0;
  float soft = smoothstep(1.0, 4.0, abs(blur));
  for (int i = 0; i < 4 && soft > 0.0; i++) {
    vec2 offset = (i < 2 ? vec2(1.5, 0.5) : vec2(-0.5, 1.5)) * (i % 2 == 0 ? 1.0 : -1.0);
    float same = soft * step(abs(blurAt(offset) - blur), 0.5);
    sum += same * lightOf(texture2D(uPicture, vUv + offset * uPixel).rgb);
    count += same;
  }
  return screenOf(sum / count);
}
void main() {
  // A pixel on an edge mixes two surfaces but holds the depth of one, so it goes with the sharper. Given the wider
  // blur, its light went further than the rest of its surface: fine lines followed the edges of the sheet and the cup.
  float across = sharper(blurAt(vec2(-1.0, 0.0)), blurAt(vec2(1.0, 0.0)));
  float along = sharper(blurAt(vec2(0.0, -1.0)), blurAt(vec2(0.0, 1.0)));
  float blur = sharper(blurAt(vec2(0.0)), sharper(across, along));
  float size = clamp((abs(blur) - ${M.toFixed(1)}) / uLargest, 0.0, 1.0);
  gl_FragColor = vec4(softened(blur), (128.0 + 127.0 * sign(blur) * size) / 255.0);
}`,ne=`uniform sampler2D uMeasured;
uniform vec2 uPixel;
uniform float uLargest;
varying vec2 vUv;
${I}
float blurOf(float stored) { return (stored * 255.0 - 128.0) / 127.0 * uLargest; }
void main() {
  vec4 here = texture2D(uMeasured, vUv);
  float own = blurOf(here.a);
  float count = 0.1;
  vec3 sum = count * lightOf(here.rgb);
  // In focus, only something blurred in front can spill over: a third of the samples finds it.
  int stride = abs(own) > 0.05 ? 1 : 3;
  for (int i = 0; i < 40; i += stride) {
    float turn = float(i) * 2.39996323;
    // Closer together near the middle, each standing for the area around it: evenly spread, only a few fell
    // within a small blur, and the lit rim of the lamp came out in steps.
    float area = sqrt((float(i) + 0.5) / 40.0);
    float radius = uLargest * area * sqrt(area);
    vec4 there = texture2D(uMeasured, vUv + vec2(cos(turn), sin(turn)) * uPixel * radius);
    float blur = blurOf(there.a);
    blur = blur > own ? min(abs(blur), abs(own) * 2.0) : abs(blur);
    sum += area * mix(sum / count, lightOf(there.rgb), smoothstep(radius - 0.5, radius + 0.5, blur));
    count += area;
  }
  float corner = length((vUv - 0.5) * vec2(1.0, 0.8));
  gl_FragColor = vec4(screenOf(sum / count) * sqrt(1.0 - 0.55 * smoothstep(0.35, 0.75, corner)), 1.0);
  // A trace of film grain also hides the steps of 8-bit colour in the dark wall.
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.022;
}`;function re(e){let t=new p(1,1,{samples:4,depthTexture:new m(1,1)}),n=new p(1,1,{minFilter:h,magFilter:h,depthBuffer:!1}),r={uPicture:{value:t.texture},uDepth:{value:t.depthTexture},uMeasured:{value:n.texture},uPixel:{value:new s},uClip:{value:new s},uFocus:{value:1},uSpread:{value:0},uLargest:{value:1}},[a,l]=[L,ne].map(e=>new y({uniforms:r,vertexShader:F,fragmentShader:e,depthTest:!1,depthWrite:!1})),u=new i(new d(2,2),a),f=new o,g=new s,_=new c;function v(t,n,r){return e.setRenderTarget(t),e.compileAsync(n,r)}return{prepare(e,r){let i=v(t,e,r);u.material=a;let o=v(n,u,f);return u.material=l,Promise.all([i,o,v(null,u,f)])},render(i,o,s){e.getDrawingBufferSize(g),(t.width!==g.x||t.height!==g.y)&&(t.setSize(g.x,g.y),n.setSize(g.x,g.y)),o.updateMatrixWorld(),r.uFocus.value=-_.copy(s).applyMatrix4(o.matrixWorldInverse).z,r.uPixel.value.set(1/g.x,1/g.y),r.uClip.value.set(o.near,o.far),r.uSpread.value=j*g.y/(2*Math.tan(o.fov*Math.PI/360)),r.uLargest.value=N*r.uSpread.value/r.uFocus.value,e.setRenderTarget(t),e.render(i,o),e.setRenderTarget(n),u.material=a,e.render(u,f),e.setRenderTarget(null),u.material=l,e.render(u,f)},dispose(){t.depthTexture?.dispose(),t.dispose(),n.dispose(),u.geometry.dispose(),a.dispose(),l.dispose()}}}var ie=()=>({uLamp:{value:new c(0,4.2,2)},uGlow:{value:0}}),ae=`#include <project_vertex>
vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vFacing = mat3(modelMatrix) * normal;
vGloss = sqrt(color.r);`,R=`#include <map_fragment>
vec3 mirrored = reflect(normalize(vWorld - cameraPosition), normalize(vFacing));
float facing = max(dot(mirrored, normalize(uLamp - vWorld)), 0.0);
// The texture holds screen values; lights only add up once squared.
vec3 lit = diffuseColor.rgb * diffuseColor.rgb;
vec3 tint = mix(vec3(1.0, 0.86, 0.68), lit * 1.3 + 0.1, smoothstep(0.6, 1.0, vGloss));
// Legends and the name plate are dark paint inside the picture: they must stay readable under the lamp.
float bare = smoothstep(0.03, 0.4, dot(lit, vec3(0.3, 0.6, 0.1)));
lit += tint * bare * vGloss * uGlow * (0.45 * pow(facing, 48.0) + 0.12 * pow(facing, 7.0));
diffuseColor.rgb = sqrt(lit);`;function z(e,t){e.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=`attribute vec4 color;\nvarying vec3 vWorld, vFacing;\nvarying float vGloss;\n${e.vertexShader.replace(`#include <project_vertex>`,ae)}`,e.fragmentShader=`uniform vec3 uLamp;\nuniform float uGlow;\nvarying vec3 vWorld, vFacing;\nvarying float vGloss;\n${e.fragmentShader.replace(`#include <map_fragment>`,R)}`}}var B=`#include <project_vertex>
vec3 onSheet = (modelMatrix * vec4(transformed, 1.0)).xyz - uCenter;
vSheet = vec2(onSheet.x - uCarriage, dot(onSheet, uUp));`,V=`#include <map_fragment>
float down = uTop - vSheet.y;
if (down < 0.0) discard;
diffuseColor.a *= smoothstep(0.0, fwidth(down) * 1.5, down);
vec2 ink = vec2(vSheet.x / uSize.x + 0.5, 1.0 - (down - uScrolled) / uSize.y);
if (ink.y > 0.0 && ink.y < 1.0) diffuseColor.rgb *= texture2D(uInk, ink).rgb;`;function H({map:e,name:t},n){e&&Object.assign(e,{anisotropy:n,colorSpace:``});let r=new S({map:e,toneMapped:!1});return r.name=t,r}function U(e,t){let n=H(e,1);return n.transparent=!0,n.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=`uniform vec3 uCenter, uUp;\nuniform float uCarriage;\nvarying vec2 vSheet;\n${e.vertexShader.replace(`#include <project_vertex>`,B)}`,e.fragmentShader=`uniform sampler2D uInk;\nuniform vec2 uSize;\nuniform float uTop, uScrolled;\nvarying vec2 vSheet;\n${e.fragmentShader.replace(`#include <map_fragment>`,V)}`},n}var W=2.73,G=.0715,K=.165,q=.64,J=(W-32*G)/2,Y=480,oe=12,se=`#2b2422`,ce=`#7a2f1d`,le=`#efc3b1`,ue=2.785,de=e=>Math.max(0,e-oe+1),X=e=>Math.sin(e*127.1)*43758.5453%1*.5;function fe(e){e.fillStyle=ce,e.font=`600 ${.17*Y}px Fraunces, serif`,e.textAlign=`center`;let t=W/2*Y;e.fillText(`G`,t-.036*Y,.22*Y),e.fillText(`C`,672.48,.262*Y),e.fillRect(.17*Y,.345*Y,(W-.34)*Y,2.4),e.fillRect(.17*Y,.363*Y,(W-.34)*Y,1.2)}function pe(e){let t=document.createElement(`canvas`);t.width=t.height=256;let n=t.getContext(`2d`);if(!n)return null;n.fillStyle=`#fff`;for(let e=0;e<9e3;e++)n.globalAlpha=.25+X(e)*.5,n.fillRect((X(e+.3)+.5)*256,(X(e+.6)+.5)*256,2,2);return e.createPattern(t,`repeat`)}function me(){let e=document.createElement(`canvas`);e.width=Math.round(W*Y),e.height=Math.round(ue*Y);let t=e.getContext(`2d`);if(!t)throw Error(`2D canvas unavailable`);let n=t,r=new v(e),i=pe(n),a=new Intl.Segmenter;function o({lines:e,starts:t},[r,i]){n.fillStyle=le,e.forEach((e,a)=>{let[o,s]=[r,i].map(n=>Math.min(Math.max(n-t[a],0),e.length)),c=J+o*G,l=q+a*K-.112;n.fillRect(c*Y,l*Y,(s-o)*G*Y,.15*Y)})}function s(t,{hint:s,caret:c,selection:l,sender:u}){let{lines:d,row:f,column:p}=t;n.setTransform(1,0,0,1,0,0),n.fillStyle=`#fff`,n.fillRect(0,0,e.width,e.height);let m=de(f);n.translate(0,-m*K*Y),o(t,l),n.font=`500 ${G/.6*Y}px "JetBrains Mono", monospace`,n.textAlign=`left`,n.fillStyle=se,n.globalAlpha=.34,n.fillText(s,J*Y,(q+f*K)*Y);for(let e=m;e<Math.min(d.length,m+oe+1);e++)for(let{segment:t,index:r}of a.segment(d[e])){let i=e*32+r;n.globalAlpha=.88+X(i)*.24;let a=q+e*K+X(i+7)*.009;n.fillText(t,(J+r*G)*Y,a*Y)}if(n.globalAlpha=1,i&&(n.fillStyle=i,n.fillRect(0,m*K*Y,e.width,e.height)),fe(n),u&&(n.save(),n.font=`500 ${.078*Y}px "JetBrains Mono", monospace`,n.fillStyle=ce,n.fillText(u,J*Y,.462*Y,32*G*Y),n.restore()),c){n.fillStyle=`#c8432a`;let e=J+p*G;n.fillRect(e*Y,(q+f*K+.024)*Y,G*Y,.024*Y)}r.needsUpdate=!0}return{texture:r,draw:s}}var he=.42,ge=.116,_e=.022,ve=.07,Z=-.58,ye=.98,Q=e=>Number(e.name.slice(4));function be(r,a,o,l){let u={uCenter:{value:new c(..._.center)},uUp:{value:new c(..._.up)},uCarriage:{value:0},uTop:{value:0},uScrolled:{value:0},uSize:{value:new s(W,ue)},uInk:{value:a}},d=new Map,f=new Map,p=[],[m,h,g,v]=[`hammer`,`lever`,`paper`,`ribbon`].map(e=>r.getObjectByName(e)),ee=v?.position.y??0,y=[],b=-1/0,x=0,S=0;function C(e){let t=d.get(e);if(t)return t;let n=e.name===`LM_paper`,r=n?U(e,u):H(e,l);return!n&&e.name!==`LM_desk`&&z(r,o),d.set(e,r),r}r.traverse(e=>{e.name.startsWith(`key_`)&&f.set(Q(e),{node:e,rest:e.position.y,dip:0,pressedAt:-1/0}),[`carriage`,`paper`,`lever`].includes(e.name)&&p.push({node:e,rest:e.position.x}),e instanceof i&&(e.material=C(e.material))}),m&&(m.rotation.order=`YXZ`,m.scale.y=2.06,m.position.z+=.2);function w(t,n,r){let i=!1;for(let e of y)e.pressedAt=t;y.length&&(b=t),y=[];for(let[a,o]of f){let s=(t-o.pressedAt)/1e3,c=a===n?_e:0;o.dip=r(o.dip,c,18),o.node.position.y=o.rest-Math.max(e(s)*ge,o.dip),i||=s<.16666666666666666||o.dip!==c}return i}function T(e,n,r,i){let a=w(n,r,i),o=t((n-b)/1e3);m&&(m.visible=o>0,m.rotation.set(1.45*(1-o),x,0)),v&&(v.position.y=ee+o*ve);for(let{node:t,rest:n}of p)t.position.x=n+e.carriage;return h&&(h.rotation.y=e.lever*he),S=e.feed,u.uCarriage.value=e.carriage,u.uTop.value=Math.min(ye,Z+q+S),u.uScrolled.value=u.uTop.value-Z-q-S+e.scrolled,a||o>0}function E(e){let t=e.clone().sub(u.uCenter.value),n=t.dot(u.uUp.value);if(n>u.uTop.value)return;let r=Z+S-n;return{row:Math.round(r/K+.25),column:(t.x-u.uCarriage.value+W/2-J)/G}}return{materials:d,targets:[...[...f.values()].map(({node:e})=>e),...g?[g]:[]],pose:T,strike(e){y=e.flatMap(e=>f.get(e)??[]),x=(y.at(-1)?.node.position.x??0)*.45},spotOf(e,t){for(let r=e;r;r=r.parent){if(r===g)return E(t);if(r.name.startsWith(`key_`))return n(Q(r))&&{key:Q(r)}}},dispose(){r.traverse(e=>e instanceof i?e.geometry.dispose():void 0);for(let e of d.values())e.map?.dispose(),e.dispose()}}}var xe=`/assets/fundo-CVzSqClr.webp`,$={lens:20,aspect:1.6,distance:17},Se=new c(4.38,2.3,-2.3),Ce=new C(.3,.37,.55),we=new C(1,1,1);async function Te(e,t){let n=await new f().loadAsync(xe),r=$.distance*36/$.lens,a=new i(new d(r,r/$.aspect),new S({map:n,toneMapped:!1})),o=t.clone().sub(e).setLength($.distance);return a.position.copy(e).add(o),a.lookAt(e),a}function Ee(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(64,64,0,64,64,64);e.addColorStop(0,`rgb(255 190 110 / 0.5)`),e.addColorStop(.3,`rgb(255 170 90 / 0.16)`),e.addColorStop(1,`rgb(255 160 80 / 0)`),t.fillStyle=e,t.fillRect(0,0,128,128)}let n=new l(new u({map:new v(e),blending:2,depthTest:!1,depthWrite:!1,toneMapped:!1}));return n.renderOrder=1,n.position.copy(Se),n.scale.set(6,3.6,1),n}var De=`/assets/maquina-CuewGQLE.glb`,Oe=`/assets/maquina-celular-D33ODxnI.glb`,ke=3e6,Ae=640;async function je(e,{still:t}){let n=new w({canvas:e});n.setClearColor(new C(.016,.027,.051));let[i,a]=await Promise.all([new x().setMeshoptDecoder(g).loadAsync(e.clientWidth<Ae?Oe:De),Te(T.eye,T.target),Promise.allSettled([document.fonts.load(`500 16px "JetBrains Mono"`),document.fonts.load(`600 16px Fraunces`)])]).catch(e=>{throw n.dispose(),e}),o=Math.min(8,n.capabilities.getMaxAnisotropy()),c=me();c.texture.anisotropy=o;let l=ie(),u=be(i.scene,c.texture,l,o),d=Ee(),f=new r;f.add(i.scene,a,d);let p=re(n),m=e.parentElement??e,h=te(e,m),_=new b,v={carriage:0,feed:0,close:0},y={carriage:0,feed:0,close:0,lever:0,scrolled:0},S={x:0,y:0,glow:0},E={x:0,y:0,glow:0},D,O=+!t,k=t,A=+!!t,j=!1,M=0,N=0;function P(){let{clientWidth:t,clientHeight:r}=e;!t||!r||(n.setPixelRatio(Math.min(window.devicePixelRatio,2,Math.sqrt(ke/(t*r)))),n.setSize(t,r,!1),h.fit(t,r),j&&F())}function F(){h.aim({carriage:y.carriage,close:y.close,away:O,lean:E}),l.uLamp.value.set(E.x*5,4.2,-2.6-E.y*2.6),l.uGlow.value=E.glow,p.render(f,h.camera,h.focus)}function I(t,n){let r=e.getBoundingClientRect();return new s((t-r.left)/r.width*2-1,1-(n-r.top)/r.height*2)}function L(e,t){_.setFromCamera(I(e,t),h.camera);let[n]=_.intersectObjects(u.targets,!0);return n&&u.spotOf(n.object,n.point)}function ne(n){if(n.pointerType!==`mouse`)return;let r=L(n.clientX,n.clientY);e.style.cursor=r?`key`in r?`pointer`:`text`:``,!t&&(D=r&&`key`in r?r.key:void 0,Object.assign(S,I(n.clientX,n.clientY),{glow:1}),V())}function ae(){Object.assign(S,{x:0,y:0,glow:0}),D=void 0,V()}function R(e){A=e;for(let{color:t}of[...u.materials.values(),a.material])t.lerpColors(Ce,we,e);d.material.opacity=e}function z(e,t){let n=v.carriage-y.carriage;y.carriage=t(y.carriage,v.carriage,Math.abs(n)>.0715*3?9:32);let r=+(v.carriage-y.carriage>.0715*3);y.lever=t(y.lever,r,14),y.feed=t(y.feed,v.feed,14),y.close=t(y.close,v.close,6),k&&(O=t(O,0,1.7)),O<.6&&A<1&&R(t(A,1,7));for(let e of[`x`,`y`,`glow`])E[e]=t(E[e],S[e],5);return u.pose(y,e,D,t)||y.carriage!==v.carriage||y.feed!==v.feed||y.close!==v.close||y.lever!==r||k&&O>0||[`x`,`y`,`glow`].some(e=>E[e]!==S[e])}function B(e){M=0;let t=N?Math.min((e-N)/1e3,.1):1/60;N=e;let n=z(e,(e,n,r)=>Math.abs(n-e)<5e-4?n:ee(e,n,r,t));F(),n?V():N=0}function V(){j&&!M&&(M=requestAnimationFrame(B))}let H=new ResizeObserver(P);H.observe(e),H.observe(m);let U=new IntersectionObserver(([e])=>{e.isIntersecting&&(U.disconnect(),k=!0,V())},{rootMargin:`-35% 0px`});U.observe(e);let W=new AbortController,{signal:q}=W;e.addEventListener(`webglcontextrestored`,V,{signal:q}),m.addEventListener(`pointermove`,ne,{signal:q}),m.addEventListener(`pointerleave`,ae,{signal:q}),R(A),await p.prepare(f,h.camera);for(let{map:e}of[...u.materials.values(),a.material])e&&n.initTexture(e),await new Promise(requestAnimationFrame);return{write(n,r,i){c.draw(n,i),y.scrolled=de(n.row)*K,v={carriage:(31/2-n.column)*G,feed:n.row*K,close:i.caret&&e.clientWidth<Ae?1:0},(t||!j)&&Object.assign(y,v),j=!0,!t&&r.length&&u.strike(r),V()},spotAt:L,dispose(){cancelAnimationFrame(M),H.disconnect(),U.disconnect(),W.abort(),u.dispose(),c.texture.dispose(),d.material.map?.dispose(),d.material.dispose(),a.geometry.dispose(),a.material.map?.dispose(),a.material.dispose(),p.dispose(),n.dispose()}}}export{je as mountTypewriter};