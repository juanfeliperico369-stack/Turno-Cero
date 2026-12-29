/* Turno Cero · src/arranque.js — la entrada: primero la portada y después El Poblado.
   Los datos llegan por ?datos= (por defecto, el mundo de la T1 de este juego: turno-cero/mundo/valle/). Solo se aceptan
   del mismo sitio que la página. */
import { traducirPagina } from './idiomas/mundo.js';
import { pedirEntrada } from './textos.js';
import { iniciar } from './escena.js';
import { logo } from './juego/logo.js';
document.getElementById('tituloPortada').innerHTML = logo(); traducirPagina();
try { document.documentElement.toggleAttribute('data-letra', JSON.parse(localStorage.getItem('turnocero.carrera.v1') || '{}').ajustes?.letra === true); } catch { /* sin partida */ }

const $ = id => document.getElementById(id);
const POR_DEFECTO = new URL('./mundo/valle/', location.href);
let datos = POR_DEFECTO;
try {
  const pedido = new URLSearchParams(location.search).get('datos');
  if (pedido) {
    const u = new URL(pedido, location.href);
    if (!u.pathname.endsWith('/')) u.pathname += '/';   /* la carpeta: «indice.json» se busca adentro */
    if (u.origin === location.origin) datos = u;
  }
} catch { /* un ?datos= mal escrito: los de siempre */ }

pedirEntrada().then(() => iniciar({ datos })).catch(e => {
  $('carga').hidden = false; $('cargaTexto').textContent = 'No se pudo cargar Turno Cero: ' + e.message;
  const b = $('reintentar'); b.hidden = false; b.onclick = () => location.reload(); console.error(e);
});
