/* Turno Cero · src/carrera/comic.js — el dibujo de novela gráfica hecho en la tarjeta, sin imágenes: sombra partida con
   trama de gubia (trazos de grabado, no puntos), contorno de tinta de grosor parejo, y las «tintas» (estilos) que cambian toda la imagen. Todo material
   de la carrera sale de aquí y comparte los mismos uniformes, así un estilo o una hora del día cambia el mundo entero. */
import * as THREE from '../../motor/src/render/three.js';

const C = h => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);   /* los colores se usan tal cual se eligen */
export const color = C;
export const U = {
  uSol: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() }, uLuz: { value: C('#fff1d6') }, uSombra: { value: C('#3b3f77') }, uFuerza: { value: 0.62 },
  uNiebla: { value: C('#2a2350') }, uLejos: { value: 420 }, uTinta: { value: C('#120f1a') }, uEstilo: { value: 0 }, uTrama: { value: 5 }, uT: { value: 0 }, uNoche: { value: 1 }, uPulso: { value: 0 }, uAcento: { value: C('#ff6a3d') }, uMojado: { value: 0 },
  uJug: { value: new THREE.Vector3(0, -999, 0) }, uAbre: { value: 0 },
  /* lo de luz.js: cuánto detalle, el mapa de relieve, la sombra del sol, el espejo y la bruma (cuánta, y a qué altura está el piso) */
  uLujo: { value: 0 }, uMapa: { value: null }, uSolT: { value: null }, uSolM: { value: new THREE.Matrix4() }, uSolP: { value: new THREE.Vector2(0, 0) }, uEspT: { value: null }, uEspM: { value: new THREE.Matrix4() }, uEspejo: { value: 0 }, uBruma: { value: new THREE.Vector2(0, 0) },
  /* la panorámica del cielo (cielo.js), las luces del carro (dónde, cuánto y para dónde) y el relámpago */
  uCieloT: { value: null }, uFaro: { value: new THREE.Vector4(0, 0, 0, 0) }, uFaroD: { value: new THREE.Vector3(0, 0, 1) }, uDestello: { value: 0 },
};

