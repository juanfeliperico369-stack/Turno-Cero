/* Turno Cero · corre la noche 100 entera con el teclado y sigue la historia hasta la última pantalla, gane o pierda (con dos
   intentos ya perdidos, perder ofrece saltarla). Tarda lo que dure la carrera. Uso: node herramientas/humo-final.mjs [capturas] */
import { join } from 'node:path';
import { abrir } from './servir.mjs';
const { p, errores, url, cierra } = await abrir({ width: 412, height: 860 }), est = () => p.evaluate(() => window.TURNO_CERO.estado()), visto = { prologo: 1 }; for (let i = 0; i < 10; i++) visto['t' + i] = 1;
await p.addInitScript(visto => localStorage.getItem('turnocero.carrera.v1') || localStorage.setItem('turnocero.carrera.v1', JSON.stringify({ v: 1, paso: 100, visto, fallos: { 100: 2 }, ajustes: { calidad: 0, idioma: 'es', ayuda: 2 } })), visto);
let mal = '', e; try {
  await p.goto(url); await p.waitForFunction(() => window.TURNO_CERO?.estado().pantalla === 'portada'); await p.click('[data-a=noches]'); await p.click('[data-a=ir][data-v="100"]'); await p.click('[data-a=correr]');
  let abajo = null; const pon = async k => { if (k === abajo) return; if (abajo) await p.keyboard.up(abajo); if (k) await p.keyboard.down(k); abajo = k; }, tope = Date.now() + 200000;
  while (Date.now() < tope) { e = await est(); if (e.fallo) throw new Error(e.fallo); if (e.modo === 'fin' || e.pantalla === 'fin' || e.carrera?.fase === 'fin') break; if (e.modo === 'carrera') await pon(e.carrera.desvio < -0.035 ? 'ArrowRight' : e.carrera.desvio > 0.035 ? 'ArrowLeft' : null); await p.waitForTimeout(20); } await pon(null);
  const r = e.carrera?.resultado, visto2 = []; console.log('la noche 100:', JSON.stringify(r)); if (process.argv[2]) { await p.waitForTimeout(2500); await p.screenshot({ path: join(process.argv[2], 'final-resultado.png') }); }
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(500); const q = (await est()).pantalla; if (q && visto2.at(-1) !== q) visto2.push(q); if (q === 'completo') break; const b = await p.$('[data-a=saltar]:visible, [data-a=sigue]:visible, [data-a=seguir]:visible, [data-a=salta]:visible, #pantalla .fuerte:visible'); if (b) await b.click({ timeout: 2000 }).catch(() => {}); }
  if (visto2.at(-1) !== 'completo') mal = 'no llega al final: ' + visto2.join(' → '); else console.log(visto2.join(' → ')); if (process.argv[2]) await p.screenshot({ path: join(process.argv[2], 'final.png') });
} catch (x) { mal = x.message.split('\n')[0]; }
await cierra(); mal = [mal, ...errores].filter(Boolean).join(' | '); console.log(mal ? '✗ final: ' + mal : '✓ final'); process.exit(mal ? 1 : 0);
