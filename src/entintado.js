/* Turno Cero · src/entintado.js — el mundo abierto con la misma mano de la campaña: la escena del motor se dibuja aparte y aquí se le
   ponen el contorno de tinta (donde cambia la profundidad), las rayas de plumilla en la sombra, el color de cartel y el cielo. Es una
   sola pasada sobre la pantalla y no toca el motor. */
import * as THREE from '../motor/src/render/three.js';
import { GLSL, U } from './carrera/comic.js';

export function crearEntintado(renderer) {
  const flota = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const lienzo = new THREE.WebGLRenderTarget(2, 2, { type: flota ? THREE.HalfFloatType : THREE.UnsignedByteType, depthTexture: new THREE.DepthTexture(2, 2, THREE.UnsignedIntType), minFilter: THREE.LinearFilter, generateMipmaps: false });
  const u = { ...U, uTrama: { value: 5 }, uPluma: { value: 1 }, uEstilo: { value: 0 }, tCol: { value: lienzo.texture }, tProf: { value: lienzo.depthTexture }, uPaso: { value: new THREE.Vector2() }, uLen: { value: new THREE.Vector2() }, uInv: { value: new THREE.Matrix4() }, uExp: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: GLSL + /* glsl */`varying vec2 vU; uniform sampler2D tCol,tProf; uniform vec2 uPaso,uLen; uniform mat4 uInv; uniform float uExp;
float lej(vec2 p){ float z=texture2D(tProf,p).x*2.-1.; return 2.*uLen.x*uLen.y/(uLen.y+uLen.x-z*(uLen.y-uLen.x)); }
void main(){
  float z=texture2D(tProf,vU).x, d=lej(vU); vec4 a=uInv*vec4(vU*2.-1.,1.,1.), o=uInv*vec4(vU*2.-1.,-1.,1.); vec3 dir=normalize(a.xyz/a.w-o.xyz/o.w), c;
  if(z>=.99999){ /* el cielo: papel, con nubes recortadas */
    float y=dir.y; c=mix(vec3(1.,.86,.62),vec3(.36,.76,.86),smoothstep(-.02,.34,y)); c=mix(c,vec3(.12,.5,.72),smoothstep(.3,.85,y));
    if(y>.03){ vec2 q=dir.xz/(y+.22)*1.7+uT*.006; float n=ruido(q)*.62+ruido(q*2.6)*.38, b=smoothstep(.55,.565,n)*smoothstep(.03,.1,y); c=mix(c,vec3(1.,.975,.92),b); c=mix(c,c*vec3(.72,.78,.9),b*trama(clamp((.7-n)*5.,0.,.8),uTrama*1.4)); c=mix(c,uTinta,(1.-smoothstep(.0,.009,abs(n-.557)))*.8*smoothstep(.03,.1,y)); } }
  else {
    c=texture2D(tCol,vU).rgb*uExp; c=c*(1.+c*.12)/(1.+c*.55); c=pow(clamp(c,0.,1.),vec3(.4545));
    float l=lum(c), e=clamp(l*1.28+.13,0.,1.); vec3 m=max(vec3(0.),mix(vec3(l),c,1.75))/max(l,.05); c=m*e; c=floor(c*9.+.5)/9.*.45+c*.55;
    float osc=clamp((.5-e)*2.1,0.,1.)*smoothstep(260.,40.,d); c=mix(c,mix(c*vec3(.38,.36,.62),uTinta,.25),trama(osc,uTrama)*.85); c=mix(c,vec3(1.,.86,.66),smoothstep(260.,1100.,d)*.5); }
  /* la tinta: la segunda derivada de 1/profundidad marca siluetas y aristas, y no el piso */
  vec2 p=uPaso*(1.+.35*(ruido(gl_FragCoord.xy*.035)-.5)); float i=1./d, h=1./lej(vU+vec2(p.x,0.))+1./lej(vU-vec2(p.x,0.))-2.*i, v=1./lej(vU+vec2(0.,p.y))+1./lej(vU-vec2(0.,p.y))-2.*i;
  float t=smoothstep(.012,.04,(abs(h)+abs(v))/i)*(z>=.99999?1.:smoothstep(620.,150.,d));
  vec3 w=texture2D(tCol,vU+vec2(p.x,0.)).rgb-texture2D(tCol,vU-vec2(p.x,0.)).rgb, x=texture2D(tCol,vU+vec2(0.,p.y)).rgb-texture2D(tCol,vU-vec2(0.,p.y)).rgb; if(z<.99999) t=max(t,smoothstep(.16,.42,(length(w)+length(x))/(lum(texture2D(tCol,vU).rgb)+.12)*.3)*.75*smoothstep(130.,25.,d));
  gl_FragColor=vec4(mix(c,uTinta,t*.94),1.); }` });
  const hoja = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), mat), quieta = new THREE.Camera(), mide = new THREE.Vector2(); hoja.frustumCulled = false;
  return (escena, camara, dt = 0) => {
    renderer.getDrawingBufferSize(mide); if (lienzo.width !== mide.x || lienzo.height !== mide.y) lienzo.setSize(mide.x, mide.y);
    const r = renderer.getPixelRatio(); u.uTrama.value = Math.max(3, 4.2 * r); u.uPaso.value.set(1.15 * r / mide.x, 1.15 * r / mide.y).multiplyScalar(Math.max(1, 1 / r)); u.uLen.value.set(camara.near, camara.far); u.uExp.value = renderer.toneMappingExposure * 1.5; U.uT.value += dt;
    renderer.setRenderTarget(lienzo); renderer.render(escena, camara); renderer.setRenderTarget(null); u.uInv.value.copy(camara.projectionMatrixInverse).premultiply(camara.matrixWorld); renderer.render(hoja, quieta);
  };
}