/* lo común de los fragmentos: la trama, la sombra partida, la niebla y las tintas */
export const GLSL = /* glsl */`
uniform vec3 uSol,uLuz,uSombra,uNiebla,uTinta,uAcento; uniform float uFuerza,uLejos,uTrama,uT,uNoche,uPulso,uMojado; uniform int uEstilo; uniform vec3 uJug; uniform float uAbre;
uniform float uLujo,uEspejo; uniform sampler2D uMapa,uSolT,uEspT; uniform mat4 uSolM,uEspM; uniform vec2 uSolP,uBruma; uniform sampler2D uCieloT; uniform vec4 uFaro; uniform vec3 uFaroD; uniform float uDestello;
vec3 gW=vec3(0.); float gHay=0.,gLata=0.,gAsp=.3,gMetal=0.;   /* dónde está el punto en el mundo: lo dice cada dibujo al empezar */
void aqui(vec3 w){ gW=w; gHay=1.; }
float azar2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
/* lo que se mete entre la cámara y el jugador se abre en puntos */
void tapa(vec3 w){ aqui(w); if(uAbre<=0.) return; vec3 a=uJug-cameraPosition; float l=length(a); a/=l; float t=dot(w-cameraPosition,a); if(t<0.||t>l-3.) return; if(uAbre>8.&&t<l*.62&&w.y>uJug.y+1.) discard; float r=length(w-cameraPosition-a*t); if(r<uAbre){ float q=smoothstep(uAbre*.35,uAbre,r); if(length(fract(gl_FragCoord.xy/uTrama)-.5)>q*.75) discard; } }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar2(i),azar2(i+vec2(1,0)),f.x),mix(azar2(i+vec2(0,1)),azar2(i+vec2(1,1)),f.x),f.y); }
/* la sombra se talla: golpes de gubia inclinados, que engordan y se afilan a lo largo como en un grabado en linóleo */
float trama(float osc,float tam){ vec2 q=mat2(.79,.61,-.61,.79)*gl_FragCoord.xy/tam; q.y=q.y*.86+sin(q.x*.17)*.3; float f=floor(q.y), d=abs(fract(q.y)-.5)*2., u=q.x*.15+azar2(vec2(f,3.))*9.; float g=.62+.62*abs(fract(u)*2.-1.); return smoothstep(d-.16,d+.16,(osc-.1)*1.12*g+step(1.,osc)*.4)*step(.1,osc); }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
/* los tonos de cine (la curva ACES): lo claro se dobla en vez de quemarse y lo oscuro se asienta */
vec3 cine(vec3 c){ vec3 x=c*c*.52; x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14); return mix(c,sqrt(max(x,vec3(0.)))*1.262,.62); }
vec3 tinta(vec3 c){ c=cine(c);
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
/* el mapa de ruido, puesto sobre la cara que mire más de frente */
vec4 mapa(vec3 n,float e){ vec3 a=abs(n); return texture2D(uMapa,(a.y>.6?gW.xz:a.x>a.z?gW.zy:gW.xy)*e); }
vec3 relieve(vec3 n,vec4 m,float f){ vec2 q=(m.xy*2.-1.)*f; vec3 a=abs(n); return normalize(n+(a.y>.6?vec3(q.x,0.,q.y):a.x>a.z?vec3(0.,q.y,q.x):vec3(q.x,q.y,0.))); }
/* la sombra del sol: de tres a cinco miradas alrededor; entre más regadas, más blando el borde */
float solea(vec3 n){ if(uLujo<.5||gHay<.5||uSolP.y<=0.) return 1.; vec3 q=(uSolM*vec4(gW+n*uSolP.y*uSolP.x*3.2,1.)).xyz; vec2 b=abs(q.xy-.5); float bo=max(b.x,b.y); if(bo>.495||q.z>1.) return 1.; float g=azar2(floor(gl_FragCoord.xy))*6.283, s=step(q.z,texture2D(uSolT,q.xy).x), n1=3.; vec2 o=vec2(cos(g),sin(g))*uSolP.x*1.9; s+=step(q.z,texture2D(uSolT,q.xy+o).x)+step(q.z,texture2D(uSolT,q.xy-o).x); if(uLujo>1.5){ o=vec2(-o.y,o.x); s+=step(q.z,texture2D(uSolT,q.xy+o).x)+step(q.z,texture2D(uSolT,q.xy-o).x); n1=5.; } return mix(s/n1,1.,smoothstep(.4,.495,bo)); }
/* el cielo de verdad como luz: se lee la panorámica en esa dirección, más borrosa mientras más áspero */
vec2 enCielo(vec3 d){ return vec2(atan(d.x,-d.z)*.1591549+.5,sqrt(clamp(d.y,0.,1.))); }
vec3 entorno(vec3 d,float asp){ vec3 c=textureLod(uCieloT,enCielo(d),1.+asp*6.).rgb; c*=c*4.; return mix(mix(uNiebla,uSombra,.6)*.5,c,smoothstep(-.16,.05,d.y)); }
/* las luces del carro: un cono tibio sobre lo que tiene al frente */
float faro(vec3 w){ if(uFaro.w<=0.) return 0.; vec3 L=w-uFaro.xyz; float d=length(L); return uFaro.w*smoothstep(.87,.985,dot(L/max(d,.01),uFaroD))*exp(-d*.026)*smoothstep(.5,4.,d); }
/* el brillo según lo áspero, la luz de borde y la hoja que deja pasar el sol */
vec3 cuerpo(vec3 c,vec3 base,vec3 n,float asp,float so){ if(gHay<.5) return c; c+=base*vec3(1.,.9,.72)*faro(gW)*1.25*(.35+.65*max(0.,-dot(n,uFaroD)+n.y)); if(uLujo<.5) return c; vec3 V=cameraPosition-gW; float d=length(V); V/=d; float nv=max(dot(n,V),0.), ce=smoothstep(130.,24.,d);
  if(ce>0.){   /* de lejos no se nota: no se calcula */
  /* el lóbulo del astro (GGX), que crece de refilón (Fresnel), y el cielo reflejado según lo áspero y lo metálico */
  vec3 H=normalize(V+uSol); float a=max(asp*asp,.02), nh=max(dot(n,H),0.), q=nh*nh*(a*a-1.)+1., D=min(a*a/(3.1416*q*q),9.), f0=mix(.04,.75,gMetal), F=f0+max(1.-asp-f0,0.)*pow(1.-nv,5.);
  c+=mix(uLuz,uLuz*base*1.4,gMetal)*D*F*max(dot(n,uSol),0.)*so*ce*(1.-uNoche*.45); float um=uLujo<1.5?.1:.05, re=max(clamp(F*(1.-asp*.82)+gMetal*.62,0.,.92)*ce-um,0.)*(1.+um); if(re>0.) c=mix(c,entorno(reflect(-V,n),asp)*mix(vec3(1.),base*1.35+.08,gMetal),re);   /* lo mate no refleja: no se busca */
  c+=mix(uNiebla,uLuz,.5)*pow(1.-nv,3.)*step(abs(n.y),.8)*(.08+.15*so)*ce*(1.-gLata*.6);
  float gr=base.g/max(base.r,.01), bg=base.b/max(base.g,.01); if(gr>.56&&gr<.71&&bg>.64&&bg<.78&&base.r>.4){ float nl=dot(n,uSol); c+=base*vec3(.62,.2,.1)*smoothstep(-.6,.1,nl)*smoothstep(.75,.05,nl)*(.5+.5*so); } }
  /* lo que deja pasar la luz: la hoja se prende a contraluz, y en la piel el rojo se corre más allá del borde de la sombra */
  float hoja=smoothstep(.0,.09,base.g-max(base.r*1.06,base.b*1.04)); if(hoja>0.) c+=base*vec3(1.25,1.2,.35)*hoja*uLuz*pow(max(dot(-V,uSol),0.),2.)*(.35+.5*so)*(1.-uNoche*.6);
  return c; }
vec3 iluminar(vec3 base,vec3 n,float extra){
  float asp=.7, so=1.; if(uLujo>.5&&gHay>.5){ float d=distance(gW,cameraPosition); float ce=smoothstep(70.,14.,d)*(1.-gLata); so=solea(n); if(ce>0.){ vec4 m=mapa(n,.21); asp=mix(.7,m.b*.7+.3,ce); base*=1.+(m.a-.5)*.3*ce; n=relieve(n,m,.34*ce); } asp=mix(asp,gAsp,gLata); }
  float l=dot(n,uSol)*.5+.5+extra; float osc=clamp((.66-l)*2.4,0.,1.2); osc=max(osc,(1.-so)*.74);
  vec3 cla=base*uLuz*(1.+uDestello*.8), som=mix(base*uSombra*1.55,uSombra*lum(base),.28);
  return cuerpo(mix(cla,som,trama(osc,uTrama)*uFuerza+step(1.,osc)*(1.-uFuerza)*.6),base,n,asp,so);
}
/* el piso: la sombra pareja, con la gubia apenas insinuada, para que la vista se quede en la pista */
vec3 iluminarPiso(vec3 base,vec3 n,float extra){
  float asp=.75, so=1.; if(uLujo>.5&&gHay>.5){ float d=distance(gW,cameraPosition), ce=smoothstep(60.,8.,d); so=solea(n); if(ce>0.){ vec4 m=mapa(n,.33); asp=mix(.86,m.b*.3+.62,ce); base*=1.+((m.a-.5)*.34+(d<22.?(mapa(n,1.7).a-.5)*.3*smoothstep(22.,5.,d):0.))*ce; n=relieve(n,m,.26*ce); } else asp=.86; }
  float l=dot(n,uSol)*.5+.5+extra; float osc=clamp((.66-l)*2.4,0.,1.2); osc=max(osc,(1.-so)*.86); vec3 sp=mix(uSombra,vec3(lum(uSombra)),.42), cla=base*uLuz*(1.+uDestello*.8), som=mix(base*sp*1.6,sp*lum(base),.28);   /* la sombra del piso, menos morada que la de las paredes: el asfalto es gris */
  return cuerpo(mix(cla,som,min(1.,osc)*uFuerza*mix(.62,1.,trama(osc,uTrama*1.6)*.45)+step(1.,osc)*(1.-uFuerza)*.6),base,n,asp,so);
}
/* el aire: la distancia, y la bruma que se echa en lo bajo, se mueve despacio y se prende mirando al sol */
vec3 aire(vec3 c,float d){ if(gHay>.5&&uBruma.x>0.&&d>14.){ vec3 V=(gW-cameraPosition)/max(d,1.); float h=exp(-max(gW.y-uBruma.y,0.)*.075), q=ruido(gW.xz*.012+vec2(uT*.05,uT*.02)); float b=uBruma.x*h*(.45+q)*(1.-exp(-max(d-14.,0.)*.0085)); c=mix(c,mix(uNiebla,uLuz,.12+.5*pow(max(dot(normalize(V),uSol),0.),5.)),min(b,.62)); }
  /* el chorro de las luces dentro de la bruma: tres miradas a lo largo del rayo */
  if(gHay>.5&&uFaro.w>0.&&uLujo>1.5){ float f=0., g=azar2(floor(gl_FragCoord.xy)); vec3 V=gW-cameraPosition; float l=length(V), t=min(l,46.); V/=max(l,.01); for(int i=0;i<3;i++) f+=faro(cameraPosition+V*t*(float(i)+g)/3.); c+=vec3(1.,.84,.58)*f*(.05+uBruma.x*.2+uMojado*.1); }
  float k=smoothstep(uLejos*.28,uLejos,d); return mix(c,uNiebla,k*k*.96); }
/* lo que se ve reflejado en un piso o en el agua, corrido por sus ondas */
vec3 espejo(vec2 onda,vec3 si){ if(uEspejo<.5) return si; vec4 q=uEspM*vec4(gW,1.); vec2 p=q.xy/q.w+onda; vec2 b=smoothstep(vec2(.5),vec2(.44),abs(p-.5)); vec4 r=texture2D(uEspT,p); return mix(si,r.rgb,b.x*b.y); }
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
  fragmentShader: extra.frag || GLSL + `varying vec3 vC,vN,vW; varying float vD; void main(){ tapa(vW); vec3 c=iluminar(vC,normalize(vN),0.); gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });

