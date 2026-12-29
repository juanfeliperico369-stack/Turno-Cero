/* Turno Cero · src/carrera/luz.js — la luz de taller: lo que le da cuerpo al dibujo sin quitarle la tinta.
   - un mapa de ruido hecho al arrancar: de él salen el relieve (normales) y lo áspero (rugosidad) de muros, asfalto y tierra;
   - la sombra del sol o de la luna, que se talla a gubia como las demás y se ablanda en el borde;
   - el reflejo del mundo en el agua y en el asfalto mojado;
   - la hoja final: lo encendido resplandece, el sol manda rayos por entre la bruma, los rincones se oscurecen, lo que pasa rápido se
     barre (desenfoque de movimiento, sin tocar el carro) y la copia sale etalonada según la hora.
   «lujo» dice cuánto se gasta: 0 nada de esto · 1 relieve y sombra · 2 además reflejo y resplandor · 3 además rincones y sombra fina.
   Si el celular no llega a 30 cuadros, la vista lo baja sola antes de quitar nitidez. */
import { THREE, U } from './comic.js';
import { copia } from './ambiente.js';

/** El mapa: rojo y verde, la inclinación; azul, lo áspero; alfa, la altura. Se repite sin costura. */
export function crearMapa(n = 256) {
  const al = new Float32Array(n * n), az = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
  for (const [paso, peso] of [[64, 0.2], [32, 0.2], [16, 0.2], [8, 0.18], [4, 0.13], [2, 0.09]]) {
    const m = n / paso, t = new Float32Array(m * m); for (let i = 0; i < m * m; i++) t[i] = az(i % m, Math.floor(i / m), paso);
    for (let y = 0; y < n; y++) { const v = y / paso, j = Math.floor(v), q = v - j, fv = q * q * (3 - 2 * q), a = j * m, b = ((j + 1) % m) * m; for (let x = 0; x < n; x++) { const u = x / paso, i = Math.floor(u), k = (i + 1) % m, w = u - i, f = w * w * (3 - 2 * w); al[y * n + x] += peso * ((t[a + i] * (1 - f) + t[a + k] * f) * (1 - fv) + (t[b + i] * (1 - f) + t[b + k] * f) * fv); } }
  }
  const d = new Uint8Array(n * n * 4), p = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, h = al[i], k = i * 4; d[k] = p(0.5 - (al[y * n + (x + 1) % n] - h) * 3.2); d[k + 1] = p(0.5 - (al[((y + 1) % n) * n + x] - h) * 3.2); d[k + 2] = p(0.5 + (al[((x * 3) % n) + ((y * 3) % n) * n] - 0.5) * 1.9); d[k + 3] = p(h); }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const CAPA = 1, v = () => new THREE.Vector3(), PANTALLA = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
