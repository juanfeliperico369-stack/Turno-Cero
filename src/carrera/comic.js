/* Turno Cero · src/carrera/comic.js — el dibujo de novela gráfica hecho en la tarjeta, sin imágenes: sombra partida con
   trama de puntos, contorno de tinta de grosor parejo, y las «tintas» (estilos) que cambian toda la imagen. Todo material
   de la carrera sale de aquí y comparte los mismos uniformes, así un estilo o una hora del día cambia el mundo entero. */
import * as THREE from '../../motor/src/render/three.js';

const C = h => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);   /* los colores se usan tal cual se eligen */
export const color = C;
export const U = {
  uSol: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() }, uLuz: { value: C('#fff1d6') }, uSombra: { value: C('#3b3f77') }, uFuerza: { value: 0.62 },
  uNiebla: { value: C('#2a2350') }, uLejos: { value: 420 }, uTinta: { value: C('#120f1a') }, uEstilo: { value: 0 }, uTrama: { value: 5 }, uT: { value: 0 }, uNoche: { value: 1 }, uPulso: { value: 0 }, uAcento: { value: C('#ff6a3d') }, uMojado: { value: 0 },
};

/* lo común de los fragmentos: la trama, la sombra partida, la niebla y las tintas */
export const GLSL = /* glsl */`
uniform vec3 uSol,uLuz,uSombra,uNiebla,uTinta,uAcento; uniform float uFuerza,uLejos,uTrama,uT,uNoche,uPulso,uMojado; uniform int uEstilo;
float azar2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar2(i),azar2(i+vec2(1,0)),f.x),mix(azar2(i+vec2(0,1)),azar2(i+vec2(1,1)),f.x),f.y); }
float trama(float osc,float tam){ vec2 q=mat2(.82,.57,-.57,.82)*gl_FragCoord.xy/tam; float d=length(fract(q)-.5); return smoothstep(d-.09,d+.09,osc*.78); }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
vec3 tinta(vec3 c){
  if(uEstilo==0) return c; float l=lum(c); vec2 f=gl_FragCoord.xy;
  if(uEstilo==1){ float rojo=smoothstep(.12,.3,c.r-max(c.g*.92,c.b)); float s=smoothstep(.2,.24,l)*.16+smoothstep(.36,.4,l)*.34+smoothstep(.6,.64,l)*.42; return mix(mix(vec3(.05,.045,.06),vec3(.97,.94,.88),s),vec3(.88,.16,.14)*(0.6+l*.6),rojo); }
  if(uEstilo==2){ float a=trama(clamp(1.1-l*1.5,0.,1.),uTrama*1.2); float b=smoothstep(.02,.18,c.b-c.r*.7); vec3 p=vec3(.97,.94,.86); p=mix(p,vec3(1.,.36,.55),clamp(.25+(c.r-c.b)*1.3,0.,1.)*.85); p=mix(p,vec3(.13,.3,.75),b*.8); return mix(p,vec3(.12,.12,.35),a); }
  if(uEstilo==3){ vec2 g=abs(fract(f/(uTrama*6.))-.5); float gr=step(.47,max(g.x,g.y))*.08; return mix(vec3(.05,.17,.42),vec3(.85,.93,1.),smoothstep(.1,.95,l)*.85+gr); }
  if(uEstilo==4){ return mix(vec3(.17,.1,.06),vec3(.98,.9,.72),smoothstep(.02,.9,l)); }
  if(uEstilo==5){ vec3 s=mix(vec3(l),c,1.7); return mix(vec3(.03,.0,.09),s,smoothstep(.12,.55,l))+vec3(.35,.0,.3)*smoothstep(.25,.1,l)*.4; }
  if(uEstilo==6){ float n=ruido(f/(uTrama*7.))*.12; return mix(vec3(.98,.96,.92),mix(vec3(l),c,.8),.72-n); }
  if(uEstilo==7){ float on=sin(f.y/uTrama*2.4+sin(f.x/uTrama*.25)*1.4)*.5+.5; return mix(vec3(.96,.92,.83),vec3(.08,.07,.1),smoothstep(l*1.35-.12,l*1.35+.02,on*.92)); }
  if(uEstilo==8){ float d=(mod(floor(f.x/2.)+floor(f.y/2.),2.)-.5)*.14; return floor((c+d)*4.+.5)/4.; }
  if(uEstilo==9){ return vec3(1.)-c*vec3(.92,.88,.78); }
  return mix(vec3(.06,.05,.07),vec3(1.,.8,.34),smoothstep(.12,.85,l));
}
vec3 iluminar(vec3 base,vec3 n,float extra){
  float l=dot(n,uSol)*.5+.5+extra; float osc=clamp((.66-l)*2.4,0.,1.2);
  vec3 cla=base*uLuz, som=mix(base*uSombra*1.55,uSombra*lum(base),.28);
  return mix(cla,som,trama(osc,uTrama)*uFuerza+step(1.,osc)*(1.-uFuerza)*.6);
}
vec3 aire(vec3 c,float d){ float k=smoothstep(uLejos*.28,uLejos,d); return mix(c,uNiebla,k*k*.96); }
`;
const VERT = /* glsl */`
attribute vec3 color; varying vec3 vC,vN,vW; varying float vD;
void main(){ vC=color; vec4 p=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*(n/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));
#endif
#ifdef USE_INSTANCING_COLOR
  vC*=instanceColor;
#endif
  vec4 w=modelMatrix*p; vN=normalize(mat3(modelMatrix)*n); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`;