/* el suelo y la calle: más plano, con rayitas de tinta y charcos cuando llueve */
export const materialSuelo = () => material({ side: THREE.DoubleSide, frag: GLSL + `varying vec3 vC,vN,vW; varying float vD;
void main(){ tapa(vW); float cerca=smoothstep(130.,20.,vD); float r=ruido(vW.xz*vec2(.9,.35)); vec3 b=vC*(1.+(ruido(vW.xz*.11)-.5)*.16); b=mix(b,b*.72,step(.83,r)*cerca*.8);
 vec3 n=normalize(vN); if(n.y<0.) n=-n; vec3 c=iluminarPiso(b,n,.16);
 if(uMojado>0.){ float ch=smoothstep(.52,.6,ruido(vW.xz*vec2(.16,.1)))*step(.9,n.y); vec3 V=normalize(cameraPosition-vW); vec2 on=(mapa(vec3(0.,1.,0.),.2).xy-.5); c=mix(c,espejo(on*.03,entorno(reflect(-V,normalize(vec3(on.x*.12,1.,on.y*.12))),.15)),ch*(.35+.5*pow(1.-max(V.y,0.),3.))*uMojado); }
 gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });

/* el agua: ondas del mismo mapa en dos corrientes, el mundo reflejado más fuerte de refilón, y la red de luz (cáusticas) en lo bajo */
export const materialAgua = () => material({ side: THREE.DoubleSide, frag: GLSL + `varying vec3 vC,vN,vW; varying float vD;
float red(vec2 p){ float t=uT*.55; vec2 i=p; float c=1.; for(int n=1;n<4;n++){ float f=t*(1.-.9/float(n)); i=p+vec2(cos(f-i.x)+sin(f+i.y),sin(f-i.y)+cos(f+i.x)); c+=1./length(vec2(p.x/(sin(i.x+f)/.006),p.y/(cos(i.y+f)/.006))); } return pow(abs(1.2-pow(c/3.,1.4)),7.); }
void main(){ tapa(vW); vec3 V=normalize(cameraPosition-vW); vec2 o=vec2(0.); float al=.5; if(uLujo>.5){ vec4 a=texture2D(uMapa,vW.xz*.045+vec2(uT*.018,uT*.03)), b=texture2D(uMapa,vW.xz*.11-vec2(uT*.03,uT*.012)); o=(a.xy+b.xy-1.); al=(a.a+b.a)*.5; }
 vec3 n=normalize(vec3(o.x*.55,1.,o.y*.55)); float fr=pow(1.-max(dot(n,V),0.),3.); vec3 c=mix(vC*uLuz,vC*uSombra*1.5,.3*uFuerza+.25*step(.53,al)); vec3 ci=uLujo>.5?entorno(reflect(-V,n),.12):mix(uNiebla,uLuz,.2);
 if(uLujo>.5) c+=vec3(.75,.95,.85)*uLuz*min(red(mod(vW.xz*.42,6.283)-250.),1.)*.34*smoothstep(190.,30.,vD)*(1.-uNoche*.55); c=mix(c,espejo(o*.05,ci),clamp(.16+fr*.8,0.,.82)); c+=uLuz*step(.985,pow(max(dot(reflect(-V,n),uSol),0.),6.))*.7; c=mix(c,vec3(.95),step(.665,al)*smoothstep(160.,50.,vD)*.6);
 gl_FragColor=vec4(tinta(aire(c,vD)),1.); }` });

/* los edificios: la caja trae su medida en la escala y aquí se le dibuja la fachada. Los tipos son los de Medellín, tomados de
   contenido/run-city/tipologias-medellin.json (Run City): 0 ladrillo de ladera · 1 torre de ladrillo con balcones · 2 roca ·
   3 casa pintada · 4 comercio del Centro · 5 torre blanca de balcones de vidrio · 6 oficinas de vidrio · 7 apartamentos de
   ladrillo · 8 bodega de zinc · 9 casona de teja · 10 culata con mural */
export const materialEdificio = () => material({ vert: `
attribute vec3 color; attribute float aTipo,aBase; varying vec3 vC,vN,vW,vL,vE,vNL; varying float vD,vT,vS0,vB;
void main(){ vC=instanceColor; vB=aBase; vec3 e=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vL=position*e; vE=e; vNL=normal; vT=aTipo; vS0=floor(fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.219)*251.);
 vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/e)); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`,
frag: GLSL + `varying vec3 vC,vN,vW,vL,vE,vNL; varying float vD,vT,vS0,vB;
float caja(vec2 f,vec4 r){ vec2 m=abs(f-r.xy)/r.zw; return max(m.x,m.y); }
void main(){ tapa(vW); float vS=floor(vS0+.5)/251.; /* la seña de cada edificio, redonda: interpolada se le colaba un grano a los avisos */ vec3 b=vC; float luzV=0.; vec3 n=normalize(vN); int T=int(vT+.5); float cerca=smoothstep(280.,90.,vD), fino=smoothstep(75.,18.,vD);
 vec3 blanco=vec3(.93,.9,.84), calida=mix(vec3(1.,.84,.5),vec3(1.,.66,.38),step(.75,fract(vS*31.))), oscuro=uSombra*.55;
 if(vNL.y>.5){ vec2 q=abs(vL.xz)-vE.xz*.5; float bo=-max(q.x,q.y); vec3 t=T==9?vec3(.71,.33,.17):T==8?vec3(.72,.74,.75):T==2?vC:vec3(.56,.54,.52);
  if(T==8||T==0&&vS>.55){ t=mix(vec3(.72,.74,.75),vec3(.62,.42,.3),step(.72,ruido(vL.xz*.7+vS*9.))*.7); t*=.86+.14*step(.5,fract(vL.x*2.2)); }
  else if(T!=2&&T!=9){ t*=.94+.1*ruido(vL.xz*.9); t=mix(t,t*.7,step(abs(fract(vL.x*.31+vS)-.5),.012)*fino); }
  if(T!=2){ t=mix(t,vC*1.05,step(bo,.34)); t=mix(t,uTinta,step(abs(bo-.36),.07)*cerca); } b=t; }
 else if(abs(vNL.y)<.5){ bool x=abs(vNL.x)>.5; float an=x?vE.z:vE.x, u=(x?vL.z:vL.x)+an*.5, y=vL.y+.0, al=vE.y-vB; float frente=x?0.:1.;
  if(T==2){ float q=ruido(vec2(u*.16+vS*40.,y*.42+sin(u*.2)*.8)); b=mix(b,b*.78,step(.55,q)); b=mix(b,uTinta,step(abs(q-.55),.012)*cerca); }
  else {
   float yb=vL.y+vE.y*.5-vB; float piso=T==1||T==5||T==6?3.:2.8; float np=floor(al/piso); float yy=yb/piso; float idp=floor(yy), fy=fract(yy); float vano=T==6?1.5:T==1||T==5?3.4:T==7?3.1:T==4?2.4:2.6; float nx=max(1.,floor(an/vano)); float ux=u/an*nx, idx=floor(ux), fx=fract(ux);
   float s=azar2(vec2(idx,idp)+floor(vS*97.)), arribaQ=step(idp,np-1.); float prende=step(1.-.5*uNoche,s); float v=0., marco=0.; vec3 vid=mix(oscuro+b*.12,calida,prende); vid=mix(vid,vid+vec3(.16,.2,.24),(1.-prende)*step(.5,fract(fx*1.2+fy*.9))*.6);
   float lad=step(.88,fract(yb*3.4))+step(.94,fract(u*1.9+floor(yb*3.4)*.5));
   if(T==0||T==1||T==7) b=mix(b,b*.72,min(1.,lad)*fino*.75);
   if(T==0){ /* ladrillo a la vista: la estructura de concreto se ve, rejas y una pared a medio pintar */
     float est=max(step(.9,fy),step(.94,abs(fract(u/an*max(1.,floor(an/3.4)))-.5)*2.)); b=mix(b,vec3(.62,.6,.57),est); if(idp<1.&&vS>.4) b=mix(b,mix(vec3(.93,.77,.42),vec3(.35,.65,.62),step(.7,vS)),step(fy,.88)*(1.-step(.94,fy))); 
     float d=caja(vec2(fx,fy),vec4(.5,.5,.21,.22)); float hay=step(.22,azar2(vec2(idx,idp)*1.7+vS*9.)); if(idp<.5&&fract(s*5.)>.5&&frente>.5){ d=caja(vec2(fx,fy),vec4(.5,.38,.2,.38)); vid=mix(vec3(.45,.24,.16),vec3(.2,.42,.45),step(.5,fract(s*9.))); hay=1.; prende=0.; }
     v=step(d,1.)*hay; marco=step(d,1.2)*hay; vid=mix(vid,vec3(.86,.84,.8),step(.72,fract(fx*17.))*fino*step(prende,.5)); }
   else if(T==3){ /* casa pintada: zócalo, franja y ventana con marco de otro color */
     vec3 otro=.55+.45*cos(6.283*(vS+vec3(0.,.33,.6))); b=mix(b,otro,step(yb,.8)+step(.93,fy)); float d=caja(vec2(fx,fy),vec4(.5,.52,.2,.24)); float hay=step(.12,azar2(vec2(idx,idp)*2.3+vS*5.)); if(idp<.5&&mod(idx,2.)<.5&&frente>.5){ d=caja(vec2(fx,fy),vec4(.5,.38,.18,.38)); vid=otro*.6; hay=1.; prende=0.; } v=step(d,1.)*hay; float mb=step(d,1.34)*hay; b=mix(b,blanco,mb); marco=step(d,1.12)*hay; 
     if(idp>.5&&mod(idx+floor(vS*7.),3.)<.5){ float ba=step(fy,.3)*step(.05,fx)*step(fx,.95); b=mix(b,mix(blanco,uTinta,step(.6,fract(fx*11.))),ba*.9); v*=1.-ba; marco*=1.-ba; } }
   else if(T==1||T==5){ /* torre: losas blancas corridas, balcones hundidos con baranda y una franja ciega de ladrillo */
     float ciega=step(mod(idx+floor(vS*5.),3.),.5); vec3 muro=b; if(ciega>.5){ float d=caja(vec2(fx,fy),vec4(.5,.55,.13,.25)); v=step(d,1.); marco=step(d,1.25); }
     else { float hue=step(.06,fx)*step(fx,.94)*step(.1,fy)*step(fy,.86); float pu=step(.42,abs(fx-.5)*1.05); vid=mix(vid,vid*.75,step(abs(fx-.5),.012)); v=hue; float bar=step(fy,.42)*hue; vec3 bc=T==5?mix(vec3(.62,.82,.84),blanco,step(.36,fy)):mix(vid,mix(blanco,uTinta,.75),step(.5,fract(fx*13.))+step(.36,fy)); vid=mix(vid,bc,bar*(T==5?.72:.8)); vid=mix(vid,vec3(.24,.5,.27),bar*step(.62,azar2(vec2(idx,idp)+vS))*step(ruido(vec2(u*3.,yb*4.)),.55)); marco=hue; prende*=1.-bar*.6; }
     b=mix(muro,blanco,step(.88,fy)); b=mix(b,uTinta,step(abs(fy-.875),.012)*cerca); if(yb<3.6){ float g=step(.08,fx)*step(fx,.92)*step(yb,3.); v=g; vid=mix(vec3(.3,.34,.38),calida,uNoche*.85*step(.3,s)); prende=uNoche; marco=g; } if(yy>np-.35){ v=0.; marco=0.; b=blanco*.94; } }
   else if(T==6){ /* muro cortina: paños de vidrio con el cielo reflejado y pisos encendidos */
     vec3 cie=mix(uNiebla*1.25,uSombra*1.3,smoothstep(.0,1.,yb/al)); float r=step(.62,ruido(vec2(u*.12+yb*.09+cameraPosition.x*.004,yb*.05+vS*8.))); vid=mix(vC*.75+cie*.35,cie*1.25,r*.7); float of=step(1.-.42*uNoche,azar2(vec2(floor(idx/3.),idp)+vS*7.)); vid=mix(vid,calida*mix(.8,1.05,step(.75,fy)),of); prende=of; v=step(.07,fx)*step(fx,.94)*step(.07,fy); b=mix(vC*.45,blanco*.8,.25); marco=0.; if(yb<4.2){ vid=mix(vec3(.4,.44,.46),calida,uNoche); prende=uNoche; } float canto=step(an*.5-.22,abs(u-an*.5)); if(vS>.6){ b=mix(b,uAcento,canto); v*=1.-canto; luzV=max(luzV,canto); } }
   else if(T==7){ /* apartamentos: ventana corrida, columna de balcones y garajes abajo */
     float ba=step(abs(idx-floor(nx*.5)),.5); float d=ba>.5?caja(vec2(fx,fy),vec4(.5,.52,.44,.38)):caja(vec2(fx,fy),vec4(.5,.56,.36,.2)); v=step(d,1.); marco=step(d,1.12); b=mix(b,blanco,step(.92,fy)+step(abs(fy-.3),.02)*(1.-ba)); if(ba>.5){ float bar=step(fy,.4)*step(.14,fy); vid=mix(vid,blanco,bar*step(.35,fract(fx*9.))); prende*=1.-bar; } if(idp<.5&&frente>.5){ d=caja(vec2(fx,fy),vec4(.5,.42,.42,.42)); v=step(d,1.); marco=v; vid=mix(vec3(.5,.52,.55),vec3(.34,.36,.4),step(.5,fract(yb*3.5))); prende=0.; } }
   else if(T==4){ /* comercio: vitrinas y cortinas metálicas abajo, avisos, y pisos de ventanas repetidas */
     float d=caja(vec2(fx,fy),vec4(.5,.52,.32,.27)); v=step(d,1.); marco=step(d,1.15); b=mix(b,b*.84,step(.93,fy)); vec3 av=.52+.32*cos(6.283*(azar2(vec2(idx,3.)+vS*13.)+vec3(0.,.33,.67))); if(idp<.5){ float ab=step(.45,azar2(vec2(idx,8.)+vS)); v=step(.05,fx)*step(fx,.95)*step(fy,.74); marco=v; vid=mix(mix(vec3(.6,.62,.64),vec3(.44,.46,.5),step(.5,fract(yb*4.))),mix(vec3(.42,.34,.3),calida,max(.25,uNoche)),ab); prende=ab*uNoche; float al2=step(.76,fy); b=mix(b,av,al2); luzV=max(luzV,al2*uNoche*.8); float te=step(.0,fy)*step(.0,1.); } else if(idp<1.5&&frente>.5&&vS>.5){ float g=step(abs(fy-.5),.3)*step(.1,u/an)*step(u/an,.9); b=mix(b,av,g); v*=1.-g; marco*=1.-g; luzV=max(luzV,g*uNoche*.7); } }
   else if(T==8){ float d=caja(vec2(u/an,yb/al),vec4(.5,.36,.26,.36)); b*=.88+.12*step(.5,fract(u*2.4)); v=step(d,1.); marco=step(d,1.06); vid=mix(vec3(.42,.5,.56),vec3(.34,.4,.46),step(.5,fract(yb*2.6))); prende=0.; }
   else if(T==9){ float d=caja(vec2(fx,fy),vec4(.5,.44,.2,.38)); float h=step(d,1.); b=mix(b,blanco,step(d,1.3)); b=mix(b,vec3(.35,.5,.45),step(yb,.7)); v=h; marco=step(d,1.12); vid=mix(mix(vec3(.2,.42,.38),vec3(.5,.26,.16),step(.5,vS)),calida,prende*step(.18,abs(fx-.5)*2.6)); vid=mix(vid,uTinta,step(abs(fx-.5),.02)); }
   else { /* culata con mural: manchas grandes de color, propias */
     vec2 q=vec2(u/an,yb/al); vec3 m1=.56+.3*cos(6.283*(vS+vec3(.0,.28,.5))), m2=.5+.3*cos(6.283*(vS+.45+vec3(.05,.3,.55))); b=mix(m1,m2,step(.5,ruido(q*3.+vS*20.))); float a2=length(q-vec2(.5,.46)); b=mix(b,blanco,step(a2,.27)); b=mix(b,m2*.6,step(length((q-vec2(.5,.5))*vec2(1.,.7)),.16)); b=mix(b,uTinta,step(abs(a2-.27),.012)+step(abs(ruido(q*3.+vS*20.)-.5),.012)); b=mix(b,m1*.5,step(.0,sin(q.y*30.+q.x*9.))*step(.31,a2)*.25); }
   if(T!=10&&T!=6){ float arr=step(yy,np-.02); v*=arr; marco*=arr; } b=mix(b,uTinta,marco*(1.-v)*cerca*.9); b=mix(b,vid,v); luzV=max(luzV,v*prende); b=mix(b,b*.7,step(al-.16,yb)*cerca);
   /* de lejos la fachada se junta en un solo tono, para que no titile */ float gris=smoothstep(.8,2.1,fwidth(vL.y)+fwidth(u)*.5); b=mix(b,mix(vC,mix(oscuro+vC*.2,calida,uNoche*.55),.34),gris); luzV*=1.-gris*.75;
   /* el cimiento: muro de contención con sus desagües */ if(yb<0.){ float hi=floor(yb/.9); b=vec3(.6,.57,.53)*(.86+.16*azar2(vec2(floor(u/1.4+mod(hi,2.)*.5),hi)+vS)); b=mix(b,uTinta,step(.93,fract(yb/.9))*fino*.5); b=mix(b,b*.5,step(length(vec2(fract(u/2.8)-.5,(fract(yb/1.8)-.5)*.65)),.035)*cerca); luzV=0.; }
  } }
 /* los rincones: contra el piso y debajo de la cornisa llega menos luz */ if(abs(vNL.y)<.5&&T!=2){ float yb=vL.y+vE.y*.5-vB; b*=1.-(.42*exp(-max(yb,0.)*1.1)+.2*smoothstep(.9,0.,vE.y-vB-yb))*(1.-min(1.,luzV)*.7); }
 float en=min(1.,luzV)*uNoche; vec3 c=mix(iluminar(b,n,0.),b*1.06,en*.94); gl_FragColor=vec4(tinta(aire(c,vD)),1.-en*.62*smoothstep(420.,60.,vD)); }` });

/* el contorno: la misma forma, volteada y engordada lo que haga falta para que la línea mida siempre igual */
export const contorno = (grueso = 1) => new THREE.ShaderMaterial({ uniforms: { ...U, uGrueso: { value: grueso } }, side: THREE.BackSide,
  vertexShader: `attribute vec3 aSuave; uniform float uGrueso; varying float vD; varying vec3 vW;