export function crearLuz(R) {
  if (!U.uMapa.value) U.uMapa.value = crearMapa();
  const hoja = (f, u) => { const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: PANTALLA, fragmentShader: 'varying vec2 vU; ' + f })), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); return s; }, nadie = new THREE.Camera();
  /* ---- la sombra ---- */
  const solCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900), tapa = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6 }), sesgo = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); solCam.layers.set(CAPA);
  let sol = null, turno = 0; const der = v(), arr = v(), cen = v(), eje = new THREE.Vector3(0, 1, 0);
  function sombra(escena, x, y, z, radio, lado) {
    if (!sol || sol.width !== lado) { sol?.dispose(); sol = new THREE.WebGLRenderTarget(lado, lado, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(lado, lado, THREE.UnsignedIntType) }); U.uSolT.value = sol.depthTexture; }
    const S = U.uSol.value, tx = 2 * radio / lado; der.crossVectors(eje, S).normalize(); arr.crossVectors(S, der); cen.set(x, y, z); const a = cen.dot(der), b = cen.dot(arr); cen.addScaledVector(der, Math.round(a / tx) * tx - a).addScaledVector(arr, Math.round(b / tx) * tx - b);   /* de a un punto entero, para que el borde no tiemble al andar */
    Object.assign(solCam, { left: -radio, right: radio, top: radio, bottom: -radio }); solCam.position.copy(cen).addScaledVector(S, 420); solCam.up.copy(arr); solCam.lookAt(cen); solCam.updateMatrixWorld(); solCam.updateProjectionMatrix();
    U.uSolM.value.multiplyMatrices(sesgo, solCam.projectionMatrix).multiply(solCam.matrixWorldInverse); U.uSolP.value.set(1 / lado, radio);
    escena.overrideMaterial = tapa; R.setRenderTarget(sol); R.clear(); R.render(escena, solCam); R.setRenderTarget(null); escena.overrideMaterial = null;
  }
  /* ---- el reflejo: el mundo visto desde abajo del agua, cortado en su superficie ---- */
  const espejo = new THREE.WebGLRenderTarget(4, 4), espCam = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), corte = new THREE.Vector4(), q4 = new THREE.Vector4(), o = v(), m = v(), up = v(), n = v(), p0 = v(); espCam.layers.set(CAPA); espCam.layers.enable(2);
  function reflejo(escena, cam, x, y, z, nx, ny, nz, w, h) {
    if (espejo.width !== w || espejo.height !== h) espejo.setSize(w, h); n.set(nx, ny, nz).normalize(); p0.set(x, y, z); o.copy(cam.position).sub(p0); if (o.dot(n) < 0.2) return false; const dobla = q => q.addScaledVector(n, -2 * q.dot(n));
    espCam.position.copy(dobla(o)).add(p0); cam.getWorldDirection(m); dobla(m); up.set(0, 1, 0).applyQuaternion(cam.quaternion); espCam.up.copy(dobla(up)); espCam.lookAt(m.add(espCam.position)); espCam.projectionMatrix.copy(cam.projectionMatrix); espCam.updateMatrixWorld();
    U.uEspM.value.copy(sesgo).multiply(espCam.projectionMatrix).multiply(espCam.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, p0).applyMatrix4(espCam.matrixWorldInverse); corte.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = espCam.projectionMatrix, e = P.elements; q4.set((Math.sign(corte.x) + e[8]) / e[0], (Math.sign(corte.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); corte.multiplyScalar(2 / corte.dot(q4)); e[2] = corte.x; e[6] = corte.y; e[10] = corte.z + 1; e[14] = corte.w; espCam.projectionMatrixInverse.copy(P).invert();
    U.uEspT.value = null; U.uEspejo.value = 0; const abre = U.uAbre.value; U.uAbre.value = 0; R.setRenderTarget(espejo); R.clear(); R.render(escena, espCam); R.setRenderTarget(null); U.uAbre.value = abre; U.uEspT.value = espejo.texture; U.uEspejo.value = 1; return true;
  }
  /* ---- la hoja final ---- */
  const op = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, g1 = new THREE.WebGLRenderTarget(4, 4, op), g2 = new THREE.WebGLRenderTarget(4, 4, op); let lam = null;
  const uB = { uH: { value: null }, uP: { value: new THREE.Vector2() } }, uD = { uH: { value: null }, uP: { value: new THREE.Vector2() } }, uF = { uH: { value: null }, uG: { value: null }, uZ: { value: null }, uP: { value: new THREE.Vector2() }, uAstroP: { value: new THREE.Vector3() }, uRayo: { value: new THREE.Color() }, uRin: { value: 0 }, uC: { value: new THREE.Vector2() }, uBrillo: { value: 0.8 } };
  const saca = hoja('uniform sampler2D uH; uniform vec2 uP; vec3 q(vec2 o){ vec4 c=texture2D(uH,vU+o*uP); float l=dot(c.rgb,vec3(.3,.59,.11)); return c.rgb*max(1.-c.a,smoothstep(.9,1.,l)*.45); } void main(){ gl_FragColor=vec4((q(vec2(-1.))+q(vec2(1.,-1.))+q(vec2(-1.,1.))+q(vec2(1.)))*.25,1.); }', uB);
  const ablanda = hoja('uniform sampler2D uH; uniform vec2 uP; void main(){ vec3 c=texture2D(uH,vU).rgb*.227; c+=(texture2D(uH,vU+uP*1.385).rgb+texture2D(uH,vU-uP*1.385).rgb)*.316; c+=(texture2D(uH,vU+uP*3.231).rgb+texture2D(uH,vU-uP*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', uD);
  Object.assign(uF, { uBarre: { value: 0 }, uFuga: { value: new THREE.Vector2(0.5, 0.5) }, uAntes: { value: new THREE.Matrix4() }, uAhora: { value: new THREE.Matrix4() }, uJ: U.uJug, uGs: { value: copia.sombras }, uGl: { value: copia.luces }, uGc: { value: new THREE.Vector2(0.2, 1) }, uDes: U.uDestello, uFino: { value: 0 } });
  const junta = hoja(`uniform sampler2D uH,uG,uZ; uniform vec2 uP,uC,uFuga,uGc; uniform vec3 uAstroP,uRayo,uJ,uGs,uGl; uniform float uRin,uBrillo,uBarre,uDes,uFino; uniform mat4 uAntes,uAhora; float w(vec2 q){ return mix(1./uC.x,1./uC.y,texture2D(uZ,q).x); } float az(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
void main(){ vec3 c=texture2D(uH,vU).rgb; float g0=az(gl_FragCoord.xy);
 /* el barrido: con la profundidad se sabe dónde estaba cada punto en el cuadro anterior; sin ella, hacia el punto de fuga. El carro queda nítido */
 if(uBarre>0.){ vec2 v; if(uFino>.5){ vec4 W=uAhora*vec4(vU*2.-1.,texture2D(uZ,vU).x*2.-1.,1.); W/=W.w; vec4 q=uAntes*vec4(W.xyz,1.); v=(vU-(q.xy/q.w*.5+.5))*uBarre*smoothstep(2.6,5.5,distance(W.xyz,uJ)); float l=length(v); v*=min(1.,.024/max(l,1e-5)); } else { vec2 d=vU-uFuga; v=d*smoothstep(.2,.72,length(d*vec2(uP.y/uP.x,1.)))*uBarre*.075*(d.y>0.?.3:1.); }
  if(dot(v,v)>1e-7){ float n=1.; for(int i=1;i<6;i++){ vec2 q=vU-v*((float(i)-.5+g0*.8)/5.); c+=texture2D(uH,q).rgb; n+=1.; } c/=n; } }
 if(uRin>0.){ float a=w(vU), d=1./a, s=0.; if(d<140.){ float r=clamp(.9/d,.003,.05), g=g0*6.283; for(int i=0;i<8;i++){ float k=(float(i)+.5)/8., t=g+float(i)*2.4; vec2 o=vec2(cos(t)*uP.x/uP.y,sin(t))*r*k; float e=(w(vU+o)+w(vU-o)-2.*a)/a; s+=smoothstep(.004,.03,e)*(1.-smoothstep(.12,.4,e)); } c*=1.-s/8.*.55*smoothstep(140.,70.,d); } }
 vec3 b=texture2D(uG,vU).rgb; if(uAstroP.z>0.){ vec2 d=(uAstroP.xy-vU)*.11; vec2 q=vU; vec3 s=vec3(0.); float f=1.; for(int i=0;i<8;i++){ q+=d; s+=texture2D(uG,q).rgb*f; f*=.86; } c+=s*uRayo*uAstroP.z*(1.-c*.6); }
 b*=uBrillo; c=1.-(1.-min(c,vec3(1.)))*(1.-min(b,vec3(.95)));
 /* la copia: las sombras y las luces tiran al color de la hora, la curva, el color y el borde de la hoja */
 float l=dot(c,vec3(.3,.59,.11)); c*=mix(uGs,uGl,smoothstep(.04,.72,l)); c=mix(c,c*c*(3.-2.*c),uGc.x); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uGc.y); vec2 e=vU-.5; c*=mix(vec3(1.),uGs*.66,smoothstep(.28,.86,length(e*vec2(.92,1.)))*.55); c+=uDes*.12;
 gl_FragColor=vec4(c+(g0-.5)*.012,1.); }`, uF);
  function lamina(w, h, fina, muestras) { if (lam && (lam.width !== w || lam.height !== h || !!lam.depthTexture !== fina || lam.samples !== muestras)) { lam.dispose(); lam = null; } if (!lam) { lam = new THREE.WebGLRenderTarget(w, h, { ...op, depthBuffer: true, samples: muestras, depthTexture: fina ? new THREE.DepthTexture(w, h, THREE.UnsignedIntType) : null }); g1.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); g2.setSize(g1.width, g1.height); } return lam; }
  const pasa = (esc, a) => { R.setRenderTarget(a); R.render(esc, nadie); }, tam = new THREE.Vector2(), sp = v(), vp = new THREE.Matrix4(), vp0 = new THREE.Matrix4(), ojo0 = v();
  /** Dibuja la escena. astro: hacia dónde está el sol o la luna. lujo < 2: directo a la pantalla. */
  function pintar(escena, cam, lujo, astro, dibuja = () => R.render(escena, cam), rincones = true, barre = 0) {
    if (lujo < 2 || ![0, 5, 8].includes(U.uEstilo.value)) { R.setRenderTarget(null); R.clear(); dibuja(); return; }
    R.getDrawingBufferSize(tam); const fina = rincones && lujo > 2, L = lamina(tam.x, tam.y, fina, lujo > 2 ? 4 : 2); R.setRenderTarget(L); R.clear(); dibuja(); const info = { ...R.info.render };
    uB.uH.value = L.texture; uB.uP.value.set(1 / tam.x, 1 / tam.y); pasa(saca, g1); for (let i = 0; i < 2; i++) { uD.uH.value = g1.texture; uD.uP.value.set((1 + i * 1.6) / g1.width, 0); pasa(ablanda, g2); uD.uH.value = g2.texture; uD.uP.value.set(0, (1 + i * 1.6) / g1.height); pasa(ablanda, g1); }
    uF.uH.value = L.texture; uF.uG.value = g1.texture; uF.uZ.value = L.depthTexture; uF.uRin.value = rincones && lujo > 2 ? 1 : 0; uF.uP.value.set(1 / tam.x, 1 / tam.y); uF.uC.value.set(cam.near, cam.far); uF.uRayo.value.copy(U.uLuz.value); uF.uBrillo.value = 0.55 + 0.35 * U.uNoche.value;
    uF.uAstroP.value.set(0, 0, 0); if (astro) { cam.getWorldDirection(sp); const de = sp.dot(astro); if (de > 0.2) { sp.copy(cam.position).addScaledVector(astro, 1000).project(cam); const x = sp.x * 0.5 + 0.5, y = sp.y * 0.5 + 0.5, lejos = Math.max(Math.abs(sp.x), Math.abs(sp.y)); uF.uAstroP.value.set(x, y, Math.max(0, Math.min(1, 1.6 - lejos)) * 0.13); } }
    /* el barrido compara con el cuadro anterior; si la cámara saltó (otra vista, otra noche), ese cuadro no se barre */
    sp.copy(U.uJug.value).project(cam); uF.uFuga.value.set(Math.max(0.2, Math.min(0.8, sp.x * 0.5 + 0.5)), Math.max(0.25, Math.min(0.75, sp.y * 0.5 + 0.5))); vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const salto = ojo0.distanceToSquared(cam.position) > 36; ojo0.copy(cam.position); uF.uFino.value = fina ? 1 : 0; uF.uBarre.value = salto ? 0 : barre * (fina ? 0.4 : 1); uF.uAhora.value.copy(vp).invert(); uF.uAntes.value.copy(vp0); vp0.copy(vp);
    uF.uGc.value.set(copia.contraste, copia.color); pasa(junta, null); Object.assign(R.info.render, info);
  }
  /** Marca lo que hace sombra y se refleja: todo lo sólido, menos los contornos y el suelo. */
  function marcar(raiz, { suelos = [] } = {}) { raiz.traverse(e => { if (!e.isMesh) return; const q = e.material; if (q.side === THREE.BackSide || q.transparent || suelos.includes(q)) return; e.layers.enable(CAPA); }); }
  return { sombra, reflejo, pintar, marcar, CAPA, get turno() { return turno++; }, soltar() { lam?.dispose(); lam = null; } };
}