export const material = (extra = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...(extra.uniforms || {}) }, vertexShader: extra.vert || VERT, side: extra.side ?? THREE.FrontSide, transparent: !!extra.transparente, depthWrite: extra.escribe ?? true, blending: extra.mezcla ?? THREE.NormalBlending, defines: extra.defines || {},
  fragmentShader: extra.frag || GLSL + `varying vec3 vC,vN,vW; varying float vD; void main(){ vec3 c=iluminar(vC,normalize(vN),0.); gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });

/* el suelo y la calle: más plano, con rayitas de tinta y charcos cuando llueve */
export const materialSuelo = () => material({ side: THREE.DoubleSide, frag: GLSL + `varying vec3 vC,vN,vW; varying float vD;
void main(){ float cerca=smoothstep(130.,20.,vD); float r=ruido(vW.xz*vec2(.9,.35)); vec3 b=vC*(1.+(ruido(vW.xz*.11)-.5)*.16); b=mix(b,b*.72,step(.83,r)*cerca*.8);
 vec3 n=normalize(vN); if(n.y<0.) n=-n; vec3 c=iluminar(b,n,.16);
 if(uMojado>0.){ float ch=smoothstep(.52,.6,ruido(vW.xz*vec2(.16,.1)))*step(.9,n.y); c=mix(c,uNiebla*1.6+uAcento*.22*step(.62,ruido(vec2(vW.x*2.4,vW.z*.12+uT*.4))),ch*.6*uMojado); }
 gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });

