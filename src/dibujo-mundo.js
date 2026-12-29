/* Turno Cero · src/dibujo-mundo.js — el mundo abierto con el mismo dibujo de la campaña. El motor pinta la ciudad con su luz de
   siempre en una hoja aparte y aquí se pasa a tinta: contornos sacados de la profundidad, la sombra tallada a gubia en las caras que
   no miran al sol, los colores de la hora, la bruma del valle y el cielo con sus cerros. Es una sola pasada más por cuadro. El día
   avanza solo: el sol del motor, las ventanas y las luces del carro van con él. */
import * as THREE from '../motor/src/render/three.js';
import { U, GLSL } from './carrera/comic.js';
import { crearCielo } from './carrera/cielo.js';
import { crearLuz } from './carrera/luz.js';
import { vestir, mezclarHoras } from './carrera/ambiente.js';

/* el día entero del valle dura doce minutos: ocho horas que se funden una en otra, y en las largas el reloj se demora */
const DIA = 720, VUELTA = ['manana', 'dia', 'dia', 'tarde', 'ocaso', 'noche', 'noche', 'madrugada', 'amanecer'], EMPIEZA = { manana: 0, dia: 1, tarde: 3, ocaso: 4, noche: 5, madrugada: 7, amanecer: 8 };
export const HORAS_DEL_MUNDO = Object.freeze(Object.keys(EMPIEZA));