void main(){ mat4 m=modelMatrix;
#ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix;
#endif
  vec3 e=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)); vec4 w=m*vec4(position,1.); vec3 n=normalize(mat3(m)*(aSuave/e)); float d=max(1.,-(viewMatrix*w).z); w.xyz+=n*(.012+.0021*d*uGrueso)*step(.0001,e.x); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`,
  fragmentShader: GLSL + `varying float vD; varying vec3 vW; void main(){ tapa(vW); gl_FragColor=vec4(tinta(aire(uTinta,vD*1.15)),1.); }` });

/* los materiales de una carrera no se botan al salir, sino cuando la siguiente ya está lista: así la tarjeta no vuelve a preparar los mismos programas */
const viejos = []; export const jubilar = m => { viejos.push(m); }, barrer = () => { for (const m of viejos.splice(0)) m.dispose(); };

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
  loft(S, col, zona = 1, vidrio = null) {   /* guarda el vidrio de atrás: ahí va la frase del carro */
    col = typeof col === 'string' ? C(col) : col;
    const an = S.map(([z, w, y0, y1, wt = w * 0.86]) => { const h = y1 - y0; return [[-w * 0.9, y0, z], [-w, y0 + h * 0.3, z], [-w, y0 + h * 0.62, z], [-wt, y1, z], [wt, y1, z], [w, y0 + h * 0.62, z], [w, y0 + h * 0.3, z], [w * 0.9, y0, z]]; });
    for (let i = 0; i + 1 < an.length; i++) for (let k = 0; k < 8; k++) { const q = (k + 1) % 8, A = an[i], B = an[i + 1]; const v = vidrio && vidrio(i, k); if (v && k === 3 && !i) this.luneta = [A[4], A[3], B[3], B[4]]; this.cuad(A[k], B[k], B[q], A[q], v ? C('#1b2740') : col, v ? 4 : zona); }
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