/* los edificios: la caja trae su medida en la escala y aquí se le dibujan ventanas, ladrillo y puertas */
export const materialEdificio = () => material({ vert: `
attribute vec3 color; attribute float aTipo; varying vec3 vC,vN,vW,vL,vE,vNL; varying float vD,vT;
void main(){ vC=instanceColor; vec3 e=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vL=position*e; vE=e; vNL=normal; vT=aTipo;
 vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/e)); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`,
frag: GLSL + `varying vec3 vC,vN,vW,vL,vE,vNL; varying float vD,vT;
void main(){ vec3 b=vC; float luzV=0.; vec3 n=normalize(vN);
 if(abs(vNL.y)<.5){ bool x=abs(vNL.x)>.5; float an=x?vE.z:vE.x; float u=(x?vL.z:vL.x)+an*.5, y=vL.y; float torre=step(.5,vT)*step(vT,1.5), roca=step(1.5,vT);
  if(roca<.5){ vec2 t=mix(vec2(2.7,2.8),vec2(2.3,3.1),torre); float nx=max(1.,floor(an/t.x)); vec2 g=vec2(u/an*nx,y/t.y); vec2 id=floor(g),f=fract(g); float s=azar2(id+floor(vW.xz*.02)+vC.xy*17.);
   float hay=step(.12,azar2(id*1.7+vC.yx*9.))*step(.35,vE.y-y); vec2 m=abs(f-vec2(.5,.52)); vec2 tam=mix(vec2(.2,.25),vec2(.36,.27),torre); float d=max(m.x/tam.x,m.y/tam.y);
   if(torre<.5){ float lad=step(.86,fract(y*3.2))+step(.92,fract(u*1.7+floor(y*3.2)*.5)); b=mix(b,b*.74,min(1.,lad)*smoothstep(60.,15.,vD)*.7); if(id.y<.5&&s>.55){ d=max(abs(f.x-.5)/.24,(f.y-.02)/.72); hay=1.; } }
   else { b=mix(b,b*.8,step(.9,f.y)); }
   float prende=step(1.-.46*uNoche,s); vec3 vid=mix(uSombra*.75+b*.1,mix(vec3(1.,.83,.45),vec3(1.,.62,.36),step(.8,fract(s*7.))),prende);
   if(prende<.5) vid=mix(vid,uNiebla*1.5,step(.5,fract(f.x*1.3+f.y*.8))*.25);
   float cerca=smoothstep(260.,90.,vD); float marco=step(d,1.22)*hay; float vi=step(d,1.)*hay; b=mix(b,uTinta,marco*(.35+.55*cerca)); b=mix(b,vid,vi); luzV=vi*prende; }
  else { float q=ruido(vec2(u*.7,y*.9))*.5+ruido(vec2(u*.2,y*.35+u*.2))*.5; b=mix(b,b*.66,step(.56,q)); } }
 vec3 c=mix(iluminar(b,n,0.),b,luzV*.92*uNoche); gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });

/* el contorno: la misma forma, volteada y engordada lo que haga falta para que la línea mida siempre igual */
export const contorno = (grueso = 1) => new THREE.ShaderMaterial({ uniforms: { ...U, uGrueso: { value: grueso } }, side: THREE.BackSide,
  vertexShader: `attribute vec3 aSuave; uniform float uGrueso; varying float vD;
void main(){ mat4 m=modelMatrix;
#ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix;
#endif
  vec3 e=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)); vec4 w=m*vec4(position,1.); vec3 n=normalize(mat3(m)*(aSuave/e)); float d=max(1.,-(viewMatrix*w).z); w.xyz+=n*(.012+.0021*d*uGrueso)*step(.0001,e.x); vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`,
  fragmentShader: GLSL + `varying float vD; void main(){ gl_FragColor=vec4(tinta(aire(uTinta,vD*1.15)),1.); }` });

/* el cielo: degradado con trama, astro, estrellas, montañas del valle con sus luces y nubes de tinta */
export function crearCielo() {
  const u = { uAlto: { value: C('#141336') }, uMedio: { value: C('#54306b') }, uBajo: { value: C('#e2703a') }, uAstro: { value: new THREE.Vector4(0.3, 0.35, -0.9, 0.06) }, uAstroC: { value: C('#fff0c2') }, uMonte: { value: C('#1c1838') }, uAlturaM: { value: 0.16 }, uLuces: { value: 1 }, uNubes: { value: 0.5 }, uForma: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: GLSL + `uniform vec3 uAlto,uMedio,uBajo,uAstroC,uMonte; uniform vec4 uAstro; uniform float uAlturaM,uLuces,uNubes,uForma; varying vec3 vP;
float cerro(float a,float e,float s){ float q=a*e+s; if(uForma>.5&&uForma<1.5) return ruido(vec2(q*.7,s))*.6; if(uForma>1.5) return floor(ruido(vec2(q*1.3,s))*5.)/6.; return ruido(vec2(q,s))*.65+ruido(vec2(q*2.7,s+3.))*.28+ruido(vec2(q*7.,s))*.07; }
void main(){ vec3 d=normalize(vP); float a=atan(d.x,d.z)*2.6; a=abs(a); float y=d.y;
 float q=clamp(y*1.7+.02,0.,1.); vec3 c=q<.4?mix(uBajo,uMedio,smoothstep(0.,.4,q)):mix(uMedio,uAlto,smoothstep(.4,1.,q)); c=mix(c,uAlto,trama(clamp((q-.28)*.9,0.,.5),uTrama*1.7)*.5);
 float s=distance(d,normalize(uAstro.xyz)); c=mix(c,uAstroC,step(s,uAstro.w)); c=mix(c,mix(c,uAstroC,.5),step(s,uAstro.w*1.55)*trama(.5,uTrama*1.4));
 if(uNoche>.5){ vec2 g=vec2(a*22.,y*46.); c=mix(c,vec3(1.,.96,.85),step(.985,azar2(floor(g)))*step(length(fract(g)-.5),.16)*step(.3,y)); }
 float nb=ruido(vec2(a*1.6+uT*.004,y*9.))*.6+ruido(vec2(a*4.,y*20.))*.4; float nn=smoothstep(.62-uNubes*.25,.64-uNubes*.25,nb)*smoothstep(.05,.2,y)*smoothstep(.75,.35,y); c=mix(c,mix(uMedio,uAstroC,.35),nn*.55); c=mix(c,uTinta,nn*step(nb,.655-uNubes*.25)*.5);
 for(int i=0;i<3;i++){ float fi=float(i); float h=(cerro(a,1.5+fi*.8,fi*5.3+1.)*(1.25-fi*.33)-.12*fi)*uAlturaM+.012; vec3 mc=mix(mix(uMonte,uMedio,.55),uMonte,fi*.5); float en=smoothstep(h+.0015,h,y); c=mix(c,mc,en); c=mix(c,uTinta,en*smoothstep(h-.006,h-.003,y));
  if(uLuces>0.&&fi<2.5){ vec2 g=vec2(a*(70.+fi*22.),y*(210.+fi*30.)); float r=azar2(floor(g)+fi*7.); float den=smoothstep(h,h*.15,y)*uLuces; c=mix(c,mix(vec3(1.,.8,.42),vec3(1.,.95,.8),fract(r*9.)),en*step(1.-.42*den,r)*step(length(fract(g)-.5),.24+.1*sin(uT*2.+r*40.)*step(.97,r))); } }
 c=mix(c,uNiebla,smoothstep(.02,-.05,y)); gl_FragColor=vec4(tinta(c),1.); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), m); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, u };
}

