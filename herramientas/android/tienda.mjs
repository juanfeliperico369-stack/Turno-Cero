#!/usr/bin/env node
/* Turno Cero · herramientas/android/tienda.mjs — la edición de Google Play: la campaña con anuncios de AdMob y compras de la tienda.
   Trabaja sobre una copia: el APK de GitHub nunca lleva estos complementos.
   Uso: node herramientas/android/tienda.mjs <carpeta de salida>   (necesita el SDK de Android y Java 21)
   ADMOB_APP=ca-app-pub-…~… pone la app de AdMob del titular; sin ella va la de PRUEBA de Google, que no paga.
   Sale el AAB sin firmar: la firma la pone el titular, y su llave nunca va en el repositorio. */
import { execFileSync } from 'node:child_process'; import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { basename, join, resolve } from 'node:path';
const aqui = import.meta.dirname, salida = resolve(process.argv[2] || 'publicar/tienda'), app = process.env.ADMOB_APP || 'ca-app-pub-3940256099942544~3347511713', dir = join(mkdtempSync(join(tmpdir(), 'tc-tienda-')), 'android');
if (!/^ca-app-pub-\d{16}~\d{10}$/.test(app)) { console.error('ADMOB_APP no tiene la forma ca-app-pub-…~…'); process.exit(1); }
const corre = (c, a, cwd = dir) => execFileSync(c, a, { cwd, stdio: 'inherit' });
cpSync(aqui, dir, { recursive: true, filter: f => !['node_modules', 'www', 'build', '.gradle'].includes(basename(f)) });
corre('npm', ['ci']); corre('npm', ['i', '--save-exact', '@capacitor-community/admob@8.5.1', 'cordova-plugin-purchase@13.20.1']);
corre(process.execPath, [join(aqui, '../construir-web.mjs'), join(dir, 'www'), '--edicion', 'movil']); corre('./node_modules/.bin/cap', ['sync', 'android']);
const m = join(dir, 'android/app/src/main/AndroidManifest.xml'), x = readFileSync(m, 'utf8'); writeFileSync(m, x.replace('    </application>', () => `        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${app}" />\n    </application>`));
if (!readFileSync(m, 'utf8').includes(app)) { console.error('No se pudo poner la app de AdMob en el manifiesto'); process.exit(1); }
corre('./gradlew', ['--no-daemon', 'assembleDebug', 'bundleRelease'], join(dir, 'android')); mkdirSync(salida, { recursive: true });
copyFileSync(join(dir, 'android/app/build/outputs/apk/debug/app-debug.apk'), join(salida, 'TurnoCero-tienda-prueba.apk')); copyFileSync(join(dir, 'android/app/build/outputs/bundle/release/app-release.aab'), join(salida, 'TurnoCero-sin-firmar.aab')); console.log('✓ ' + salida);
