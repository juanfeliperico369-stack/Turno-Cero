/* Turno Cero · src/carrera/cielo.js — el cielo, en dos partes:
   1. LA PANORÁMICA: medio globo de cielo pintado en una lámina ancha, con más luz de la que cabe en la pantalla. Lleva la dispersión
      del aire (Rayleigh arriba, Mie alrededor del astro) y las nubes, que son de verdad volumétricas: se recorre la capa a pasos y en
      cada uno se pregunta cuánta nube hay y cuánta luz le llega. Se pinta por tiras, una por cuadro, para que no cueste. De ella sale
      también la luz de ambiente y lo que se refleja en la lata, los vidrios, los charcos y el agua (entorno(), en comic.js).
   2. LO QUE SE VE: esa misma panorámica pasada a tinta. El borde de cada nube se corta con una línea y su barriga se talla a gubia. */
import { THREE, U, GLSL, color as C } from './comic.js';

const TIRAS = 12;
export function crearCielo() {
  const u = { uAlto: { value: C('#141336') }, uMedio: { value: C('#54306b') }, uBajo: { value: C('#e2703a') }, uAstro: { value: new THREE.Vector4(0.3, 0.35, -0.9, 0.06) }, uAstroC: { value: C('#fff0c2') }, uMonte: { value: C('#1c1838') }, uAlturaM: { value: 0.16 }, uLuces: { value: 1 }, uNubes: { value: 0.5 }, uForma: { value: 0 }, uPasos: { value: 10 } };
  const COMUN = GLSL + `uniform vec3 uAlto,uMedio,uBajo,uAstroC,uMonte; uniform vec4 uAstro; uniform float uAlturaM,uLuces,uNubes,uForma,uPasos;
vec3 base(vec3 d){ float q=clamp(d.y*1.7+.02,0.,1.); return q<.4?mix(uBajo,uMedio,smoothstep(0.,.4,q)):mix(uMedio,uAlto,smoothstep(.4,1.,q)); }
/* el aire: arriba reparte parejo (Rayleigh); cerca del horizonte la luz cruza más aire y se enciende; alrededor del astro, el halo (Mie) */
vec3 dispersa(vec3 c,vec3 d){ vec3 A=normalize(uAstro.xyz); float mu=dot(d,A), ray=.75*(1.+mu*mu), largo=1./(max(d.y,0.)+.11), vivo=step(-.2,A.y); c*=.86+.19*ray; c=mix(c,mix(uBajo,uAstroC,.28)*1.12,vivo*(1.-exp(-largo*.05))*(.22+.5*pow(max(mu,0.),3.))); return c+uAstroC*vivo*.013*.4224/pow(max(1.5776-1.52*mu,.004),1.5)*(1.-uNoche*.45); }
float masa(vec2 p,float h){ vec2 v=vec2(uT*.0016,uT*.0007); float a=texture2D(uMapa,p*.041+v).a*.62+texture2D(uMapa,p*.127+v*2.2+h*.07).a*.27+texture2D(uMapa,p*.39+v*3.+h*.21).a*.11; return (a-.5)*2.1+.5; }`;
  /* ---- la panorámica ---- */
  const tela = new THREE.WebGLRenderTarget(1536, 288, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false }); tela.texture.wrapS = THREE.RepeatWrapping; tela.texture.wrapT = THREE.ClampToEdgeWrapping;
  const uH = { ...U, ...u, uCieloT: { value: null } }, hornea = new THREE.ShaderMaterial({ uniforms: uH, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: COMUN + `varying vec2 vU;
void main(){ float az=(vU.x-.5)*6.28318, y=vU.y*vU.y, r=sqrt(max(0.,1.-y*y)); vec3 d=vec3(sin(az)*r,y,-cos(az)*r), A=normalize(uAstro.xyz); vec3 c=dispersa(base(d),d);
 c+=uAstroC*mix(5.,2.2,uNoche)*smoothstep(uAstro.w,uAstro.w*.55,distance(d,A)); float T=1., luz=0.;
 if(uNubes>.01&&y>.012){ float cu=mix(.74,.40,uNubes), n=uPasos, ab=1./(y+.16); vec2 s=A.xz/(abs(A.y)+.5)*.55; for(float i=0.;i<16.;i++){ if(i>=n||T<.04) break; float h=(i+.5)/n; vec2 p=d.xz*ab*(1.55+h*.62); float per=smoothstep(0.,.22,h)*smoothstep(1.,.5,h), den=smoothstep(cu,cu+.3,masa(p,h)-(1.-per)*.13); if(den<.01) continue; float ha=smoothstep(cu,cu+.3,masa(p+s,h+.25)), l=exp(-(ha*1.5+(1.-h)*.75)); float q=1.-exp(-den*9./n); luz+=T*q*l; T*=1.-q; }
  float N=1.-T; luz/=max(N,.001); float plata=pow(max(dot(d,A),0.),9.)*(1.-N*.65); vec3 os=mix(uAlto,uSombra,.35)*mix(1.25,.95,uNoche)+uBajo*.12, cl=mix(uAstroC,uMedio,.12+.5*uNoche)*mix(1.18,.5,uNoche); c=mix(c,mix(os,cl,smoothstep(.12,.72,luz))+uAstroC*plata*1.5,N*smoothstep(.012,.09,y)); }
 gl_FragColor=vec4(sqrt(clamp(c*.25,0.,1.)),(1.-T)*smoothstep(.012,.09,y)); }` });
  const mh = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), hornea), eh = new THREE.Scene(), ch = new THREE.Camera(); mh.frustumCulled = false; eh.add(mh); let tira = -1;
  /** Pinta la panorámica: entera (al montar) o la tira que sigue. pasos: cuántas veces se mira adentro de la nube. */
  function hornear(R, { entera = false, pasos = 10 } = {}) {
    u.uPasos.value = pasos; const w = tela.width, h = tela.height, info = { ...R.info.render }, antes = R.autoClear; R.autoClear = false; if (tira < 0) entera = true; U.uCieloT.value = null;
    if (entera) { tela.scissorTest = false; tela.texture.generateMipmaps = true; tira = 0; } else { tela.scissorTest = true; tela.scissor.set(tira * w / TIRAS, 0, w / TIRAS, h); tira = (tira + 1) % TIRAS; tela.texture.generateMipmaps = tira === 0; }
    R.setRenderTarget(tela); R.render(eh, ch); R.setRenderTarget(null); U.uCieloT.value = tela.texture; R.autoClear = antes; Object.assign(R.info.render, info);
  }
  /* ---- lo que se ve ---- */
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: COMUN + `varying vec3 vP;
float cerro1(float q,float s){ if(uForma>.5&&uForma<1.5) return ruido(vec2(q*.7,s))*.6; if(uForma>1.5) return floor(ruido(vec2(q*1.3,s))*5.)/6.; return ruido(vec2(q,s))*.65+ruido(vec2(q*2.7,s+3.))*.28+ruido(vec2(q*7.,s))*.07; }
float cerro(float a,float e,float s){ float k=smoothstep(14.3,16.3,a); return mix(cerro1(a*e+s,s),cerro1((a-16.336)*e+s,s),k); }
void main(){ vec3 d=normalize(vP); float a=(atan(d.x,-d.z)+3.14159)*2.6, y=d.y;
 vec3 c=dispersa(base(d),d); c=mix(c,uAlto,trama(clamp((y*1.7-.32)*1.1,0.,.5),uTrama*2.2)*.26);
 if(uNoche>.4){ vec2 g=vec2(a*22.,y*46.); float t=azar2(floor(g)); c=mix(c,vec3(1.,.96,.85),step(.985,t)*step(length(fract(g)-.5),.16)*step(.24,y)*(.7+.3*sin(uT*3.+t*900.))*smoothstep(.4,.8,uNoche)); }
 float s=distance(d,normalize(uAstro.xyz)); c=mix(c,uAstroC,step(s,uAstro.w)); c=mix(c,mix(c,uAstroC,.5),step(s,uAstro.w*1.55)*trama(.5,uTrama*1.4)); if(uNoche>.6) c=mix(c,mix(uAstroC,uMedio,.3),step(s,uAstro.w)*step(.56,ruido(d.xz*46.+d.y*20.)));
 float nube=0.; if(y>.0){ vec2 q=enCielo(d); q+=(textureLod(uMapa,q*vec2(9.,3.),2.).xy-.5)*vec2(.006,.02); vec4 t=textureLod(uCieloT,q,0.); vec3 n=t.rgb*t.rgb*4.; float N=t.a, w=max(fwidth(N),.004); nube=smoothstep(.40-w,.40+w,N);
  /* tres tonos, como en una plancha: lo que mira al astro, lo que se talla y la barriga */ float cl=lum(mix(uAstroC,uMedio,.12+.5*uNoche))*mix(1.05,.45,uNoche), os=lum(mix(uAlto,uSombra,.35)), l=clamp((lum(n)-os)/max(cl-os,.08),0.,1.2); vec3 v=n*(.93+.14*smoothstep(.5,.62,l)); v=mix(v,v*mix(uSombra,vec3(1.),.45),trama(clamp((.62-l)*1.35,0.,.85),uTrama*1.25)*.5);
  c=mix(c,v,nube*smoothstep(.02,.1,y)); c=mix(c,mix(uTinta,c,.25+.3*uNoche),(1.-smoothstep(w*.6,w*1.9,abs(N-.40)))*smoothstep(.05,.16,y)*.8); }
 c+=vec3(.75,.85,1.)*uDestello*(.25+.75*nube);
 for(int i=0;i<3;i++){ float fi=float(i); float h=(cerro(a,1.5+fi*.8,fi*5.3+1.)*(1.25-fi*.33)-.12*fi)*uAlturaM+.012; vec3 mc=mix(mix(uMonte,uMedio,.55),uMonte,fi*.5); mc=mix(mc,dispersa(uBajo,vec3(d.x,.02,d.z)),(.34-fi*.15)*(1.-uNoche*.6)); float en=smoothstep(h+.0015,h,y); c=mix(c,mc,en); c=mix(c,uTinta,en*smoothstep(h-.006,h-.003,y));
  if(uLuces>0.&&fi<2.5){ vec2 g=vec2(a*(70.+fi*22.),y*(210.+fi*30.)); float r=azar2(floor(g)+fi*7.); float den=smoothstep(h,h*.15,y)*uLuces; c=mix(c,mix(vec3(1.,.8,.42),vec3(1.,.95,.8),fract(r*9.)),en*step(1.-.42*den,r)*step(length(fract(g)-.5),.24+.1*sin(uT*2.+r*40.)*step(.97,r))); } }
 c=mix(c,uNiebla,smoothstep(.02,-.05,y)); gl_FragColor=vec4(tinta(c),1.-.7*(1.-nube*.8)*step(s,uAstro.w)*step(cerro(a,1.5,1.)*1.25*uAlturaM+.012,y)); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), m); mesh.frustumCulled = false; mesh.renderOrder = -10; mesh.layers.enable(2);
  return { mesh, u, hornear };
}