/* ---- un constructor de mallas con piezas simples: color por vértice, «zona» (qué se pinta) y normales para el contorno ----
   zonas: 0 fijo · 1 pintura · 2 segundo color · 3 luz · 4 vidrio */
export class Pieza {
  constructor() { this.p = []; this.c = []; this.z = []; }
  tri(a, b, c, col, zona = 0) { this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.c.push(col.r, col.g, col.b); this.z.push(zona); } return this; }
  cuad(a, b, c, d, col, zona) { this.tri(a, b, c, col, zona); return this.tri(a, c, d, col, zona); }
  /** Una caja con la tapa a otro tamaño (tx, tz: la escala de arriba; dz: el corrimiento de la tapa). */
  caja(w, h, l, x, y, z, col, zona = 0, { tx = 1, tz = 1, dz = 0 } = {}) {
    col = typeof col === 'string' ? C(col) : col; const a = w / 2, b = l / 2, y0 = y - h / 2, y1 = y + h / 2;
    const B = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([i, k]) => [x + i, y0, z + k]), T = [[-a * tx, -b * tz + dz], [a * tx, -b * tz + dz], [a * tx, b * tz + dz], [-a * tx, b * tz + dz]].map(([i, k]) => [x + i, y1, z + k]);
    this.cuad(T[3], T[2], T[1], T[0], col, zona); this.cuad(B[0], B[1], B[2], B[3], col, zona);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.cuad(B[j], B[i], T[i], T[j], col, zona); }
    return this;
  }
  /** Un cuerpo por secciones a lo largo de z: [z, medio ancho, y0, y1, medio ancho arriba]. */
  loft(S, col, zona = 1, vidrio = null) {
    col = typeof col === 'string' ? C(col) : col;
    const an = S.map(([z, w, y0, y1, wt = w * 0.86]) => { const h = y1 - y0; return [[-w * 0.9, y0, z], [-w, y0 + h * 0.3, z], [-w, y0 + h * 0.62, z], [-wt, y1, z], [wt, y1, z], [w, y0 + h * 0.62, z], [w, y0 + h * 0.3, z], [w * 0.9, y0, z]]; });
    for (let i = 0; i + 1 < an.length; i++) for (let k = 0; k < 8; k++) { const q = (k + 1) % 8, A = an[i], B = an[i + 1]; const v = vidrio && vidrio(i, k); this.cuad(A[k], B[k], B[q], A[q], v ? C('#1b2740') : col, v ? 4 : zona); }
    const tapa = (A, inv) => { for (let k = 1; k < 7; k++) inv ? this.tri(A[0], A[k], A[k + 1], col, zona) : this.tri(A[0], A[k + 1], A[k], col, zona); };
    tapa(an[0], true); tapa(an[an.length - 1], false); return this;
  }
  cilindro(r, l, x, y, z, eje, col, zona = 0, lados = 12, r2 = r) {
    col = typeof col === 'string' ? C(col) : col; const P = (a, q, rr) => { const u = Math.cos(a) * rr, v = Math.sin(a) * rr; return eje === 'x' ? [x + q, y + u, z + v] : eje === 'y' ? [x + v, y + q, z + u] : [x + u, y + v, z + q]; };
    for (let i = 0; i < lados; i++) { const a = i / lados * 6.28319, b = (i + 1) / lados * 6.28319; this.cuad(P(a, -l / 2, r), P(b, -l / 2, r), P(b, l / 2, r2), P(a, l / 2, r2), col, zona);
      this.tri(P(a, l / 2, r2), P(b, l / 2, r2), P(0, l / 2, 0), col, zona); this.tri(P(b, -l / 2, r), P(a, -l / 2, r), P(0, -l / 2, 0), col, zona); }
    return this;
  }
  geometria() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3, p = new Float32Array(this.p); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.setAttribute('aZona', new THREE.BufferAttribute(new Float32Array(this.z), 1));
    g.computeVertexNormals(); return suave(g);
  }
}
/** Agrega aSuave: la normal promedio de los vértices que comparten sitio (para que el contorno no se abra en las esquinas). */
export function suave(g) {
  if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, M = new Map(), k = i => `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`;
  for (let i = 0; i < p.count; i++) { const q = k(i); let a = M.get(q); if (!a) M.set(q, a = []); const v = [n.getX(i), n.getY(i), n.getZ(i)]; if (!a.some(b => b[0] * v[0] + b[1] * v[1] + b[2] * v[2] > 0.97)) a.push(v); }
  const s = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { let x = 0, y = 0, z = 0; for (const v of M.get(k(i))) { x += v[0]; y += v[1]; z += v[2]; } const l = Math.hypot(x, y, z) || 1; s[i * 3] = x / l; s[i * 3 + 1] = y / l; s[i * 3 + 2] = z / l; }
  g.setAttribute('aSuave', new THREE.BufferAttribute(s, 3)); return g;
}
export { THREE };