/** El suelo natural se corre un poco hacia atrás en la profundidad: así la loma no se asoma por encima del asfalto. */
export function suelosAtras(material) {
  if (material.userData.atras) return; material.userData.atras = true; const antes = material.onBeforeCompile, clave = material.customProgramCacheKey?.() || '';
  material.onBeforeCompile = (s, r) => { antes?.call(material, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  { vec4 atras = projectionMatrix * vec4(mvPosition.xyz * 1.07, 1.0); gl_Position.z = atras.z / atras.w * gl_Position.w; }'); };
  material.customProgramCacheKey = () => clave + '·atras'; material.needsUpdate = true;
}

export function crearDibujo({ renderer, escena, camara, luz, hora = 'dia' }) {
  const gl = renderer.getContext(), puede = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); if (!puede) return { dibujar() { renderer.render(escena, camara); }, cerrar() {} };
  const cielo = crearCielo(), fondo = new THREE.Scene(); fondo.add(cielo.mesh); vestir(hora, cielo, { bioma: 'ciudad' }); cielo.u.uAlturaM.value = 0.2; U.uLejos.value = 1150; U.uSol.value.copy(luz.sol.position).sub(luz.sol.target.position).normalize();
  /* mueve la hora: los colores de la tinta y, dos veces por segundo, el sol del motor con sus sombras y las ventanas de las fachadas */
  let reloj = (EMPIEZA[hora] ?? 1) / VUELTA.length, tSol = 0; const hex = k => '#' + cielo.u[k].value.getHexString(), papel = new THREE.Color();
  function andar(dt) {
    reloj = (reloj + dt / DIA) % 1; const q = reloj * VUELTA.length, i = Math.floor(q), f = q - i, k = f * f * (3 - 2 * f); mezclarHoras(VUELTA[i], VUELTA[(i + 1) % VUELTA.length], k, cielo, 'ciudad'); U.uLejos.value = Math.max(700, U.uLejos.value); tSol -= dt; if (tSol > 0) return; tSol = 0.5;
    const N = U.uNoche.value, d = U.uSol.value; escena.background = papel; luz.perfilar({ noche: Math.max(0, Math.min(1, (N - 0.35) / 0.4)), sol: { direccion: [d.x, Math.max(0.28, d.y), d.z], color: '#fff1da', intensidad: 2.5 - N * 1.7 }, cielo: { cenit: hex('uAlto'), horizonte: hex('uBajo') } }); escena.background = null; luz.hemi.intensity = 1.75 - N * 0.75; luz.sol.intensity = 2.5 - N * 1.7; renderer.toneMappingExposure = 1;
  }
  luz.cielo.visible = false; escena.fog = new THREE.Fog(0xffffff, 1e6, 1e7);   /* la bruma la pone esta pasada; el motor (6.5) tiñe la suya en cada cuadro y necesita que exista */
   escena.background = null; luz.hemi.intensity = 1.75; luz.sol.intensity = 2.5;
  const hoja = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const u = { uHoja: { value: hoja.texture }, uProf: { value: hoja.depthTexture }, uPaso: { value: new THREE.Vector2() }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Matrix4() }, uCerca: { value: new THREE.Vector2() }, uGrueso: { value: 1 } }, fina = crearLuz(renderer), LUJO = { baja: 0, media: 2, alta: 3 };
  const mat = new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: GLSL + `uniform sampler2D uHoja,uProf; uniform vec2 uPaso,uCerca; uniform mat4 uInv,uCam; uniform float uGrueso; varying vec2 vU;
float inv(vec2 q){ float z=texture2D(uProf,q).x; return mix(1./uCerca.x,1./uCerca.y,z); }   /* 1/distancia: en una cara plana cambia parejo, así que solo salta en las aristas */
vec3 punto(vec2 q,float w){ vec4 p=uInv*vec4(q*2.-1.,1.,1.); vec3 d=p.xyz/p.w; return d/-d.z/w; }
void main(){ float z=texture2D(uProf,vU).x; if(z>=.99999) discard; vec2 e=uPaso*uGrueso; float w=inv(vU), wl=inv(vU-vec2(e.x,0.)), wr=inv(vU+vec2(e.x,0.)), wd=inv(vU-vec2(0.,e.y)), wu=inv(vU+vec2(0.,e.y)); float dist=1./w;
  vec3 P=punto(vU,w), dx=abs(wr-w)<abs(w-wl)?punto(vU+vec2(e.x,0.),wr)-P:P-punto(vU-vec2(e.x,0.),wl), dy=abs(wu-w)<abs(w-wd)?punto(vU+vec2(0.,e.y),wu)-P:P-punto(vU-vec2(0.,e.y),wd); vec3 n=normalize(mat3(uCam)*cross(dx,dy));
  vec3 c=texture2D(uHoja,vU).rgb*1.42; c=c/(1.+max(max(c.r,c.g),c.b)*.3); c=pow(clamp(c,0.,1.),vec3(.4545)); float l=lum(c); c=mix(vec3(l),c,1.22);
  aqui((uCam*vec4(P,1.)).xyz); vec3 base=c; float asp=.75, luzV=0., viva=uNoche*smoothstep(.62,.85,c.r)*smoothstep(.12,.3,c.r-c.b);   /* lo que ya viene encendido del motor: ventanas y faroles */
  if(uLujo>.5){ /* el relieve de cerca, lo áspero y los rincones: ocho miradas alrededor, y lo que quede más adelante tapa luz */
    float ce=smoothstep(60.,10.,dist); vec4 m=mapa(n,.23), g=mapa(n,1.5); asp=mix(.75,m.b*.6+.25,ce); c*=1.+((m.a-.5)*.26+(g.a-.5)*.24*smoothstep(20.,5.,dist))*ce; n=relieve(n,m,.22*ce);
    if(dist<160.){ float r=clamp(.85/dist,.004,.05), gi=azar2(floor(gl_FragCoord.xy))*6.283, s=0.; for(int i=0;i<8;i++){ float k=(float(i)+.5)/8., t=gi+float(i)*2.4; vec2 o=vec2(cos(t)*uPaso.x/uPaso.y,sin(t))*r*k; float e=(inv(vU+o)+inv(vU-o)-2.*w)/w; s+=smoothstep(.004,.03,e)*(1.-smoothstep(.12,.4,e)); } c*=1.-s/8.*.5*smoothstep(160.,80.,dist); } }
  if(abs(n.y)>.75) c*=mix(vec3(1.),vec3(1.02,.98,1.14),smoothstep(.12,.03,max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b)));
  /* las torres de lejos: el motor promedia sus ventanas; aquí se dibujan por pisos hasta donde alcanza la vista */
  if(abs(n.y)<.2&&dist>70.){ vec3 W=(uCam*vec4(P,1.)).xyz; vec2 q=vec2(dot(W.xz,normalize(vec2(-n.z,n.x))),W.y)/vec2(3.4,3.1), f=abs(fract(q)-.5); float px=dist*uPaso.y*.93/3.1, v=(1.-smoothstep(.27-px*.6,.27+px*.6,f.x))*(1.-smoothstep(.25-px*.6,.25+px*.6,f.y)); c=mix(c,mix(vec3(.16,.2,.36),vec3(.66,.82,.92),step(.72,azar2(floor(q)))*.8),v*smoothstep(70.,110.,dist)*smoothstep(.62,.25,px)*.72); luzV=v*step(.5,azar2(floor(q)+7.))*smoothstep(70.,110.,dist)*smoothstep(.62,.25,px)*uNoche; }
  /* la sombra: tinta morada en vez de negro, y la gubia en las paredes que no miran al sol */
  c=mix(c,mix(c,uSombra*(.45+l),abs(n.y)>.75?.16:.5),smoothstep(.42,.06,l)); if(abs(n.y)>.75) c=mix(c,vec3(lum(c)),.34*smoothstep(.0,.12,c.b-c.r)); float pared=smoothstep(.75,.5,abs(n.y)), osc=clamp((.6-dot(n,uSol)*.5-.5+.12)*2.2,0.,.95)*pared; c=mix(c,mix(c*uSombra*1.5,uSombra*l,.3),trama(osc,uTrama)*uFuerza*smoothstep(520.,180.,dist)*mix(.5,.9,smoothstep(8.,14.,dist))); c*=mix(vec3(1.),uLuz,.6);
  float k=max(abs(wl+wr-2.*w),abs(wu+wd-2.*w))/w, linea=smoothstep(.035,.09,k)*smoothstep(700.,160.,dist); if(uLujo>.5||uFaro.w>0.) c=cuerpo(c,base*.8,n,asp,smoothstep(.2,.5,l)); c=mix(c,uTinta,linea*.92);
  c=mix(c,mix(vec3(1.,.74,.34),vec3(1.,.93,.74),step(.7,azar2(floor(P.xy)))),luzV*.9); c=mix(c,base*1.15,viva*.8); gl_FragColor=vec4(tinta(aire(c,dist)),1.-min(.75,luzV*.55+viva*.6)); }` });
  const tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), mat); tri.frustumCulled = false; const final = new THREE.Scene(); final.add(tri); const t = new THREE.Vector2(); let antes = 0, panorama = false;
  return {
    activo: true, material: mat, get hora() { return VUELTA[Math.floor(reloj * VUELTA.length)]; }, set hora(h) { reloj = (EMPIEZA[h] ?? 1) / VUELTA.length; tSol = 0; }, get noche() { return U.uNoche.value; },
    /** jugador: { x, y, z, rumbo, v (m/s), luces } en el mundo del motor; quieto: menos movimiento */
    dibujar(tiempo, jugador = null, quieto = false) {
      const dt = Math.max(0, Math.min(0.1, tiempo - antes)); antes = tiempo; andar(dt);
      if (jugador) { const s = Math.sin(jugador.h), c = Math.cos(jugador.h); U.uJug.value.set(jugador.x, jugador.y + 0.6, jugador.z); U.uFaro.value.set(jugador.x + s * 1.9, jugador.y + 0.75, jugador.z + c * 1.9, jugador.luces && U.uNoche.value > 0.25 ? Math.max(0.35, U.uNoche.value) : 0); U.uFaroD.value.set(s, -0.07, c).normalize(); }
      const lujo = LUJO[luz.nivel] ?? 2; U.uLujo.value = lujo; U.uBruma.value.set(lujo ? 0.3 : 0, camara.position.y - 9);
      renderer.getDrawingBufferSize(t); if (hoja.width !== t.x || hoja.height !== t.y) { hoja.setSize(t.x, t.y); u.uPaso.value.set(1 / t.x, 1 / t.y); u.uGrueso.value = Math.max(1, Math.round(t.y / 760)); U.uTrama.value = Math.max(4, t.y / 150); }
      U.uT.value = tiempo; u.uCerca.value.set(camara.near, camara.far); u.uInv.value.copy(camara.projectionMatrixInverse); u.uCam.value.copy(camara.matrixWorld);
      const auto = renderer.autoClear; renderer.autoClear = true; renderer.setRenderTarget(hoja); renderer.setClearColor(0x000000, 1); renderer.render(escena, camara); renderer.setRenderTarget(null); renderer.autoClear = false; const cuenta = { ...renderer.info.render };
      if (lujo) { cielo.hornear(renderer, { entera: !panorama, pasos: lujo > 2 ? 14 : 9 }); panorama = true; }
      fina.pintar(null, camara, lujo, U.uSol.value, () => { renderer.render(fondo, camara); renderer.render(final, camara); }, false, jugador && !quieto ? Math.max(0, Math.min(1, (jugador.v * 3.6 - 70) / 170)) * 0.85 : 0); renderer.autoClear = auto; Object.assign(renderer.info.render, cuenta);
    },
    cerrar() { fina.soltar(); hoja.dispose(); mat.dispose(); },
  };
}
