/* Turno Cero · src/juego/negocio.js — las ediciones, los anuncios y las compras, detrás de una sola puerta.
   movil: gratis, un anuncio por noche ganada la primera vez, compras y apoyo dentro de la tienda (Google Play y App Store).
   web: la página oficial; todo se puede abrir gratis, con anuncios, donación y descargas.
   pago: Steam y las demás tiendas de computador; todo abierto y sin anuncios. · descarga: el juego gratis para computador.
   Reglas: nunca un anuncio en medio de una carrera, ni por repetir, ni por perder; el producto que falle no cobra ni bloquea. */
import { CONFIG } from './configuracion.js';
import { CATALOGO, PRECIO, PRECIO_TODO, APOYOS, SKU_TODO, skuDe, claveDe } from './catalogo.js';
const EDICIONES = {
  movil: { anuncios: true, compras: true, donar: false, descargas: false, libre: false, todo: false }, web: { anuncios: true, compras: false, donar: true, descargas: true, libre: true, todo: false },
  descarga: { anuncios: true, compras: false, donar: true, descargas: false, libre: true, todo: false }, pago: { anuncios: false, compras: false, donar: false, descargas: false, libre: false, todo: true },
};
const nativo = () => !!globalThis.Capacitor?.isNativePlatform?.();
export function edicion() { const q = globalThis.TC_EDICION || (nativo() ? 'movil' : 'web'), id = EDICIONES[q] ? q : 'web'; return Object.freeze({ id, ...EDICIONES[id] }); }
export const dolares = p => 'US$' + p.toFixed(2);

export function crearNegocio(S, ed, { pintarCasa }) {
  const hayAnuncio = n => ed.anuncios && !S.e.todo && n > 0 && S.faltaAnuncio(n); let listoAds = null, tienda = null, precios = new Map();
  const conTiempo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), ms))]);
  /* AdMob en Android y iOS: primero el permiso (UMP), después el intersticial. Si algo falla, sale el anuncio de la casa. */
  async function prepararAds() {
    const A = globalThis.Capacitor?.Plugins?.AdMob; if (!nativo() || !A) return null;
    return (listoAds ||= (async () => { await A.initialize({ initializeForTesting: CONFIG.admob.prueba, maxAdContentRating: 'ParentalGuidance' }); const c = await A.requestConsentInfo(); if (c.isConsentFormAvailable && c.status === 'REQUIRED') await A.showConsentForm(); const d = await A.requestConsentInfo(); if (d.canRequestAds === false) throw new Error('sin permiso'); return A; })().catch(() => { listoAds = null; return null; }));
  }
  async function anuncio(n) {
    if (!hayAnuncio(n)) return false; S.vioAnuncio(n);
    try { const A = await conTiempo(prepararAds(), 6000); if (A) { const id = globalThis.Capacitor.getPlatform() === 'ios' ? CONFIG.admob.ios : CONFIG.admob.android; await conTiempo(A.prepareInterstitial({ adId: id, isTesting: CONFIG.admob.prueba, npa: true }), 7000); let cierra; const fin = new Promise(r => (cierra = r)), h = await A.addListener('interstitialAdDismissed', cierra), f = await A.addListener('interstitialAdFailedToShow', cierra); await A.showInterstitial(); await conTiempo(fin, 120000).catch(() => {}); h.remove(); f.remove(); return true; } } catch { /* sin red o sin anuncio */ }
    await pintarCasa(n); return true;
  }
  /* las compras: cordova-plugin-purchase (Google Play Billing y StoreKit) */
  const sku2clave = new Map([[SKU_TODO, 'todo'], ...CATALOGO.map(o => [skuDe(o), claveDe(o)])]);
  async function abrirTienda() {
    if (!ed.compras || !globalThis.CdvPurchase) return null; if (tienda) return tienda;
    const { store, ProductType: T, Platform: P } = globalThis.CdvPurchase, plataforma = globalThis.Capacitor.getPlatform() === 'ios' ? P.APPLE_APPSTORE : P.GOOGLE_PLAY;
    store.register([...sku2clave.keys()].map(id => ({ id, type: T.NON_CONSUMABLE, platform: plataforma })).concat(APOYOS.map(a => ({ id: a.id, type: T.CONSUMABLE, platform: plataforma }))));
    store.when().productUpdated(p => { const q = p.getOffer()?.pricingPhases?.[0]?.price; if (q) precios.set(p.id, q); }).approved(t => { for (const p of t.products) { const k = sku2clave.get(p.id); if (k) S.darCompra(k); espera.get(p.id)?.(true); } t.finish(); });
    await store.initialize([plataforma]); return (tienda = store);
  }
  const espera = new Map();
  async function comprar(sku) {
    let s = null; try { s = await conTiempo(abrirTienda(), 9000); } catch { /* sin tienda */ } const o = s?.get(sku)?.getOffer(); if (!o) return 'cerrada';
    const fin = new Promise(r => espera.set(sku, r)), error = await o.order(); if (error) { espera.delete(sku); return 'nada'; } const ok = await conTiempo(fin, 300000).catch(() => false); espera.delete(sku); return ok ? 'ok' : 'nada';
  }
  if (ed.compras) abrirTienda().catch(() => {}); if (ed.anuncios) prepararAds();
  return { ed, hayAnuncio, anuncio, comprar, precioDe: (sku, base) => precios.get(sku) || dolares(base), comprarCosa: o => comprar(skuDe(o)), comprarTodo: () => comprar(SKU_TODO), apoyar: id => comprar(id), PRECIO, PRECIO_TODO, async restaurar() { try { await (await abrirTienda())?.restorePurchases(); return true; } catch { return false; } } };
}
/** La lista de productos para la consola de cada tienda (herramientas/productos-tienda.mjs). */
export const productos = () => [{ sku: SKU_TODO, precio: PRECIO_TODO, consumible: false, clave: 'todo' }, ...APOYOS.map(a => ({ sku: a.id, precio: a.precio, consumible: true, clave: a.id })), ...CATALOGO.map(o => ({ sku: skuDe(o), precio: PRECIO[o.tipo], consumible: false, clave: claveDe(o) }))];
