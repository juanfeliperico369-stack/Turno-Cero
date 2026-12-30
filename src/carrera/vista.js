/* Turno Cero · src/carrera/vista.js — lo que se ve: la escena de la carrera con sus cuatro cámaras, los efectos de cómic
   (humo de tinta, chispas, rayas de velocidad, lluvia, marcas de llanta), el grabado y el garaje. Un solo renderizador. */
import { THREE, U, GLSL, Pieza, material, contorno, crearCielo, color as C } from './comic.js';
import { vestir } from './ambiente.js';
import { crearDecorado, pieza } from './decorado.js';
import { crearLuz } from './luz.js';
import { crearSueltos } from './sueltos.js';
import { crearAuto, crearRuedas, formasTrafico, apariencia, APARIENCIA } from './autos.js';
import { ubicar, enPista, limitar, mezcla, angulo, azar } from './pista.js';
import { CAMPOS } from './corrida.js';

export const CAMARAS = ['tercera', 'general', 'cenital', 'panoramica'];
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MAXP = 260, MAXR = 60;

export function crearVista(lienzo) {
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.setClearColor(0x120f1a, 1);
  R.debug.checkShaderErrors = !!location.port && !/rapido/.test(location.search);   /* revisar cada programa detiene la tarjeta: solo en el servidor de pruebas */
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.3, 2600), cielo = crearCielo(); escena.add(cielo.mesh);
  const escenaG = new THREE.Scene(), camG = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  const luz = crearLuz(R); let lujo = 2;
  let ancho = 1, alto = 1, calidad = 1, escala = 1, mund = null, camara = 0, sacude = 0, ms = 16, tCal = 0;

  function medir() { const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight, r = Math.min(devicePixelRatio || 1, calidad === 0 ? 1.25 : calidad === 1 ? 1.75 : 2) * escala; ancho = w; alto = h; R.setPixelRatio(r); R.setSize(w, h, false); U.uTrama.value = Math.max(3, 4.2 * r); uV.uRes.value.set(w * r, h * r); for (const c of [cam, camG]) { c.aspect = w / h; c.updateProjectionMatrix(); } }

  /* ---- los efectos: un solo lote de láminas que miran a la cámara ---- */
  const gp = new THREE.InstancedBufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), aC = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), aE = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 2), 2); gp.setAttribute('aP', aP); gp.setAttribute('aC', aC); gp.setAttribute('aE', aE); gp.instanceCount = 0;
  const mp = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aP,aC; attribute vec2 aE; varying vec2 vU,vE; varying vec4 vC; varying float vD; void main(){ vU=position.xy; vC=aC; vE=aE; vec4 v=viewMatrix*vec4(aP.xyz,1.); float a=aE.y; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy; v.xy+=q*aP.w; vD=-v.z; gl_Position=projectionMatrix*v; }',
    fragmentShader: GLSL + `varying vec2 vU,vE; varying vec4 vC; varying float vD; void main(){ float r=length(vU),a=atan(vU.y,vU.x); int f=int(vC.w+.5); float e=vE.x; float b=1.; vec3 c=vC.rgb;
 if(f==0){ b=.8+.1*abs(sin(a*2.5+vE.y))+.05*sin(a*7.+vE.y*3.); if(r>b||vD<5.||trama(e*1.15,uTrama)>.5) discard; c=mix(c,c*uSombra*1.8,step(.12,vU.y*-.7+r*.2)*.6); }
 else if(f==1){ if(abs(vU.y)>.12*(1.-abs(vU.x))) discard; b=9.; } else if(f==2){ b=.75*abs(cos(a*.5)); if(r>b) discard; } else if(f==3){ b=.7; if(r>b) discard; c=mix(c,c*.7,step(abs(vU.x),.12)*step(abs(vU.y),.4)); }
 else if(f==4){ b=.6+.35*abs(sin(a*3.+vE.y)); if(r>b) discard; b=9.; } else if(f==5){ b=.78+.1*sin(a*3.+e*20.); if(r>b) discard; c=mix(c,vec3(1.,.96,.72),step(r,.45)); } else if(f==6){ if(abs(r-.8)>.1*(1.-e)) discard; b=9.; } else { b=.35+.55*abs(cos(a*2.5)); if(r>b) discard; }
 c=mix(c,uTinta,step(b-.13,r)); gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });
  const efectos = new THREE.Mesh(gp, mp); efectos.frustumCulled = false; efectos.renderOrder = 5; escena.add(efectos); const part = [];
  function chispa(o) { if (part.length >= MAXP) part.shift(); part.push({ vx: 0, vy: 0, vz: 0, g: 0, t: 0, vida: 0.6, tam: 0.4, crece: 0, forma: 0, giro: Math.random() * 6.28, gira: 0, ...o }); }
  function moverEfectos(dt) {
    let n = 0; for (let i = part.length - 1; i >= 0; i--) { const q = part[i]; q.t += dt; if (q.t > q.vida) { part.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.tam += q.crece * dt; q.giro += q.gira * dt; }
    for (const q of part) { aP.setXYZW(n, q.x, q.y, q.z, q.tam); aC.setXYZW(n, q.c.r, q.c.g, q.c.b, q.forma); aE.setXY(n, q.t / q.vida, q.giro); n++; } gp.instanceCount = n; aP.needsUpdate = aC.needsUpdate = aE.needsUpdate = true;
  }
  /* las rayas de velocidad, a pantalla completa */
  const uV = { uVel: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uCol: { value: C('#fff7df') }, uGolpe: { value: 0 } };
  const rayas = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({ uniforms: { ...U, ...uV }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: GLSL + `uniform float uVel,uGolpe; uniform vec2 uRes; uniform vec3 uCol; void main(){ vec2 q=(gl_FragCoord.xy-uRes*vec2(.5,.54))/uRes.y; float r=length(q*vec2(1.,.82)),a=atan(q.y,q.x); float id=floor(a*24.),s=azar2(vec2(id,floor(uT*18.))); float w=abs(fract(a*24.)-.5); float ini=mix(.62,.3,uVel)+s*.4; float k=step(ini,r)*step(w,(r-ini)*.8*uVel)*step(1.-uVel*.62,s); float g=uGolpe*step(.25+azar2(vec2(floor(a*9.),3.))*.3,r)*step(.35,fract(a*4.5)); if(k+g<.5) discard; vec3 c=g>.5?uTinta:mix(uCol,uTinta,step(.72,fract(s*13.))); gl_FragColor=vec4(tinta(c),k>.5?.72:.85); }` })); rayas.frustumCulled = false; rayas.renderOrder = 20; escena.add(rayas);
  /* la lluvia: rayitas alrededor de la cámara, movidas en la tarjeta */
  const nl = 420, gl = new THREE.InstancedBufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); { const a = new Float32Array(nl * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); gl.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 3)); } gl.instanceCount = nl;
  const uL = { uV: { value: v3() } }, lluvia = new THREE.Mesh(gl, new THREE.ShaderMaterial({ uniforms: { ...U, ...uL }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 aR; uniform vec3 uV; uniform float uT; void main(){ vec3 caja=vec3(34.,18.,34.); vec3 q=aR*caja+vec3(3.,-38.,0.)*uT; q=mod(q-cameraPosition,caja)-caja*.5+cameraPosition; vec3 d=normalize(vec3(3.,-38.,0.)-uV*.75)*.75; vec4 v=viewMatrix*vec4(q-d*position.y,1.); v.x+=position.x*.012; gl_Position=projectionMatrix*v; }', fragmentShader: GLSL + 'void main(){ gl_FragColor=vec4(tinta(vec3(.82,.96,1.)),.5); }' })); lluvia.frustumCulled = false; lluvia.renderOrder = 6; lluvia.visible = false; escena.add(lluvia);
  /* las marcas de llanta */
  const NM = 360, gm = new THREE.BufferGeometry(), pm = new Float32Array(NM * 18); gm.setAttribute('position', new THREE.BufferAttribute(pm, 3)); const marcas = new THREE.Mesh(gm, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: GLSL + 'void main(){ gl_FragColor=vec4(tinta(uTinta),.62); }' })); marcas.frustumCulled = false; marcas.renderOrder = 1; escena.add(marcas); let im = 0;
  function marcar(a, b, w) { const nx = b[2] - a[2], nz = a[0] - b[0], l = Math.hypot(nx, nz) || 1, x = nx / l * w, z = nz / l * w; pm.set([a[0] - x, a[1], a[2] - z, a[0] + x, a[1], a[2] + z, b[0] - x, b[1], b[2] - z, b[0] - x, b[1], b[2] - z, a[0] + x, a[1], a[2] + z, b[0] + x, b[1], b[2] + z], im * 18); im = (im + 1) % NM; gm.attributes.position.needsUpdate = true; }
  /* las sombras: una mancha con trama bajo cada vehículo */
  const gs = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sombras = new THREE.InstancedMesh(gs, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, vertexShader: 'varying vec2 vU; void main(){ vU=uv-.5; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: GLSL + 'varying vec2 vU; void main(){ vec2 q=abs(vU); float d=max(q.x,q.y)*.75+length(q)*.4; float a=smoothstep(.5,.3,d); if(trama(a*1.15,uTrama*.8)<.5) discard; gl_FragColor=vec4(tinta(uTinta),.72); }' }), MAXR); sombras.frustumCulled = false; sombras.renderOrder = 2; escena.add(sombras);
  const ruedas = crearRuedas(260); escena.add(ruedas.malla, ruedas.linea);
  let nR = 0, nS = 0; const mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), qA = new THREE.Quaternion(), eA = new THREE.Euler(0, 0, 0, 'YXZ'), sA = v3(), pA = v3();
  function ponerRuedas(a, giro, esc = 1) { if (!a.ruedas.length || !a.grupo.visible) return; a.grupo.updateMatrixWorld(true); const base = a.v.clase === 'moto' ? a.cuerpo.matrixWorld : a.grupo.matrixWorld; for (const [x, z, r, w] of a.ruedas) { if (nR >= 260) return; eA.set(a.gira / r, z > 0 ? giro : 0, 0); mA.compose(pA.set(x, r, z), qA.setFromEuler(eA), sA.set(w, r, r)); ruedas.malla.setMatrixAt(nR, mB.multiplyMatrices(base, mA)); ruedas.rin.setX(nR, a.rin); ruedas.color.setXYZ(nR, a.rinC.r, a.rinC.g, a.rinC.b); nR++; } }
  function sombra(x, y, z, h, w, l) { if (nS >= MAXR) return; eA.set(0, h, 0); sombras.setMatrixAt(nS++, mA.compose(pA.set(x, y + 0.09, z), qA.setFromEuler(eA), sA.set(w, 1, l))); }
  function cerrarLotes() { ruedas.malla.count = ruedas.linea.count = nR; ruedas.malla.instanceMatrix.needsUpdate = true; ruedas.rin.needsUpdate = ruedas.color.needsUpdate = true; sombras.count = nS; sombras.instanceMatrix.needsUpdate = true; nR = nS = 0; }

  /* ---- montar una carrera ---- */
  const COL = ['#c4512d', '#2f8f9d', '#f7d046', '#7a5bb0', '#a7c833', '#f0616d', '#efe5cf', '#ff8a1f'];
  function apRival(q, nivel, jefe) {
    if (q === 0 && jefe) return apariencia(jefe); const r = azar('riv' + nivel.n + '-' + q);
    if (nivel.modo === 'huida') return { ...APARIENCIA, color: '#f4efe2', color2: '#2f7a4a', patron: 3, neon: '#2f6bff' };
    return { ...APARIENCIA, color: COL[Math.floor(r() * 8)], color2: COL[Math.floor(r() * 8)], patron: Math.floor(r() * 21), rin: Math.floor(r() * 6), chaqueta: COL[Math.floor(r() * 8)], casco: COL[Math.floor(r() * 8)] };
  }
  function montar(corrida, { equipo = {}, jefe = null, estilo = 0, fantasma = null } = {}) {
    desmontar(); const p = corrida.p, nivel = corrida.nivel; part.length = 0; pm.fill(0); gm.attributes.position.needsUpdate = true;
    const a = vestir(nivel.hora, cielo, { lluvia: nivel.clima === 'lluvia', bioma: p.bioma, estilo, trama: U.uTrama.value }); lluvia.visible = nivel.clima === 'lluvia';
    const deco = crearDecorado(p, { limite: corrida.limite, calidad }); escena.add(deco.grupo);
    const sueltos = crearSueltos(p, { limite: corrida.limite, pieza, piso: deco.piso, solido: deco.solido, linea: deco.linea, calidad }); escena.add(sueltos.grupo);
    const jug = crearAuto(corrida.auto.id, apariencia(equipo)), riv = corrida.rivales.map((o, q) => { const id = nivel.modo === 'huida' ? (corrida.auto.clase === 'moto' ? 'mensajera' : 'nocturno') : nivel.avionRival ? 'gallinazo' : q === 0 && jefe?.auto && corrida.auto.clase === clase(jefe.auto) ? jefe.auto : corrida.auto.id; return crearAuto(id, apRival(q, nivel, jefe)); });
    escena.add(jug.grupo, ...riv.map(o => o.grupo)); let trafico = null, aros = null, obst = null, fan = null;
    if (corrida.trafico.length) trafico = formasTrafico().map((g, f) => { const l = corrida.trafico.filter(o => o.forma === f), m = new THREE.InstancedMesh(g, material(), Math.max(1, l.length)), k = new THREE.InstancedMesh(g, contorno(), Math.max(1, l.length)); k.instanceMatrix = m.instanceMatrix; m.frustumCulled = k.frustumCulled = false; m.count = k.count = l.length; l.forEach((o, i) => m.setColorAt(i, C(f === 0 && o.color < 4 ? '#ffc81f' : ['#c4512d', '#2f8f9d', '#f4f1e8', '#d7c7a5', '#7a5bb0', '#8fa0b8'][o.color]))); escena.add(m, k); return { m, k, l }; });
    if (corrida.cosas.length) {
      const g = new Pieza(); const N = 20; for (let i = 0; i < N; i++) { const a0 = i / N * 6.2832, a1 = (i + 1) / N * 6.2832, P = (q, r, z) => [Math.cos(q) * r, Math.sin(q) * r, z], c = C(i % 2 ? '#ffb02e' : '#fff3d6'); g.cuad(P(a0, 6.6, 0.5), P(a0, 7.6, 0.5), P(a1, 7.6, 0.5), P(a1, 6.6, 0.5), c).cuad(P(a1, 6.6, -0.5), P(a1, 7.6, -0.5), P(a0, 7.6, -0.5), P(a0, 6.6, -0.5), c).cuad(P(a0, 7.6, 0.5), P(a0, 7.6, -0.5), P(a1, 7.6, -0.5), P(a1, 7.6, 0.5), c).cuad(P(a1, 6.6, 0.5), P(a1, 6.6, -0.5), P(a0, 6.6, -0.5), P(a0, 6.6, 0.5), c); }
      /* la cometa de diciembre: rombo de dos colores, cruceta y cola de moños (los globos de papel están prohibidos y no se celebran) */ const o = new Pieza(); o.cuad([0, 3.4, 0], [2.3, 0.8, 0], [0, 0.8, 0], [0, 3.4, 0], C('#ff3d54')).cuad([0, 3.4, 0], [0, 0.8, 0], [-2.3, 0.8, 0], [0, 3.4, 0], C('#f7d046')).cuad([0, -2.8, 0], [0, 0.8, 0], [2.3, 0.8, 0], [0, -2.8, 0], C('#f7d046')).cuad([0, -2.8, 0], [-2.3, 0.8, 0], [0, 0.8, 0], [0, -2.8, 0], C('#ff3d54')).caja(0.16, 6.2, 0.16, 0, 0.3, 0.05, '#5a3a20').caja(4.6, 0.16, 0.16, 0, 0.8, 0.05, '#5a3a20'); for (let i = 0; i < 4; i++) o.caja(0.7, 0.35, 0.12, (i % 2 ? 0.35 : -0.35), -3.4 - i * 0.9, 0, i % 2 ? '#2ec4b6' : '#ff3d54'); const d = new Pieza(); d.caja(1.6, 0.7, 1.6, 0, 0, 0, '#2a2538').caja(5, 0.16, 0.4, 0, 0.3, 0, '#7f6bff').caja(0.4, 0.16, 5, 0, 0.3, 0, '#7f6bff').caja(0.5, 0.3, 0.1, 0, 0, 0.85, '#ff3b2e'); const f = new Pieza(); f.cilindro(0.3, 0.6, 0, -0.2, 0, 'y', '#fff7df', 0, 6); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; f.tri([Math.cos(q - 0.12) * 0.7, Math.sin(q - 0.12) * 0.7, 0], [Math.cos(q + 0.12) * 0.7, Math.sin(q + 0.12) * 0.7, 0], [Math.cos(q) * (i % 2 ? 3.2 : 2.2), Math.sin(q) * (i % 2 ? 3.2 : 2.2), 0], C(i % 2 ? '#ff5fa2' : '#28e0ff')); }
      const G = { aro: g.geometria(), cometa: o.geometria(), dron: d.geometria(), fuego: f.geometria() }; aros = corrida.cosas.map(q => { const m = new THREE.Mesh(G[q.tipo], material({ side: THREE.DoubleSide })), k = new THREE.Mesh(G[q.tipo], contorno()); const e = new THREE.Group(); e.add(m, k); escena.add(e); return { e, q }; });
    }
    if (fantasma) { fan = crearAuto(corrida.auto.id, { ...APARIENCIA, color: '#bfeaff' }); fan.u.uFantasma.value = 0.5; fan.datos = fantasma; escena.add(fan.grupo); }
    const guia = new THREE.Mesh(new Pieza().cilindro(0.02, 0.9, 0, 0, 0, 'y', '#ffb02e', 0, 4, 0.55).geometria(), material()); const guiaL = new THREE.Mesh(guia.geometry, contorno()); guia.add(guiaL); guia.visible = !!jefe && riv.length > 0 && nivel.modo !== 'huida'; escena.add(guia);
    mund = { corrida, p, deco, sueltos, jug, riv, trafico, aros, fan, guia, ambiente: a, equipo, h: corrida.jugador.h, cx: v3(), mira: v3(), listo: false, tP: 0, bocas: 0 }; U.uAbre.value = 0; const este = mund; mund.compila = Promise.race([R.compileAsync(escena, cam), new Promise(r => setTimeout(r, 4000))]).catch(() => {}).then(() => { este.compila = null; }); return mund;
  }
  const clase = id => crearClase[id]; const crearClase = {}; 
  function desmontar() {
    if (!mund) return; const m = mund; escena.remove(m.deco.grupo, m.jug.grupo, ...m.riv.map(o => o.grupo), m.guia, m.sueltos.grupo); m.sueltos.libera(); m.deco.libera(); [m.jug, ...m.riv].forEach(o => o.libera()); if (m.trafico) m.trafico.forEach(o => { escena.remove(o.m, o.k); o.m.geometry.dispose(); o.m.dispose(); }); if (m.aros) m.aros.forEach(o => escena.remove(o.e)); if (m.fan) escena.remove(m.fan.grupo); mund = null;
  }

  /* ---- acomodar un vehículo ---- */
  function acomodar(a, o, dt, giro = 0) {
    a.grupo.visible = !o.fuera; if (o.fuera) return; a.grupo.position.set(o.x, o.y, o.z); a.grupo.rotation.set(-Math.atan(o.pend || 0), o.h, 0, 'YXZ'); const cl = a.v.clase, avion = cl === 'avion';
    a.cuerpo.rotation.z = cl === 'moto' || avion ? -(o.inclina || 0) : (o.inclina || 0) * 0.7; a.cuerpo.rotation.x = avion ? (o.cabeceo || 0) : (o.cabecea || 0) + (a.vA !== undefined ? limitar((a.vA - o.v) / Math.max(dt, 0.008) * 0.0022, -0.045, 0.045) : 0); a.vA = mezcla(a.vA ?? o.v, o.v, 0.35);
    const cab = cl === 'moto' ? (o.caballo || 0) * 0.95 : 0; if (cab) a.cuerpo.rotation.x -= cab;
    a.cuerpo.position.y = cab ? Math.sin(cab) * 0.72 : avion ? 0 : Math.sin(U.uT.value * 31 + o.x) * Math.min(0.018, o.v * 0.0004) * (mund?.p.tierra ? 3 : 1); a.gira += o.v * dt; if (a.helice) a.helice.rotation.z += dt * 40; ponerRuedas(a, giro); const f = a.v.forma; if (!avion) sombra(o.x, o.y, o.z, o.h, f.ancho * 1.35, f.largo * 1.16);
    if (a.arcoiris) a.u.uNeon.value.setHSL((U.uT.value * 0.25) % 1, 1, 0.6, THREE.LinearSRGBColorSpace);
  }

  /* ---- un cuadro de la carrera ---- */
  const loc = {}, colEst = { azulgas: 5, candela: 5, humo: 0, petalos: 2, chispas: 1, monedas: 3, tintero: 4, neonverde: 5, amanecer: 5, fantasma: 6 };
  let est = { forma: 5, c: C('#3aa7ff'), propia: false };
  function fijarEstela(id, dato) { est = id ? { forma: colEst[id] ?? 5, c: C(dato), propia: true } : { forma: 5, c: C('#3aa7ff'), propia: false }; }
  function cuadro(dt, { giro = 0, demo = false } = {}) {
    alDia(); /* en la portada acostada el menú va a la izquierda: el carro se corre a la derecha */ if (demo && ancho > alto) cam.setViewOffset(ancho, alto, -ancho * 0.2, 0, ancho, alto); else if (cam.view?.enabled) cam.clearViewOffset();
    if (!mund || mund.compila) return;   /* mientras la tarjeta prepara los dibujos en segundo plano, el menú ya responde */ const { corrida: K, p } = mund, j = K.jugador; U.uT.value += dt; if (j.y === undefined) j.y = 0;
    acomodar(mund.jug, j, dt, -giro * 0.42); mund.jug.u.uFreno.value = K.frena ? 1 : 0; K.rivales.forEach((o, i) => { acomodar(mund.riv[i], o, dt, limitar(p.k[Math.min(p.n - 1, Math.round(o.s / p.paso))] * 9, -0.4, 0.4)); if (o.agente) mund.riv[i].u.uNeon.value.copy(C(Math.floor(U.uT.value * 7) % 2 ? '#ff2e3f' : '#2f6bff')); });
    if (mund.fan) { const F = mund.fan.datos, i = K.t * 5, k = Math.floor(i) * 4; if (K.t > 0 && k + 7 < F.length) { const f = i % 1, q = n => F[k + n] + (F[k + 4 + n] - F[k + n]) * f; mund.fan.grupo.visible = true; mund.fan.grupo.position.set(q(0) / 10, q(1) / 10, q(2) / 10); mund.fan.grupo.rotation.y = F[k + 3] / 1000; mund.fan.gira += j.v * dt; ponerRuedas(mund.fan, 0); } else mund.fan.grupo.visible = false; }
    if (mund.trafico) for (const T of mund.trafico) { T.l.forEach((o, i) => { eA.set(0, o.h + (o.golpe > 0 ? Math.sin(o.golpe * 14) * 0.25 : 0), 0); T.m.setMatrixAt(i, mA.compose(pA.set(o.x, o.y, o.z), qA.setFromEuler(eA), sA.set(1, 1, 1))); if (Math.abs(o.x - j.x) + Math.abs(o.z - j.z) < 200) sombra(o.x, o.y, o.z, o.h, 2.5, T.m === mund.trafico[1].m ? 9 : 5.2); }); T.m.instanceMatrix.needsUpdate = true; }
    if (mund.aros) for (const { e, q } of mund.aros) { e.visible = q.hecho <= 0 && Math.abs(q.s - j.s) < 620 && !(q.hecho < 0 && q.s < j.s); if (!e.visible) continue; const l = enPista(p, q.s, q.d, loc); e.position.set(l.x, l.y + q.alt + (q.mov || 0), l.z); e.rotation.set(0, l.h + Math.PI, q.tipo === 'fuego' ? U.uT.value * 0.7 : 0); if (q.tipo === 'fuego') e.scale.setScalar(0.8 + 0.3 * Math.sin(U.uT.value * 5 + q.fase)); }
    if (mund.guia.visible) { const o = K.rivales[0]; mund.guia.position.set(o.x, o.y + mund.riv[0].v.forma.alto + 1.6 + Math.sin(U.uT.value * 5) * 0.15, o.z); mund.guia.rotation.y += dt * 3; }
    if (K.fase !== 'salida') { const g = mund.sueltos.paso(dt, [j, ...K.rivales]); if (g && !demo) { mund.tumbo = g; sacude = Math.max(sacude, 0.12); } } humos(dt, K, j); moverEfectos(dt); moverCamara(dt, K, j, demo); mund.deco.mueve(U.uT.value, j.s); mund.deco.actualiza(cam.position.x, cam.position.z, U.uLejos.value); cerrarLotes();
    const vk = limitar((j.v / (K.auto.vmax / 3.6) - 0.62) * 1.6, 0, 1); uV.uVel.value += ((camara === 0 && !demo ? vk * 0.55 + (K.manejo.nitroT > 0 ? 0.5 : 0) : 0) - uV.uVel.value) * Math.min(1, dt * 5); uV.uGolpe.value = Math.max(0, uV.uGolpe.value - dt * 7); rayas.visible = uV.uVel.value > 0.04 || uV.uGolpe.value > 0.5;
    if (lluvia.visible) uL.uV.value.set(Math.sin(j.c) * j.v, 0, Math.cos(j.c) * j.v); pinta(j.x, j.y, j.z, mund.h, 0); ajustar(dt);
  }
  function humos(dt, K, j) {
    const a = mund.jug, sh = Math.sin(j.h), ch = Math.cos(j.h), F = a.v.forma, x = j.x - sh * F.largo * 0.42, z = j.z - ch * F.largo * 0.42, avion = a.v.clase === 'avion'; mund.tP += dt;
    if (mund.tP > 0.034) {
      mund.tP = 0; const der = Math.abs(j.desliza || 0), tier = mund.p.tierra;
      if (!avion && (der > 0.15 || (tier && j.v > 9) || (K.modoPique && j.marcha === 1 && j.v > 1 && j.v < 14))) for (const s of [-1, 1]) if (Math.random() < (tier && der < 0.15 ? 0.45 : 0.8)) chispa({ x: x - ch * s * F.ancho * 0.4, y: j.y + 0.35, z: z + sh * s * F.ancho * 0.4, vx: Math.sin(j.c) * j.v * 0.25 + (Math.random() - 0.5) * 2, vy: 1 + Math.random(), vz: Math.cos(j.c) * j.v * 0.25 + (Math.random() - 0.5) * 2, tam: 0.28, crece: 1.7, vida: 0.6, c: C(tier ? '#e2b478' : '#efe9f2') });
      if (K.manejo.nitroT > 0 || (est.propia && j.v > 22 && Math.random() < 0.45)) { const n = K.manejo.nitroT > 0, esp = n ? 1 : 0.5; for (const s of avion ? [0] : [-1, 1]) chispa({ x: x - ch * s * F.ancho * 0.28 - sh * 0.4, y: j.y + (avion ? 0 : 0.42), z: z + sh * s * F.ancho * 0.28 - ch * 0.4, vx: sh * j.v * (est.forma === 5 ? 0.86 : 0.45) + (Math.random() - 0.5) * 1.6, vy: est.forma === 5 ? 0.2 : 1.2 + Math.random(), vz: ch * j.v * (est.forma === 5 ? 0.86 : 0.45) + (Math.random() - 0.5) * 1.6, g: est.forma === 3 || est.forma === 2 ? 3 : 0, tam: 0.28 * esp + 0.1, crece: est.forma === 5 ? -0.8 : 0.5, vida: est.forma === 5 ? 0.24 : 0.7, forma: est.forma, gira: (Math.random() - 0.5) * 8, c: est.c }); }
      if (!avion && mund.corrida.nivel.modo !== 'pique') { const w = F.ancho * 0.42, y = j.y + 0.07, P = [-1, 1].map(s => [x - ch * s * w, y, z + sh * s * w]); if ((der > 0.2 || (K.frena && j.v > 20)) && j.v > 9 && !tier) { if (mund.pisa) P.forEach((q, i) => { if (Math.hypot(q[0] - mund.pisa[i][0], q[2] - mund.pisa[i][2]) < 6) marcar(mund.pisa[i], q, 0.13); }); mund.pisa = P; } else mund.pisa = null; }
      for (const [i, o] of K.rivales.entries()) if (!o.fuera && o.nitroT > 0 && Math.hypot(o.x - j.x, o.z - j.z) < 120) chispa({ x: o.x - Math.sin(o.h) * mund.riv[i].v.forma.largo * 0.5, y: o.y + 0.45, z: o.z - Math.cos(o.h) * mund.riv[i].v.forma.largo * 0.5, vx: Math.sin(o.h) * o.v * 0.86, vz: Math.cos(o.h) * o.v * 0.86, tam: 0.3, crece: -0.8, vida: 0.24, forma: 5, c: C('#ff8a3d') });
    }
  }
  /** Los golpes de efecto que pide la carrera. */
  function evento(tipo, dato) {
    if (!mund) return; const j = mund.corrida.jugador, en = (n, f) => { for (let i = 0; i < n; i++) chispa({ x: j.x, y: j.y + 0.6, z: j.z, ...f(i) }); }, az = k => (Math.random() - 0.5) * k;
    if (tipo === 'choque') { sacude = Math.min(1, 0.4 + (dato || 8) / 40); uV.uGolpe.value = 1; en(14, () => ({ vx: Math.sin(j.c) * j.v * 0.6 + az(14), vy: 3 + Math.random() * 6, vz: Math.cos(j.c) * j.v * 0.6 + az(14), g: 16, tam: 0.35, vida: 0.7, forma: 1, gira: az(20), c: C(Math.random() < 0.5 ? '#ffe04a' : '#ff6a1f') })); en(4, () => ({ vx: az(6), vy: 2, vz: az(6), tam: 0.6, crece: 3, vida: 0.6, c: C('#efe9f2') })); }
    else if (tipo === 'toque') { sacude = Math.max(sacude, 0.2); en(6, () => ({ vx: Math.sin(j.c) * j.v + az(10), vy: 2 + Math.random() * 3, vz: Math.cos(j.c) * j.v + az(10), g: 14, tam: 0.24, vida: 0.4, forma: 1, gira: az(20), c: C('#ffe04a') })); }
    else if (tipo === 'nitro') { sacude = Math.max(sacude, 0.3); en(2, i => ({ vx: Math.sin(j.c) * j.v * 0.6, vz: Math.cos(j.c) * j.v * 0.6, tam: 0.6 + i * 0.5, crece: 9, vida: 0.4, forma: 6, c: est.c })); }
    else if (tipo === 'aro' || tipo === 'perfecto' || tipo === 'gana') en(tipo === 'gana' ? 40 : 12, () => ({ vx: Math.sin(j.c) * j.v + az(16), vy: 4 + az(10) + (tipo === 'gana' ? 6 : 0), vz: Math.cos(j.c) * j.v + az(16), g: 9, tam: 0.35, vida: 1.1, forma: Math.random() < 0.5 ? 7 : 2, gira: az(10), c: C(COL[Math.floor(Math.random() * 8)]) }));
  }

  /* ---- las cámaras ---- */
  const meta = v3(), ojo = v3(), arriba = v3(0, 1, 0);
  function moverCamara(dt, K, j, demo) {
    const avion = K.auto.clase === 'avion', v = j.v, largo = mund.jug.v.forma.largo, k = 1 - Math.exp(-dt * (mund.listo ? 7 : 1000)), kh = 1 - Math.exp(-dt * (mund.listo ? 5.5 : 1000)); mund.h += angulo((avion ? j.c : mezcla(j.c, j.c + angulo(j.h - j.c) * 0.35, 1)) - mund.h) * kh; const h = mund.h, s = Math.sin(h), c = Math.cos(h), ver = alto > ancho; let fov, abre = 0;
    const lej = K.fase === 'fin' ? 1 : 0; let modo = demo ? demo : CAMARAS[camara]; cam.up.set(0, 1, 0);
    if (modo === 'tercera') {
      const d = (avion ? 13 : 4.1 + largo * 0.62) + v * 0.022 + (K.manejo.nitroT > 0 ? -0.5 : 0), giraF = lej ? U.uT.value * 0.4 : 0, hh = h + giraF; ojo.set(j.x - Math.sin(hh) * d, j.y + (avion ? 3.4 : 1.55 + mund.jug.v.forma.alto * 0.62), j.z - Math.cos(hh) * d); meta.set(j.x + s * (lej ? 0 : 7), j.y + (avion ? 1 : 1.05), j.z + c * (lej ? 0 : 7)); fov = (ver ? 72 : 58) + limitar(v * 0.2, 0, 17) + (K.manejo.nitroT > 0 ? 7 : 0);
      if (!avion) { const y0 = mund.deco.alturaEn(ojo.x, ojo.z); if (ojo.y < y0 + 1.2) ojo.y = y0 + 1.2; }
    } else if (modo === 'general') { ojo.set(j.x - s * 21, j.y + 15 + v * 0.05, j.z - c * 21); meta.set(j.x + s * 9, j.y, j.z + c * 9); fov = ver ? 58 : 42; abre = 9; }
    else if (modo === 'cenital') { const a = (ver ? 40 : 34) + v * 0.32 + (avion ? 24 : 0); ojo.set(j.x + s * a * 0.2, j.y + a, j.z + c * a * 0.2); meta.set(j.x + s * a * 0.24, j.y, j.z + c * a * 0.24); cam.up.set(s, 0, c); fov = 48; abre = 10; }
    else if (modo === 'panoramica') { ojo.set(j.x - c * 30 - s * 5, j.y + 19, j.z + s * 30 - c * 5); meta.set(j.x + s * (ver ? 5 : 9), j.y + 1, j.z + c * (ver ? 5 : 9)); fov = ver ? 52 : 36; abre = 10; }
    else { const a = U.uT.value * 0.16, d = 11 + Math.sin(U.uT.value * 0.23) * 4; ojo.set(j.x + Math.sin(h + a) * d, j.y + 2.4 + Math.sin(U.uT.value * 0.31) * 1.2, j.z + Math.cos(h + a) * d); const y0 = mund.deco.alturaEn(ojo.x, ojo.z); if (ojo.y < y0 + 1.6) ojo.y = y0 + 1.6; meta.set(j.x, j.y + 0.8, j.z); fov = ver ? 62 : 46; abre = 4; }
    if (mund.modo !== modo) { mund.modo = modo; if (mund.listo) mund.pasa = 0.55; } const kp = mund.pasa > 0 ? (mund.pasa -= dt, 1 - Math.exp(-dt * 9)) : modo === 'tercera' && !lej ? 1 : k; mund.cx.lerp(ojo, mund.listo ? (modo === 'tercera' && mund.pasa <= 0 ? 1 - Math.exp(-dt * 26) : kp) : 1); mund.mira.lerp(meta, mund.listo ? 1 - Math.exp(-dt * 20) : 1); mund.listo = true;
    cam.position.copy(mund.cx); if (sacude > 0.01) { const q = sacude * (modo === 'tercera' ? 0.35 : 1); cam.position.x += (Math.random() - 0.5) * q; cam.position.y += (Math.random() - 0.5) * q; sacude *= Math.exp(-dt * 6); }
    cam.lookAt(mund.mira); if (modo === 'tercera') cam.rotateZ((avion ? 0.35 : 0.06) * limitar(avion ? (j.inclina || 0) : -(j.w || 0) * 0.8, -1, 1)); const f = cam.fov + (fov - cam.fov) * Math.min(1, dt * 5); if (Math.abs(f - cam.fov) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); }
    U.uJug.value.set(j.x, j.y + 1, j.z); U.uAbre.value = abre;
  }

  /* ---- el grabado: la carrera completa desde el aire, con la mano ---- */
  const G = { h: 0, incl: 1.35, dist: 60, x: 0, z: 0, y: 0, sigue: true };
  /* el orden de cada cuadro: primero la sombra y el espejo (en el nivel normal se turnan, uno por cuadro) y luego la escena */
  const astro = v3(), aq = {};
  function pinta(x, y, z, h, radio) {
    const K = mund.corrida, vuela = K.auto.clase === 'avion', a = cielo.u.uAstro.value, D = mund.deco, moja = U.uMojado.value > 0, t = luz.turno, hay = D.nivelAgua !== undefined || moja; astro.set(a.x, a.y, a.z).normalize(); if (a.y < 0) astro.set(0, -1, 0);
    if (!mund.marcado) { mund.marcado = true; luz.marcar(escena, { suelos: D.suelos }); }
    U.uLujo.value = lujo; U.uBruma.value.set(lujo ? (moja ? 0.5 : { ladera: 0.3, ciudad: 0.3, viaducto: 0.42, monte: 0.55, flores: 0.45, aire: 0.42, canon: 0.3, tunel: 0.3 }[K.p.bioma] ?? 0.22) : 0, y - (vuela && D.nivelAgua ? -D.nivelAgua : 1));
    if (!lujo) U.uSolP.value.set(0, 0); else if (lujo > 2 || !hay || t % 2 === 0 || !U.uSolP.value.y) { const q = vuela ? 240 : radio || 78, pie = vuela ? y - 26 : y; luz.sombra(escena, x + Math.sin(h) * q * 0.62, pie, z + Math.cos(h) * q * 0.62, q, lujo > 2 ? 2048 : 1024); }
    if (lujo < 2 || !hay) U.uEspejo.value = 0; else if (lujo > 2 || t % 2 === 1) { ubicar(K.p, x, z, aq.i ?? null, aq); const w = Math.max(2, Math.round(ancho * R.getPixelRatio() / (lujo > 2 ? 2 : 3))), e = Math.max(2, Math.round(w * alto / ancho)), m = moja ? aq.pendiente || 0 : 0; if (!luz.reflejo(escena, cam, x, (aq.y ?? y) + (moja ? 0.02 : D.nivelAgua), z, -m * Math.sin(aq.h || 0), 1, -m * Math.cos(aq.h || 0), w, e)) U.uEspejo.value = 0; }
    luz.pintar(escena, cam, lujo, astro);
  }
  function cuadroGrabado(dt, t) {
    alDia(); if (cam.view?.enabled) cam.clearViewOffset();
    if (!mund) return; const { corrida: K } = mund, D = K.grabado, n = D.n * CAMPOS, max = Math.floor(D.datos.length / n) - 1, u = limitar(t * D.hz, 0, max), i = Math.floor(u), f = u - i, k = Math.min(max, i + 1); U.uT.value += dt; if (t < (G.t ?? 0)) mund.sueltos.reinicia(); G.t = t; const autos = [];
    for (let q = 0; q < D.n; q++) { const a = i * n + q * CAMPOS, b = k * n + q * CAMPOS, g = e => mezcla(D.datos[a + e], D.datos[b + e], f), o = { x: g(0), y: g(1), z: g(2), h: D.datos[a + 3] + angulo(D.datos[b + 3] - D.datos[a + 3]) * f, v: g(4), inclina: g(5), fuera: !D.datos[a + 6] }; autos.push(o); acomodar(q ? mund.riv[q - 1] : mund.jug, o, dt); if (!q) { G.jx = o.x; G.jy = o.y; G.jz = o.z; if (D.datos[a + 6] === 2 && Math.random() < 0.5) chispa({ x: o.x, y: o.y + 0.5, z: o.z, tam: 0.6, vida: 0.4, forma: est.forma, c: est.c }); } }
    if (dt > 0) mund.sueltos.paso(dt, autos); if (G.sigue) { G.x += (G.jx - G.x) * Math.min(1, dt * 6); G.y = G.jy; G.z += (G.jz - G.z) * Math.min(1, dt * 6); } if (mund.trafico) mund.trafico.forEach(T => (T.m.visible = T.k.visible = false)); mund.guia.visible = false;
    const ci = Math.cos(G.incl) * G.dist, si = Math.sin(G.incl) * G.dist; cam.up.set(0, 1, 0); if (G.incl > 1.5) cam.up.set(Math.sin(G.h), 0, Math.cos(G.h)); cam.position.set(G.x - Math.sin(G.h) * ci, G.y + si, G.z - Math.cos(G.h) * ci); const y0 = mund.deco.alturaEn(cam.position.x, cam.position.z) + 1.5; if (cam.position.y < y0) cam.position.y = y0; cam.lookAt(G.x, G.y, G.z); if (cam.fov !== 45) { cam.fov = 45; cam.updateProjectionMatrix(); } U.uAbre.value = 5; U.uJug.value.set(G.jx, G.jy + 1, G.jz);
    moverEfectos(dt); mund.deco.mueve(U.uT.value, K.jugador.s); mund.deco.actualiza(G.x, G.z, U.uLejos.value + 60); cerrarLotes(); rayas.visible = false; pinta(G.x, G.y, G.z, G.h, Math.max(60, Math.min(170, G.dist * 1.5)));
  }
  function abrirGrabado() { const j = mund.corrida.grabado.datos; Object.assign(G, { h: j[3] || 0, incl: 1.05, dist: 46, x: j[0], y: j[1], z: j[2], sigue: true, t: 0 }); mund.sueltos.reinicia(); part.length = 0; }
  const moverGrabado = { orbita(dx, dy) { G.h -= dx * 0.006; G.incl = limitar(G.incl + dy * 0.005, 0.12, 1.55); }, zoom(f) { G.dist = limitar(G.dist * f, 7, 190); }, mueve(dx, dy) { G.sigue = false; const e = G.dist * 0.0022, s = Math.sin(G.h), c = Math.cos(G.h); G.x += (c * dx + s * dy) * e; G.z += (-s * dx + c * dy) * e; }, sigue() { G.sigue = true; } };

  /* ---- el garaje: el vehículo sobre su tarima, en el taller: pared con zócalo pintado y las herramientas colgadas ---- */
  const fondo = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({ uniforms: { ...U, uRes: uV.uRes, uA: { value: C('#e2703a') }, uB: { value: C('#f7b94a') }, uAlto: { value: 0.6 } }, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,.999,1.); }', fragmentShader: GLSL + 'uniform vec2 uRes; uniform vec3 uA,uB; uniform float uAlto; float seg(vec2 p,vec2 a,vec2 b){ p-=a; b-=a; return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.)); } void main(){ vec2 q=(gl_FragCoord.xy-uRes*vec2(.5,0.))/uRes.y; float h=uAlto, y=q.y-h; vec3 cal=mix(vec3(.85,.9,.86),uB,.16), c=cal*(.93+.1*ruido(q*vec2(9.,5.))); vec2 l=vec2(q.x*9.+step(1.,mod(floor(y*17.),2.))*.5,y*17.); c=mix(c,c*.88,step(min(abs(fract(l.x)-.5)*-1.+.5,(.5-abs(fract(l.y)-.5))*.5),.018)*step(.52,ruido(q*4.+3.))); float k=1.; vec2 t=vec2(mod(q.x+.52,.13)-.065,y-.105)*2.; float id=floor((q.x+.52)/.13); float a=mod(id,3.)<.5?min(seg(t,vec2(0.,.07),vec2(0.,-.05))-.011,abs(length(t-vec2(0.,-.07))-.022)-.009):mod(id,3.)<1.5?min(seg(t,vec2(0.,.07),vec2(0.,-.02))-.006,seg(t,vec2(0.,-.03),vec2(0.,-.09))-.014):abs(length(t-vec2(0.,.0))-.055)-.02; c=mix(c,uTinta,step(a,.006)); c=mix(c,uA*.8,step(a,-.001)); c=mix(c,uTinta,step(abs(y-.142),.004)); float tri=step(abs(fract(q.x*15.)-.5)*.062,.031-(y))*step(0.,y); c=mix(c,uA,max(tri,step(y,0.))); c=mix(c,uB,step(abs(y+.028),.006)); c=mix(c,c*uSombra*1.7,trama(clamp(.95-(y+.34)*1.7+abs(q.x)*.5,0.,.9)*step(y,0.),uTrama*1.5)*.6); gl_FragColor=vec4(tinta(c),1.); }' })); fondo.frustumCulled = false; fondo.renderOrder = -5; escenaG.add(fondo);
  const piso = new THREE.Mesh(new Pieza().cilindro(4.6, 0.4, 0, -0.2, 0, 'y', '#2a2538', 0, 40).cilindro(4.2, 0.06, 0, 0.0, 0, 'y', '#efe5cf', 0, 40).cilindro(3.9, 0.08, 0, 0.0, 0, 'y', '#5a5470', 0, 40).geometria(), material()), pisoL = new THREE.Mesh(piso.geometry, contorno(1.4)); escenaG.add(piso, pisoL);
  let gar = null, giraG = 0.7, vG = 0.25; const luzG = { sol: v3(0.45, 0.75, 0.5).normalize() };
  function garaje(id, equipo, estilo) { if (gar) { escenaG.remove(gar.grupo); gar.libera(); } gar = crearAuto(id, apariencia(equipo)); escenaG.add(gar.grupo); U.uEstilo.value = estilo || 0; }
  function cuadroGaraje(dt, { arriba: ar = 0.56, lado = 0, fondos, quieta = false } = {}) {
    alDia();
    if (!gar) return; U.uT.value += dt; const g = { s: U.uSol.value.clone(), l: U.uLuz.value.clone(), o: U.uSombra.value.clone(), n: U.uNiebla.value.clone(), f: U.uFuerza.value, x: U.uLejos.value, a: U.uAbre.value, m: U.uMojado.value }; U.uSol.value.copy(luzG.sol); U.uLuz.value.copy(C('#fff6e0')); U.uSombra.value.copy(C('#4a3f8a')); U.uNiebla.value.copy(C('#f7d9a0')); U.uFuerza.value = 0.6; U.uLejos.value = 900; U.uAbre.value = 0; U.uMojado.value = 0;
    if (fondos) { fondo.material.uniforms.uA.value.copy(C(fondos[0])); fondo.material.uniforms.uB.value.copy(C(fondos[1])); } giraG += vG * dt; vG += (0.25 - vG) * Math.min(1, dt * 1.2); const avion = gar.v.clase === 'avion', f = gar.v.forma; gar.grupo.position.y = avion ? 1.15 : 0; gar.grupo.rotation.y = giraG; if (gar.helice) gar.helice.rotation.z += dt * 6; if (gar.arcoiris) gar.u.uNeon.value.setHSL((U.uT.value * 0.25) % 1, 1, 0.6, THREE.LinearSRGBColorSpace);
    fondo.material.uniforms.uAlto.value = alto > ancho ? 0.72 : 0.56; escenaG.add(ruedas.malla, ruedas.linea, sombras); ponerRuedas(gar, 0.3); sombra(0, 0.06, 0, giraG, f.ancho * 1.3, f.largo * 1.12); cerrarLotes(); const d = Math.max(f.largo, f.ancho * 1.05, 2.7) * (alto > ancho ? 3.5 * Math.min(1.25, alto / ancho / 1.75) : 2.5); camG.position.set(0, d * 0.32 + 0.7, d); camG.lookAt(0, f.alto * 0.45, 0); camG.setViewOffset(ancho, alto, lado * ancho, (ar - 0.5) * alto, ancho, alto); U.uLujo.value = Math.min(1, lujo); U.uSolP.value.set(0, 0); U.uBruma.value.set(0, 0); luz.pintar(escenaG, camG, quieta ? 1 : lujo, null); escena.add(ruedas.malla, ruedas.linea, sombras);
    U.uSol.value.copy(g.s); U.uLuz.value.copy(g.l); U.uSombra.value.copy(g.o); U.uNiebla.value.copy(g.n); U.uFuerza.value = g.f; U.uLejos.value = g.x; U.uAbre.value = g.a; U.uMojado.value = g.m;
  }
  /** Una lámina quieta del vehículo, para la tienda y las viñetas. */
  function retrato(id, equipo, w = 256, h = 160) { const g0 = gar, a0 = ancho, b0 = alto; garaje(id, equipo, U.uEstilo.value); giraG = 0.75; R.setPixelRatio(1); R.setSize(w, h, false); ancho = w; alto = h; camG.aspect = w / h; uV.uRes.value.set(w, h); cuadroGaraje(0, { quieta: true }); const url = lienzo.toDataURL('image/webp', 0.8); if (g0) { escenaG.remove(gar.grupo); gar = g0; escenaG.add(gar.grupo); } ancho = a0; alto = b0; medir(); return url; }

  /* la calidad se ajusta sola para no bajar de 30 cuadros */
  const fijo = location.port ? /lujo=(\d)/.exec(location.search)?.[1] : null;   /* solo en el servidor de pruebas: mirar un nivel sin que el regulador lo baje */
  function ajustar(dt) { if (fijo) { lujo = +fijo; return; } ms += (dt * 1000 - ms) * 0.05; tCal += dt; if (tCal < 2.5) return; tCal = 0; if (ms > 27 && lujo > 0) { lujo--; ms = 22; return; } if (ms > 27 && escala > 0.55) { escala = Math.max(0.55, escala * 0.86); porMedir = true; } else if (ms < 17.6 && escala < 1) { escala = Math.min(1, escala * 1.08); porMedir = true; } }
  let porMedir = false; addEventListener('resize', () => { porMedir = true; }); medir();   /* al girar el teléfono se mide y se dibuja en el mismo cuadro: nunca se ve en negro */
  const alDia = () => { if (!porMedir) return false; porMedir = false; medir(); return true; };
  return {
    R, U, CAMARAS, montar, desmontar, cuadro, evento, cuadroGrabado, abrirGrabado, moverGrabado, garaje, cuadroGaraje, /* en pausa no se dibuja, salvo que giren el teléfono */ quieto() { if (porMedir && mund && !mund.compila) cuadro(0.0001); }, retrato, medir, fijarEstela, girarGaraje(dx) { vG = limitar(dx * 0.9, -6, 6); giraG += dx * 0.012; },
    fijarClases(V) { for (const v of V) crearClase[v.id] = v.clase; }, fijarCalidad(q) { calidad = q; escala = 1; lujo = fijo ? +fijo : [0, 2, 3][q] ?? 2; luz.soltar(); medir(); }, fijarEstilo(e) { U.uEstilo.value = e; }, tumbo() { const g = mund?.tumbo || 0; if (g) mund.tumbo = 0; return g; }, get camara() { return camara; }, set camara(q) { camara = q; }, get mundo() { return mund; }, get ms() { return ms; }, /* ya bajó la nitidez hasta el fondo y aun así va por debajo de 30 cuadros */ get apurada() { return escala <= 0.55 && ms > 32; }, get lujo() { return lujo; }, foto() { luz.pintar(escena, cam, lujo, astro); return lienzo.toDataURL('image/jpeg', 0.85); }, info: () => R.info.render,
  };
}
