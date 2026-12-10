/**
 * ============================================================ 
 * SEP GROUP — APP FRONTEND (PWA)
 * SEP Colombia Group SAS
 * ------------------------------------------------------------
 * © Oscar Polanía — Experto en Soluciones Digitales
 * Contacto: +57 310 323 0712
 * ------------------------------------------------------------
 * Software propietario. Cualquier modificación de este archivo
 * por terceros anula automáticamente la garantía de
 * funcionamiento. Diseñado y desarrollado íntegramente por
 * Oscar Polanía.
 * ------------------------------------------------------------
 * FASE ACTUAL: Fase 25 — Loader silencioso · Antiduplicados por WhatsApp ·
 *   Campo Referidor(a) · Nombres/Apellidos sin tildes ni ñ · Programas con
 *   "Datos adicionales para el pago" ({bloque_pago}).
 *   Fase 24 — Configuración › Agenda gana el campo "Correo de
 *   Asesorías" (se envía en saveAgenda). Al guardar la disponibilidad el
 *   backend crea la sala (evento + Meet) de cada horario y comparte la
 *   administración con ese correo. SEP-AGENDA intacta.
 *   Fase 23 — Reprogramación + preservar botón Meet
 *   Configuración › Agenda: se elimina el modo "mismos horarios todos los
 *   días"; cada día configura sus propios bloques. Se corrige el bug de la
 *   vista que "se quedaba detenida" (listener acumulado en #cfg-agenda).
 *   El backend (slotsDisponibles_) ahora lee siempre los bloques por día,
 *   con lo que SEP-AGENDA vuelve a mostrar los horarios.
 *   Fase 12: Configuración › General gana "Alertas del bot" (correos +
 *   URL de la app + silencio nocturno); el chequeo vive en Bot.gs.
 *   Fase 11: plantillas unificadas en Configuración (lista dinámica +
 *   modal de EDICIÓN; Mi Bot quedó solo con Conexión).
 *   Fase 9: usuarios. Fase 8: dashboard. Fase 7: chat. SEP-AGENDA intacta.
 * ============================================================
 */

/* ================== CONFIGURACIÓN ================== */
// 👇 Pega aquí la URL /exec de tu Apps Script desplegado (Setup → Implementar)
const API_BASE = 'https://script.google.com/macros/s/AKfycbyrb7dXsicBPJwEkkMJJfojtkPhfKeBxiFKqMHac348M94apbwLsRaz0bhpL0sX8HoTSQ/exec';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

/* ================== ESPERAS (10/10/2026) ==================
   Ya no hay girador. Dos esperas y nada más:
   · LECTURAS → esqueleto (capa 5). apiGet nunca tapa la pantalla.
   · ESCRITURAS → el avión (js/avion.js, pieza única con SEP-AGENDA).
     apiPost lo toma y lo suelta solo; varias escrituras seguidas
     comparten un solo avión. opts.silent = sin avión (llamados de fondo
     como el chat o avisosAhora). opts.avion = { titulo, sub, pasos }
     para cambiar el texto. Las lecturas que pasan por apiPost van en
     AVION_LECTURAS y no lo abren. */
const AVION_LECTURAS = { listArchivosPrograma: 1, historialChat: 1, verClave: 1, verifVerClave: 1 };
const AVION_TITULOS = {
  purgarComercial: 'Eliminando con purga…', purgarContador: 'Eliminando con purga…', purgarNivel: 'Eliminando con purga…',
  eliminarOferta: 'Eliminando la oferta…', eliminarUsuario: 'Eliminando el usuario…', deletePromo: 'Eliminando…',
  recursoEliminar: 'Eliminando el recurso…', vaciarChat: 'Vaciando el chat…',
  subirComprobante: 'Subiendo el comprobante…', docSubirSep: 'Subiendo el documento…', uploadBrochure: 'Subiendo el brochure…',
  uploadCondiciones: 'Subiendo las condiciones…', uploadFotoUsuario: 'Subiendo la foto…', subirFotoOferta: 'Subiendo la foto…',
  exportDatos: 'Generando el Excel…', exportPdf: 'Generando el PDF…', ofertaPdf: 'Generando el PDF…',
  nivelRegenerarHv: 'Generando la hoja de vida…', nivelAprobar: 'Aprobando el perfil…', nivelReabrir: 'Reabriendo el bloque…',
  docRevisar: 'Guardando la revisión…', verifGuardar: 'Guardando la verificación…', visasGuardar: 'Guardando la visa…',
  aplicarParticipante: 'Aplicando al participante…', habilitarSeleccion: 'Habilitando la selección…', liberarCupo: 'Liberando el cupo…',
  retirarParticipante: 'Retirando al participante…', reactivarParticipante: 'Reactivando al participante…',
  botReiniciar: 'Reiniciando el bot…', botEliminarSesion: 'Cerrando la sesión del bot…', botMute: 'Enviando al bot…',
  crearComercial: 'Creando el registro…', crearTemporada: 'Creando la temporada…', enviarMensajeChat: 'Enviando…',
  nivelInvitacion: 'Enviando la invitación…',
  /* FASE 6.2 — subagencias */
  agenciaGuardar: 'Guardando la agencia…', agenciaLogo: 'Subiendo el logo…', agenciaAcceso: 'Guardando el acceso…',
  agenciaValores: 'Guardando los valores…', agenciasGlobal: 'Guardando la temporada…',
  /* FASE 6.7 — cuenta de cobro y cierre */
  agPago: 'Registrando el pago…', agPagoCorregir: 'Guardando la corrección…', agCierre: 'Procesando el cierre…',
  /* FASE 7 · H10 — devoluciones */
  f7DevGenerar: 'Generando el paz y salvo…', f7DevPagar: 'Registrando el pago…',
  /* FASE 7 · H11 — embajadores */
  f7EmbAccion: 'Guardando…'
};
function avionTitulo_(accion){
  if (AVION_TITULOS[accion]) return AVION_TITULOS[accion];
  if (/^(purgar|eliminar|delete|borrar)/i.test(accion)) return 'Eliminando…';
  if (/^(subir|upload)/i.test(accion)) return 'Subiendo…';
  if (/pdf|export/i.test(accion)) return 'Generando…';
  if (/^(enviar|send)/i.test(accion)) return 'Enviando…';
  return 'Guardando…';
}
function avionTomar_(accion, opts){
  if (typeof SEPAvion === 'undefined') return null;
  const o = Object.assign({ auto: !opts.avion, titulo: avionTitulo_(accion) }, opts.avion || {});
  return SEPAvion.tomar(o);
}
function avionSoltar_(ficha, bien){ if (ficha && typeof SEPAvion !== 'undefined') SEPAvion.soltar(ficha, bien); }

/* ================== API (text/plain evita preflight CORS) ==================
   Lecturas: nunca tapan la pantalla (esqueleto de la capa 5). Con
   opts.avion (solo el login) abren el avión de "Entrando…". */
/* 07/10/2026 — RESPUESTA COMPRIMIDA Y MEDICIÓN.
   · z=1: si el navegador sabe abrir gzip (DecompressionStream), el
     servidor manda las respuestas grandes comprimidas ({ok, gz}) y aquí
     se abren. Sin soporte no se pide y todo viaja como antes.
   · Tiempos de pantalla: cada lectura anota ruta, ms y KB; viajan
     pegados a la siguiente lectura (_mf) a la hoja MEDICION, sin viajes
     propios. Siempre lo lento (≥ 3 s); del resto 1 de 3. */
const API_GZ = (typeof DecompressionStream === 'function');
const MED_PEND = [];
function medAnotarFront_(ruta, ms, kb, det){
  if (ms < 3000 && Math.random() >= 1/3) return;
  if (MED_PEND.length >= 8) MED_PEND.shift();
  MED_PEND.push([ruta, Math.round(ms), Math.round(kb * 10) / 10, det || '']);
}
async function apiAbrirGz_(b64){
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const flujo = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(flujo).text());
}
/* Listas grandes en columnas (fmt=2): { fmt:2, c:[campos], f:[[...]] }.
   Se rehidratan a objetos; un null es "campo que la fila no trae". */
const API_FMT2 = { comercialInit: 1, listComercial: 1, contadorInit: 1, listContador: 1, visasInit: 1, seguimientoInit: 1, agParticipantes: 1 };   // 6.3: agParticipantes
function apiRehidratar_(x){
  /* 5.4-C — `r` (ralo=1): campos que casi ninguna fila trae viajan como
     { campo: [[fila, valor], …] } en vez de una columna llena de null. */
  const conv = v => {
    if (!(v && v.fmt === 2 && Array.isArray(v.c) && Array.isArray(v.f))) return v;
    const out = v.f.map(f => { const o = {}; for (let i = 0; i < v.c.length; i++) if (f[i] !== null) o[v.c[i]] = f[i]; return o; });
    if (v.r && typeof v.r === 'object') Object.keys(v.r).forEach(k => (v.r[k] || []).forEach(p => { if (out[p[0]]) out[p[0]][k] = p[1]; }));
    return out;
  };
  if (!x || typeof x !== 'object') return x;
  if (x.fmt === 2) return conv(x);
  if (x.registros && x.registros.fmt === 2) x.registros = conv(x.registros);
  return x;
}
async function apiGet(action, params = {}, opts = {}){
  const avion = opts.avion ? avionTomar_(action, opts) : null;   // solo el login
  let bien = false;
  const t0 = performance.now();
  try{
    const url = new URL(API_BASE);
    const extra = {};
    if (API_GZ) extra.z = '1';
    if (API_FMT2[action]) { extra.fmt = '2'; extra.ralo = '1'; }   // ralo: 5.4-C
    if (MED_PEND.length) extra._mf = JSON.stringify(MED_PEND.splice(0, MED_PEND.length));
    /* FASE 6.2 — el token de la sesión viaja en cada lectura. Se toma al
       despachar: una respuesta de una sesión vieja no pisa la nueva. */
    const tkDespacho = sesionTk_();
    if (tkDespacho && !params.tk) extra.tk = tkDespacho;
    url.search = new URLSearchParams({ action, ...params, ...extra }).toString();
    /* FASE 5.2-A — opts.signal: la vista que pidió la lectura la puede
       cortar al salir (AbortController). Las escrituras no lo usan. */
    /* 5.5-D — opts.vista: la lectura queda atada a esa vista y se corta
       sola al salir de ella (showView → cortarVistas_). */
    const senal = opts.signal || (opts.vista ? corteDe_(opts.vista) : null);
    const r = await fetch(url.toString(), senal ? { method:'GET', signal: senal } : { method:'GET' });
    const txt = await r.text();
    let j = JSON.parse(txt);
    if (j && j.gz) j = await apiAbrirGz_(j.gz);
    medAnotarFront_(action, performance.now() - t0, txt.length / 1024, j && j.ok === false ? 'error' : '');
    if(!j.ok) { sesionRevisarError_(j.error, tkDespacho); throw new Error(sesionTextoError_(j.error)); }
    if (tkDespacho && tkDespacho !== sesionTk_()) { const e = new Error('Sesión cambiada'); e.name = 'AbortError'; throw e; }
    bien = true;
    return apiRehidratar_(j.data);
  } finally { avionSoltar_(avion, bien); }
}
/* FASE 5.1 (07/10/2026) — toda escritura lleva un id de petición (rid).
   El backend guarda la respuesta por rid: si la red corta o Google
   devuelve su 404 de echo, se reintenta UNA vez con el MISMO rid y la
   acción no se repite (devuelve la misma respuesta). Nunca se
   reintenta un error que dio el servidor. */
/* FASE 7 · H12 — hora de 24 h (como se guarda) a 12 h con AM/PM, solo para mostrar.
   Lo que ya viene con AM/PM o no es una hora se devuelve igual. */
function hora12_(h){
  const t = String(h == null ? '' : h).trim();
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(t);
  if (!m) return t;
  let H = +m[1]; if (H > 23) return t;
  const ap = H >= 12 ? 'PM' : 'AM'; H = H % 12 || 12;
  return H + ':' + m[2] + ' ' + ap;
}
/* FASE 7 · H12 — selector de hora en 12 h con AM/PM explícito. Lo escogido se
   lee en HH:mm de 24 h, que es como siempre se ha guardado.
   10/12/2026 (Javier) — antes eran tres listas y la de AM/PM se cortaba a la
   derecha del modal: quedaba AM sin que nadie lo viera. Ahora es una tarjeta
   que se toca: Mañana/Tarde en grande (sin valor por defecto: hay que
   elegirlo), las 12 horas y los minutos de 5 en 5, y la hora escogida se lee
   arriba en grande con «Hora Colombia». Los mismos ids (-hh, -mm, -ap) en
   campos ocultos: horaSelLeer_ y quien la usa no cambian. */
function horaSelHtml_(pre, hhmm){
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ''));
  const H = m ? +m[1] : -1, M = m ? +m[2] : -1;
  const ap = H < 0 ? '' : (H >= 12 ? 'PM' : 'AM'), h12 = H < 0 ? '' : (H % 12 || 12);
  const mins = []; for (let i = 0; i < 60; i += 5) mins.push(i);
  if (M >= 0 && mins.indexOf(M) < 0) { mins.push(M); mins.sort((a, b) => a - b); }
  const chip = (g, v, txt, sel, extra) => `<button type="button" class="h12-chip${extra || ''}" data-h12="${g}" data-v="${v}" aria-pressed="${sel ? 'true' : 'false'}">${txt}</button>`;
  return `<div class="h12" data-h12-pre="${pre}" role="group" aria-label="Hora de la entrevista (Hora Colombia)">
      <input type="hidden" id="${pre}-hh" value="${h12}"><input type="hidden" id="${pre}-mm" value="${M < 0 ? '' : M}"><input type="hidden" id="${pre}-ap" value="${ap}">
      <div class="h12-top">
        <output class="h12-vista" id="${pre}-vista" aria-live="polite">${horaSelTxt_(h12, M, ap)}</output>
        <div class="h12-ap" role="radiogroup" aria-label="Mañana o tarde">
          ${chip('ap', 'AM', '<b>AM</b><small>mañana</small>', ap === 'AM', ' h12-chip--ap')}${chip('ap', 'PM', '<b>PM</b><small>tarde y noche</small>', ap === 'PM', ' h12-chip--ap')}
        </div>
      </div>
      <div class="h12-lbl">Hora</div>
      <div class="h12-grid">${[1,2,3,4,5,6,7,8,9,10,11,12].map(x => chip('hh', x, x, x === h12)).join('')}</div>
      <div class="h12-lbl">Minutos</div>
      <div class="h12-grid">${mins.map(x => chip('mm', x, ':' + String(x).padStart(2, '0'), x === M)).join('')}</div>
    </div>`;
}
function horaSelTxt_(h, m, ap){
  const sinH = h === '' || h == null, sinM = m === '' || m == null || m < 0;
  const hh = sinH ? '' : h, mm = sinM ? '00' : String(m).padStart(2, '0');
  if (sinH && sinM && !ap) return `<span class="h12-vista__h is-falta">Elige la hora</span><span class="h12-vista__tz">Hora Colombia</span>`;
  return `<span class="h12-vista__h">${sinH ? '?' : hh}:${mm}</span><span class="h12-vista__ap${ap ? '' : ' is-falta'}">${ap || 'AM o PM'}</span><span class="h12-vista__tz">Hora Colombia</span>`;
}
/* Un solo oyente para toda la app (sirve en modales que se pintan después). */
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('.h12-chip');
  if (!b) return;
  const caja = b.closest('.h12'); if (!caja) return;
  const pre = caja.dataset.h12Pre, g = b.dataset.h12;
  const inp = caja.querySelector('#' + pre + '-' + g); if (!inp) return;
  inp.value = b.dataset.v;
  caja.querySelectorAll('.h12-chip[data-h12="' + g + '"]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  const v = id => (caja.querySelector('#' + pre + '-' + id) || {}).value;
  const vista = caja.querySelector('#' + pre + '-vista');
  if (vista) vista.innerHTML = horaSelTxt_(v('hh'), v('mm') === '' ? -1 : +v('mm'), v('ap'));
  caja.classList.remove('is-error');
});
function horaSelLeer_(pre, raiz){
  const r = raiz || document;
  const hh = (r.querySelector('#' + pre + '-hh') || {}).value, mm = (r.querySelector('#' + pre + '-mm') || {}).value;
  const ap = (r.querySelector('#' + pre + '-ap') || {}).value;
  if (!hh || mm === '' || mm == null || !ap) {
    const c = r.querySelector('.h12[data-h12-pre="' + pre + '"]'); if (c) c.classList.add('is-error');
    return '';
  }
  let H = (+hh) % 12; if (ap === 'PM') H += 12;
  return String(H).padStart(2, '0') + ':' + String(+mm).padStart(2, '0');
}
function ridNuevo_(){
  try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(_){}
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}
async function apiPost(action, body = {}, opts = {}){
  /* 10/10/2026 — el avión desde el primer instante de la escritura (con
     150 ms de gracia: lo que vuelve antes no alcanza a pintar). */
  const avion = (!opts.silent && !AVION_LECTURAS[action]) ? avionTomar_(action, opts) : null;
  let bien = false;
  try{
    /* FASE 6.2 — token en la URL y en el cuerpo (cada ruta lee el que
       le toca). Se toma al despachar. */
    const tkDespacho = sesionTk_();
    const url = API_BASE + '?action=' + encodeURIComponent(action) + (tkDespacho ? '&tk=' + encodeURIComponent(tkDespacho) : '');
    const conRid = Object.assign({}, body, { rid: body.rid || opts.rid || ridNuevo_() }, (tkDespacho && !body.tk) ? { tk: tkDespacho } : {});
    const enviar = async () => {
      const r = await fetch(url, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify(conRid) });
      if (r.status === 404) { const e = new Error('echo404'); e.reintentar = true; throw e; }
      let j;
      try { j = await r.json(); } catch (_) { const e = new Error('RESPUESTA_NO_JSON'); e.reintentar = true; throw e; }
      return j;
    };
    let j;
    try { j = await enviar(); }
    catch (e) {
      /* Falla de red (TypeError de fetch) o el 404 de echo: un solo
         reintento con el mismo rid. */
      if (!(e && (e.reintentar || e instanceof TypeError || e.name === 'TypeError'))) throw e;
      await new Promise(res => setTimeout(res, 800));
      try { j = await enviar(); }
      catch (_) { throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.'); }
    }
    if(!j.ok) { sesionRevisarError_(j.error, tkDespacho); throw new Error(sesionTextoError_(j.error)); }
    /* AJUSTES FASE 5 (09/10/2026) — la revisión ya respondió; el aviso
       al participante sale ahora en un llamado de fondo (no a los 30
       min del reloj). Ver avisosDespachar_. */
    if (AVISO_ACCIONES[action] && j.data && j.data.aviso === 'cola') avisosDespachar_();
    bien = true;
    return j.data;
  } finally { avionSoltar_(avion, bien); }
}

/* AJUSTES FASE 5 (09/10/2026) — DESPACHO INMEDIATO DE AVISOS.
   Medido con el rechazo real del 09/10: el correo de "vuelve a cargar"
   esperaba al reloj de 30 min y, si el documento se reemplazaba o se
   aprobaba antes, se descartaba por viejo y nunca llegaba. Ahora, en
   cuanto la revisión (o el resultado de visa) responde, se hace UN
   llamado de fondo a 'avisosAhora': sin girador, sin escudo, sin
   esperar respuesta. Varios guardados seguidos se juntan en uno. Si
   falla, el reloj de 30 min sigue de respaldo (nada se pierde). */
const AVISO_ACCIONES = { docRevisar: 1, visasGuardar: 1 };
let _avisosT = null;
function avisosDespachar_(){
  clearTimeout(_avisosT);
  _avisosT = setTimeout(() => {
    _avisosT = null;
    if (!currentUser) return;
    const t0 = Date.now();
    apiPost('avisosAhora', { usuarioId: currentUser.id }, { silent: true })
      .then(() => { try { (window.__sepMed = window.__sepMed || []).push({ ruta: 'avisosAhora', ms: Date.now() - t0, t: Date.now() }); } catch (_) {} })
      .catch(() => { /* respaldo: el reloj de 30 min */ });
  }, 600);
}

/* ================== SESIÓN ================== */
let currentUser = null;
const SESSION_KEY = 'sepUser';
function guardarSesion_(u){ currentUser = u; try{ localStorage.setItem(SESSION_KEY, JSON.stringify(u)); }catch(_){} }
function recuperarSesion_(){ try{ const s = localStorage.getItem(SESSION_KEY); return s ? JSON.parse(s) : null; }catch(_){ return null; } }
function cerrarSesion_(){
  currentUser = null;
  try{ localStorage.removeItem(SESSION_KEY); }catch(_){}
  try{ uchipQuitar_(); }catch(_){}   // 05/09/2026 — que no quede la foto del anterior
  try{ if (typeof agSalir_ === 'function') agSalir_(); }catch(_){}   // FASE 6.2 — sin rastro de la agencia
  try{ if (window.F7AYUDA) F7AYUDA.salir(); }catch(_){}   // FASE 7 · H7 — sin datos del anterior
  try{ if (window.F7ASESOR) F7ASESOR.salir(); }catch(_){}   // FASE 7 · H8 — sin datos del anterior
}
/* FASE 6.2 (16/10/2026) — SESIÓN CON TOKEN. */
function sesionTk_(){ return (currentUser && currentUser.tk) ? String(currentUser.tk) : ''; }
function esAgencia_(u){ const x = u || currentUser; return !!(x && x.tipo === 'AGENCIA'); }
function sesionTextoError_(msg){
  return String(msg || 'Error').replace(/^(SESION_VENCIDA|AGENCIA_INACTIVA):\s*/, '');
}
/* Si el servidor dice que la sesión venció (o la agencia quedó
   inactiva), se sale UNA vez al login. Solo si el error es de la sesión
   con la que se despachó: una respuesta vieja no cierra la nueva. */
let _sesionCerrando = false;
function sesionRevisarError_(msg, tkDespacho){
  const m = String(msg || '');
  if (!/^(SESION_VENCIDA|AGENCIA_INACTIVA)/.test(m)) return;
  if (!currentUser || sesionTk_() !== String(tkDespacho || '')) return;
  if (_sesionCerrando) return;
  _sesionCerrando = true;
  cerrarSesion_();
  try { pinBuffer = ''; pintarPinDots_(); } catch(_){}
  showView('login');
  setTimeout(() => {
    _sesionCerrando = false;
    if (typeof Swal !== 'undefined') Swal.fire({ icon:'info', title: /^AGENCIA_INACTIVA/.test(m) ? 'Agencia inactiva' : 'Tu sesión terminó', text: sesionTextoError_(m) });
  }, 50);
}

/* ================== VISTAS ================== */
/* ================== 5.5-D · CORTE AL SALIR DE UNA VISTA ==================
   Cada vista tiene su AbortController. Al cambiar de vista se cortan las
   lecturas de la que se deja, salvo que la nueva sea su "hija" (el detalle
   de Comercial hereda la lista) o comparta la carga (Seguimiento y
   Estadísticas usan seguimientoInit). Las escrituras nunca se cortan. */
const VISTA_CORTE = {};
const VISTA_HEREDA = { 'comercial-detalle': ['comercial'], 'comercial': ['comercial-detalle'], 'dashboard': ['comercial'] };
function corteDe_(vista){
  let c = VISTA_CORTE[vista];
  if (!c || c.signal.aborted){ if (typeof AbortController !== 'function') return null; c = VISTA_CORTE[vista] = new AbortController(); }
  return c.signal;
}
function cortarVistas_(nueva){
  const quedan = [nueva].concat(VISTA_HEREDA[nueva] || []);
  Object.keys(VISTA_CORTE).forEach(v => {
    if (quedan.indexOf(v) >= 0) return;
    try { VISTA_CORTE[v].abort(); } catch(_){}
    delete VISTA_CORTE[v];
  });
}
/* Una lectura cortada no es un error para el usuario: no se avisa. */
function esCorte_(e){ return !!e && (e.name === 'AbortError' || /abort/i.test(String(e.message || ''))); }

/* ================== 5.5-D · PINTADO POR TANDAS ==================
   Listas largas de tarjetas: se pintan 24 y el resto al acercarse al
   final (o con "Ver más"). Los filtros y conteos siguen sobre la lista
   COMPLETA en memoria; solo el DOM va por partes. html(r, i) y bind(r, i)
   reciben el índice global. */
const TANDA_N = 24;
const TANDAS = {};
function tandaPintar_(cont, lista, html, bind){
  if (!cont) return;
  const id = cont.id;
  const prev = TANDAS[id];
  if (prev && prev.obs) { try { prev.obs.disconnect(); } catch(_){} }
  /* 19/10 — un repintado de la MISMA lista (refresco en vivo, guardado,
     cambio de filtro) conserva lo que el usuario ya había abierto con
     "Ver más": antes volvía a 24 y el aviso EN VIVO deshacía cada clic. */
  const yaVistas = (prev && cont.offsetParent !== null) ? prev.pint : 0;
  const st = TANDAS[id] = { lista: lista, pint: 0, html: html, bind: bind, obs: null };
  let mas = document.getElementById(id + '-mas');
  if (!mas){ mas = document.createElement('div'); mas.id = id + '-mas'; mas.className = 'tanda-mas'; cont.insertAdjacentElement('afterend', mas); }
  cont.innerHTML = ''; mas.innerHTML = '';
  tandaMas_(id, Math.max(TANDA_N, yaVistas));
  if (typeof IntersectionObserver === 'function' && st.pint < lista.length){
    st.obs = new IntersectionObserver(ent => { if (ent.some(x => x.isIntersecting)) tandaMas_(id); }, { rootMargin: '700px' });
    st.obs.observe(mas);
  }
}
function tandaMas_(id, cuantas){
  const st = TANDAS[id]; const cont = document.getElementById(id); if (!st || !cont) return;
  const desde = st.pint, hasta = Math.min(st.lista.length, desde + (cuantas || TANDA_N));
  if (desde >= hasta) return;
  const parte = st.lista.slice(desde, hasta);
  cont.insertAdjacentHTML('beforeend', parte.map((r, k) => st.html(r, desde + k)).join(''));
  if (st.bind) parte.forEach((r, k) => st.bind(r, desde + k));
  st.pint = hasta;
  const mas = document.getElementById(id + '-mas');
  const resta = st.lista.length - hasta;
  if (mas) mas.innerHTML = resta > 0
    ? `<button class="btn btn-ghost btn-sm" data-tanda-mas="${id}">Ver ${Math.min(TANDA_N, resta)} más · ${hasta} de ${st.lista.length}</button>` : '';
  if (resta <= 0 && st.obs){ try { st.obs.disconnect(); } catch(_){} st.obs = null; }
  /* Si "Ver más" sigue a la vista tras pintar, el observador no vuelve a
     avisar (no hubo cambio): se le pide mirar de nuevo. */
  else if (st.obs && mas){ try { st.obs.unobserve(mas); st.obs.observe(mas); } catch(_){} }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-tanda-mas]'); if (b) tandaMas_(b.getAttribute('data-tanda-mas')); });

function showView(id){
  cortarVistas_(id);   // 5.5-D
  $$('.view').forEach(el => el.classList.remove('active'));
  const el = document.getElementById('view-' + id) || document.getElementById(id);
  el?.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // Sincronización en vivo del Comercial: activa solo mientras se ve su tablero.
  if (typeof comercialLiveOn_ === 'function'){
    if (id === 'comercial') comercialLiveOn_();
    else comercialLiveOff_();
  }
  // FASE 5: lo mismo para el tablero del Contador (escucha /meta/contador_rev).
  if (typeof contaLiveOn_ === 'function'){
    if (id === 'contador') contaLiveOn_();
    else contaLiveOff_();
  }
  // FASE 3 SEP (Entrega 2): Nivel de Inglés en vivo (escucha /meta/nivel_rev).
  if (typeof niveLiveOn_ === 'function'){
    if (id === 'nivel') niveLiveOn_();
    else niveLiveOff_();
  }
  // FASE 4 SEP (Entrega 1): Ofertas de Empleo en vivo (/meta/ofertas_rev).
  if (typeof ofeLiveOn_ === 'function'){
    if (id === 'ofertas') ofeLiveOn_();
    else ofeLiveOff_();
  }
  // FASE 5.2-A: al salir de Verificación Académica se corta su lectura.
  if (id !== 'verif' && typeof veriSalir_ === 'function') veriSalir_();
  // FASE 5.2-B: al salir del Panel de Visas se corta su lectura.
  if (id !== 'visas' && typeof visSalir_ === 'function') visSalir_();
  // AJUSTES FASE 5 (09/10/2026): al salir de Recursos se corta su lectura.
  if (id !== 'recursos' && typeof rcsSalir_ === 'function') rcsSalir_();
  // FASE 5.4-A: al salir de Seguimiento se corta su lectura.
  // 5.4-C: Estadísticas usa la MISMA carga → entre las dos se hereda.
  if (id !== 'seguimiento' && id !== 'estadisticas' && typeof segSalir_ === 'function') segSalir_();
}

/* FASE 5 — URL del Doc de Google de la plantilla del contrato.
   Admite el id suelto o la URL completa pegada; devuelve '' si el
   campo está vacío o no hay un id reconocible. */
function docPlantillaUrl_(valor){
  const v = String(valor||'').trim();
  if (!v) return '';
  const m = v.match(/[-\w]{25,}/);
  return m ? 'https://docs.google.com/document/d/' + m[0] + '/edit' : '';
}

/* FASE 3 SEP — URL de la PRESENTACIÓN de Google con la plantilla de la
   hoja de vida. Misma tolerancia que la del contrato (id o URL), pero
   la ruta es /presentation/ porque no es un documento de texto. */
function hvPlantillaUrl_(valor){
  const v = String(valor||'').trim();
  if (!v) return '';
  const m = v.match(/[-\w]{25,}/);
  return m ? 'https://docs.google.com/presentation/d/' + m[0] + '/edit' : '';
}

/* ================== BANNER DE CRÉDITOS ================== */
function pintarBanners_(){ /* el banner es un GIF estático en el HTML */ }

/* ================== PWA: INSTALACIÓN ================== */
let deferredPrompt = null;
function isStandalone(){
  return window.matchMedia('(display-mode: standalone)').matches
      || window.matchMedia('(display-mode: installed)').matches
      || window.navigator.standalone === true;
}
function isIOS(){ return /(iphone|ipad|ipod)/i.test(navigator.userAgent || ''); }
function isMarkedInstalled(){ try{ return localStorage.getItem('pwaInstalledFlag')==='1'; }catch(_){ return false; } }
function markInstalled(){ try{ localStorage.setItem('pwaInstalledFlag','1'); }catch(_){} }
function clearInstalledMark(){ try{ localStorage.removeItem('pwaInstalledFlag'); }catch(_){} }

async function detectInstalled(){
  if (isStandalone()) return true;
  if (typeof navigator.getInstalledRelatedApps === 'function'){
    try{
      const apps = await navigator.getInstalledRelatedApps();
      if (apps.some(a => a.platform === 'webapp')){ markInstalled(); return true; }
      clearInstalledMark();
    }catch(_){}
  }
  return isMarkedInstalled();
}

/* Muestra la sección Android o iOS según el dispositivo */
function updateInstallSection(){
  $('#install-android')?.classList.add('hidden');
  $('#install-ios')?.classList.add('hidden');
  if (isIOS()){
    $('#install-ios')?.classList.remove('hidden');
  } else {
    $('#install-android')?.classList.remove('hidden');
    const btn = $('#btn-install');
    if (btn) btn.style.display = deferredPrompt ? '' : 'none';
  }
}

window.addEventListener('beforeinstallprompt', (e)=>{
  e.preventDefault(); deferredPrompt = e;
  if (!isMarkedInstalled() && !isStandalone()) updateInstallSection();
});
window.addEventListener('appinstalled', ()=>{ markInstalled(); deferredPrompt = null; });

function bindInstall_(){
  const btnInstall = $('#btn-install');
  if (btnInstall){
    btnInstall.addEventListener('click', async ()=>{
      if (isIOS()){
        Swal.fire({ icon:'info', title:'¡Para instalar en tu iPhone!',
          html:`<div style="text-align:center;margin-top:8px;">
            <div><b>1.</b> Toca <b>Compartir</b>.<br><b>2.</b> Elige <b>"Añadir a pantalla de inicio"</b>.<br><b>3.</b> Confirma <b>"Añadir"</b>.</div></div>` });
        return;
      }
      if (!deferredPrompt){ Swal.fire({icon:'info', title:'Instalación no disponible todavía'}); return; }
      const dp = deferredPrompt; dp.prompt();
      const choice = await dp.userChoice; deferredPrompt = null;
      if (choice.outcome === 'accepted'){
        markInstalled();
        Swal.fire({ icon:'success', title:'¡App instalándose!',
          html:`<div style="text-align:center;margin-top:8px;">
            <div class="spinner" style="margin:6px auto 14px;width:46px;height:46px;"></div>
            <div>Espera unos segundos mientras el sistema instala la App.</div>
            <div style="margin-top:10px;"><b>Al cerrarse este aviso, busca <span style="color:#263143;">SEP GROUP</span> en la pantalla de inicio de tu dispositivo.</b></div></div>`,
          timer: 11000, showConfirmButton: false, didOpen: ()=> pintarSpinnerSwal_() });
      } else {
        Swal.fire({ icon:'info', title:'Instalación cancelada' });
      }
      updateInstallSection();
    });
  }
  ['btn-cont-web','btn-cont-web-ios'].forEach(id=>{
    $('#'+id)?.addEventListener('click', ()=> showView('login'));
  });
}
/* arma las 12 barritas del spinner dentro del SweetAlert */
function pintarSpinnerSwal_(){
  const sp = document.querySelector('.swal2-popup .spinner');
  if (sp && !sp.children.length){ for(let i=0;i<12;i++) sp.appendChild(document.createElement('i')); }
}

/* ================== AUTO-UPDATE (version.js) ================== */
let APP_VERSION_LOADED = '';
let __verInFlight = false;
async function checkVersion(){
  if (__verInFlight) return; __verInFlight = true;
  try{
    const r = await fetch('./version.js?t=' + Date.now(), { cache:'no-store' });
    if (!r.ok) return;
    const raw = await r.text();
    let v = '';
    try { const j = JSON.parse(raw); v = String(j.version || j.v || '').trim(); }
    catch(_){ const m = raw.match(/['"]?version['"]?\s*[:=]\s*['"]([^'"]+)['"]/i) || raw.match(/(\d+\.\d+(?:\.\d+)?)/); if (m) v = String(m[1]).trim(); }
    if (!v) return;
    if (!APP_VERSION_LOADED){
      APP_VERSION_LOADED = v;
      $$('.app-version-line').forEach(el => el.textContent = 'Versión ' + v);
      return;
    }
    if (v !== APP_VERSION_LOADED){
      /* 08/10/2026 — UNA sola recarga por versión. El <script> de
         version.js puede llegar de la caché HTTP del navegador (GitHub
         Pages la guarda ~10 min) con el número viejo mientras la red ya
         trae el nuevo: sin este freno la app se recargaba en bucle
         (medido: un equipo hizo ~800 recargas en 6 min tras publicar). */
      let ya = '';
      try { ya = sessionStorage.getItem('sepRecargaVer') || ''; } catch(_){}
      if (ya === v){
        APP_VERSION_LOADED = v;
        $$('.app-version-line').forEach(el => el.textContent = 'Versión ' + v);
        return;
      }
      try { sessionStorage.setItem('sepRecargaVer', v); } catch(_){}
      try{ const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); }catch(_){}
      location.reload();
    }
  } finally { __verInFlight = false; }
}

/* ================== ARRANQUE ================== */
if ('serviceWorker' in navigator){
  /* 22/10/2026 — update(): pide YA la revisión del sw.js (el navegador a veces
     la demoraba y la primera apertura se quedaba con lo viejo). */
  window.addEventListener('load', ()=> navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(reg => reg && reg.update && reg.update()).catch(()=>{}));
  /* 22/10/2026 — PRIMERA APERTURA TRAS PUBLICAR. La página arrancaba con los
     .js viejos del service worker anterior (caché primero) y version.js ya
     nuevo, así que no recargaba: lo publicado se veía solo en la 2.ª
     apertura (Javier no veía el nivel de inglés en Visas). Cuando el
     service worker nuevo toma el control, se recarga UNA vez por versión
     (mismo freno sepRecargaVer: nunca en bucle). Sin control previo (1.ª
     instalación) no recarga. */
  const swHabia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', ()=>{
    if (!swHabia) return;
    const marca = 'sw:' + (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '');
    let ya = ''; try { ya = sessionStorage.getItem('sepRecargaSw') || ''; } catch(_){}
    if (ya === marca) return;
    try { sessionStorage.setItem('sepRecargaSw', marca); } catch(_){}
    location.reload();
  });
}
window.addEventListener('load', initApp_);

async function initApp_(){
  pintarBanners_();
  bindInstall_();
  // versión: usa la global del <script> y luego confirma por red
  if (typeof APP_VERSION !== 'undefined' && APP_VERSION){
    APP_VERSION_LOADED = String(APP_VERSION);
    $$('.app-version-line').forEach(el => el.textContent = 'Versión ' + APP_VERSION);
  }
  checkVersion();
  setInterval(checkVersion, 60000);

  cargarBootstrap_();

  const installed = await detectInstalled();
  if (!installed){ showView('instalar'); updateInstallSection(); return; }

  const u = recuperarSesion_();
  if (u){ currentUser = u; irAInicio_(u); }
  else  { showView('login'); }
}

let APP_CFG = {};   // Fase 14: config pública del bootstrap (incl. CRM_CHAT_URL)

async function cargarBootstrap_(){
  try{
    const b = await apiGet('bootstrap');
    APP_CFG = (b && b.config) || {};
    if (b?.config?.COLOR_PRIMARY) document.documentElement.style.setProperty('--primary', b.config.COLOR_PRIMARY);
    if (b?.config?.COLOR_ACCENT)  document.documentElement.style.setProperty('--accent',  b.config.COLOR_ACCENT);
  }catch(_){}
}

/* ================== LOGIN: tabs ================== */
$$('.login-tab').forEach(tab=>{
  tab.addEventListener('click', ()=>{
    $$('.login-tab').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    const which = tab.dataset.tab;
    $('#tab-doc').classList.toggle('hidden', which !== 'doc');
    $('#tab-pin').classList.toggle('hidden', which !== 'pin');
    $('#tab-agencia')?.classList.toggle('hidden', which !== 'agencia');   // FASE 6.2
  });
});

/* ================== LOGIN: documento ================== */
function onlyDigits(s){ return String(s||'').replace(/\D/g,''); }
$('#login-doc')?.addEventListener('input', (e)=>{ e.target.value = onlyDigits(e.target.value).slice(0,12); });
$('#toggle-doc')?.addEventListener('click', ()=>{
  const el = $('#login-doc'); const oculto = el.type === 'password';
  el.type = oculto ? 'text' : 'password';
  $('#toggle-doc-img').src = oculto
    ? 'img/ocultar.png'
    : 'img/mostrar.png';
});
$('#btn-login-doc')?.addEventListener('click', async ()=>{
  const doc = onlyDigits($('#login-doc').value);
  if (!doc){ Swal.fire({icon:'warning', title:'Ingresa tu documento'}); return; }
  try{
    const u = await apiGet('login', { documento: doc }, { avion: { titulo: 'Entrando…', sub: 'Estamos revisando tu acceso.', pasos: ['Revisando tu documento…', 'Abriendo tu sesión…'] } });
    if (!u.encontrado){ Swal.fire({icon:'error', title:'Usuario no encontrado o inactivo'}); return; }
    entrar_(u);
  }catch(e){ manejarErrorLogin_(e); }
});

/* ================== LOGIN: PIN ================== */
let pinBuffer = '';
function pintarPinDots_(){ $$('.pin-dot').forEach((d,i)=> d.classList.toggle('filled', i < pinBuffer.length)); }
$$('.pin-key').forEach(key=>{
  key.addEventListener('click', async ()=>{
    const k = key.dataset.key;
    if (k === 'clear'){ pinBuffer=''; pintarPinDots_(); return; }
    if (k === 'back'){ pinBuffer = pinBuffer.slice(0,-1); pintarPinDots_(); return; }
    if (pinBuffer.length >= 4) return;
    pinBuffer += k; pintarPinDots_();
    if (pinBuffer.length === 4){
      const pin = pinBuffer;
      try{
        const u = await apiGet('loginPin', { pin }, { avion: { titulo: 'Entrando…', sub: 'Estamos revisando tu acceso.', pasos: ['Revisando tu PIN…', 'Abriendo tu sesión…'] } });
        if (!u.encontrado){ Swal.fire({icon:'error', title:'PIN incorrecto'}); pinBuffer=''; pintarPinDots_(); return; }
        entrar_(u);
      }catch(e){ pinBuffer=''; pintarPinDots_(); manejarErrorLogin_(e); }
    }
  });
});

function manejarErrorLogin_(e){
  const msg = String(e.message || e);
  if (/horario|entre .* y/i.test(msg)) Swal.fire({ icon:'warning', title:'Fuera de horario', text: msg });
  else Swal.fire({ icon:'error', title:'No se pudo iniciar sesión', text: msg });
}

function entrar_(u){
  guardarSesion_(u);
  irAInicio_(u);   // FASE 6.2 — irAInicio_ deriva a la agencia si toca
  Swal.fire({ icon:'success', title:'Bienvenido', text: u.nombre, timer:1100, showConfirmButton:false });
}

/* ============================================================
 * MULTI-ROL — FASE 3.1 (Ajuste 6, 19/08/2026)
 * ============================================================
 * El backend manda ahora `roles` (lista). `rol` sigue siendo el
 * principal, que es lo que se muestra. Todo lo que decide QUÉ VE
 * el usuario pasa por estos dos helpers.
 * ============================================================ */
function misRoles_(u){
  const x = u || currentUser;
  if (!x) return [];
  const l = Array.isArray(x.roles) && x.roles.length
    ? x.roles
    : (x.rol ? [x.rol] : []);
  return l.map(r => String(r||'').trim().toUpperCase()).filter(Boolean);
}
/* ¿Tiene alguno de estos roles?  tengoRol_('DESARROLLADOR','SUPERUSUARIO') */
function tengoRol_(){
  const mios = misRoles_();
  const pedidos = Array.prototype.slice.call(arguments).map(r => String(r).toUpperCase());
  return mios.some(r => pedidos.indexOf(r) >= 0);
}
/* ¿Su ÚNICO rol es este? Lo usan las restricciones (un COMERCIAL raso
   no ve el Dashboard; si además es CONTADOR, sí). */
function soloRol_(rol){
  const mios = misRoles_();
  return mios.length === 1 && mios[0] === String(rol).toUpperCase();
}

/* ============================================================
 * CHIP DEL USUARIO EN LA CABECERA (05/09/2026)
 * ============================================================
 * En cada vista con cabecera va el usuario en sesión: su foto (con el
 * mismo destello y el mismo zoom de la barra de Bienvenida), su nombre
 * y su rol con el color del sistema.
 *
 * El chip NO se escribe en el index: se inyecta en toda cabecera
 * .app-header. Así una vista nueva lo hereda sin tocar el HTML y no
 * hay once copias del mismo bloque que se puedan desincronizar.
 *
 * En teléfono (≤560px) la cabecera no da para nombre + rol, así que
 * queda solo la foto y al tocarla se abre una tarjetita con el nombre,
 * los roles y el botón para ver la foto en grande. En PC el toque abre
 * el zoom directamente, porque nombre y rol ya se están viendo.
 * ============================================================ */
const UCHIP_MQ = '(max-width: 560px)';
function uchipEsMovil_(){
  try{ return window.matchMedia(UCHIP_MQ).matches; }catch(_){ return false; }
}
function uchipColor_(u){
  const r = misRoles_(u)[0];
  return (r && USR_ROL_COLOR[r]) || 'var(--text-soft)';
}
function uchipRolTexto_(u){
  const r = misRoles_(u);
  if (!r.length) return '';
  const corto = USR_ROL_CORTO[r[0]] || r[0];
  return r.length > 1 ? (corto + ' +' + (r.length - 1)) : corto;
}
function uchipMontar_(){
  document.querySelectorAll('header.app-header').forEach(h => {
    if (h.querySelector('.uchip')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'uchip';
    b.title = 'Mi cuenta';
    b.innerHTML =
      '<span class="av-live av-live--32"><img alt="Mi foto" decoding="async" /></span>' +
      '<span class="uchip__txt"><span class="uchip__nom"></span><span class="uchip__rol"></span></span>';
    b.addEventListener('click', (e) => { e.stopPropagation(); uchipClic_(b); });
    h.appendChild(b);
  });
}
function uchipPintar_(u){
  const x = u || currentUser;
  if (!x){ uchipQuitar_(); return; }
  uchipMontar_();
  const foto  = driveImg_(x.fotoUrl);
  const color = uchipColor_(x);
  const nom   = String(x.nombre || '').split(' ').slice(0,2).join(' ');
  const rol   = uchipRolTexto_(x);
  document.querySelectorAll('.uchip').forEach(c => {
    c.style.setProperty('--rolc', color);
    const img = c.querySelector('img');
    if (img){
      img.onerror = function(){ this.onerror = null; this.src = USR_FOTO_FALLBACK; };
      img.src = foto;
      img.alt = 'Foto de ' + (x.nombre || '');
    }
    const n = c.querySelector('.uchip__nom'); if (n) n.textContent = nom;
    const r = c.querySelector('.uchip__rol'); if (r) r.textContent = rol;
  });
}
/* Al cerrar sesión no puede quedar la foto del anterior colgada en las
   cabeceras: el siguiente que entre en el mismo dispositivo la vería. */
function uchipQuitar_(){
  uchipPopCerrar_();
  document.querySelectorAll('.uchip').forEach(c => c.remove());
}
function uchipClic_(btn){
  if (uchipEsMovil_()) uchipPop_(btn);
  else uchipZoom_();
}
/* Zoom de MI foto, con el visor que ya existe en js/nivel.js. */
function uchipZoom_(){
  const x = currentUser; if (!x) return;
  if (typeof window.sepFotoZoom !== 'function') return;
  const roles = misRoles_(x);
  window.sepFotoZoom({
    titulo: (x.nombre || 'Mi foto') + (roles.length ? ' · ' + roles.join(' · ') : ''),
    alt: 'Foto de ' + (x.nombre || ''),
    url: driveImg_(x.fotoUrl),
    nota: String(x.fotoUrl || '').trim()
      ? ''
      : 'Todavía no tienes foto: se sube en <b>Configuración → Usuarios</b> y aparece aquí en el acto.'
  });
}
function uchipPopCerrar_(){
  document.getElementById('uchip-pop')?.classList.add('hidden');
}
function uchipPop_(btn){
  const x = currentUser; if (!x) return;
  let p = document.getElementById('uchip-pop');
  if (!p){
    p = document.createElement('div');
    p.id = 'uchip-pop';
    p.className = 'uchip-pop hidden';
    document.body.appendChild(p);
    document.addEventListener('click', (e) => {
      if (p.classList.contains('hidden')) return;
      if (p.contains(e.target) || e.target.closest?.('.uchip')) return;
      uchipPopCerrar_();
    });
    window.addEventListener('resize', uchipPopCerrar_);
  }
  if (!p.classList.contains('hidden')){ uchipPopCerrar_(); return; }
  const roles = misRoles_(x);
  p.innerHTML =
    '<div class="uchip-pop__nom">' + esc_(x.nombre || '') + '</div>' +
    '<div class="uchip-pop__roles">' +
      (roles.length
        ? roles.map(r => '<span class="uchip__rol" style="--rolc:' + (USR_ROL_COLOR[r] || 'var(--text-soft)') + ';">' +
            esc_(USR_ROL_CORTO[r] || r) + '</span>').join('')
        : '<span class="uchip__rol">—</span>') +
    '</div>' +
    '<button type="button" class="btn btn-ghost btn-sm uchip-pop__foto" id="uchip-pop-foto">Ver foto</button>';
  p.classList.remove('hidden');
  const r = btn.getBoundingClientRect();
  p.style.top   = (r.bottom + 8) + 'px';
  p.style.right = Math.max(8, (window.innerWidth || 0) - r.right) + 'px';
  p.querySelector('#uchip-pop-foto')?.addEventListener('click', () => { uchipPopCerrar_(); uchipZoom_(); });
}

/* ================== INICIO: tiles por rol ================== */
const TILES = [
  { key:'comercial', titulo:'Comercial', desc:'Leads y seguimiento',
    icono:'img/comercial.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR','COMERCIAL'], listo:true, view:'comercial' },
  /* FASE 5.4-A (pliego 5.4.1 + respuesta 7) — módulo principal,
     visible para TODOS los roles. No es el seguimiento comercial. */
  { key:'seguimiento', titulo:'Seguimiento', desc:'Estado, acción e hitos',
    icono:'img/seguimiento.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR','COMERCIAL','PROCESOS'], listo:true, view:'seguimiento' },
  /* FASE 5.4-C (pliego 5.4.5 + respuesta 7) — visible para TODOS; los
     valores en dinero solo llegan a Contador, Superadmin y Desarrollador. */
  { key:'estadisticas', titulo:'Estadísticas', desc:'Lectura gerencial por año',
    icono:'img/estadisticas.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR','COMERCIAL','PROCESOS'], listo:true, view:'estadisticas' },
  { key:'contador', titulo:'Contador', desc:'Inscritos, pagos y contratos',
    icono:'img/contador.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR'], listo:true, view:'contador' },
  /* Fase 3 SEP (16/08/2026) — va justo después del Contador, como lo
     pidió el usuario. Solo SUPERUSUARIO y DESARROLLADOR. */
  { key:'procesos', titulo:'Procesos', desc:'Gestión del perfil',
    icono:'img/procesos.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO','PROCESOS'], listo:true, view:'procesos' },
  /* FASE 6.2 (16/10/2026) — cuadro de Subagencias: el Superusuario ve
     todo; el Contador solo lo financiero. PROCESOS no lo hereda. */
  { key:'agencias', titulo:'Subagencias', desc:'Agencias, cuentas de cobro y cierre',
    icono:'img/agencias.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR'], listo:true, view:'agencias' },
  { key:'usuarios', titulo:'Usuarios', desc:'Gestionar el equipo',
    icono:'img/usuarios.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO'], listo:true, view:'usuarios' },
  /* FASE 7 · H5 (08/12/2026) — catálogo oficial de promociones (8.9):
     lo consultan Comercial, Contador y Procesos; edita el Superusuario. */
  { key:'promociones', titulo:'Promociones', desc:'Vigencias y términos oficiales',
    icono:'img/promociones.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR','COMERCIAL','PROCESOS'], listo:true, view:'promociones' },
  /* FASE 7 · H6 (08/12/2026) — Novedades SEP y reglas de avisos (7.1 y 7.2):
     solo el Superusuario publica a todos o por segmento. */
  { key:'novedades', titulo:'Novedades SEP', desc:'Avisos a participantes y reglas',
    icono:'img/novedades.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO'], listo:true, view:'novedades' },
  /* FASE 7 · H7 (09/12/2026) — Centro de ayuda (pliego 6.4 y 6.5): el
     Superusuario ve y asigna todo; los demás, lo suyo. */
  { key:'ayuda', titulo:'Centro de ayuda', desc:'Solicitudes y calificaciones',
    icono:'img/ayuda.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR','COMERCIAL','PROCESOS'], listo:true, view:'ayuda' },
  /* FASE 7 · H8 (09/12/2026) — Asesor SEP 24/7 (pliego 6.2 y 6.3): preguntas
     pendientes, respuestas oficiales con versiones, métricas y ajustes. */
  { key:'asesor', titulo:'Asesor SEP 24/7', desc:'Entrenar respuestas oficiales',
    icono:'img/asesor.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO'], listo:true, view:'asesor' },
  /* FASE 7 · H9 (09/12/2026) — Financiamiento INTRAX / WISE (pliego 3): Procesos
     y Superusuario revisan documentos, viabilidad y físicos; el Contador, cuotas. */
  { key:'financia', titulo:'Financiamiento', desc:'Plan Financiado: documentos y cuotas',
    icono:'img/financia.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO','PROCESOS','CONTADOR'], listo:true, view:'financia' },
  /* FASE 7 · H10 (09/12/2026) — Devoluciones y paz y salvo (pliego 4): Contador y
     Superusuario revisan y registran la decisión de Dirección; paga solo el Superusuario. */
  { key:'devol', titulo:'Devoluciones', desc:'Solicitudes, paz y salvo y pago',
    icono:'img/devol.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO','CONTADOR'], listo:true, view:'devol' },
  /* FASE 7 · H11 (09/12/2026) — Embajadores SEP (pliego 5): referidos, niveles
     y premios; valida, corrige con motivo, aprueba y registra la entrega el Superusuario. */
  { key:'embaj', titulo:'Embajadores SEP', desc:'Referidos, niveles y premios',
    icono:'img/embaj.svg',
    roles:['DESARROLLADOR','SUPERUSUARIO'], listo:true, view:'embaj' },
  { key:'config', titulo:'Configuración', desc:'Ajustes del sistema',
    icono:'img/base_de_datos.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO'], listo:true },
  /* 04/09/2026 — la vista pasa de "Mi Bot" a "Mis Bots": dos
     conexiones de WhatsApp (Comercial y Procesos). */
  { key:'bot', titulo:'Mis Bots', desc:'Conexiones WhatsApp',
    icono:'img/chat.webp',
    roles:['DESARROLLADOR','SUPERUSUARIO'], listo:true, view:'bots' }
];

function irAInicio_(u){
  /* FASE 6.2 — la agencia tiene su propio inicio (js/agencias.js). */
  if (esAgencia_(u) && typeof agIrAInicio_ === 'function'){ agIrAInicio_(u); return; }
  $('#welcome-name').textContent = (u.nombre || '').split(' ').slice(0,2).join(' ');
  $('#welcome-rol').textContent  = misRoles_(u).join(' · ') || (u.rol || '');
  $('#welcome-avatar').src = driveImg_(u.fotoUrl);   // driveImg_ cae al genérico si está vacío
  $('#welcome-avatar').onerror = function(){ this.onerror = null; this.src = USR_FOTO_FALLBACK; };
  refrescarUsuarioActual_();   // trae la foto/nombre/rol actuales desde la hoja

  uchipPintar_(u);             // 05/09/2026 — el chip del usuario en las cabeceras
  pintarTiles_(u);
  showView('inicio');
}

/* ============================================================
 * FASE 3.1 — pintado de los tiles del inicio
 * ============================================================
 * Sale de irAInicio_ para poder repintarlo si al usuario le cambian
 * los roles mientras está dentro (refrescarUsuarioActual_).
 * ============================================================ */
function pintarTiles_(u){
  /* Un tile se ve si CUALQUIERA de sus roles está en la lista del
     usuario. El DESARROLLADOR ve todo. */
  const misR = misRoles_(u);
  const visibles = (misR.indexOf('DESARROLLADOR') >= 0)
    ? TILES
    : TILES.filter(t => t.roles.some(r => misR.indexOf(r) >= 0));

  const grid = $('#inicio-menu-grid');
  grid.innerHTML = '';
  visibles.forEach(t => {
    const tile = document.createElement('button');
    tile.className = 'menu-tile' + (t.listo ? '' : ' soon');
    tile.dataset.tile = t.key;   // FASE 7 · H7 — el tile de ayuda lleva su número en vivo
    tile.innerHTML = `
      <img src="${t.icono}" alt="${t.titulo}" loading="lazy" />
      <div class="menu-tile__title">${t.titulo}</div>
      <div class="menu-tile__desc">${t.desc}</div>
      ${t.listo ? '' : '<span class="menu-tile__badge">PRONTO</span>'}`;
    tile.addEventListener('click', ()=>{
      if (!t.listo){
        Swal.fire({ icon:'info', title:t.titulo, text:'Disponible en la próxima fase.' });
        return;
      }
      if (t.key === 'comercial'){ abrirComercial_(); }
      else if (t.key === 'contador'){ abrirContador_(); }   // Fase 2 — js/contador.js
      else if (t.key === 'seguimiento'){ if (typeof SEG !== 'undefined') SEG.esp = null; abrirSeguimiento_(); }   // Fase 5.4-A — js/seguimiento.js
      else if (t.key === 'estadisticas'){ abrirEstadisticas_(); }   // Fase 5.4-C — js/estadisticas.js
      else if (t.key === 'procesos'){ showView('procesos'); if (window.MISBOTS) MISBOTS.crmVisible(); }   // Fase 3 SEP — js/nivel.js
      else if (t.key === 'config'){ abrirConfig_(); }
      else if (t.key === 'usuarios'){ abrirUsuarios_(); }
      else if (t.key === 'agencias'){ abrirAgencias_(); }   // FASE 6.2 — js/agencias.js
      else if (t.key === 'bot'){ abrirBots_(); }
      else if (t.key === 'promociones'){ if (window.F7PR) F7PR.abrir(); }   // FASE 7 · H5 — js/promociones.js
      else if (t.key === 'novedades'){ if (window.F7NOV) F7NOV.abrir(); }   // FASE 7 · H6 — js/novedades.js
      else if (t.key === 'ayuda'){ if (window.F7AYUDA) F7AYUDA.abrir(); }   // FASE 7 · H7 — js/ayuda.js
      else if (t.key === 'asesor'){ if (window.F7ASESOR) F7ASESOR.abrir(); }   // FASE 7 · H8 — js/asesor.js
      else if (t.key === 'financia'){ if (window.F7FIN) F7FIN.abrir(); }   // FASE 7 · H9 — js/financia.js
      else if (t.key === 'devol'){ if (window.F7DEV) F7DEV.abrir(); }   // FASE 7 · H10 — js/devol.js
      else if (t.key === 'embaj'){ if (window.F7EMB) F7EMB.abrir(); }   // FASE 7 · H11 — js/embajadores.js
    });
    grid.appendChild(tile);
  });
  if (window.F7AYUDA) F7AYUDA.tileVivo();   // FASE 7 · H7 — «sin asignar» en vivo
}

/* Refresca al usuario en sesión desde el backend (fuente de verdad: la
   hoja USUARIOS) y actualiza avatar, nombre y rol del inicio. Corrige el
   caso de una sesión vieja guardada antes de subir/cambiar la foto. */
async function refrescarUsuarioActual_(){
  if (!currentUser || !currentUser.id) return;
  if (esAgencia_()) return;   // FASE 6.2 — la agencia se refresca con agInicio
  try{
    const fresco = await apiGet('me', { usuarioId: currentUser.id });
    if (!fresco || fresco.encontrado === false) return;
    /* FASE 3.1 — si el ADMIN le cambió los roles mientras estaba dentro,
       hay que repintar los tiles del inicio: si no, seguiría viendo los
       de antes hasta cerrar sesión. */
    const rolesAntes = misRoles_(currentUser).join(',');
    currentUser = Object.assign({}, currentUser, fresco);
    if (misRoles_(currentUser).join(',') !== rolesAntes) pintarTiles_(currentUser);
    guardarSesion_(currentUser);
    $('#welcome-name').textContent = (currentUser.nombre || '').split(' ').slice(0,2).join(' ');
    $('#welcome-rol').textContent  = misRoles_(currentUser).join(' · ') || (currentUser.rol || '');
    const av = $('#welcome-avatar');
    av.onerror = function(){ this.onerror = null; this.src = USR_FOTO_FALLBACK; };
    av.src = driveImg_(currentUser.fotoUrl);
    uchipPintar_(currentUser);   // 05/09/2026 — y con él las cabeceras
  }catch(_){}
}

/* 05/09/2026 — la foto de la barra de Bienvenida abre el mismo visor con
   zoom que usa el chip de las cabeceras. */
$('#welcome-av-btn')?.addEventListener('click', ()=> uchipZoom_());

$('#btn-logout')?.addEventListener('click', async ()=>{
  const r = await Swal.fire({ icon:'question', title:'¿Cerrar sesión?', showCancelButton:true, confirmButtonText:'Salir', cancelButtonText:'Cancelar' });
  if (!r.isConfirmed) return;
  cerrarSesion_(); pinBuffer=''; pintarPinDots_(); showView('login');
});

/* ============================================================
 * MÓDULO COMERCIAL (Parte 2)
 * ============================================================ */
let COM = { catalogo:null, ubic:null, registros:[], filtroTexto:'',
            filtroEstado:'__ALL__', filtroAsesor:'__ALL__',
            filtroPrograma:'__ALL__',            // Fase 25.1 — nueva pastilla
            agenda:{ desde:'', hasta:'' },       // F7 · H12 — fecha de asesoría agendada (día o rango)
            sheetKey:null,                       // Fase 25.1 — hoja de filtros abierta
            editId:null,
            estadoBloq:false,                    // AJUSTE 09/09/2026 — candado del estado INSCRITO
            sig:'', pollTimer:null, pollMs:12000, cargando:false };

/* Navegación por data-go (botones "volver") */
document.addEventListener('click', (e)=>{
  const b = e.target.closest('[data-go]');
  if (b){ showView(b.getAttribute('data-go')); }
});

async function abrirComercial_(){
  showView('comercial');
  // Fase 14: visibilidad de los iconos del header por rol.
  const dashBtn = $('#com-dashboard-btn');
  /* FASE 3.1 — el Dashboard lo ve quien tenga un rol con acceso al
     embudo; un COMERCIAL que además sea CONTADOR sí lo ve. */
  if (dashBtn) dashBtn.style.display = tengoRol_('DESARROLLADOR','SUPERUSUARIO','CONTADOR') ? '' : 'none';
  const crmBtn = $('#com-crm-btn');
  if (crmBtn){
    const verCRM = tengoRol_('DESARROLLADOR','SUPERUSUARIO','COMERCIAL'); // Cambio 2
    crmBtn.style.display = verCRM ? '' : 'none';
  }
  try{
    if (!COM.catalogo){
      /* RENDIMIENTO 07/08/2026 — un solo viaje en vez de tres.
         Antes: getCatalogoComercial + getUbicaciones en paralelo y DESPUÉS
         listComercial. Eran tres ejecuciones de Apps Script, cada una pagando
         su propio arranque de contenedor (~1,3 s medidos) y abriendo el libro
         de cero. 'comercialInit' devuelve las tres cosas de una. */
      const ini = await apiGet('comercialInit', { usuarioId: currentUser.id }, { vista: 'comercial' });
      COM.catalogo = ini.catalogo;
      COM.ubic     = ini.ubicaciones;
      /* FASE 5.1 — la vista ve solo la temporada elegida (filtro local). */
      TEMP.set(ini.temporadas); TEMP.montar('comercial');
      COM.todos     = ini.registros || [];
      COM.registros = TEMP.filtrar(COM.todos);
      COM.sig       = JSON.stringify(ini.registros);
      renderFiltros_(); renderCards_();
    } else {
      // Fase 25 (Ajuste 1): el loader solo en la PRIMERA carga, viniendo de Inicio.
      // Si ya hay tarjetas en memoria, la vista se refresca en silencio.
      await recargarComercial_(COM.registros.length > 0);
    }
  }catch(e){ if (esCorte_(e)) return; Swal.fire({icon:'error', title:'No se pudo cargar', text:String(e.message||e)}); }
}

/* Fase 25 (Ajuste 1) — El flag `silencioso` AHORA SÍ viaja a apiGet.
   Antes se recibía pero nunca se propagaba, así que el spinner global salía
   igual en los tres refrescos de segundo plano: visibilitychange (volver a la
   pestaña del navegador), el sondeo cada 12 s y la señal de Firebase.
   `forzar` = repintar aunque la firma no haya cambiado (tras guardar/eliminar). */
/* FASE 5.1 — al cambiar el año se recalcula lo visible, sin viajar. */
TEMP.alCambiar(() => {
  if (!COM.todos) return;
  COM.registros = TEMP.filtrar(COM.todos);
  COM.filtroAsesor = '__ALL__'; COM.filtroPrograma = '__ALL__'; COM.filtroEstado = '__ALL__';
  renderFiltros_(); renderCards_();
});

async function recargarComercial_(silencioso, forzar){
  const registros = await apiGet('listComercial', { usuarioId: currentUser.id },
                                 { silent: !!silencioso, vista: 'comercial' });
  const sig = JSON.stringify(registros);
  // En modo silencioso (sondeo en segundo plano) solo re-renderiza si algo
  // cambió realmente; así no se interrumpe el scroll/uso si no hay novedades.
  if (silencioso && !forzar && sig === COM.sig) return;
  COM.todos = registros || [];
  COM.registros = TEMP.filtrar(COM.todos);              // FASE 5.1
  COM.sig = sig;
  renderFiltros_(); renderCards_();     // Fase 25.1
}

/* ══════════════════════════════════════════════════════════════
   SINCRONIZACIÓN EN VIVO DEL TABLERO COMERCIAL
   ══════════════════════════════════════════════════════════════
   Objetivo: que las tarjetas se vean IGUALES en TODAS las pantallas,
   al instante, cuando cualquiera crea/edita/agenda/elimina un lead.

   Cómo funciona:
   • El backend actualiza un único valor /meta/comercial_rev (timestamp)
     cada vez que cambia algo del comercial.
   • El cliente escucha SOLO ese valor por Firebase (Realtime DB). No se
     transmiten datos de leads por ese canal → un COMERCIAL nunca ve leads
     de otros asesores.
   • Al ver que el valor cambió, recarga su lista YA FILTRADA POR ROL vía
     listComercial (la hoja es la única fuente de verdad) y re-renderiza
     solo si hubo cambios reales.

   Robustez: si Firebase no está disponible (SDK no cargó, sin API key,
   token o reglas), cae automáticamente al SONDEO cada 12 s. Así nunca se
   rompe nada respecto a la versión anterior.
   Arranca/para desde showView(). */

const FB = { listo:false, iniciando:null, ref:null, primed:false, refrescoTimer:null };

/* ¿Hay un modal/overlay abierto? No refrescar para no pisar una edición. */
function comercialOverlayAbierto_(){
  const abierto = id => { const el = document.getElementById(id); return !!el && !el.classList.contains('hidden'); };
  return abierto('modal-comercial') || abierto('modal-accion') || abierto('sep-chat') ||
         abierto('com-fsheet') ||                       // Fase 25.1
         (window.Swal && typeof Swal.isVisible === 'function' && Swal.isVisible());
}

/* Recarga la lista (filtrada por rol) evitando solaparse y sin pisar modales. */
async function comercialRefrescar_(){
  if (document.hidden) return;
  if (COM.cargando) return;
  if (comercialOverlayAbierto_()){          // reintenta cuando se cierre el modal
    clearTimeout(FB.refrescoTimer);
    FB.refrescoTimer = setTimeout(comercialRefrescar_, 1500);
    return;
  }
  COM.cargando = true;
  try { await recargarComercial_(true); } catch(_){} finally { COM.cargando = false; }
}
/* Agrupa varios cambios seguidos en un solo refresco (debounce 400 ms). */
function comercialAgendarRefresco_(){
  clearTimeout(FB.refrescoTimer);
  FB.refrescoTimer = setTimeout(comercialRefrescar_, 400);
}

/* ── Firebase: inicia sesión una sola vez con el custom token del backend ── */
async function fbAsegurarSesion_(){
  if (FB.listo) return;
  if (FB.iniciando) return FB.iniciando;
  FB.iniciando = (async ()=>{
    if (!window.firebase || !firebase.database || !firebase.auth) throw new Error('SDK Firebase no cargado');
    // Fase 25 (Ajuste 1): silent → volver a Comercial no dispara el spinner.
    const r = await apiGet('tokenChat', { usuarioId: currentUser.id }, { silent:true });  // endpoint ya existente
    if (!r || !r.token) throw new Error('tokenChat sin token');
    const cfg = r.firebase || {};
    if (!cfg.apiKey) throw new Error('FIREBASE_API_KEY vacía en CONFIGURACION');
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    await firebase.auth().signInWithCustomToken(r.token);  // el SDK mantiene la sesión (renueva solo)
    FB.listo = true;
  })();
  try { await FB.iniciando; } finally { FB.iniciando = null; }
}

/* ── Escucha /meta/comercial_rev (solo la señal, sin datos de leads) ── */
function fbEscucharComercial_(){
  if (!window.firebase || !firebase.database) return;
  fbDejarDeEscuchar_();
  FB.primed = false;
  FB.ref = firebase.database().ref('meta/comercial_rev');
  FB.ref.on('value',
    ()=>{
      if (!FB.primed){ FB.primed = true; return; }   // ignora el snapshot inicial (ya cargamos con listComercial)
      comercialAgendarRefresco_();
    },
    (err)=>{                                          // sin permiso de lectura u otro error → sondeo
      console.warn('RT /meta/comercial_rev no disponible, uso sondeo:', err && err.message || err);
      fbDejarDeEscuchar_();
      comercialIniciarPolling_();
    });
}
function fbDejarDeEscuchar_(){
  if (FB.ref){ try { FB.ref.off(); } catch(_){} FB.ref = null; }
  clearTimeout(FB.refrescoTimer); FB.refrescoTimer = null;
}

/* ── Encendido/apagado del modo "en vivo" (lo llama showView) ── */
async function comercialLiveOn_(){
  try {
    await fbAsegurarSesion_();      // Firebase listo
    comercialDetenerPolling_();     // no hace falta el sondeo
    fbEscucharComercial_();         // escucha la señal en tiempo real
  } catch (e){
    console.warn('Tiempo real no disponible, uso sondeo cada 12 s:', e && e.message || e);
    comercialIniciarPolling_();     // fallback seguro
  }
}
function comercialLiveOff_(){
  fbDejarDeEscuchar_();
  comercialDetenerPolling_();
}

/* ── Fallback: sondeo cada 12 s (idéntico patrón al chat) ── */
async function comercialTick_(){
  if (document.hidden) return;
  if (COM.cargando) return;
  if (comercialOverlayAbierto_()) return;
  COM.cargando = true;
  try { await recargarComercial_(true); } catch(_){} finally { COM.cargando = false; }
}
function comercialIniciarPolling_(){
  comercialDetenerPolling_();
  COM.pollTimer = setInterval(comercialTick_, COM.pollMs);
}
function comercialDetenerPolling_(){
  if (COM.pollTimer){ clearInterval(COM.pollTimer); COM.pollTimer = null; }
}

/* Al regresar a la pestaña, refresca de inmediato (en vivo o por sondeo). */
document.addEventListener('visibilitychange', ()=>{
  if (document.hidden) return;
  if (FB.ref) comercialAgendarRefresco_();
  else if (COM.pollTimer) comercialTick_();
});

/* ══════════════════════════════════════════════════════════════
   FILTROS DE LA VISTA COMERCIAL (Fase 25.1)
   ══════════════════════════════════════════════════════════════
   Antes: dos filas de pastillas con scroll horizontal (una por asesor,
   otra por estado). Ahora: TRES pastillas fijas en una sola línea —
   «Todos los asesores» · «Todos los programas» · «Todos los leads».

   • Al tocar una, se abre una hoja inferior con sus opciones (con
     icono, conteo y check de selección).
   • Al elegir un valor, la pastilla se renombra con ese valor, se pinta
     y aplica el filtro.
   • Al volver a tocarla, la PRIMERA opción de la hoja es «Todos los X»:
     la devuelve a su estado inicial y quita el filtro.

   Los filtros son EN CASCADA: Asesor → Programa → Estado. Los conteos
   de cada nivel se calculan sobre el nivel anterior, así nunca ofrece
   una opción que devuelva cero tarjetas. Cambiar un nivel superior
   reinicia los inferiores.

   El rol COMERCIAL no ve la pastilla de Asesor (solo tiene sus leads):
   la fila se reparte entre las dos restantes.
   ══════════════════════════════════════════════════════════════ */

const SIN_ASESOR   = '— Sin asesor —';
const SIN_PROGRAMA = '— Sin programa —';

const FILTROS_DEF = [
  { key:'asesor',   allLabel:'Todos los asesores',  titulo:'Filtrar por asesor',   ic:'👤', color:'#263143' },
  { key:'programa', allLabel:'Todos los programas', titulo:'Filtrar por programa', ic:'🎓', color:'#0891b2' },
  { key:'estado',   allLabel:'Todos los leads',     titulo:'Filtrar por estado',   ic:'🏷️', color:'#263143' }
];

const CHEVRON_SVG = '<svg class="fpill__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

function normAsesor_(r){   return String(r.asesor  ||'').trim() || SIN_ASESOR; }
function normPrograma_(r){ return String(r.programa||'').trim() || SIN_PROGRAMA; }

/* En la pastilla el asesor va en corto (2 palabras, igual que el saludo de
   Inicio): "MARIA ALEJANDRA SANABRIA CEPEDA" no cabe en un tercio de pantalla.
   El nombre completo queda en la hoja de opciones y en el tooltip. */
function nombreCortoAsesor_(n){
  const s = String(n||'').trim();
  if (s.startsWith('—')) return s;                 // "— Sin asesor —" va tal cual
  return s.split(/\s+/).slice(0, 2).join(' ');
}

function valFiltro_(key){
  return key === 'asesor' ? COM.filtroAsesor
       : key === 'programa' ? COM.filtroPrograma
       : COM.filtroEstado;
}
/* Cambiar un nivel superior reinicia los inferiores (evita filtros huérfanos). */
function setFiltro_(key, valor){
  if (key === 'asesor'){ COM.filtroAsesor = valor; COM.filtroPrograma = '__ALL__'; COM.filtroEstado = '__ALL__'; }
  else if (key === 'programa'){ COM.filtroPrograma = valor; COM.filtroEstado = '__ALL__'; }
  else { COM.filtroEstado = valor; }
}

/* ── Bases en cascada ──
   5.5-D — la cascada arranca DESPUÉS del buscador: el número de cada
   pastilla y de cada opción es exactamente lo que queda en pantalla. */
function comTexto_(){
  const txt = normBusq_(String(COM.filtroTexto || '').trim());
  const base = comAgendaFiltra_(COM.registros);   // F7 · H12 — antes que todo, como el buscador
  if (!txt) return base;
  return base.filter(r =>
    normBusq_(`${r.nombres} ${r.apellidos}`).includes(txt) ||
    String(r.whatsapp||'').includes(txt) ||
    normBusq_(r.usuarioWhatsapp).includes(txt) ||
    normBusq_(r.correo).includes(txt));
}
function baseAsesor_(){
  const base = comTexto_();
  if (COM.filtroAsesor === '__ALL__') return base;
  return base.filter(r => normAsesor_(r) === COM.filtroAsesor);
}
function basePrograma_(){
  const b = baseAsesor_();
  if (COM.filtroPrograma === '__ALL__') return b;
  return b.filter(r => normPrograma_(r) === COM.filtroPrograma);
}
/* Registros visibles antes del filtro de estado (lo usa renderCards_). */
function registrosVisibles_(){ return basePrograma_(); }
/* Registros tras los TRES filtros (sin el buscador de texto). */
function baseEstado_(){
  const b = basePrograma_();
  if (COM.filtroEstado === '__ALL__') return b;
  return b.filter(r => r.estado === COM.filtroEstado);
}

function iconoPrograma_(nombre){
  const p = (COM.catalogo?.programas || []).find(x => x.nombre === nombre);
  return p && p.iconoUrl ? p.iconoUrl : '';
}
function estadoDef_(clave){
  return (COM.catalogo?.estados || []).find(e => e.clave === clave) || null;
}

/* ── Opciones de cada hoja (con conteo, calculadas sobre su base) ── */
function opcionesFiltro_(key){
  if (key === 'asesor'){
    const c = {};
    comTexto_().forEach(r => { const k = normAsesor_(r); c[k] = (c[k]||0)+1; });
    return Object.keys(c).sort((a,b)=>a.localeCompare(b))
      .map(k => ({ valor:k, label:k, count:c[k], ic:'👤' }));
  }
  if (key === 'programa'){
    const c = {};
    baseAsesor_().forEach(r => { const k = normPrograma_(r); c[k] = (c[k]||0)+1; });
    return Object.keys(c).sort((a,b)=>a.localeCompare(b))
      .map(k => ({ valor:k, label:k, count:c[k], img: iconoPrograma_(k), ic:'🎓' }));
  }
  const c = {};
  basePrograma_().forEach(r => { c[r.estado] = (c[r.estado]||0)+1; });
  return (COM.catalogo?.estados || [])
    .filter(e => c[e.clave])
    .map(e => ({ valor:e.clave, label:e.label, count:c[e.clave], color:e.color }));
}
/* Total de la opción «Todos los X» de cada hoja. */
function totalFiltro_(key){
  if (key === 'asesor')   return comTexto_().length;
  if (key === 'programa') return baseAsesor_().length;
  return basePrograma_().length;
}
/* Conteo que muestra la pastilla ya seleccionada. */
function conteoPill_(key){
  if (key === 'asesor')   return baseAsesor_().length;
  if (key === 'programa') return basePrograma_().length;
  return baseEstado_().length;
}

/* ── Render de la fila de 3 pastillas ── */
function renderFiltros_(){
  const cont = $('#com-filters'); if (!cont) return;
  const esComercial = String(currentUser?.rol||'').toUpperCase() === 'COMERCIAL';
  if (esComercial) COM.filtroAsesor = '__ALL__';   // no puede filtrar por asesor

  const defs = FILTROS_DEF.filter(f => !(f.key === 'asesor' && esComercial));
  cont.innerHTML = defs.map(fpillHtml_).join('') + comAgendaPillHtml_();
  defs.forEach(f => $('#fp-'+f.key)?.addEventListener('click', ()=> abrirSheetFiltro_(f.key)));
  $('#fp-agenda')?.addEventListener('click', comAgendaSheet_);
}

/* ══ FASE 7 · H12 (pliego 8.5) — «Fecha de asesoría agendada» ══
   Un día o un rango sobre la FECHA DE LA CITA (FECHA_HORA_AGENDADA, que ya
   viene en la lista: fechaHoraAgendadaRaw), no sobre la inscripción. Filtro
   local, sin viaje; se combina con el buscador y las tres pastillas. */
function comAgendaFiltra_(l){
  const a = COM.agenda || {};
  if (!a.desde && !a.hasta) return l;
  return l.filter(r => { const d = String(r.fechaHoraAgendadaRaw || '').slice(0, 10);
    return d && (!a.desde || d >= a.desde) && (!a.hasta || d <= a.hasta); });
}
function comAgendaTxt_(iso){ const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; }
function comAgendaPillHtml_(){
  const a = COM.agenda || {}, on = !!(a.desde || a.hasta);
  const label = !on ? 'Fecha de asesoría'
    : (a.desde && a.hasta && a.desde === a.hasta) ? 'Asesoría ' + comAgendaTxt_(a.desde)
    : 'Asesoría ' + (a.desde ? comAgendaTxt_(a.desde) : '…') + ' – ' + (a.hasta ? comAgendaTxt_(a.hasta) : '…');
  return `<button class="fpill ${on?'is-on':''}" id="fp-agenda" style="--fp:#263143" title="Filtrar por la fecha de la asesoría agendada" aria-haspopup="dialog">
    <span class="fpill__ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
    <span class="fpill__label">${esc_(label)}</span>
    ${on ? `<span class="fpill__count">${comTexto_().length}</span>` : ''}
    ${CHEVRON_SVG}
  </button>`;
}
function comAgendaSheet_(){
  const sheet = $('#com-fsheet'), lista = $('#fsheet-list'); if (!sheet || !lista) return;
  const borr = Object.assign({ desde:'', hasta:'' }, COM.agenda);
  const hoy = new Date(); const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const man = new Date(hoy.getTime() + 864e5);
  $('#fsheet-title').textContent = 'Fecha de asesoría agendada';
  const pintar = () => {
    const prev = COM.agenda; COM.agenda = borr; const n = comAgendaFiltra_(COM.registros).length; COM.agenda = prev;
    lista.innerHTML = `<div class="com-ag">
        <div class="com-ag__r">
          <button type="button" class="fpill" data-ag="hoy">Hoy</button>
          <button type="button" class="fpill" data-ag="man">Mañana</button>
        </div>
        <div class="com-ag__r">
          <button type="button" class="btn btn-ghost" data-agr="desde">Desde: <b>${borr.desde ? comAgendaTxt_(borr.desde) : 'sin límite'}</b></button>
          <button type="button" class="btn btn-ghost" data-agr="hasta">Hasta: <b>${borr.hasta ? comAgendaTxt_(borr.hasta) : 'sin límite'}</b></button>
        </div>
        <p class="com-ag__n">${(borr.desde || borr.hasta) ? n + ' con la asesoría en esas fechas (incluye ambas)' : 'Elige un día, Desde, Hasta o los dos. Es la fecha de la cita, no la de inscripción.'}</p>
        <div class="com-ag__r">
          <button type="button" class="btn btn-ghost" data-aga="quitar">Quitar fecha</button>
          <button type="button" class="btn btn-primary" data-aga="aplicar">Aplicar</button>
        </div></div>`;
    lista.querySelectorAll('[data-ag]').forEach(b => b.addEventListener('click', () => {
      const d = iso(b.dataset.ag === 'hoy' ? hoy : man); borr.desde = d; borr.hasta = d; pintar(); }));
    lista.querySelectorAll('[data-agr]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.agr, y = hoy.getFullYear();
      if (typeof RUEDA === 'undefined' || !RUEDA.abrir) return;
      RUEDA.abrir({ modo:'fecha', titulo: k === 'desde' ? 'Desde' : 'Hasta', desde: y - 1, hasta: y + 1,
        valor: borr[k] || '', fechaDef: (borr.desde || iso(hoy)),
        onOk: v => { borr[k] = v || ''; if (borr.desde && borr.hasta && borr.desde > borr.hasta) { const t = borr.desde; borr.desde = borr.hasta; borr.hasta = t; } pintar(); } });
    }));
    lista.querySelector('[data-aga="quitar"]').addEventListener('click', () => { COM.agenda = { desde:'', hasta:'' }; cerrarSheetFiltro_(); renderFiltros_(); renderCards_(); });
    lista.querySelector('[data-aga="aplicar"]').addEventListener('click', () => { COM.agenda = borr; cerrarSheetFiltro_(); renderFiltros_(); renderCards_(); });
  };
  pintar();
  sheet.classList.remove('hidden');
  sheet.setAttribute('aria-hidden','false');
}

function fpillHtml_(f){
  const val = valFiltro_(f.key);
  const on  = val !== '__ALL__';
  let label = f.allLabel, color = f.color, icHtml = `<span class="fpill__ic">${f.ic}</span>`;

  if (on){
    if (f.key === 'estado'){
      const e = estadoDef_(val);
      label = e ? e.label : val;
      color = e ? e.color : f.color;
      icHtml = `<span class="fpill__dot"></span>`;
    } else if (f.key === 'programa'){
      label = val;
      const img = iconoPrograma_(val);
      if (img) icHtml = `<span class="fpill__ic"><img src="${esc_(img)}" alt=""></span>`;
    } else {
      label = val;   // 5.5-D — nombre completo (parte en dos líneas si no cabe)
    }
  }
  const titulo = on ? val : f.allLabel;             // tooltip con el valor completo
  return `<button class="fpill ${on?'is-on':''}" id="fp-${f.key}" style="--fp:${color}"
      title="${esc_(titulo)}" aria-haspopup="dialog">
    ${icHtml}
    <span class="fpill__label">${esc_(label)}</span>
    <span class="fpill__count">${conteoPill_(f.key)}</span>
    ${CHEVRON_SVG}
  </button>`;
}

/* ── Hoja inferior con las opciones ── */
function abrirSheetFiltro_(key){
  const f = FILTROS_DEF.find(x => x.key === key); if (!f) return;
  const sheet = $('#com-fsheet'), lista = $('#fsheet-list'); if (!sheet || !lista) return;
  COM.sheetKey = key;
  $('#fsheet-title').textContent = f.titulo;

  const actual = valFiltro_(key);
  let html = foptHtml_({ valor:'__ALL__', label:f.allLabel, count:totalFiltro_(key), ic:f.ic },
                       actual === '__ALL__', true);
  opcionesFiltro_(key).forEach(o => { html += foptHtml_(o, actual === o.valor, false); });
  lista.innerHTML = html;
  lista.scrollTop = 0;

  $$('#fsheet-list .fopt').forEach(b => b.addEventListener('click', ()=>{
    setFiltro_(key, b.dataset.valor);
    cerrarSheetFiltro_();
    renderFiltros_(); renderCards_();
  }));

  sheet.classList.remove('hidden');
  sheet.setAttribute('aria-hidden','false');
}
function foptHtml_(o, sel, esAll){
  const ic = o.color   ? `<span class="fopt__dot" style="background:${o.color}"></span>`
           : o.img     ? `<span class="fopt__ic"><img src="${esc_(o.img)}" alt=""></span>`
           :             `<span class="fopt__ic">${o.ic || '•'}</span>`;
  return `<button class="fopt ${sel?'is-sel':''} ${esAll?'is-all':''}" data-valor="${esc_(o.valor)}">
    ${ic}
    <span class="fopt__label">${esc_(o.label)}</span>
    <span class="fopt__count">${o.count}</span>
    <span class="fopt__check">✓</span>
  </button>`;
}
function cerrarSheetFiltro_(){
  const sheet = $('#com-fsheet'); if (!sheet) return;
  sheet.classList.add('hidden');
  sheet.setAttribute('aria-hidden','true');
  COM.sheetKey = null;
}
document.addEventListener('click', (e)=>{ if (e.target.closest('[data-fsheet-close]')) cerrarSheetFiltro_(); });
document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') cerrarSheetFiltro_(); });

/* ── Tarjetas ── */
/* Normaliza texto para el buscador: minúsculas, sin tildes y con ñ→n
   (así "carreño" encuentra "carreno" y al revés). NFD descompone la ñ en
   n + tilde combinada; al quitar las marcas diacríticas la ñ queda como n. */
function normBusq_(s){
  return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}

function renderCards_(){
  const cont = $('#com-cards'); const empty = $('#com-empty'); if (!cont) return;
  /* baseEstado_ ya trae buscador + asesor + programa + estado (5.5-D). */
  const list = baseEstado_();
  empty.classList.toggle('hidden', list.length > 0);
  /* 5.5-D — 1.268 tarjetas de una vez eran 3 s y 1,7 MB de DOM: por tandas. */
  tandaPintar_(cont, list, r => cardHtml_(r), r => bindCard_(r));
}

function fuenteIcon_(nombre){
  const f = (COM.catalogo?.fuentes || []).find(x => x.nombre === nombre);
  return f && f.iconoUrl ? `<img src="${f.iconoUrl}" alt="">` : '';
}
function esc_(s){ return String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

function cardHtml_(r){
  const puedeEliminar = comPuedePurgar_();   // AJUSTE 4 (19/08/2026)
  const verIc='img/mostrar.png';
  const editIc='img/base_de_datos.webp';
  const chatIc='img/chat.webp';
  const delIc='img/base_de_datos.webp';
  return `<div class="com-card" id="card-${r.id}">
    <div class="com-card__stripe" style="background:${r.estadoColor}"></div>
    <div class="com-card__top">
      <div class="com-card__head">
        <h3 class="com-card__name">${esc_(r.nombres)} ${esc_(r.apellidos)}</h3>
        ${r.correo?`<div class="com-card__email">📧 ${esc_(r.correo)}</div>`:''}
      </div>
      <div class="com-card__tag">
        <span class="com-badge" style="background:${r.estadoColor}">${esc_(r.estadoLabel)}</span>
        <span class="com-card__id">${r.id}</span>
        ${notaEsquinaHtml_(r)}
      </div>
    </div>
    <div class="com-card__meta">
      <span>📱 ${esc_(r.whatsapp)}</span>
      ${r.usuarioWhatsapp?`<span>🆔 @${esc_(r.usuarioWhatsapp)}</span>`:''}
      ${r.programa?`<span>🎓 ${esc_(r.programa)}</span>`:''}
      ${r.fuente?`<span>${fuenteIcon_(r.fuente)} ${esc_(r.fuente)}</span>`:''}
      ${r.asesor?`<span>👤 ${esc_(r.asesor)}</span>`:''}
      ${window.REGQR ? REGQR.chip(r) : ''}
    </div>
    ${r.fechaHoraAgendada?`<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <span class="com-card__agenda">🗓️ ${esc_(r.fechaHoraAgendada)}</span>
      ${r.meetLink?`<a class="btn-meet" href="${esc_(r.meetLink)}" target="_blank" rel="noopener">▶ Entrar a Meet</a>`:''}
    </div>`:''}
    <div class="com-card__actions">
      <button class="act-btn act-accion" data-act="accion">✈️ Acción</button>
      <button class="act-btn act-ver" data-act="ver"><img src="${verIc}">Ver</button>
      <button class="act-btn act-editar" data-act="editar">✏️ Editar</button>
      <button class="act-btn act-chat${r.tieneNotas?' act-chat--notas':''}" data-act="chat"><img src="${chatIc}">Notas</button>
      ${puedeEliminar?`<button class="act-btn act-eliminar" data-act="eliminar">🗑 Eliminar</button>`:''}
    </div>
  </div>`;
}

/* AJUSTES FASE 5 (09/10/2026) — ÚLTIMA NOTA EN LA ESQUINA.
   Viene en la misma lista (ultNota 'aaaa-mm-ddTHH:mm', sin otro viaje).
   Se lee de un vistazo: "hoy 3:15 p. m.", "ayer", "hace 4 días" o la
   fecha; el color dice qué tan fresco está el contacto. */
const NOTA_MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function notaFecha_(iso){
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(String(iso || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
}
function notaCuando_(iso, ahora){
  const d = notaFecha_(iso); if (!d) return null;
  const hoy = ahora ? new Date(ahora) : new Date();
  const dias = Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) -
                           new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  let h = d.getHours(); const mi = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'p. m.' : 'a. m.'; h = h % 12 || 12;
  const hora = h + ':' + mi + ' ' + ap;
  const fecha = d.getDate() + ' ' + NOTA_MESES[d.getMonth()] + (d.getFullYear() !== hoy.getFullYear() ? ' ' + d.getFullYear() : '');
  let txt, nivel;
  if (dias <= 0)      { txt = 'Hoy ' + hora; nivel = 'hoy'; }
  else if (dias === 1){ txt = 'Ayer ' + hora; nivel = 'ayer'; }
  else if (dias < 7)  { txt = 'Hace ' + dias + ' días'; nivel = 'semana'; }
  else                { txt = fecha; nivel = 'vieja'; }
  return { txt, nivel, completo: 'Última nota: ' + fecha + ' · ' + hora };
}
function notaEsquinaHtml_(r){
  const c = r && r.ultNota ? notaCuando_(r.ultNota) : null;
  if (!c) return '';
  return `<span class="com-card__nota com-card__nota--${c.nivel}" title="${esc_(c.completo)}" aria-label="${esc_(c.completo)}">📝 ${esc_(c.txt)}</span>`;
}
/* Tras enviar una nota: se parcha la fila en memoria y SOLO la esquina
   y el botón de esa tarjeta (sin recargar la lista). */
function notaParche_(leadId){
  const d = new Date();
  const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') +
              'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  (COM.todos || []).forEach(r => { if (String(r.id) === String(leadId)) { r.ultNota = iso; r.tieneNotas = true; } });
  const card = document.getElementById('card-' + leadId); if (!card) return;
  const tag = card.querySelector('.com-card__tag');
  const html = notaEsquinaHtml_({ ultNota: iso });
  const vieja = tag && tag.querySelector('.com-card__nota');
  if (vieja) vieja.outerHTML = html; else if (tag) tag.insertAdjacentHTML('beforeend', html);
  card.querySelector('[data-act="chat"]')?.classList.add('act-chat--notas');
}

function bindCard_(r){
  const card = $('#card-'+r.id); if (!card) return;
  card.querySelector('[data-act="accion"]')?.addEventListener('click', ()=> abrirModalAccion_(r));
  card.querySelector('[data-act="ver"]')?.addEventListener('click', ()=> verComercial_(r.id));
  card.querySelector('[data-act="editar"]')?.addEventListener('click', ()=> abrirModalComercial_(r));
  card.querySelector('[data-act="chat"]')?.addEventListener('click', ()=> abrirChat_(r));
  card.querySelector('[data-act="eliminar"]')?.addEventListener('click', ()=> eliminarComercial_(r));
}

/* ── Buscar ── */
$('#com-search')?.addEventListener('input', (e)=>{ COM.filtroTexto = e.target.value; renderFiltros_(); renderCards_(); });
$('#com-dashboard-btn')?.addEventListener('click', ()=>{ abrirDashboard_(); });
/* Fase 14: botón CRM → abre el CRM de BuilderBot en pestaña nueva */
$('#com-crm-btn')?.addEventListener('click', ()=>{
  const url = APP_CFG.CRM_CHAT_URL;
  if (!url){ Swal.fire({icon:'info', title:'CRM no configurado', text:'Pídele al desarrollador que configure el enlace del CRM.'}); return; }
  window.open(url, '_blank', 'noopener');
});

/* ── Detalle (Ver) ── */
async function verComercial_(id){
  /* 5.5-D — cabecera antes que datos: la vista se abre al instante con el
     nombre y el estado de la fila (la capa 5 pone la silueta del cuerpo).
     Si se sale antes de que llegue, la lectura se corta y no se pinta. */
  const fila = (COM.registros || []).find(x => x.id === id);
  $('#com-detalle').innerHTML = fila ? `<div class="detalle-card"><div class="detalle-hero">
      <h2>${esc_(fila.nombres)} ${esc_(fila.apellidos)}</h2>
      <span class="com-badge" style="background:${fila.estadoColor}">${esc_(fila.estadoLabel)}</span></div></div><div id="com-detalle-cuerpo"></div>` : '<div id="com-detalle-cuerpo"></div>';
  showView('comercial-detalle');
  COM.verPedido = id;
  try{
    /* 🔴 ARREGLO 19/08/2026 (regresión de la Fase 3.1 · Entrega 1).
       Desde que la vista Comercial tiene puerta por rol, TODA llamada
       suya tiene que decir quién la hace. Estas dos —ver el detalle y
       verificar el WhatsApp— iban sin usuarioId y el servidor las
       rechazaba con "Sesión inválida", que en pantalla salía como
       "No se pudo verificar el número": nadie podía crear un lead. */
    const r = await apiGet('verComercial', { id, usuarioId: currentUser.id }, { vista: 'comercial-detalle' });
    if (COM.verPedido !== id || !$('#view-comercial-detalle')?.classList.contains('active')) return;
    COM.detalleActual = r;
    const puedeEliminar = comPuedePurgar_();   // AJUSTE 4 (19/08/2026)
    const d = (l,v)=>`<div class="d-item"><label>${l}</label><div class="d-val">${esc_(v)||'—'}</div></div>`;
    const traza = (r.trazabilidad||[]).map(t=>{
      const i = String(t).indexOf(',');
      const est = i>0 ? t.slice(0,i) : t; const fec = i>0 ? t.slice(i+1).trim() : '';
      return `<li><b>${esc_(est)}</b>${fec?` · ${esc_(fec)}`:''}</li>`;
    }).join('');
    const hayCiclo = r.enSeguimiento || (r.seguimientos||[]).some(s=>s.prog||s.enviado);
    const segHtml = !hayCiclo ? '' : `<div class="det-seg-box"><h4>🔔 Ciclo de seguimientos</h4><div class="det-seg-list">` +
      (r.seguimientos||[]).map(s=>`
        <div class="det-seg-row${s.actual?' actual':''}">
          <div class="det-seg-info">
            <b>${esc_(s.label)}${s.actual?' · actual':''}</b>
            <span class="det-seg-when">${s.prog?esc_(s.prog):'—'}</span>
          </div>
          <span class="seg-state${s.enviado?'':' pend'}">${s.enviado?'✅ enviado':(s.prog?'⏳ pendiente':'—')}</span>
        </div>`).join('') + `</div></div>`;
    $('#com-detalle').innerHTML = `
      <div class="detalle-card">
        <div class="detalle-hero">
          <h2>${esc_(r.nombres)} ${esc_(r.apellidos)}</h2>
          <span class="com-badge" style="background:${r.estadoColor}">${esc_(r.estadoLabel)}</span>
        </div>
        <div class="detalle-grid">
          ${d('ID', r.id)} ${d('Ingreso', r.fechaIngreso)}
          ${d('WhatsApp', r.whatsapp)} ${d('Teléfono', r.telefono)}
          ${r.usuarioWhatsapp ? `<div class="d-item full">${d('Usuario WhatsApp', '@' + r.usuarioWhatsapp)}</div>` : ''}
          <div class="d-item full">${d('Correo', r.correo)}</div>
          ${d('Departamento', r.departamento)} ${d('Municipio', r.municipio)}
          ${d('Fuente', r.fuente)} ${d('Asesor', r.asesor)}
          ${r.referido ? `<div class="d-item full">${d('Referidor(a)', r.referido)}</div>` : ''}
          ${window.REGQR ? REGQR.detalle(r, d) : ''}
          ${d('Programa', r.programa)} ${d('Promo', r.promo)}
          ${d('Clave de acceso', r.claveAcceso)} ${d('Asesoría agendada', r.fechaHoraAgendada)}
          ${d('Fecha realizada', r.fechaAsesoria)} ${d('Registró', r.usuario)}
        </div>
        ${r.meetLink?`<div style="padding:0 22px 8px;"><a class="btn-meet" href="${esc_(r.meetLink)}" target="_blank" rel="noopener">▶ Entrar a la reunión Meet</a></div>`:''}
        <div class="detalle-acciones">
          <button class="act-btn act-accion" id="det-accion">✈️ Acción</button>
          <button class="act-btn act-editar" id="det-editar">✏️ Editar</button>
          <button class="act-btn act-chat" id="det-chat">📝 Notas</button>
          ${puedeEliminar?`<button class="act-btn act-eliminar" id="det-eliminar">🗑 Eliminar</button>`:''}
        </div>
        ${segHtml}
        ${traza?`<div class="traza-box"><h4>📜 Trazabilidad</h4><ul class="traza-list">${traza}</ul></div>`:''}
      </div>`;
    $('#det-accion')?.addEventListener('click', ()=> abrirModalAccion_(r));
    $('#det-editar')?.addEventListener('click', ()=> abrirModalComercial_(r));
    $('#det-chat')?.addEventListener('click', ()=> abrirChat_(r));
    $('#det-eliminar')?.addEventListener('click', ()=> eliminarComercial_(r).then(()=> showView('comercial')));
  }catch(e){
    if (esCorte_(e)) return;
    if ($('#view-comercial-detalle')?.classList.contains('active')) showView('comercial');
    Swal.fire({icon:'error', title:'Error', text:String(e.message||e)});
  }
}

/* ── Eliminar ── */
/* AJUSTE 4 (19/08/2026) — quién puede eliminar con purga:
   SUPERUSUARIO, DESARROLLADOR y PROCESOS. Se usa el permiso que
   manda el servidor y, si la sesión guardada en el navegador es
   vieja y no lo trae, se cae a los roles. */
function comPuedePurgar_(){
  if (!currentUser) return false;
  if (currentUser.puedePurgar) return true;
  const roles = (typeof misRoles_ === 'function') ? (misRoles_(currentUser) || []) : [];
  return ['DESARROLLADOR','SUPERUSUARIO','PROCESOS'].some(x => roles.indexOf(x) >= 0);
}

/* Ajustes Fase 5 (09/10/2026) — lo que la purga borró del expediente
   de las fases 4 y 5 (documentos, ofertas, visa, verificación…). */
function purgaPartesExpediente_(f){
  f = f || {}; const p = [];
  if (f.documentos)    p.push(f.documentos + ' documento(s)');
  if (f.ofertas)       p.push(f.ofertas + ' selección(es) de oferta' + (f.cupos ? ' (' + f.cupos + ' cupo(s) devuelto(s))' : ''));
  if (f.visas)         p.push('su ficha de Visas');
  if (f.verificacion)  p.push('su Verificación Académica');
  if (f.recordatorios) p.push('sus recordatorios');
  return p;
}

/* AJUSTE 4 — Eliminar con PURGA: se lleva el lead, su ficha del
   Contador, su ficha de Nivel de Inglés, su formulario, todos sus
   archivos de Drive (definitivo, no papelera), su chat y su reunión.
   AUDITORIA no se toca. Se confirma escribiendo el ID del registro,
   porque la hoja COMERCIAL no tiene columna de documento. */
async function eliminarComercial_(r){
  if (!comPuedePurgar_()) return;
  const res = await Swal.fire({
    icon:'warning', title:'Eliminar definitivamente',
    html:`Se borra a <b>${esc_(r.nombres)} ${esc_(r.apellidos)}</b> y TODO su rastro: ` +
         `su lead, su ficha del <b>Contador</b>, su ficha de <b>Nivel de Inglés</b>, su ` +
         `<b>formulario</b>, sus <b>documentos</b>, sus <b>ofertas</b> (el cupo vuelve a la oferta), su ` +
         `<b>visa</b>, su <b>verificación académica</b>, sus <b>archivos de Drive</b>, sus <b>notas del chat</b> y su reunión.<br><br>` +
         `<small>Esto <b>no se puede deshacer</b> y los archivos no van a la papelera. ` +
         `Lo único que se conserva es el registro en <b>AUDITORÍA</b>.<br>` +
         `Escribe el ID <b>${esc_(r.id)}</b> para confirmar.</small>`,
    input:'text', inputPlaceholder:'ID del registro (ej. COM000645)',
    showCancelButton:true, confirmButtonText:'Eliminar', cancelButtonText:'Cancelar',
    confirmButtonColor:'#dc2626', focusCancel:true,
    inputValidator: v => (String(v||'').trim().toUpperCase() === String(r.id).trim().toUpperCase()
      ? undefined : 'Escribe el ID ' + r.id)
  });
  if (!res.isConfirmed) return;
  try{
    const out = await apiPost('purgarComercial', { id:r.id, usuarioId: currentUser.id, confirmar: res.value });
    await recargarComercial_(true, true);   // Fase 25: el apiPost ya mostró el loader
    const partes = [];
    if (out.filas.contador)   partes.push('su ficha del Contador');
    if (out.filas.nivel)      partes.push('su ficha de Nivel de Inglés');
    if (out.filas.formulario) partes.push('su formulario');
    if (out.filas.chat)       partes.push(out.filas.chat + ' mensaje(s) del chat');
    /* Ajustes Fase 5 — expediente de las fases 4 y 5. */
    partes.push(...purgaPartesExpediente_(out.filas));
    const fallidos = (out.archivos && out.archivos.fallidos) ? out.archivos.fallidos.length : 0;
    Swal.fire({ icon: fallidos ? 'warning' : 'success', title:'Eliminado',
      html: `Se borró el lead${partes.length ? ', ' + partes.join(', ') : ''} y ` +
            `${out.archivos.borrados} archivo(s) de Drive.` +
            (fallidos ? `<br><small>${fallidos} archivo(s) no se pudieron borrar de Drive.</small>` : '') });
  }catch(e){ Swal.fire({icon:'error', title:'No se pudo eliminar', text:String(e.message||e)}); }
}

/* ============================================================
 * MÓDULO DASHBOARD (Fase 8)
 * ------------------------------------------------------------
 * Consume el endpoint 'dashboard' (apiDashboard_) en un solo
 * viaje. Filtros: rango (mes_actual|acumulado) + asesor. Render
 * con Chart.js (ya cargado en index.html), count-up y refresco
 * silencioso. Toda la UI vive bajo #view-dashboard con prefijo dsh-.
 * ============================================================ */
const DASH = { rango:'mes_actual', asesor:'', data:null, charts:{}, asesoresCargados:false, bound:false };
const DASH_PALETA = ['#263143','#d6da09','#7c3aed','#2563eb','#0891b2','#c2792a','#16a34a','#ef4444','#06b6d4','#f59e0b'];

const DASH_KPI_DEF = [
  { k:'leadsTotales',        label:'Leads totales',        hint:'Total acumulado',     ic:'👥', bg:'rgba(37,99,235,.14)',  glow:'rgba(37,99,235,.16)' },
  { k:'asesoriasAgendadas',  label:'Asesorías agendadas',  hint:'Este mes',            ic:'📅', bg:'rgba(168,85,247,.14)', glow:'rgba(168,85,247,.16)' },
  { k:'inscripciones',       label:'Inscripciones',        hint:'Total acumulado',     ic:'✅', bg:'rgba(22,163,74,.14)',  glow:'rgba(22,163,74,.16)' },
  { k:'conversion',          label:'Conversión',           hint:'Inscripciones / Leads',ic:'📈', bg:'rgba(124,58,237,.14)', glow:'rgba(124,58,237,.16)', pct:true },
  { k:'asesoriasRealizadas', label:'Asesorías realizadas', hint:'Este mes',            ic:'🎯', bg:'rgba(8,145,178,.14)',  glow:'rgba(8,145,178,.16)' },
  { k:'ventasTotales',       label:'Ventas totales',       hint:'Total acumulado',     ic:'💰', bg:'rgba(214,218,9,.20)',  glow:'rgba(214,218,9,.20)', money:true }
];

function dashMoney_(v){ return '$ ' + Math.round(v).toLocaleString('es-CO'); }

/* MODO OSCURO (11/08) — Chart.js pinta sobre canvas y el CSS no lo alcanza:
   los colores fijos de las gráficas se leen del tema vivo. Si la variable no
   existe (tema claro sin la hoja nueva), manda el valor de siempre. */
function cssVar_(nombre, respaldo){
  try{ const v = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim(); return v || respaldo; }
  catch(e){ return respaldo; }
}
function dashCountUp_(el, to, opts){
  opts = opts || {};
  const dur = 900, t0 = performance.now(), reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (reduce){ el.textContent = opts.money ? dashMoney_(to) : (Number.isInteger(to)? to.toLocaleString('es-CO') : (Math.round(to*100)/100).toFixed(2)) + (opts.suf||''); return; }
  function step(t){
    const p = Math.min(1, (t - t0)/dur), e = 1 - Math.pow(1-p, 3), v = to * e;
    el.textContent = opts.money ? dashMoney_(v)
      : (Number.isInteger(to) ? Math.round(v).toLocaleString('es-CO') : (Math.round(v*100)/100).toFixed(2) + (opts.suf||''));
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

async function abrirDashboard_(){
  showView('dashboard');
  dashBind_();
  try { await dashLoad_(false); }
  catch(e){ if (esCorte_(e)) return; Swal.fire({icon:'error', title:'No se pudo cargar el dashboard', text:String(e.message||e)}); }
}

async function dashLoad_(silent){
  const d = await apiGet('dashboard', { usuarioId: currentUser.id, rango: DASH.rango, asesor: DASH.asesor }, { silent: !!silent, vista: 'dashboard' });
  DASH.data = d;
  if (!DASH.asesoresCargados){
    const sel = $('#dsh-asesor');
    sel.innerHTML = '<option value="">Todo el equipo</option>' +
      (d.asesores||[]).map(a => `<option value="${esc_(a)}">${esc_(a)}</option>`).join('');
    sel.value = DASH.asesor;
    DASH.asesoresCargados = true;
  }
  dashRenderAll_(d);
}

function dashBind_(){
  if (DASH.bound) return;
  DASH.bound = true;
  $('#dsh-seg-rango')?.addEventListener('click', (e)=>{
    const b = e.target.closest('button'); if (!b) return;
    $$('#dsh-seg-rango button').forEach(x => x.classList.toggle('on', x === b));
    DASH.rango = b.dataset.r;
    dashLoad_(true);
  });
  $('#dsh-asesor')?.addEventListener('change', (e)=>{ DASH.asesor = e.target.value; dashLoad_(true); });
  $('#dsh-refresh')?.addEventListener('click', ()=>{
    const b = $('#dsh-refresh'); b.classList.add('spin'); setTimeout(()=> b.classList.remove('spin'), 650);
    dashLoad_(true);
  });
}

function dashRenderAll_(d){
  const fecha = new Date().toLocaleDateString('es-CO', { day:'numeric', month:'long', year:'numeric' });
  $('#dsh-sub').textContent = (d.rango === 'mes_actual' ? 'Este mes' : 'Acumulado') +
    (d.asesor ? ' · ' + d.asesor : ' · Todo el equipo') + ' · ' + fecha;
  dashRenderKPIs_(d);
  dashDonut_('dsh-ch-prog','dsh-ctr-prog','dsh-lg-prog', d.leadsPorPrograma, 'Leads');
  dashRenderRend_(d);
  dashDonut_('dsh-ch-fuente','dsh-ctr-fuente','dsh-lg-fuente', d.leadsPorFuente, 'Leads');
  dashRenderEstados_(d);
  dashRenderInscPrograma_(d);
  dashRenderVentas_(d);
  dashRenderAlertas_(d);
  dashRenderMeta_(d);
  dashRenderMeses_(d);
}

function dashRenderKPIs_(d){
  const cont = $('#dsh-kpis');
  cont.innerHTML = DASH_KPI_DEF.map(def => `
    <div class="dsh-kpi" style="--kbg:${def.bg};--kglow:${def.glow};">
      <div class="dsh-kpi__ic">${def.ic}</div>
      <div class="dsh-kpi__label">${def.label}</div>
      <div class="dsh-kpi__value" data-k="${def.k}"></div>
      <div class="dsh-kpi__hint">${def.hint}</div>
    </div>`).join('');
  DASH_KPI_DEF.forEach(def=>{
    const el = cont.querySelector(`[data-k="${def.k}"]`);
    dashCountUp_(el, Number(d.kpis[def.k]||0), { money: !!def.money, suf: def.pct ? '%' : '' });
  });
}

function dashDestroy_(id){ if (DASH.charts[id]){ DASH.charts[id].destroy(); delete DASH.charts[id]; } }

function dashDonut_(canvasId, centerId, legendId, items, centerLabel){
  items = items || [];
  dashDestroy_(canvasId);
  const labels = items.map(i=>i.label), data = items.map(i=>i.valor);
  const colors = items.map((_,i)=> DASH_PALETA[i % DASH_PALETA.length]);
  DASH.charts[canvasId] = new Chart($('#'+canvasId), {
    type:'doughnut',
    data:{ labels, datasets:[{ data, backgroundColor:colors, borderWidth:2, borderColor:cssVar_('--bg-card','#fff'), hoverOffset:6 }] },
    options:{ responsive:true, maintainAspectRatio:false, cutout:'68%',
      plugins:{ legend:{ display:false }, tooltip:{ callbacks:{ label:c=>` ${c.label}: ${c.raw}` } } },
      animation:{ animateRotate:true, duration:900 } }
  });
  const total = data.reduce((s,x)=>s+x, 0);
  $('#'+centerId).innerHTML = `<b>${total.toLocaleString('es-CO')}</b><span>${centerLabel}</span>`;
  $('#'+legendId).innerHTML = items.map((i,idx)=>`
    <div class="dsh-legend__row"><span class="sw" style="background:${DASH_PALETA[idx % DASH_PALETA.length]}"></span>
      <span class="nm">${esc_(i.label)}</span><span class="vl">${i.valor}</span><span class="pc">${i.pct}%</span></div>`).join('');
}

/* 5.5-C (08/10/2026) — CERO TABLAS: cada asesor es una tarjeta del
   lenguaje de Seguimiento (franja, anillo de conversión y sus 3 cifras
   con texto completo). El total va en una tarjeta resaltada al final. */
function dashPct_(v){ const n = Number(v) || 0; return (Math.round(n * 100) / 100).toLocaleString('es-CO'); }
/* Color de franja de tarjeta: la paleta sin el azul marino (#263143), que
   en modo oscuro desaparece contra el fondo. */
function dashColorTarj_(i){ const p = DASH_PALETA.slice(1); return p[i % p.length]; }
function dashRendCard_(b, i, total){
  const sin = b.asesor === '(Sin asesor)';
  const color = total ? 'var(--primary)' : (sin ? '#9ca3af' : dashColorTarj_(i + 1));
  const conv = Math.max(0, Math.min(100, Number(b.conversion) || 0));
  const cifra = (ic, v, t) => `<span class="dsh-m"><i aria-hidden="true">${ic}</i><b>${Number(v || 0).toLocaleString('es-CO')}</b><em>${t}</em></span>`;
  return `<article class="dsh-mc${total ? ' dsh-mc--total' : ''}" style="--e:${color}">
    <span class="dsh-mc__stripe"></span>
    <div class="dsh-mc__top">
      <div class="dsh-mc__head"><h4 class="dsh-mc__name">${total ? 'Total del equipo' : esc_(b.asesor)}</h4>
        <span class="dsh-mc__sub">${total ? 'Todo el equipo · ' : (sin ? 'Leads sin asesor · ' : '')}Conversión <b>${dashPct_(b.conversion)} %</b></span></div>
      <div class="seg-ring dsh-ring" style="--p:${conv}" role="img" aria-label="Conversión ${dashPct_(conv)} %" title="Conversión: inscripciones / leads"><b>${Math.round(conv)}<small>%</small></b></div>
    </div>
    <div class="dsh-mc__cifras">${cifra('👥', b.leads, 'Leads')}${cifra('📅', b.asesorias, 'Asesorías')}${cifra('✅', b.inscripciones, 'Inscripciones')}</div>
  </article>`;
}
function dashRenderRend_(d){
  const items = d.rendimiento || [];
  const t = d.rendimientoTotal || { leads:0, asesorias:0, inscripciones:0, conversion:0 };
  $('#dsh-rend').innerHTML = items.length
    ? `<div class="dsh-mcs">${items.map((b, i) => dashRendCard_(b, i, false)).join('')}${dashRendCard_(t, 0, true)}</div>`
    : '<p class="muted dsh-vacio">Sin datos en este rango.</p>';
}

function dashRenderEstados_(d){
  const items = d.estadoLeads || [];
  const max = Math.max(1, ...items.map(e=>e.valor));
  $('#dsh-estados').innerHTML = items.length ? items.map(e=>`
    <div class="dsh-hbar"><span class="lb" title="${esc_(e.label)}">${esc_(e.label)}</span>
      <span class="tr"><span class="fl" style="background:${e.color}" data-w="${Math.round(e.valor/max*100)}"></span></span>
      <span class="vn">${e.valor}</span></div>`).join('')
    : '<p class="muted">Sin leads en este rango.</p>';
  requestAnimationFrame(()=> $$('#dsh-estados .fl').forEach(f=> f.style.width = f.dataset.w + '%'));
}

function dashRenderInscPrograma_(d){
  dashDestroy_('dsh-ch-insc');
  const items = d.inscripcionesPorPrograma || [];
  DASH.charts['dsh-ch-insc'] = new Chart($('#dsh-ch-insc'), {
    type:'bar',
    data:{ labels: items.map(x=>x.label),
      datasets:[{ data: items.map(x=>x.valor), backgroundColor: items.map((_,i)=>DASH_PALETA[i % DASH_PALETA.length]), borderRadius:8, maxBarThickness:54 }] },
    options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } },
      scales:{ x:{ grid:{ display:false }, ticks:{ font:{ size:10 }, maxRotation:0, autoSkip:false,
        callback:function(v){ const l = this.getLabelForValue(v); return l.length>12 ? l.slice(0,11)+'…' : l; } } },
        y:{ beginAtZero:true, ticks:{ precision:0 } } }, animation:{ duration:900 } }
  });
}

/* 5.5-C — Ventas por programa en tarjetas: inscritos, ventas y la
   barra con la participación del programa en las ventas del rango. */
function dashVentaCard_(x, i, tot, total){
  const color = total ? 'var(--primary)' : dashColorTarj_(i);
  const part = (!total && tot > 0) ? Math.round((Number(x.ventas) || 0) / tot * 1000) / 10 : 100;
  return `<article class="dsh-mc dsh-mc--venta${total ? ' dsh-mc--total' : ''}" style="--e:${color}">
    <span class="dsh-mc__stripe"></span>
    <div class="dsh-mc__top">
      <div class="dsh-mc__head"><h4 class="dsh-mc__name">${total ? 'Total' : esc_(x.programa)}</h4>
        <span class="dsh-mc__sub">${total ? 'Todos los programas' : `<b>${part.toLocaleString('es-CO')} %</b> de las ventas`}</span></div>
      <span class="dsh-mc__pill" title="Inscritos">✅ ${Number(x.inscritos || 0).toLocaleString('es-CO')} ${Number(x.inscritos) === 1 ? 'inscrito' : 'inscritos'}</span>
    </div>
    <div class="dsh-mc__money">💰 ${dashMoney_(x.ventas || 0)}</div>
    ${total ? '' : `<div class="dsh-mc__bar" title="${part.toLocaleString('es-CO')} % de las ventas"><span style="width:${part}%"></span></div>`}
  </article>`;
}
function dashRenderVentas_(d){
  const items = d.ventasPorPrograma || [];
  const t = d.ventasPorProgramaTotal || { inscritos:0, ventas:0 };
  const tot = Number(t.ventas) || items.reduce((s, x) => s + (Number(x.ventas) || 0), 0);
  $('#dsh-ventas').innerHTML = items.length
    ? `<div class="dsh-mcs">${items.map((x, i) => dashVentaCard_(x, i, tot, false)).join('')}${dashVentaCard_(t, 0, tot, true)}</div>`
    : '<p class="muted dsh-vacio">Sin inscripciones en este rango.</p>';
}

function dashRenderAlertas_(d){
  const a = d.alertas || { sinContacto3:0, sinContacto7:0, seguimientosVencidos:0 };
  $('#dsh-alertas').innerHTML = `
    <div class="dsh-alert lv-red"><span class="ai">⛔</span><span class="at">Leads sin contacto por más de <b>3 días</b></span><span class="av" data-v="${a.sinContacto3}">0</span></div>
    <div class="dsh-alert lv-amb"><span class="ai">⚠️</span><span class="at">Leads sin contacto por más de <b>7 días</b></span><span class="av" data-v="${a.sinContacto7}">0</span></div>
    <div class="dsh-alert lv-yel"><span class="ai">🔔</span><span class="at">Seguimientos vencidos</span><span class="av" data-v="${a.seguimientosVencidos}">0</span></div>`;
  $$('#dsh-alertas .av').forEach(el=> dashCountUp_(el, +el.dataset.v));
}

function dashRenderMeta_(d){
  const m = d.meta || { objetivo:0, inscripciones:0, cumplimiento:0 };
  dashCountUp_($('#dsh-m-obj'), m.objetivo);
  dashCountUp_($('#dsh-m-ins'), m.inscripciones);
  dashCountUp_($('#dsh-m-pct'), m.cumplimiento, { suf:'%' });
  const pct = Math.min(100, m.cumplimiento);
  requestAnimationFrame(()=> $('#dsh-m-fill').style.width = pct + '%');
}

function dashRenderMeses_(d){
  dashDestroy_('dsh-ch-mes');
  const s = d.inscripcionesPorMes || { anio:'', labels:[], data:[] };
  $('#dsh-anio').textContent = s.anio;
  const ctx = $('#dsh-ch-mes').getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 185);
  const lineaRgb = cssVar_('--chart-linea-rgb','38,49,67');
  g.addColorStop(0, 'rgba(' + lineaRgb + ',.28)'); g.addColorStop(1, 'rgba(' + lineaRgb + ',0)');
  DASH.charts['dsh-ch-mes'] = new Chart($('#dsh-ch-mes'), {
    type:'line',
    data:{ labels:s.labels, datasets:[{ label:'Inscripciones', data:s.data,
      borderColor:cssVar_('--chart-linea','#263143'), backgroundColor:g, fill:true, tension:.4, borderWidth:2.5,
      pointBackgroundColor:cssVar_('--chart-punto','#d6da09'), pointBorderColor:cssVar_('--chart-linea','#263143'),
      pointRadius:4, pointHoverRadius:6 }] },
    options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } },
      scales:{ x:{ grid:{ display:false }, ticks:{ font:{ size:10 } } }, y:{ beginAtZero:true, ticks:{ precision:0 } } },
      animation:{ duration:1000 } }
  });
}

/* ============================================================
 *  NOTAS DE LEAD (Fase 7 — sondeo / polling · Fase 18 relabel)
 * ------------------------------------------------------------
 *  Hilo de colaboración del equipo por cada lead (antes "Chat").
 *  El backend (hoja CHAT) es la fuente de verdad. El cliente LEE
 *  con historialChat (refresco cada CHAT.intervaloMs mientras está
 *  abierto) y ENVÍA vía enviarMensajeChat. "Vaciar mensajes"
 *  (DEV/SUPER/ADMIN) usa vaciarChat. Sin Firebase en el cliente.
 *  El estudiante NO participa. Los endpoints NO cambiaron de nombre.
 * ============================================================ */
const CHAT = {
  leadId:null, leadNombre:'', yoUid:null,
  timer:null, intervaloMs:4000, cargando:false, sig:'', visible:true
};

/* Abre el chat para un lead (recibe el objeto del lead o su id). */
async function abrirChat_(lead){
  if (!currentUser){ Swal.fire({icon:'warning', title:'Inicia sesión'}); return; }
  const leadId = typeof lead === 'string' ? lead : lead.id;
  const nombre = typeof lead === 'string' ? leadId
               : ((lead.nombres||'')+' '+(lead.apellidos||'')).trim();
  CHAT.leadId = leadId; CHAT.leadNombre = nombre || leadId; CHAT.sig = '';

  $('#chat-lead-name').textContent = CHAT.leadNombre;
  // Fase 18: "Vaciar mensajes" solo DEV / SUPERUSUARIO (/ ADMINISTRADOR).
  const puedeVaciar = !!currentUser && (currentUser.isDev || currentUser.isSuper ||
    tengoRol_('ADMINISTRADOR'));
  const vb = $('#chat-vaciar'); if (vb) vb.style.display = puedeVaciar ? '' : 'none';
  /* 5.5-D — silueta de burbujas (forma real del chat), nunca texto. */
  $('#chat-msgs').innerHTML = `<div class="sep-sk-msgs" aria-busy="true" aria-label="Cargando notas">${
    ['', 'yo', '', 'yo'].map(c => `<span class="sep-sk sep-sk-msg ${c}"></span>`).join('')}</div>`;
  chatStatus_('');
  chatAbrirUI_();

  try{
    await chatCargar_(true);   // primera carga (fuerza render)
    chatIniciarPolling_();     // refrescos periódicos
  }catch(e){
    $('#chat-msgs').innerHTML = `<div class="chat-empty">No se pudo cargar el chat.</div>`;
    chatStatus_(String(e && e.message || e));
  }
}

/* Trae el historial desde la hoja CHAT y repinta solo si cambió. */
async function chatCargar_(forzar){
  if (CHAT.cargando || !CHAT.leadId) return;
  CHAT.cargando = true;
  try{
    const hist = await apiPost('historialChat', { usuarioId: currentUser.id, leadId: CHAT.leadId }, { silent:true });
    if (!CHAT.leadId) return; // se cerró mientras cargaba
    CHAT.yoUid = (hist.yo && hist.yo.uid) || CHAT.yoUid;
    const msgs = hist.mensajes || [];
    const sig  = msgs.length + '|' + (msgs.length ? (msgs[msgs.length-1].id + '|' + msgs[msgs.length-1].ts) : '0');
    if (forzar || sig !== CHAT.sig){
      CHAT.sig = sig;
      chatRender_(msgs);
    }
    chatStatus_('');
  } finally { CHAT.cargando = false; }
}

/* Arranca/recrea el ciclo de sondeo (se pausa si la pestaña no está visible). */
function chatIniciarPolling_(){
  chatDetenerPolling_();
  CHAT.timer = setInterval(()=>{
    if (document.hidden) return;        // ahorra cuota si la pestaña está oculta
    chatCargar_(false).catch(()=>{});
  }, CHAT.intervaloMs);
}
function chatDetenerPolling_(){
  if (CHAT.timer){ clearInterval(CHAT.timer); CHAT.timer = null; }
}

/* Pinta la lista de mensajes (burbujas; las propias a la derecha).
   Conserva la posición de lectura: solo baja al fondo si ya estabas
   cerca del fondo (para no interrumpir si estás leyendo arriba). */
function chatRender_(msgs){
  const box = $('#chat-msgs'); if (!box) return;
  if (!msgs || !msgs.length){
    box.innerHTML = `<div class="chat-empty">Aún no hay mensajes. ¡Inicia la conversación del equipo!</div>`;
    return;
  }
  const cercaDelFondo = (box.scrollHeight - box.scrollTop - box.clientHeight) < 80;
  const rolClase = { DESARROLLADOR:'dev', SUPERUSUARIO:'super', CONTADOR:'conta', COMERCIAL:'com' };
  box.innerHTML = msgs.map(m=>{
    const mio = m.uid && CHAT.yoUid && m.uid === CHAT.yoUid;
    const rc = rolClase[String(m.rol||'').toUpperCase()] || 'com';
    return `<div class="chat-row ${mio?'mio':'otro'}">
      <span class="chat-autor rol-${rc}">${esc_(m.autor||'—')}</span>
      <div class="chat-bubble"><span class="chat-texto">${chatTexto_(m.texto)}</span></div>
      <span class="chat-hora">${esc_(chatFechaHora_(m.ts))}</span>
    </div>`;
  }).join('');
  if (cercaDelFondo) box.scrollTop = box.scrollHeight;
}

/* Envía un mensaje y refresca de inmediato. */
async function chatEnviar_(){
  const inp = $('#chat-input'); if (!inp) return;
  const txt = (inp.value||'').trim();
  if (!txt || !CHAT.leadId) return;
  inp.value=''; chatAutoGrow_();
  try{
    await apiPost('enviarMensajeChat', { usuarioId: currentUser.id, leadId: CHAT.leadId, texto: txt }, { silent:true });
    notaParche_(CHAT.leadId);   // AJUSTES FASE 5 — la esquina de la tarjeta, sin recargar
    await chatCargar_(true); // refleja el envío al instante
  }catch(e){
    inp.value = txt;
    Swal.fire({icon:'error', title:'No se envió', text:String(e && e.message || e)});
  }
}

/* ── UI helpers ── */
function chatAbrirUI_(){
  const ov = $('#sep-chat'); if (!ov) return;
  ov.classList.remove('hidden'); ov.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  setTimeout(()=> $('#chat-input')?.focus(), 50);
}
function chatCerrarUI_(){
  const ov = $('#sep-chat'); if (!ov) return;
  ov.classList.add('hidden'); ov.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
  chatDetenerPolling_();
  CHAT.leadId = null;
}
function chatStatus_(txt){
  const el = $('#chat-status'); if (!el) return;
  if (txt){ el.textContent = txt; el.classList.remove('hidden'); }
  else { el.textContent=''; el.classList.add('hidden'); }
}
const _CHAT_MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function chatFechaHora_(ts){
  const d = ts ? new Date(Number(ts)) : null;
  if (!d || isNaN(d.getTime())) return '';
  const dia = d.getDate();
  const mes = _CHAT_MESES[d.getMonth()] || '';
  let h = d.getHours(); const m = String(d.getMinutes()).padStart(2,'0');
  const ap = h>=12?'PM':'AM'; h = h%12; if (h===0) h=12;
  return dia + ' de ' + mes + ' ' + h + ':' + m + ' ' + ap;   // p.ej. "26 de junio 8:58 AM"
}
function chatTexto_(s){
  // escapa y respeta saltos de línea y *negrita*
  return esc_(s).replace(/\*(.+?)\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
}
function chatAutoGrow_(){
  const inp = $('#chat-input'); if (!inp) return;
  inp.style.height='auto';
  inp.style.height = Math.min(inp.scrollHeight, 120) + 'px';
}

/* ── Eventos del overlay (se cablean una sola vez) ── */
$('#chat-close')?.addEventListener('click', chatCerrarUI_);
/* Fase 18: Vaciar mensajes (DEV/SUPER/ADMIN). Borra la hoja CHAT del lead + RTDB. */
$('#chat-vaciar')?.addEventListener('click', async ()=>{
  const leadId = CHAT.leadId; if (!leadId) return;
  const r = await Swal.fire({
    icon:'warning', title:'¿Vaciar las notas?',
    text:'Se borrarán todos los mensajes de este lead. Esta acción no se puede deshacer.',
    showCancelButton:true, confirmButtonText:'Sí, vaciar', cancelButtonText:'Cancelar',
    confirmButtonColor:'#d33'
  });
  if (!r.isConfirmed) return;
  try{
    const res = await apiPost('vaciarChat', { usuarioId: currentUser.id, leadId });
    CHAT.sig = '';
    $('#chat-msgs').innerHTML = `<div class="chat-empty">Sin notas todavía.</div>`;
    await chatCargar_(true).catch(()=>{});
    Swal.fire({icon:'success', title:'Notas vaciadas', timer:1000, showConfirmButton:false});
  }catch(e){ Swal.fire({icon:'error', title:'No se pudo vaciar', text:String(e && e.message || e)}); }
});
$('#sep-chat')?.addEventListener('click', (e)=>{ if (e.target.id==='sep-chat') chatCerrarUI_(); });
$('#chat-send')?.addEventListener('click', chatEnviar_);
$('#chat-input')?.addEventListener('input', chatAutoGrow_);
$('#chat-input')?.addEventListener('keydown', (e)=>{
  if (e.key==='Enter' && !e.shiftKey){ e.preventDefault(); chatEnviar_(); }
});
document.addEventListener('keydown', (e)=>{
  if (e.key==='Escape' && !$('#sep-chat')?.classList.contains('hidden')) chatCerrarUI_();
});
/* Al volver a la pestaña con el chat abierto, refresca de inmediato. */
document.addEventListener('visibilitychange', ()=>{
  if (!document.hidden && CHAT.leadId) chatCargar_(false).catch(()=>{});
});

/* ============================================================
 *  MODAL — Agregar / Editar
 * ============================================================ */
$('#com-add')?.addEventListener('click', ()=> abrirModalComercial_(null));
$('#com-modal-close')?.addEventListener('click', cerrarModalComercial_);
$('#com-cancel')?.addEventListener('click', cerrarModalComercial_);

function opt_(v, label, sel){ return `<option value="${esc_(v)}" ${sel===v?'selected':''}>${esc_(label||v)}</option>`; }

/* Fase 22 — Asesores que se ofrecen en el selector según el rol del usuario:
   COMERCIAL → solo él mismo; los demás (SUPER/DEV/CONTADOR) → solo los
   usuarios con rol COMERCIAL (asesores). */
function asesoresParaSelect_(){
  const all = COM.catalogo.asesores || [];
  /* FASE 3.1 — solo el COMERCIAL RASO queda limitado a sí mismo. */
  if (tengoRol_('COMERCIAL') && !tengoRol_('DESARROLLADOR','SUPERUSUARIO','CONTADOR')){
    return all.filter(a => a.nombre === currentUser.nombre);
  }
  // Fase 22 (ajuste): además de los asesores COMERCIAL, se muestran los
  // SUPERUSUARIO para que puedan asignarse como asesor en el registro.
  const ROLES_ASIGNABLES = ['COMERCIAL','SUPERUSUARIO'];
  return all.filter(a => {
    const rs = (Array.isArray(a.roles) && a.roles.length) ? a.roles : [a.rol];
    return rs.some(r => ROLES_ASIGNABLES.indexOf(String(r||'').toUpperCase()) >= 0);
  });
}

/* ============================================================
   FASE 25 (Ajuste 3) — ANTIDUPLICADOS POR WHATSAPP
   ============================================================
   En un registro NUEVO el único campo activo es WhatsApp. Al completar los
   10 dígitos se consulta la columna F (WHATSAPP) de la hoja COMERCIAL:
     • existe  → se informa el nombre del lead y NADA se habilita.
     • no existe → se abre el resto del formulario.
   Al EDITAR no aplica: todo va habilitado desde el inicio.
   ============================================================ */
const COM_CAMPOS_BLOQUEABLES = [
  'f-nombres','f-apellidos','f-usuario-wa','f-telefono','f-correo',
  'f-departamento','f-municipio','f-fuente','f-referido','f-asesor',
  'f-estado','f-programa','f-promo','f-agenda-btn','com-save'
];
function comBloquearCampos_(bloquear){
  COM_CAMPOS_BLOQUEABLES.forEach(id => { const el = $('#'+id); if (el) el.disabled = !!bloquear; });
  /* AJUSTE 09/09/2026 — el candado del estado INSCRITO manda sobre el
     desbloqueo genérico: si no, al abrir a editar (que llama a esta
     función con false) el selector volvería a quedar suelto. */
  if (!bloquear && COM.estadoBloq) { const e = $('#f-estado'); if (e) e.disabled = true; }
}

/* ============================================================
   AJUSTE 09/09/2026 — UN LEAD INSCRITO NO CAMBIA DE ESTADO A MANO
   ============================================================
   Es un candado de PANTALLA y nada más: el backend no se tocó. Al
   guardar se manda el estado que el lead YA tenía, para que ningún
   otro campo del formulario lo baje de estado sin querer.
   El DESARROLLADOR queda fuera del candado (regla de la casa).   */
const COM_ESTADO_CANDADO = 'INSCRITO';
const COM_ESTADO_CANDADO_TXT = '🔒 El registro ya está INSCRITO: el estado no se edita desde esta vista.';

function comEstadoCandado_(estadoActual){
  if (String(estadoActual || '').toUpperCase() !== COM_ESTADO_CANDADO) return false;
  /* FASE 5.1 · B — también exceptúa al SUPERUSUARIO (isSuper incluye
     al DEV). Es la misma regla que ahora aplica el servidor en
     editarComercial (comEstadoBloqueado_). */
  return !(currentUser && (currentUser.isDev || currentUser.isSuper));
}

/* FASE 5.1 · B — Proceso del participante en las tarjetas de Contador
   y de Nivel de Inglés (Nuevo / Aplazado / Repitente / Retirado). Lo
   guarda el Contador; "Retirado" sale de la columna RETIRADO y manda
   sobre lo demás. Los valores viejos de la lista ("New") se muestran
   con el nombre de Javier. */
const PROCESO_VISTA = {
  NEW:        { t: 'Nuevo',       ic: '🆕', c: 'nuevo' },
  NUEVO:      { t: 'Nuevo',       ic: '🆕', c: 'nuevo' },
  APLAZADO:   { t: 'Aplazado',    ic: '⏸️', c: 'aplazado' },
  REPITENTE:  { t: 'Repitente',   ic: '🔁', c: 'repitente' },
  RETIRADO:   { t: 'Retirado',    ic: '🛑', c: 'retirado' },
  'POR ASIGNAR': { t: 'Proceso por asignar', ic: '❔', c: 'pend' }
};
function procesoChipHtml_(proceso, retirado){
  const k = retirado ? 'RETIRADO' : String(proceso || '').trim().toUpperCase();
  if (!k) return '';
  const v = PROCESO_VISTA[k] || { t: String(proceso).trim(), ic: '🔖', c: 'otro' };
  return `<span class="proc-chip proc-chip--${v.c}" title="Proceso">${v.ic} ${esc_(v.t)}</span>`;
}

/* FASE 5.1 · D — ESTADO DEL PARTICIPANTE Y ACCIÓN FUTURA (18 estados).
   La definición NO vive aquí: llega del servidor en el catálogo
   (estadosPart de contadorInit y nivelInit, Estados.gs). Cada fila trae
   solo su clave (`est`) y, si está Inactivo o Retirado, el punto
   operativo de debajo (`estPrev`). No confundir con el estado del lead
   de Comercial. */
const EST_PART = { porClave: {} };
/* AJUSTE 13/10/2026 (Javier) — el Aprobado con condición sin curso
   (fila con estCur) no ve "Pagar la oferta": ve la acción del curso
   (accionCurso del catálogo). Sin catálogo nuevo, queda como antes. */
function estAccionTxt_(r, e){
  return (r && r.estCur && e && e.accionCurso) ? e.accionCurso : (e ? e.accion : '');
}
function estPartCargar_(lista){
  if (!Array.isArray(lista) || !lista.length) return;
  const m = {}; lista.forEach(e => { m[e.clave] = e; }); EST_PART.porClave = m;
}
/* FASE 7 · H3 (pliego 8.4) — la cita de visa sin contratación es solo un
   HITO: la fase no avanza y al lado del estado sale la marca «VISA». Con la
   fase ya en Visa agendada o más adelante, la marca sobra. vc: hito de cita
   vigente (si no viene, se lee r.vc). */
const EST_VISA_FASES = ['VISA_AGENDADA', 'DOC_CONSULAR_LISTA', 'EMBAJADA', 'PROCESO_ADMIN', 'VERIF_REDES', 'VISA_NEGADA', 'VISA_APROBADA', 'PROGRAMA_COMPLETADO'];
function estVisaBadgeHtml_(r, vc){
  if (!r || !(vc === undefined ? r.vc : vc)) return '';
  const op = (r.est === 'INACTIVO' || r.est === 'RETIRADO') ? r.estPrev : r.est;
  if (EST_VISA_FASES.indexOf(op) >= 0) return '';
  return '<span class="estp__visa" title="Tiene la cita de visa agendada. La fase pasa a Visa agendada cuando quede Contratado.">VISA</span>';
}
function estPartHtml_(r){
  const e = r && r.est ? EST_PART.porClave[r.est] : null;
  if (!e) return '';
  const p = r.estPrev ? EST_PART.porClave[r.estPrev] : null;
  return `<div class="estp" style="--estp:${esc_(e.color)}">
      <span class="estp__chip" title="${esc_(e.activa)}">${e.ic} ${esc_(e.nombre)}</span>${estVisaBadgeHtml_(r)}
      ${p ? `<span class="estp__prev" title="Punto operativo al que vuelve">${r.est === 'INACTIVO' ? 'vuelve a' : 'estaba en'} ${p.ic} ${esc_(p.nombre)}</span>` : ''}
      <span class="estp__acc" title="Acción futura">➡️ ${esc_(estAccionTxt_(r, e))}</span>
    </div>`;
}
/* Parche en memoria tras marcar/reactivar Inactivo: el estado de
   debajo ya lo tiene la fila, así que no hace falta recargar la lista. */
function estPartParcharInactivo_(r, out){
  if (!r || !out) return;
  r.inactivo = !!out.inactivo;
  if (out.inactivo) {
    if (r.est && r.est !== 'INACTIVO') r.estPrev = r.est;
    r.est = 'INACTIVO';
  } else if (r.est === 'INACTIVO') {
    r.est = r.estPrev || '';
    delete r.estPrev;
  }
  ['inactivoMotivo','inactivoFecha','inactivoPor'].forEach(k => { if (k in out) r[k] = out[k]; });
}
/* Pide el motivo y escribe. Escudo desde el primer toque (el botón
   queda ocupado y no se puede volver a enviar) y rid en apiPost. */
async function estPartInactivo_(n, marcar, nombre, btn){
  if (estPartInactivo_.ocupado) return null;
  estPartInactivo_.ocupado = true;
  if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }
  try {
    const { value: motivo } = await Swal.fire({
      icon: marcar ? 'warning' : 'question',
      title: marcar ? 'Marcar como inactivo' : 'Reactivar el proceso',
      html: marcar
        ? `<b>${esc_(nombre)}</b> quedará <b>Inactivo</b> (dejó de responder).<br><small>No es un retiro: no se silencia, no pierde la oferta ni el cupo. Al reactivarlo vuelve a su punto del proceso.</small>`
        : `<b>${esc_(nombre)}</b> vuelve al punto del proceso en el que estaba.`,
      input: 'textarea', inputLabel: marcar ? 'Motivo (obligatorio)' : 'Motivo de la reactivación (obligatorio)',
      showCancelButton: true, confirmButtonText: marcar ? 'Marcar inactivo' : 'Reactivar', cancelButtonText: 'Cancelar',
      inputValidator: v => (String(v || '').trim().length < 5) && 'Escribe el motivo (mínimo 5 caracteres).'
    });
    if (!motivo) return null;
    const t0 = performance.now();
    const out = await apiPost(marcar ? 'marcarInactivo' : 'reactivarInactivo',
      { usuarioId: currentUser.id, n: n, motivo: motivo });
    try { console.info('[medicion] ' + (marcar ? 'marcarInactivo' : 'reactivarInactivo') + ' ' + Math.round(performance.now() - t0) + ' ms'); } catch(_){}
    Swal.fire({ icon: 'success', title: marcar ? 'Marcado como inactivo' : 'Proceso reactivado', timer: 1300, showConfirmButton: false });
    return out;
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
    return null;
  } finally {
    estPartInactivo_.ocupado = false;
    if (btn) { btn.disabled = false; btn.classList.remove('is-busy'); }
  }
}

/* Deja el selector en solo lectura y explica por qué, sin tocar el
   index.html: el aviso se crea al vuelo bajo el campo. */
function comPintarCandado_(selectId, hintId, bloqueado){
  const el = $('#'+selectId); if (!el) return;
  el.disabled = !!bloqueado;
  el.style.opacity = bloqueado ? '.75' : '';
  el.style.cursor  = bloqueado ? 'not-allowed' : '';
  let hint = document.getElementById(hintId);
  if (bloqueado){
    if (!hint){
      hint = document.createElement('div');
      hint.id = hintId; hint.className = 'cfg-hint';
      el.parentNode.appendChild(hint);
    }
    hint.textContent = COM_ESTADO_CANDADO_TXT;
    hint.style.display = '';
  } else if (hint){ hint.style.display = 'none'; }
}
function setWaHint_(texto, tipo){
  const h = $('#f-wa-hint'); if (!h) return;
  h.textContent = texto || '';
  h.style.color = tipo === 'err' ? '#dc2626' : (tipo === 'ok' ? '#16a34a' : '');
  h.style.fontWeight = tipo ? '600' : '';
}
async function verificarWhatsapp_(wa){
  if (COM.waCheck === wa) return;            // evita repetir la misma consulta
  COM.waCheck = wa; COM.waOk = '';
  setWaHint_('Verificando número…');
  comBloquearCampos_(true);
  try{
    const res = await apiGet('buscarWhatsapp', { whatsapp: wa, usuarioId: currentUser.id }, { silent:true });
    /* FASE 6.3 — el número es de una inscripción de subagencia: sin datos. */
    if (res.existe && res.agencia){
      setWaHint_('⛔ ' + (res.mensaje || 'Registrado por una subagencia.'), 'err');
      Swal.fire({ icon:'warning', title:'Número de una subagencia', text: res.mensaje || 'Ese WhatsApp ya está registrado por una subagencia.' });
      return;
    }
    if (res.existe){
      setWaHint_(`⛔ Ya registrado: ${res.nombres} ${res.apellidos} (${res.id})`, 'err');
      Swal.fire({ icon:'warning', title:'Lead ya registrado',
        html:`El número <b>${wa}</b> ya pertenece a<br><b>${esc_(res.nombres)} ${esc_(res.apellidos)}</b> · ${res.id}` +
             (res.asesor ? `<br><span style="font-size:13px;">Asesor: ${esc_(res.asesor)}</span>` : '') });
      return;
    }
    COM.waOk = wa;
    comBloquearCampos_(false);
    /* FASE 5.1 — el número existe en una temporada ANTERIOR: no es un
       lead repetido, es alguien que vuelve. Arranca de cero en la
       temporada actual y el Contador lo verá Repitente al poner la cédula. */
    if (res.anterior){
      const a = res.anterior;
      setWaHint_(`🔁 Participó en ${a.anio || 'otra temporada'} (${a.nombres} ${a.apellidos} · ${a.id}). Se registra como nuevo en ${res.anio}.`, 'ok');
    } else {
      setWaHint_('✅ Número disponible. Continúa el registro.', 'ok');
    }
    $('#f-nombres').focus();
  }catch(e){
    COM.waCheck = '';                        // permite reintentar
    /* El mensaje de siempre daba a entender que el número estaba mal
       escrito, aunque el fallo fuera de sesión o de permisos. Ahora se
       muestra lo que dijo el servidor cuando lo dijo. */
    const msg = String((e && e.message) || '');
    setWaHint_(msg && !/failed|fetch|network/i.test(msg)
      ? ('No se pudo verificar: ' + msg)
      : 'No se pudo verificar el número. Corrige un dígito para reintentar.', 'err');
  }
}

function abrirModalComercial_(r){
  COM.editId = r ? r.id : null;
  COM.origEstado = r ? r.estado : '';                 // Fase 23
  const cbRep = $('#f-reprogramada'); if (cbRep) cbRep.checked = false;
  $('#com-modal-title').textContent = r ? 'Editar Registro' : 'Registro Comercial';
  $('#fld-id').style.display = r ? '' : 'none';
  $('#f-id').value = r ? r.id : '';

  // Departamentos
  const deptos = COM.ubic.departamentos;
  $('#f-departamento').innerHTML = '<option value="">— Seleccionar —</option>' + deptos.map(dp=>opt_(dp,dp, r?r.departamento:'')).join('');
  // Municipios (dependiente)
  poblarMunicipios_(r ? r.departamento : '', r ? r.municipio : '');

  // Fuentes
  $('#f-fuente').innerHTML = '<option value="">— Seleccionar —</option>' +
    (COM.catalogo.fuentes||[]).map(f=>opt_(f.nombre, f.nombre, r?r.fuente:'')).join('');
  // Asesores (Fase 22): COMERCIAL ve solo su nombre; SUPER/DEV/otros ven
  // solo a los asesores (rol COMERCIAL). Si se edita y el asesor actual no
  // está en la lista, se conserva como opción para no perder la asignación.
  let listaAse = asesoresParaSelect_();
  if (r && r.asesor && !listaAse.some(a=>a.nombre===r.asesor)) listaAse = [{nombre:r.asesor, rol:''}].concat(listaAse);
  const soyAsesorRaso = tengoRol_('COMERCIAL') && !tengoRol_('DESARROLLADOR','SUPERUSUARIO','CONTADOR');
  const selAse = r ? r.asesor : (soyAsesorRaso ? currentUser.nombre : '');
  $('#f-asesor').innerHTML = '<option value="">— Sin asesor —</option>' +
    listaAse.map(a=>opt_(a.nombre, a.rol ? `${a.nombre} (${a.rol})` : a.nombre, selAse)).join('');
  // Estados (seguimientos son automáticos: ocultos salvo el actual; en seguimiento solo salidas permitidas)
  const puedeInscribir = !!currentUser && (currentUser.isDev || currentUser.isSuper || tengoRol_('CONTADOR'));
  const estadoActual = r ? r.estado : 'NUEVO_LEAD';
  const enSeg = /^SEGUIMIENTO_[1-4]$/.test(estadoActual);
  const SEG_SALIDA = ['PERFIL_NO_APTO','SIN_RESPUESTA','NO_INTERESADO','PENDIENTE_PAGO','PENDIENTE_PAGO_SILENCIO','INSCRITO','APLAZADO'];   // AJUSTE 1 (19/08/2026)
  $('#f-estado').innerHTML = (COM.catalogo.estados||[])
    .filter(e => {
      /* AJUSTE 1 (19/08/2026) — los estados marcados con selector:false
         (hoy solo INSCRITO) ya NO se ponen a mano: los pone el sistema
         al validar el comprobante en Contador. Si el lead YA está en
         ese estado se deja ver, porque si no, guardar cualquier otro
         campo lo bajaría de estado sin que nadie lo pidiera. */
      if (e.selector === false && e.clave !== estadoActual) return false;
      if (e.clave==='INSCRITO' && !puedeInscribir) return false;
      if (enSeg) return e.clave===estadoActual || SEG_SALIDA.indexOf(e.clave)>=0;
      return !/^SEGUIMIENTO_[1-4]$/.test(e.clave);
    })
    .map(e=>opt_(e.clave, e.label, estadoActual)).join('');
  // Programas / Promos
  $('#f-programa').innerHTML = '<option value="">— Ninguno —</option>' +
    (COM.catalogo.programas||[]).map(p=>opt_(p.nombre, p.nombre, r?r.programa:'')).join('');
  $('#f-promo').innerHTML = '<option value="">— Ninguna —</option>' +
    (COM.catalogo.promos||[]).map(p=>opt_(p.nombre, p.nombre, r?r.promo:'')).join('');

  // Campos de texto
  $('#f-nombres').value   = r ? r.nombres   : '';
  $('#f-apellidos').value = r ? r.apellidos : '';
  $('#f-whatsapp').value  = r ? r.whatsapp  : '';
  $('#f-usuario-wa').value = r ? (r.usuarioWhatsapp || '') : '';   // Lote 07/08 — opcional
  $('#f-telefono').value  = r ? r.telefono  : '';
  $('#f-correo').value    = r ? r.correo    : '';
  $('#f-referido').value  = r ? (r.referido || '') : '';   // Fase 25
  const fhRaw = r && r.fechaHoraAgendadaRaw ? r.fechaHoraAgendadaRaw : '';
  $('#f-fecha-hora-agendada').value = fhRaw;
  $('#f-agenda-text').textContent = (r && r.fechaHoraAgendada) ? r.fechaHoraAgendada : 'Seleccionar fecha y hora';

  actualizarVisibilidadEstado_();
  actualizarVisibilidadAgenda_();
  actualizarVisibilidadReferido_();          // Fase 25

  // Fase 25 — modo antiduplicados SOLO en alta; al editar todo va habilitado.
  COM.waCheck = ''; COM.waOk = '';
  COM.estadoBloq = comEstadoCandado_(estadoActual);   // AJUSTE 09/09/2026
  if (r){
    comBloquearCampos_(false);
    setWaHint_('');
  } else {
    comBloquearCampos_(true);
    setWaHint_('Escribe los 10 dígitos para verificar si el lead ya existe.');
  }

  comPintarCandado_('f-estado', 'f-estado-lock', COM.estadoBloq);   // AJUSTE 09/09/2026

  $('#modal-comercial').classList.remove('hidden');
}
function cerrarModalComercial_(){ $('#modal-comercial').classList.add('hidden'); }

function poblarMunicipios_(depto, sel){
  const lista = (depto && COM.ubic.mapa[String(depto).toUpperCase()]) || [];
  $('#f-municipio').innerHTML = '<option value="">— Seleccionar —</option>' + lista.map(m=>opt_(m,m,sel)).join('');
}

/* Estado visible solo si hay asesor */
function actualizarVisibilidadEstado_(){
  const hayAsesor = !!$('#f-asesor').value;
  $('#fld-estado').style.display = hayAsesor ? '' : 'none';
}
/* Fase 25 (Ajuste 4) — "Nombre del Referidor(a)" solo si la fuente es Referido. */
function actualizarVisibilidadReferido_(){
  const esRef = String($('#f-fuente').value || '').trim().toLowerCase() === 'referido';
  const box = $('#fld-referido');
  if (box) box.style.display = esRef ? '' : 'none';
  if (!esRef && $('#f-referido')) $('#f-referido').value = '';
}
function actualizarVisibilidadAgenda_(){
  const est = $('#f-estado').value;
  $('#fld-agenda').style.display = est === 'ASESORIA_AGENDADA' ? '' : 'none';
  // Fase 23: "Reprogramada" solo al editar un lead que YA estaba en
  // Asesoría Agendada (tiene sentido notificar un cambio de fecha).
  const rep = $('#fld-reprograma');
  if (rep) rep.style.display = (est === 'ASESORIA_AGENDADA' && COM.origEstado === 'ASESORIA_AGENDADA') ? '' : 'none';
}

$('#f-departamento')?.addEventListener('change', e => poblarMunicipios_(e.target.value, ''));
$('#f-asesor')?.addEventListener('change', actualizarVisibilidadEstado_);
$('#f-estado')?.addEventListener('change', actualizarVisibilidadAgenda_);
$('#f-fuente')?.addEventListener('change', actualizarVisibilidadReferido_);   // Fase 25

/* Fase 25 (Ajuste 5) — mayúsculas SIN tildes ni ñ, espejo exacto de
   upSinTildes_() del backend: lo que se ve es lo que se guarda.
   'Ramírez Caño' → 'RAMIREZ CANO'. */
const sinTildesJS_ = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Ññ]/g,'N');
['f-nombres','f-apellidos'].forEach(id=> $('#'+id)?.addEventListener('input', e=>{
  const pos = e.target.selectionStart;
  e.target.value = sinTildesJS_(e.target.value).toUpperCase();
  try { e.target.setSelectionRange(pos, pos); } catch(_){}
}));

['f-whatsapp','f-telefono'].forEach(id=> $('#'+id)?.addEventListener('input', e=>{ e.target.value = onlyDigits(e.target.value).slice(0,10); }));
/* Lote 07/08 — Usuario WhatsApp: sin arroba, sin espacios, máx. 60. */
$('#f-usuario-wa')?.addEventListener('input', e=>{
  e.target.value = e.target.value.replace(/^@+/,'').replace(/\s+/g,'').slice(0,60);
});

/* Fase 25 (Ajuste 3) — dispara la búsqueda al completar 10 dígitos (solo en ALTA).
   Se registra DESPUÉS del listener de arriba, así el valor ya viene recortado. */
$('#f-whatsapp')?.addEventListener('input', ()=>{
  if (COM.editId) return;                                   // editando: no aplica
  const wa = onlyDigits($('#f-whatsapp').value);
  if (wa.length === 10) { verificarWhatsapp_(wa); return; }
  COM.waCheck = ''; COM.waOk = '';
  comBloquearCampos_(true);
  setWaHint_('Escribe los 10 dígitos para verificar si el lead ya existe.');
});

$('#com-save')?.addEventListener('click', guardarComercial_);
async function guardarComercial_(){
  const body = {
    usuarioId: currentUser.id, usuario: currentUser.nombre,
    nombres: $('#f-nombres').value, apellidos: $('#f-apellidos').value,
    whatsapp: $('#f-whatsapp').value,
    usuarioWhatsapp: $('#f-usuario-wa').value,   // Lote 07/08 — opcional
    telefono: $('#f-telefono').value,
    correo: $('#f-correo').value,
    departamento: $('#f-departamento').value, municipio: $('#f-municipio').value,
    fuente: $('#f-fuente').value, referido: $('#f-referido').value,   // Fase 25
    asesor: $('#f-asesor').value,
    /* AJUSTE 09/09/2026 — con el candado puesto se manda el estado que
       ya tenía el registro: guardar otro campo no puede moverlo. */
    estado: COM.estadoBloq ? COM.origEstado
          : ($('#f-asesor').value ? $('#f-estado').value : 'NUEVO_LEAD'),
    fechaHoraAgendada: $('#f-fecha-hora-agendada').value,
    programa: $('#f-programa').value, promo: $('#f-promo').value,
    reprogramada: $('#f-reprogramada')?.checked || false
  };
  // Validación rápida en cliente
  if (!body.nombres.trim() || !body.apellidos.trim()) return Swal.fire({icon:'warning', title:'Nombres y apellidos obligatorios'});
  if (body.estado === 'ASESORIA_AGENDADA' && !body.fechaHoraAgendada) return Swal.fire({icon:'warning', title:'Selecciona la fecha y hora de la asesoría'});
  if (onlyDigits(body.whatsapp).length !== 10) return Swal.fire({icon:'warning', title:'WhatsApp debe tener 10 dígitos'});
  if (body.telefono && onlyDigits(body.telefono).length !== 10) return Swal.fire({icon:'warning', title:'Teléfono debe tener 10 dígitos'});
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.correo.trim())) return Swal.fire({icon:'warning', title:'Correo no válido'});
  if (!body.departamento || !body.municipio) return Swal.fire({icon:'warning', title:'Selecciona departamento y municipio'});
  if (!body.fuente) return Swal.fire({icon:'warning', title:'Selecciona la fuente del lead'});
  // Fase 25 — en alta, el número debe haber pasado la verificación antiduplicados.
  if (!COM.editId && COM.waOk !== onlyDigits(body.whatsapp))
    return Swal.fire({icon:'warning', title:'Verifica el WhatsApp', text:'El número debe validarse antes de guardar.'});

  try{
    if (COM.editId){ await apiPost('editarComercial', Object.assign({id:COM.editId}, body)); }
    else { await apiPost('crearComercial', body); }
    cerrarModalComercial_();
    await recargarComercial_(true, true);   // Fase 25: el apiPost ya mostró el loader
    Swal.fire({icon:'success', title: COM.editId?'Actualizado':'Registrado', timer:1100, showConfirmButton:false});
  }catch(e){ Swal.fire({icon:'error', title:'No se pudo guardar', text:String(e.message||e)}); }
}

/* ============================================================
 *  MODAL ACCIÓN ✈ (Fase 22) — cambio rápido de estado/programa/promo,
 *  disponible para todos. Reutiliza editarComercial: envía el lead
 *  COMPLETO + los overrides, así procesarEstado_ dispara las acciones
 *  ya programadas (mensajes, evento de Calendar, etc.).
 * ============================================================ */
const ACC = { lead:null, estadoBloq:false };

function abrirModalAccion_(r){
  ACC.lead = r;
  $('#acc-sub').textContent = `${r.nombres} ${r.apellidos} · ${r.id}`;

  const puedeInscribir = !!currentUser && (currentUser.isDev || currentUser.isSuper || tengoRol_('CONTADOR'));
  const estadoActual = r.estado || 'NUEVO_LEAD';
  const enSeg = /^SEGUIMIENTO_[1-4]$/.test(estadoActual);
  const SEG_SALIDA = ['PERFIL_NO_APTO','SIN_RESPUESTA','NO_INTERESADO','PENDIENTE_PAGO','PENDIENTE_PAGO_SILENCIO','INSCRITO','APLAZADO'];   // AJUSTE 1 (19/08/2026)
  $('#a-estado').innerHTML = (COM.catalogo.estados||[])
    .filter(e => {
      /* AJUSTE 1 (19/08/2026) — los estados marcados con selector:false
         (hoy solo INSCRITO) ya NO se ponen a mano: los pone el sistema
         al validar el comprobante en Contador. Si el lead YA está en
         ese estado se deja ver, porque si no, guardar cualquier otro
         campo lo bajaría de estado sin que nadie lo pidiera. */
      if (e.selector === false && e.clave !== estadoActual) return false;
      if (e.clave==='INSCRITO' && !puedeInscribir) return false;
      if (enSeg) return e.clave===estadoActual || SEG_SALIDA.indexOf(e.clave)>=0;
      return !/^SEGUIMIENTO_[1-4]$/.test(e.clave);
    })
    .map(e=>opt_(e.clave, e.label, estadoActual)).join('');

  $('#a-programa').innerHTML = '<option value="">— Ninguno —</option>' +
    (COM.catalogo.programas||[]).map(p=>opt_(p.nombre, p.nombre, r.programa)).join('');
  $('#a-promo').innerHTML = '<option value="">— Ninguna —</option>' +
    (COM.catalogo.promos||[]).map(p=>opt_(p.nombre, p.nombre, r.promo)).join('');

  $('#a-fecha-hora-agendada').value = r.fechaHoraAgendadaRaw || '';
  $('#a-agenda-text').textContent = r.fechaHoraAgendada || 'Seleccionar fecha y hora';
  const cbR = $('#a-reprogramada'); if (cbR) cbR.checked = false;   // Fase 23

  /* AJUSTE 09/09/2026 — el mismo candado del modal Editar: si el
     registro ya está INSCRITO, aquí tampoco se cambia el estado (si
     no, el candado del otro modal no serviría de nada). Programa,
     promo y agenda siguen editándose igual. */
  ACC.estadoBloq = comEstadoCandado_(estadoActual);
  comPintarCandado_('a-estado', 'a-estado-lock', ACC.estadoBloq);

  actualizarVisibilidadAccionAgenda_();
  $('#modal-accion').classList.remove('hidden');
}
function cerrarModalAccion_(){ $('#modal-accion').classList.add('hidden'); }
function actualizarVisibilidadAccionAgenda_(){
  const est = $('#a-estado').value;
  $('#a-fld-agenda').style.display = est === 'ASESORIA_AGENDADA' ? '' : 'none';
  const rep = $('#a-fld-reprograma');
  const origAgendada = ACC.lead && ACC.lead.estado === 'ASESORIA_AGENDADA';
  if (rep) rep.style.display = (est === 'ASESORIA_AGENDADA' && origAgendada) ? '' : 'none';
}

$('#a-estado')?.addEventListener('change', actualizarVisibilidadAccionAgenda_);
$('#acc-x')?.addEventListener('click', cerrarModalAccion_);
$('#acc-cancel')?.addEventListener('click', cerrarModalAccion_);
$('#a-agenda-btn')?.addEventListener('click', ()=>{
  abrirRuedaFecha_($('#a-fecha-hora-agendada').value, (iso, texto)=>{
    $('#a-fecha-hora-agendada').value = iso;
    $('#a-agenda-text').textContent = texto;
  });
});
$('#acc-save')?.addEventListener('click', async ()=>{
  const r = ACC.lead; if (!r) return;
  /* AJUSTE 09/09/2026 — con el candado puesto se conserva el estado. */
  const estado = ACC.estadoBloq ? (r.estado || '') : $('#a-estado').value;
  const fh = $('#a-fecha-hora-agendada').value;
  if (estado === 'ASESORIA_AGENDADA' && !fh) return Swal.fire({icon:'warning', title:'Selecciona la fecha y hora de la asesoría'});
  // editarComercial reescribe la fila → mandamos el lead completo + overrides.
  const body = {
    id: r.id,
    usuarioId: currentUser.id, usuario: currentUser.nombre,
    nombres: r.nombres, apellidos: r.apellidos,
    whatsapp: r.whatsapp, usuarioWhatsapp: r.usuarioWhatsapp || '',   // Lote 07/08
    telefono: r.telefono, correo: r.correo,
    departamento: r.departamento, municipio: r.municipio,
    fuente: r.fuente, referido: r.referido || '', asesor: r.asesor,   // Fase 25: no perder el referidor
    estado: estado, programa: $('#a-programa').value, promo: $('#a-promo').value,
    fechaHoraAgendada: fh,
    reprogramada: $('#a-reprogramada')?.checked || false
  };
  try{
    $('#acc-save').disabled = true;
    await apiPost('editarComercial', body);
    cerrarModalAccion_();
    await recargarComercial_(true, true);   // Fase 25: el apiPost ya mostró el loader
    Swal.fire({icon:'success', title:'Acción aplicada', timer:1000, showConfirmButton:false});
  }catch(e){ Swal.fire({icon:'error', title:'No se pudo aplicar', text:String(e.message||e)}); }
  finally{ $('#acc-save').disabled = false; }
});

/* ============================================================
 * MÓDULO CONFIGURACIÓN (Parte 3.1)
 * ============================================================ */
let CFG = { data:null };

async function abrirConfig_(){
  showView('config');
  try{
    CFG.data = await apiGet('getConfigFull', { usuarioId: currentUser.id }, { vista: 'config' });
    $('#cfg-tab-avanzado').style.display = CFG.data.esDev ? '' : 'none';
    renderCfgGeneral_(); renderCfgProgramas_(); renderCfgPromos_(); renderCfgAgenda_(); renderCfgPlantillas_(); renderCfgListas_(); renderCfgNivel_(); renderCfgAvanzado_();
    activarCfgTab_('general');
  }catch(e){ if (esCorte_(e)) return; Swal.fire({icon:'error', title:'No se pudo cargar', text:String(e.message||e)}); }
}

/* Tabs */
$$('.cfg-tab').forEach(t => t.addEventListener('click', ()=> activarCfgTab_(t.dataset.cfgtab)));
function activarCfgTab_(name){
  $$('.cfg-tab').forEach(t => t.classList.toggle('active', t.dataset.cfgtab === name));
  /* 16/08/2026 — 'nivel' (Nivel y SEA) entra en esta lista: si falta, su
     pestaña se marca activa pero el panel se queda oculto y la
     Configuración se ve en blanco. */
  ['general','programas','promos','agenda','plantillas','listas','nivel','temporadas','avanzado'].forEach(p =>
    $('#cfg-'+p)?.classList.toggle('hidden', p !== name));
  /* FASE 5.1 — Temporadas se carga la primera vez que se abre la pestaña. */
  if (name === 'temporadas' && typeof tcfgAbrir_ === 'function') tcfgAbrir_();
}

function field_(id, label, val, type, hint){
  return `<div class="cfg-field ${type==='full'?'full':''}">
    <label>${label}</label>
    <input id="${id}" type="${type==='full'?'text':type}" value="${esc_(val)}" />
    ${hint?`<div class="cfg-hint">${hint}</div>`:''}</div>`;
}

/* ── GENERAL ── */
function renderCfgGeneral_(){
  const g = CFG.data.general;
  $('#cfg-general').innerHTML = `
    <div class="cfg-card">
      <h3 class="cfg-card__title">🏷️ Identidad</h3>
      <div class="cfg-grid">
        ${field_('cf-APP_NOMBRE','Nombre de la app', g.APP_NOMBRE, 'text')}
        ${field_('cf-LOGO_URL','Logo (URL)', g.LOGO_URL, 'text')}
        <div class="cfg-field"><label>Color primario</label><input id="cf-COLOR_PRIMARY" type="color" value="${esc_(g.COLOR_PRIMARY||'#263143')}"></div>
        <div class="cfg-field"><label>Color acento</label><input id="cf-COLOR_ACCENT" type="color" value="${esc_(g.COLOR_ACCENT||'#d6da09')}"></div>
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">✉️ Correo</h3>
      <div class="cfg-grid">
        ${field_('cf-EMAIL_REMITENTE','Correo remitente', g.EMAIL_REMITENTE, 'text')}
        ${field_('cf-EMAIL_REMITENTE_NOMBRE','Nombre remitente', g.EMAIL_REMITENTE_NOMBRE, 'text')}
        <div class="cfg-field full cfg-banner-field">
          <label>🖼️ Banner de los correos (URL de imagen)</label>
          <input id="cf-EMAIL_BANNER_URL" type="text" value="${esc_(g.EMAIL_BANNER_URL)}" placeholder="https://botheart911.github.io/SEP-GROUP/img/sep_banner.png" />
          <div class="cfg-hint">Aquí pegas la imagen del banner cuando la tengas. Encabezará todos los correos HTML automáticamente.</div>
        </div>
        ${field_('cf-EMAIL_FINANCIERO','Correo financiero (comprobantes)', g.EMAIL_FINANCIERO, 'full')}
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">Prueba de inglés</h3>
      <div class="cfg-grid">
        ${field_('cf-ENLACE_PRUEBA_INGLES','Enlace de la prueba de inglés', g.ENLACE_PRUEBA_INGLES, 'full', 'Va en el correo de la invitación (plantilla INVITACION_PRUEBA_INGLES, marcador {enlace_prueba}). Sin este enlace, «Invitación» en Participantes no envía el correo.')}
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">📅 Agenda y reunión</h3>
      <div class="cfg-grid">
        ${field_('cf-LINK_AGENDA','Link de agenda (Perfil Apto)', g.LINK_AGENDA, 'full')}
        ${field_('cf-LINK_MEET_RESPALDO','Link Meet de respaldo', g.LINK_MEET_RESPALDO, 'full', 'Se usa si la creación automática del evento de Calendar falla.')}
        ${field_('cf-CALENDAR_ID','ID del calendario de asesorías', g.CALENDAR_ID, 'full', 'Calendario donde se crean los eventos al pasar a "Asesoría Agendada". La cuenta que despliega debe poder hacer cambios en ese calendario.')}
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">⏰ Acceso del rol COMERCIAL</h3>
      <div class="cfg-grid">
        <div class="cfg-field"><label>Desde</label>${RUEDA.campo({modo:'hora', valor:g.COMERCIAL_ACCESO_INICIO||'', attrs:'id="cf-COMERCIAL_ACCESO_INICIO"', titulo:'Acceso desde', vaciable:true})}</div>
        <div class="cfg-field"><label>Hasta</label>${RUEDA.campo({modo:'hora', valor:g.COMERCIAL_ACCESO_FIN||'', attrs:'id="cf-COMERCIAL_ACCESO_FIN"', titulo:'Acceso hasta', vaciable:true})}</div>
      </div>
      <div class="cfg-hint">Con las dos casillas <b>vacías no hay restricción</b>: el asesor entra a cualquier hora.
        Si pones un horario, el que <b>solo</b> tenga el rol COMERCIAL no podrá iniciar sesión fuera de esa franja
        (quien además sea CONTADOR o PROCESOS entra siempre).</div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">🏦 Datos bancarios (mensaje de pago)</h3>
      <div class="cfg-grid">
        ${field_('cf-BANCO_NOMBRE','Banco', g.BANCO_NOMBRE, 'text')}
        ${field_('cf-BANCO_CUENTA','Cuenta', g.BANCO_CUENTA, 'text')}
        ${field_('cf-BANCO_TITULAR','Titular', g.BANCO_TITULAR, 'text')}
        ${field_('cf-BANCO_NIT','NIT', g.BANCO_NIT, 'text')}
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">🔔 Alertas del bot (WhatsApp)</h3>
      <p class="cfg-card__sub">Si el bot se desconecta, el sistema lo verifica cada hora y avisa por correo (y manda otro correo cuando vuelve a conectarse). Indica a qué correos llega la alerta.</p>
      <div class="cfg-grid">
        ${field_('cf-ALERTA_BOT_EMAIL_1','Correo 1 (obligatorio)', g.ALERTA_BOT_EMAIL_1, 'full')}
        ${field_('cf-ALERTA_BOT_EMAIL_2','Correo 2 (opcional)', g.ALERTA_BOT_EMAIL_2, 'full')}
        ${field_('cf-ALERTA_BOT_EMAIL_3','Correo 3 (opcional)', g.ALERTA_BOT_EMAIL_3, 'full')}
        ${field_('cf-APP_URL','URL de la app (enlace del correo)', g.APP_URL, 'full', 'Dirección pública de la PWA. Si la dejas vacía, se usa la de GitHub Pages.')}
      </div>
      <div class="cfg-grid" style="margin-top:10px;">
        <div class="cfg-field"><label>Silencio nocturno</label>
          <select id="cf-ALERTA_BOT_SILENCIO_NOCTURNO"><option value="FALSE">Desactivado</option><option value="TRUE">Activado</option></select>
        </div>
        <div class="cfg-field"><label>Desde</label>${RUEDA.campo({modo:'hora', valor:g.ALERTA_BOT_SILENCIO_INICIO||'22:00', attrs:'id="cf-ALERTA_BOT_SILENCIO_INICIO"', titulo:'Silencio desde'})}</div>
        <div class="cfg-field"><label>Hasta</label>${RUEDA.campo({modo:'hora', valor:g.ALERTA_BOT_SILENCIO_FIN||'06:00', attrs:'id="cf-ALERTA_BOT_SILENCIO_FIN"', titulo:'Silencio hasta'})}</div>
      </div>
      <div class="cfg-hint">Durante el silencio nocturno no se envían correos (la caída igual se registra y se avisa al terminar la ventana).${g.ALERTA_BOT_ULTIMA_ALERTA?` Última alerta enviada: <b>${esc_(cfgSelloHumano_(g.ALERTA_BOT_ULTIMA_ALERTA))}</b>.`:''}</div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-alertas">Guardar alertas</button></div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">📨 Recordatorios al participante (correo)</h3>
      <p class="cfg-card__sub">Nueve recordatorios automáticos, solo por correo: firmar contrato, examen de inglés, pagar oferta, formulario SEP, elegir oferta, pagar visa, pago total, Pre-Arrival y cargar vuelo. Cada uno se detiene solo cuando el participante cumple la acción. Los textos se editan en Plantillas (claves REC_…).</p>
      <div class="cfg-grid">
        <div class="cfg-field"><label>Recordatorios</label>
          <select id="cf-RECORDATORIOS_ACTIVOS"><option value="TRUE">Encendidos</option><option value="FALSE">Apagados</option></select>
        </div>
        ${field_('cf-PROCESOS_TELEFONO','Número de Procesos (aparece en el correo)', g.PROCESOS_TELEFONO, 'text')}
        <div class="cfg-field"><label>Enviar desde</label>${RUEDA.campo({modo:'hora', valor:g.REC_HORA_INICIO||'07:00', attrs:'id="cf-REC_HORA_INICIO"', titulo:'Enviar desde'})}</div>
        <div class="cfg-field"><label>Hasta</label>${RUEDA.campo({modo:'hora', valor:g.REC_HORA_FIN||'19:00', attrs:'id="cf-REC_HORA_FIN"', titulo:'Enviar hasta'})}</div>
      </div>
      <div class="cfg-hint">La lista del día se arma a las 6 a. m. y se envía por lotes dentro de esta franja. Sin número de Procesos, el correo muestra el teléfono del asesor de Procesos asignado.</div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-rec">Guardar recordatorios</button></div>
    </div>

    <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-general">Guardar cambios</button></div>`;

  $('#cf-save-general').addEventListener('click', async ()=>{
    const claves = ['APP_NOMBRE','LOGO_URL','COLOR_PRIMARY','COLOR_ACCENT','EMAIL_REMITENTE','EMAIL_REMITENTE_NOMBRE',
      'EMAIL_BANNER_URL','EMAIL_FINANCIERO','LINK_AGENDA','LINK_MEET_RESPALDO','CALENDAR_ID','COMERCIAL_ACCESO_INICIO','COMERCIAL_ACCESO_FIN',
      'BANCO_NOMBRE','BANCO_CUENTA','BANCO_TITULAR','BANCO_NIT','ENLACE_PRUEBA_INGLES'];
    const cambios = {}; claves.forEach(k => cambios[k] = $('#cf-'+k).value);
    if (cambios.ENLACE_PRUEBA_INGLES && !/^https?:\/\//i.test(cambios.ENLACE_PRUEBA_INGLES.trim())) { Swal.fire({icon:'warning', title:'Revisa el enlace', text:'El enlace de la prueba de inglés debe empezar por https://'}); return; }
    await guardarConfig_(cambios);
  });

  // ── Recordatorios al participante (Fase 5.3-C) ──
  $('#cf-RECORDATORIOS_ACTIVOS').value = (String(g.RECORDATORIOS_ACTIVOS||'TRUE').toUpperCase()==='FALSE') ? 'FALSE' : 'TRUE';
  $('#cf-save-rec').addEventListener('click', async (ev)=>{
    const btn = ev.currentTarget;
    if (btn.dataset.ocupado) return;                      // escudo desde el primer toque
    const ini = $('#cf-REC_HORA_INICIO').value, fin = $('#cf-REC_HORA_FIN').value;
    if (!ini || !fin){ Swal.fire({icon:'warning', title:'Falta la franja', text:'Indica desde y hasta qué hora se envían.'}); return; }
    const tel = $('#cf-PROCESOS_TELEFONO').value.replace(/\D/g,'');
    if (tel && (tel.length < 7 || tel.length > 15)){ Swal.fire({icon:'warning', title:'Número inválido', text:'Escribe solo el número de Procesos (7 a 15 dígitos).'}); return; }
    btn.dataset.ocupado = '1'; btn.disabled = true;
    try{
      await guardarConfig_({ RECORDATORIOS_ACTIVOS: $('#cf-RECORDATORIOS_ACTIVOS').value,
        PROCESOS_TELEFONO: tel, REC_HORA_INICIO: ini, REC_HORA_FIN: fin });
    } finally { delete btn.dataset.ocupado; btn.disabled = false; }
  });

  // ── Alertas del bot (Fase 12) ──
  $('#cf-ALERTA_BOT_SILENCIO_NOCTURNO').value = (String(g.ALERTA_BOT_SILENCIO_NOCTURNO||'').toUpperCase()==='TRUE') ? 'TRUE' : 'FALSE';
  $('#cf-save-alertas').addEventListener('click', async ()=>{
    const e1 = $('#cf-ALERTA_BOT_EMAIL_1').value.trim();
    const e2 = $('#cf-ALERTA_BOT_EMAIL_2').value.trim();
    const e3 = $('#cf-ALERTA_BOT_EMAIL_3').value.trim();
    if (!e1){ Swal.fire({icon:'warning', title:'Falta el correo 1', text:'El primer correo es obligatorio.'}); return; }
    for (const [val,lbl] of [[e1,'Correo 1'],[e2,'Correo 2'],[e3,'Correo 3']]){
      if (val && !emailValido_(val)){ Swal.fire({icon:'warning', title:lbl+' inválido', text:'Revisa el formato del correo.'}); return; }
    }
    const cambios = {
      ALERTA_BOT_EMAIL_1: e1, ALERTA_BOT_EMAIL_2: e2, ALERTA_BOT_EMAIL_3: e3,
      APP_URL: $('#cf-APP_URL').value.trim(),
      ALERTA_BOT_SILENCIO_NOCTURNO: $('#cf-ALERTA_BOT_SILENCIO_NOCTURNO').value,
      ALERTA_BOT_SILENCIO_INICIO: $('#cf-ALERTA_BOT_SILENCIO_INICIO').value,
      ALERTA_BOT_SILENCIO_FIN: $('#cf-ALERTA_BOT_SILENCIO_FIN').value
    };
    await guardarConfig_(cambios);
  });
}

function emailValido_(s){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s||'').trim()); }

async function guardarConfig_(cambios){
  try{
    await apiPost('saveConfig', { usuarioId: currentUser.id, cambios });
    Object.assign(CFG.data.general, cambios);
    Swal.fire({icon:'success', title:'Guardado', timer:900, showConfirmButton:false});
  }catch(e){ Swal.fire({icon:'error', title:'No se pudo guardar', text:String(e.message||e)}); }
}

/* ── PROGRAMAS ── */
function fmtCOP_(n){ return '$ ' + (Number(n)||0).toLocaleString('es-CO'); }
/* Fase 15: máscara de pesos en vivo. Muestra "$ 50.000" mientras se
   escribe; vacío si no hay dígitos. Al guardar se envía onlyDigits(). */
function maskCOP_(v){ const d = onlyDigits(v); return d ? '$ ' + Number(d).toLocaleString('es-CO') : ''; }
function renderCfgProgramas_(){
  const cont = $('#cfg-programas');
  cont.innerHTML = CFG.data.programas.map((p,i)=>`
    <div class="cfg-card" id="prog-card-${i}">
      <div class="prog-row"><img src="${esc_(p.iconoUrl)}"><b>${esc_(p.nombre)}</b></div>
      <div class="cfg-grid">
        <div class="cfg-field"><label>Precio Inscripción (COP)</label><input id="pr-precio-${i}" type="text" inputmode="numeric" value="${maskCOP_(p.precio)}"></div>
        <div class="cfg-field"><label>Brochure (PDF)</label>
          <div class="brochure-line">
            ${p.brochureUrl?`<button type="button" class="file-btn" data-arch="BROCHURE" data-prog="${esc_(p.id)}">👁️ Ver archivos</button>`:'<span class="cfg-hint">Sin brochure</span>'}
            <label class="file-btn">${p.brochureUrl?'♻️ Reemplazar':'⬆️ Subir PDF'}<input type="file" accept="application/pdf" style="display:none" id="pr-file-${i}"></label>
            <span class="brochure-ok" id="pr-ok-${i}"></span>
          </div>
        </div>
        <div class="cfg-field"><label>Condiciones (PDF)</label>
          <div class="brochure-line">
            ${p.condicionesUrl?`<button type="button" class="file-btn" data-arch="CONDICIONES" data-prog="${esc_(p.id)}">👁️ Ver archivos</button>`:'<span class="cfg-hint">Sin condiciones</span>'}
            <label class="file-btn">${p.condicionesUrl?'♻️ Reemplazar':'⬆️ Subir PDF'}<input type="file" accept="application/pdf" style="display:none" id="pr-cfile-${i}"></label>
            <span class="brochure-ok" id="pr-cok-${i}"></span>
          </div>
        </div>
        <div class="cfg-field full"><label>Frase Motivacional</label><textarea id="pr-frase-${i}" rows="3" placeholder="Frase que acompaña el correo/WhatsApp de Asesoría Realizada (variable {frase})">${esc_(p.frase)}</textarea></div>
        <div class="cfg-field full"><label>Video Tutorial</label>
          <input id="pr-video-${i}" type="url" value="${esc_(p.videoUrl||'')}"
                 placeholder="https://youtu.be/… o enlace de Drive" />
          <div class="cfg-hint">Variable <b>{video_tutorial}</b> de la plantilla <b>INSCRITO</b> (el video guía para firmar el contrato).</div>
        </div>
        <div class="cfg-field full"><label>Video Prueba de Inglés</label>
          <input id="pr-videotest-${i}" type="url" value="${esc_(p.videoTestUrl||'')}"
                 placeholder="https://youtu.be/… o enlace de Drive" />
          <div class="cfg-hint">Variable <b>{summer_post_contrato}</b> de la plantilla <b>APROBACION_CONTRATO_SUMMER</b> (el video guía de la prueba de inglés, que se envía al validar el contrato).</div>
        </div>
        <div class="cfg-field full"><label>Video Guía para el formulario</label>
          <input id="pr-vpost-${i}" type="url" value="${esc_(p.videoPostPruebaUrl||'')}"
                 placeholder="https://youtu.be/… o enlace de Drive" />
          <div class="cfg-hint">Variable <b>{summer_post_prueba}</b> de las plantillas <b>SUMMER_ACEPTADO</b> y <b>SUMMER_ACEPTADO_CONDICION</b> (el video guía para llenar el formulario, que se envía con el resultado del SET).</div>
        </div>
        <div class="cfg-field full"><label>Video Guía para oferta Académica</label>
          <input id="pr-voferta-${i}" type="url" value="${esc_(p.videoOfertaUrl||'')}"
                 placeholder="https://youtu.be/… o enlace de Drive" />
          <div class="cfg-hint">Variable <b>{video_oferta_summer}</b> de la plantilla <b>APROBADO_INGLES</b> (cómo funciona la selección de ofertas).</div>
        </div>
        <div class="cfg-field full"><label>Enlace de oferta de Empleo</label>
          <input id="pr-oferta-${i}" type="url" value="${esc_(p.ofertaEmpleoUrl||'')}"
                 placeholder="https://…" />
          <div class="cfg-hint">Variable <b>{oferta_empleo_summer}</b> de la plantilla <b>APROBADO_INGLES</b> (dónde ve el estudiante las ofertas disponibles).</div>
        </div>
        <div class="cfg-field full"><label>🛂 Videos del módulo Visa (portal del participante)</label>
          <div class="cfg-hint" style="margin:0 0 8px">Solo YouTube, subidos como <b>No listado</b> (con "Privado" no se pueden ver dentro del portal). El participante ve el video dentro de la app, nunca el enlace.</div>
          ${['Paso 1 · Pago y agendamiento','Paso 2 · DS-160 Real','Paso 3 · Documentos para la Embajada','Paso 4 · Preparación para la Embajada','Paso 5 · Preguntas frecuentes','Paso 6 · Resultados y siguientes pasos'].map((t,k)=>`
          <input id="pr-vvisa-${i}-${k}" type="url" value="${esc_((p.videosVisa||[])[k]||'')}" placeholder="${t} — https://youtu.be/…" style="margin-bottom:6px" />`).join('')}
          <input id="pr-vpre-${i}" type="url" value="${esc_(p.videoPreArrival||'')}" placeholder="Pre-Arrival — https://youtu.be/…" />
        </div>
        <div class="cfg-field full"><label>ID de Plantilla Hoja de Vida</label>
          <div class="brochure-line">
            <input id="pr-hv-${i}" type="text" value="${esc_(p.plantillaHvId||'')}"
                   placeholder="Id de la presentación de Google (o pega la URL completa)" style="flex:1;min-width:200px" />
            <button type="button" class="file-btn" id="pr-hv-ir-${i}"${p.plantillaHvId?'':' disabled'}>↗ Ir a plantilla de HV</button>
          </div>
          <div class="cfg-hint">Presentación de Google con los marcadores de la hoja de vida. El botón la abre en una pestaña nueva.</div>
        </div>
        <div class="cfg-field full"><label>ID de Plantilla Contrato</label>
          <div class="brochure-line">
            <input id="pr-doc-${i}" type="text" value="${esc_(p.plantillaContratoId||'')}"
                   placeholder="Id del Doc de Google (o pega la URL completa)" style="flex:1;min-width:200px" />
            <button type="button" class="file-btn" id="pr-doc-ir-${i}"${p.plantillaContratoId?'':' disabled'}>↗ Ir a Plantilla</button>
          </div>
          <div class="cfg-hint">Documento de Google con los marcadores del contrato. Si lo dejas vacío se usa el que está configurado por defecto. El botón lo abre en una pestaña nueva.</div>
        </div>
        <div class="cfg-field full"><label>Datos adicionales para el pago</label>
          <input id="pr-pago-${i}" type="text" value="${esc_(p.datosPago||'')}"
                 placeholder="Ej: sponsor y plan (Essential, Premium, Diamond)" />
          <div class="cfg-hint">Variable <b>{bloque_pago}</b> de la plantilla <b>PENDIENTE_PAGO</b>. Se agrega después de «fecha de nacimiento», precedida de coma. Vacío = no se envía nada.</div>
        </div>
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="pr-save-${i}">Guardar</button></div>
    </div>`).join('');

  CFG.data.programas.forEach((p,i)=>{
    $('#pr-precio-'+i).addEventListener('input', e=>{ e.target.value = maskCOP_(e.target.value); });
    // FASE 5 — abrir la plantilla del contrato en una pestaña nueva.
    // Acepta el id suelto o la URL completa, y se habilita/deshabilita
    // solo mientras se escribe (sin tener que guardar primero).
    const docIr_ = ()=>{
      const btn = $('#pr-doc-ir-'+i); if (!btn) return;
      btn.disabled = !docPlantillaUrl_($('#pr-doc-'+i).value);
    };
    $('#pr-doc-'+i).addEventListener('input', docIr_);
    $('#pr-doc-ir-'+i).addEventListener('click', ()=>{
      const url = docPlantillaUrl_($('#pr-doc-'+i).value);
      if (!url){ Swal.fire({icon:'info', title:'Sin plantilla', text:'Este programa todavía no tiene ID de plantilla de contrato.'}); return; }
      window.open(url, '_blank', 'noopener');
    });
    // FASE 3 SEP — misma mecánica para la plantilla de la hoja de vida.
    // Es una PRESENTACIÓN de Google, así que la URL se arma con /presentation/d/.
    const hvIr_ = ()=>{
      const btn = $('#pr-hv-ir-'+i); if (!btn) return;
      btn.disabled = !hvPlantillaUrl_($('#pr-hv-'+i).value);
    };
    $('#pr-hv-'+i).addEventListener('input', hvIr_);
    $('#pr-hv-ir-'+i).addEventListener('click', ()=>{
      const url = hvPlantillaUrl_($('#pr-hv-'+i).value);
      if (!url){ Swal.fire({icon:'info', title:'Sin plantilla', text:'Este programa todavía no tiene ID de plantilla de hoja de vida.'}); return; }
      window.open(url, '_blank', 'noopener');
    });
    $('#pr-save-'+i).addEventListener('click', async (ev)=>{
      /* 5.3-A — escudo: botón ocupado desde el primer toque. */
      const btnG = ev.currentTarget;
      if (btnG.dataset.ocupado) return;
      btnG.dataset.ocupado = '1'; btnG.disabled = true;
      try{
        const res = await apiPost('savePrograma', { usuarioId: currentUser.id, id:p.id,
          videosVisa: [0,1,2,3,4,5].map(k => ($('#pr-vvisa-'+i+'-'+k)||{}).value || ''),   // Fase 5.3
          videoPreArrival: ($('#pr-vpre-'+i)||{}).value || '',                              // Fase 5.3
          precio: onlyDigits($('#pr-precio-'+i).value), frase: $('#pr-frase-'+i).value,
          datosPago: $('#pr-pago-'+i).value,                          // Fase 25
          videoUrl: $('#pr-video-'+i).value,                          // Fase 3 CONTRATO
          videoTestUrl: $('#pr-videotest-'+i).value,                  // Fase 4
          plantillaContratoId: $('#pr-doc-'+i).value,                  // Fase 3 CONTRATO
          videoPostPruebaUrl: $('#pr-vpost-'+i).value,                 // Fase 3 SEP
          videoOfertaUrl: $('#pr-voferta-'+i).value,                   // Fase 3 SEP
          ofertaEmpleoUrl: $('#pr-oferta-'+i).value,                   // Fase 3 SEP
          plantillaHvId: $('#pr-hv-'+i).value });                      // Fase 3 SEP
        CFG.data.programas = res;
        Swal.fire({icon:'success', title:'Programa guardado', timer:900, showConfirmButton:false});
      }catch(e){ Swal.fire({icon:'error', title:'Error', text:String(e.message||e)}); }
      finally{ delete btnG.dataset.ocupado; btnG.disabled = false; }
    });
    // Subir/reemplazar BROCHURE
    $('#pr-file-'+i).addEventListener('change', async (ev)=>{
      const file = ev.target.files[0]; if (!file) return;
      if (file.type !== 'application/pdf'){ Swal.fire({icon:'warning', title:'Debe ser PDF'}); return; }
      try{
        $('#pr-ok-'+i).textContent = 'Subiendo…';
        const base64 = await fileBase64_(file);
        const res = await apiPost('uploadBrochure', { usuarioId: currentUser.id, id:p.id, filename:file.name, base64 });
        p.brochureUrl = res.url;
        $('#pr-ok-'+i).textContent = '✓ Subido';
        renderCfgProgramas_();
        Swal.fire({icon:'success', title:'Brochure actualizado', timer:1000, showConfirmButton:false});
      }catch(e){ $('#pr-ok-'+i).textContent=''; Swal.fire({icon:'error', title:'No se pudo subir', text:String(e.message||e)}); }
    });
    // Subir/reemplazar CONDICIONES (Fase 15)
    $('#pr-cfile-'+i).addEventListener('change', async (ev)=>{
      const file = ev.target.files[0]; if (!file) return;
      if (file.type !== 'application/pdf'){ Swal.fire({icon:'warning', title:'Debe ser PDF'}); return; }
      try{
        $('#pr-cok-'+i).textContent = 'Subiendo…';
        const base64 = await fileBase64_(file);
        const res = await apiPost('uploadCondiciones', { usuarioId: currentUser.id, id:p.id, filename:file.name, base64 });
        p.condicionesUrl = res.url;
        $('#pr-cok-'+i).textContent = '✓ Subido';
        renderCfgProgramas_();
        Swal.fire({icon:'success', title:'Condiciones actualizadas', timer:1000, showConfirmButton:false});
      }catch(e){ $('#pr-cok-'+i).textContent=''; Swal.fire({icon:'error', title:'No se pudo subir', text:String(e.message||e)}); }
    });
  });

  // Lote 07/08 — botones "Ver archivos" (brochure y condiciones)
  cont.querySelectorAll('[data-arch]').forEach(btn=>{
    btn.addEventListener('click', ()=> abrirModalArchivos_(btn.dataset.prog, btn.dataset.arch));
  });
}

/* ============================================================
   ARCHIVOS DE UN PROGRAMA (Lote 07/08)
   ------------------------------------------------------------
   El botón ya no abre una pestaña: abre un modal con TODOS los
   archivos de ese programa (el vigente marcado) y, por cada uno,
   Abrir (previsualiza dentro de otro modal) y Copiar (URL al
   portapapeles). El histórico existe porque al reemplazar ya no
   se borra el anterior; lo que se envía al estudiante sigue
   siendo el VIGENTE.
   ============================================================ */
const ARCH = { prog:null, tipo:null, lista:[] };

function archTitulo_(tipo){ return tipo === 'CONDICIONES' ? 'Condiciones' : 'Brochures'; }

async function abrirModalArchivos_(progId, tipo){
  const prog = (CFG.data.programas||[]).find(p=>p.id===progId);
  ARCH.prog = progId; ARCH.tipo = tipo; ARCH.lista = [];
  $('#arch-title').textContent = archTitulo_(tipo);
  $('#arch-sub').textContent = prog ? prog.nombre : progId;
  $('#arch-list').innerHTML = '<div class="cfg-hint" style="padding:14px;">Cargando archivos…</div>';
  $('#modal-archivos').classList.remove('hidden');
  try{
    const res = await apiPost('listArchivosPrograma', { usuarioId: currentUser.id, id: progId, tipo });
    ARCH.lista = res.archivos || [];
    pintarArchivos_();
  }catch(e){
    $('#arch-list').innerHTML = `<div class="cfg-hint" style="padding:14px;color:#dc2626;">No se pudo leer la carpeta: ${esc_(String(e.message||e))}</div>`;
  }
}
function cerrarModalArchivos_(){ $('#modal-archivos').classList.add('hidden'); }

function pintarArchivos_(){
  const cont = $('#arch-list');
  if (!ARCH.lista.length){
    cont.innerHTML = '<div class="cfg-hint" style="padding:14px;">Este programa todavía no tiene archivos guardados.</div>';
    return;
  }
  cont.innerHTML = ARCH.lista.map((f,i)=>`
    <div class="arch-item${f.actual?' arch-item--actual':''}">
      <div class="arch-item__info">
        <div class="arch-item__name">📄 ${esc_(f.nombre)}${f.actual?'<span class="arch-tag">Vigente</span>':''}</div>
        <div class="arch-item__meta">${esc_(f.fecha)} · ${esc_(f.tamano)}</div>
      </div>
      <div class="arch-item__acts">
        <button type="button" class="btn btn-primary btn-sm" data-abrir="${i}">Abrir</button>
        <button type="button" class="btn btn-ghost btn-sm" data-copiar="${i}">Copiar</button>
      </div>
    </div>`).join('');

  cont.querySelectorAll('[data-abrir]').forEach(b=>{
    b.addEventListener('click', ()=> abrirVisorArchivo_(ARCH.lista[+b.dataset.abrir]));
  });
  cont.querySelectorAll('[data-copiar]').forEach(b=>{
    b.addEventListener('click', ()=> copiarUrlArchivo_(ARCH.lista[+b.dataset.copiar]));
  });
}

async function copiarUrlArchivo_(f){
  if (!f) return;
  let ok = false;
  try{ await navigator.clipboard.writeText(f.url); ok = true; }
  catch(e){
    // Respaldo para navegadores sin permiso de portapapeles (o sin HTTPS).
    try{
      const ta = document.createElement('textarea');
      ta.value = f.url; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    }catch(e2){ ok = false; }
  }
  if (ok) Swal.fire({icon:'success', title:'Enlace copiado', timer:900, showConfirmButton:false});
  else Swal.fire({icon:'info', title:'Copia el enlace', input:'text', inputValue:f.url});
}

function abrirVisorArchivo_(f){
  if (!f) return;
  $('#visor-title').textContent = f.nombre;
  $('#visor-frame').src = f.preview;
  $('#visor-abrir').href = f.url;
  $('#modal-visor').classList.remove('hidden');
}
function cerrarVisorArchivo_(){
  $('#modal-visor').classList.add('hidden');
  $('#visor-frame').src = 'about:blank';   // corta la descarga si se cierra a medias
}

$('#arch-close')?.addEventListener('click', cerrarModalArchivos_);
$('#arch-cerrar')?.addEventListener('click', cerrarModalArchivos_);
$('#visor-close')?.addEventListener('click', cerrarVisorArchivo_);
$('#visor-cerrar')?.addEventListener('click', cerrarVisorArchivo_);
document.addEventListener('keydown', (e)=>{
  if (e.key !== 'Escape') return;
  if (!$('#modal-visor')?.classList.contains('hidden')) { cerrarVisorArchivo_(); return; }
  if (!$('#modal-archivos')?.classList.contains('hidden')) cerrarModalArchivos_();
});
function fileBase64_(file){
  return new Promise((res,rej)=>{
    const r = new FileReader();
    r.onload = ()=> res(String(r.result).split(',')[1]);
    r.onerror = ()=> rej(new Error('No se pudo leer el archivo'));
    r.readAsDataURL(file);
  });
}

/* ── PROMOS ── */
function renderCfgPromos_(){
  /* FASE 7 · H5 (08/12/2026) — Promociones reemplaza este catálogo (pliego
     8.9, respuesta 17 de Javier): vigencia, concepto y PDF obligatorio,
     sin borrar nada. Las promos de aquí quedan como historial allá. */
  const cont = $('#cfg-promos');
  cont.innerHTML = `
    <div class="cfg-card">
      <h3 class="cfg-card__title">Las promos ahora están en Promociones</h3>
      <p class="cfg-hint">Un solo catálogo oficial con fechas de vigencia y el PDF de términos. Las promos de antes
        (${(CFG.data.promos || []).map(p => esc_(p.nombre)).join(', ') || 'ninguna'}) se conservan allá como historial.</p>
      <div class="cfg-actions"><button type="button" class="btn btn-accent" data-abrir-promos>Abrir Promociones</button></div>
    </div>`;
}

/* ── PLANTILLAS (Fase 11) — ÚNICA gestión: lista dinámica + modal de EDICIÓN ──
   Solo se EDITA contenido/canal de claves existentes. No hay "Nueva"
   ni "Eliminar" (las plantillas nacen del código). Reutiliza el modal
   #modal-plantilla. */
/* MIS BOTS · PARTE 2 (05/09/2026) — cada plantilla dice por cuál de
   los dos bots de WhatsApp sale. La pastilla NO decide nada: pinta el
   `bot` que ya calculó el servidor con la regla del envío. Cuando el
   área es GENERAL (o todavía no está puesta) se dice además, porque
   esas salen por el Comercial sin ser suyas. */
function pltBotChip_(p){
  const bot = p.bot === 'PROCESOS' ? 'PROCESOS' : 'COMERCIAL';
  const cls = bot === 'PROCESOS' ? 'procesos' : 'comercial';
  const nom = bot === 'PROCESOS' ? 'Bot Procesos' : 'Bot Comercial';
  if (!p.areaDefinida) return `<span class="plt-bot ${cls} sin">${nom} · Sin clasificar</span>`;
  if (p.area === 'GENERAL') return `<span class="plt-bot ${cls}">${nom} · General</span>`;
  return `<span class="plt-bot ${cls}">${nom}</span>`;
}

function renderCfgPlantillas_(){
  const cont = $('#cfg-plantillas');
  pltWire_();
  const lista = CFG.data.plantillas || [];
  const cards = lista.map(p => {
    const canalCls = p.canal === 'EMAIL' ? 'email' : (p.canal === 'AMBOS' ? 'ambos' : '');
    const canalTxt = p.canal === 'EMAIL' ? 'Correo' : (p.canal === 'AMBOS' ? 'WA+Correo' : 'WhatsApp');
    const sysTag = p.sistema ? '<span class="plt-sys">Sistema</span>' : '';
    return `
      <div class="plt-card">
        <div class="plt-head">
          <span class="plt-clave">${esc_(p.clave)}</span>
          <span class="plt-canal ${canalCls}">${canalTxt}</span>
        </div>
        <div class="plt-chips">${pltBotChip_(p)}</div>
        <div class="plt-desc">${esc_(p.descripcion || '')} ${sysTag}</div>
        <div class="plt-body">${esc_(p.cuerpo || '')}</div>
        <div class="plt-actions">
          <button class="plt-btn" data-pledit="${esc_(p.clave)}">Editar</button>
        </div>
      </div>`;
  }).join('');

  const nProc = lista.filter(p => p.bot === 'PROCESOS').length;
  const nCom  = lista.filter(p => p.area === 'COMERCIAL').length;
  const nGen  = lista.length - nProc - nCom;
  const nSin  = lista.filter(p => !p.areaDefinida).length;
  const resumen = lista.length ? `
    <div class="plt-resumen">
      <span class="plt-bot procesos">Bot Procesos · ${nProc}</span>
      <span class="plt-bot comercial">Bot Comercial · ${nCom + nGen}</span>
      <span class="muted">(${nCom} del área Comercial y ${nGen} generales)</span>
      ${nSin ? `<span class="plt-bot comercial sin">Sin clasificar · ${nSin}</span>` : ''}
    </div>` : '';

  cont.innerHTML = `
    <div class="cfg-card" style="margin-bottom:12px;">
      <p class="muted" style="margin:0;">Plantillas de WhatsApp y correo. La lista es dinámica: las plantillas se crean desde el código (al cablear su flujo). Aquí editas su contenido, su canal y por cuál bot de WhatsApp sale.</p>
      ${resumen}
    </div>
    <div class="plt-cards">${cards || '<p class="muted">Sin plantillas configuradas.</p>'}</div>`;

  cont.querySelectorAll('[data-pledit]').forEach(b => b.addEventListener('click', ()=>{
    const p = (CFG.data.plantillas || []).find(x => x.clave === b.getAttribute('data-pledit'));
    if (p) pltAbrirModal_(p);
  }));
}

/* Modal de edición (cableado una sola vez) */
let _pltWired = false;
function pltWire_(){
  if (_pltWired) return; _pltWired = true;
  $('#pl-modal-close')?.addEventListener('click', pltCerrarModal_);
  $('#pl-cancel')?.addEventListener('click', pltCerrarModal_);
  $('#pl-save')?.addEventListener('click', pltGuardar_);
  $('#pl-canal')?.addEventListener('change', pltToggleAsunto_);
  $('#pl-area')?.addEventListener('change', pltPistaArea_);
  $('#modal-plantilla')?.addEventListener('click', (e)=>{ if (e.target.id === 'modal-plantilla') pltCerrarModal_(); });
}

/* Dice, con el área que esté escogida en ese momento, por cuál bot va
   a salir. La regla es la del servidor: solo PROCESOS cambia de
   número; COMERCIAL y GENERAL salen por el bot de siempre. */
function pltPistaArea_(){
  const area = $('#pl-area')?.value || 'GENERAL';
  const el = $('#pl-area-hint');
  if (!el) return;
  el.textContent = area === 'PROCESOS'
    ? 'Sale por el Bot Procesos (el número nuevo).'
    : (area === 'COMERCIAL'
        ? 'Sale por el Bot Comercial (el número de siempre).'
        : 'Aviso transversal: sale por el Bot Comercial.');
}

function pltToggleAsunto_(){
  const canal = $('#pl-canal').value;
  const mostrar = (canal === 'EMAIL' || canal === 'AMBOS');
  $('#pl-asunto-fld')?.classList.toggle('hidden', !mostrar);
}

function pltAbrirModal_(p){
  $('#pl-modal-title').textContent = 'Editar plantilla';
  $('#pl-clave').value = p.clave;
  $('#pl-clave').disabled = true;                 // edición pura: la clave no cambia
  $('#pl-canal').value = p.canal || 'AMBOS';
  $('#pl-area').value = p.area || 'GENERAL';
  pltPistaArea_();
  $('#pl-asunto').value = p.asunto || '';
  $('#pl-cuerpo').value = p.cuerpo || '';
  $('#pl-descripcion').value = p.descripcion || '';
  $('#pl-sys-note').classList.toggle('hidden', !p.sistema);
  pltToggleAsunto_();

  const vars = CFG.data.plantillaVariables || [];
  $('#pl-vars').innerHTML = vars.map(v => `<span class="plt-var-chip" data-var="${esc_(v)}">${esc_(v)}</span>`).join('');
  $('#pl-vars').querySelectorAll('.plt-var-chip').forEach(ch => ch.addEventListener('click', ()=> pltInsertVar_(ch.getAttribute('data-var'))));

  $('#modal-plantilla').classList.remove('hidden');
}
function pltCerrarModal_(){ $('#modal-plantilla').classList.add('hidden'); }

function pltInsertVar_(token){
  const ta = $('#pl-cuerpo');
  const start = ta.selectionStart ?? ta.value.length;
  const end = ta.selectionEnd ?? ta.value.length;
  ta.value = ta.value.slice(0, start) + token + ta.value.slice(end);
  ta.focus();
  ta.selectionStart = ta.selectionEnd = start + token.length;
}

async function pltGuardar_(){
  const clave = $('#pl-clave').value.trim();
  const canal = $('#pl-canal').value;
  const area = $('#pl-area').value;
  const asunto = $('#pl-asunto').value;
  const cuerpo = $('#pl-cuerpo').value.trim();
  const descripcion = $('#pl-descripcion').value;
  if (!cuerpo){ Swal.fire({ icon:'warning', title:'Falta el mensaje' }); return; }
  if ((canal === 'EMAIL' || canal === 'AMBOS') && !asunto.trim()){
    Swal.fire({ icon:'warning', title:'Falta el asunto', text:'El asunto es obligatorio para correo.' }); return;
  }
  try{
    CFG.data.plantillas = await apiPost('savePlantilla', {
      usuarioId: currentUser.id, clave, canal, area, asunto, cuerpo, descripcion
    });
    pltCerrarModal_();
    renderCfgPlantillas_();
    Swal.fire({ icon:'success', title:'Plantilla guardada', timer:1000, showConfirmButton:false });
  }catch(e){ Swal.fire({ icon:'error', title:'No se pudo guardar', text:String(e.message||e) }); }
}

/* ── AVANZADO (solo DESARROLLADOR) ── */
/* ── LISTAS (AJUSTE 11/08) ─────────────────────────────────────
   Las opciones de los desplegables del Contador (métodos de pago,
   cuentas y oferta) dejan de estar escritas en el código: se editan
   aquí, una por línea. Lo ven ADMIN (SUPERUSUARIO) y DESARROLLADOR,
   que son los únicos que entran a Configuración.
   Quitar una opción NO borra lo ya guardado: la ficha que la traía
   la sigue mostrando y se puede volver a guardar sin perderla. */
/* FASE 3.4 (21/08/2026) — la marca de la última alerta llegaba en ISO/UTC
   ("2026-08-21T11:50:27.000Z") porque la celda de la hoja se había vuelto
   una fecha de verdad. El migrador la deja como texto, pero mientras no se
   corra —y por si alguien vuelve a escribirla a mano— aquí se pinta en
   hora de Colombia y en el formato de siempre. */
function cfgSelloHumano_(v){
  const s = String(v||'').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
  if (!m) return s;
  const d = /Z$/.test(s) ? new Date(s) : new Date(+m[1], +m[2]-1, +m[3], +m[4], +m[5], +m[6]);
  if (isNaN(d.getTime())) return s;
  const p2 = n => String(n).padStart(2,'0');
  return p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()+' '+
         p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds());
}

const CFG_LISTAS_GRUPOS = [
  { titulo:'💳 Métodos de pago', sub:'Salen en los tres bloques de pago del Contador: inscripción, oferta y pago total.',
    campos:[ { k:'metodo', label:'Métodos de pago' }, { k:'cuenta', label:'Cuentas bancarias' } ] },
  { titulo:'🎓 Oferta', sub:'Lo que el contador elige al armar la oferta del estudiante.',
    campos:[ { k:'tipoPlan', label:'Tipo de plan' }, { k:'sponsor', label:'Sponsor' },
             { k:'planPrograma', label:'Plan del programa' },
             { k:'addsOn', label:'Adds-on (selección múltiple)' },
             { k:'proceso', label:'Tipo de proceso' } ] },
  /* FASE 3.4 (21/08/2026) — el "Nivel de Inglés HV" deja de estar escrito
     en el código: se edita aquí. Es el nivel que sale IMPRESO en la hoja
     de vida del estudiante. */
  { titulo:'🗣️ Nivel de Inglés HV', sub:'Opciones del campo "Nivel de Inglés HV" del modal de la vista Nivel de Inglés. Es el nivel que se imprime en la hoja de vida.',
    campos:[ { k:'nivelHv', label:'Niveles de la hoja de vida' } ] }
];

function renderCfgListas_(){
  const cont = $('#cfg-listas'); if (!cont) return;
  const L = CFG.data.listas;
  if (!L){ cont.innerHTML = '<p class="cfg-hint">Publica la versión nueva del backend para editar las listas.</p>'; return; }
  cont.innerHTML = CFG_LISTAS_GRUPOS.map((g, gi) => `
    <div class="cfg-card">
      <h3 class="cfg-card__title">${g.titulo}</h3>
      <p class="cfg-card__sub">${g.sub} Escribe <b>una opción por línea</b>.</p>
      <div class="cfg-grid">
        ${g.campos.map(c => `
          <div class="cfg-field full">
            <label>${esc_(c.label)} <small class="lst-n" id="lst-n-${c.k}"></small></label>
            <textarea id="lst-${c.k}" class="lst-ta" rows="6" spellcheck="false">${esc_((L[c.k]?.valores||[]).join('\n'))}</textarea>
            <div class="cfg-hint">Clave: <code>${esc_(L[c.k]?.clave||'')}</code> ·
              <button type="button" class="lst-fab-btn" data-lstfab="${c.k}">Volver a los valores de fábrica</button></div>
          </div>`).join('')}
      </div>
      <button class="btn btn-primary" data-lstsave="${gi}">Guardar</button>
    </div>`).join('');

  const contar = k => {
    const el = $('#lst-'+k), n = $('#lst-n-'+k); if (!el || !n) return;
    const total = cfgListaValores_(el.value).length;
    n.textContent = '· ' + total + (total === 1 ? ' opción' : ' opciones');
  };
  CFG_LISTAS_GRUPOS.forEach(g => g.campos.forEach(c => {
    contar(c.k);
    $('#lst-'+c.k)?.addEventListener('input', ()=> contar(c.k));
  }));
  $$('[data-lstfab]').forEach(b => b.addEventListener('click', ()=>{
    const k = b.dataset.lstfab;
    $('#lst-'+k).value = (CFG.data.listas[k]?.fabrica||[]).join('\n');
    contar(k);
  }));
  $$('[data-lstsave]').forEach(b => b.addEventListener('click', async ()=>{
    const g = CFG_LISTAS_GRUPOS[+b.dataset.lstsave];
    const cambios = {}; const vacias = [];
    g.campos.forEach(c => {
      const vals = cfgListaValores_($('#lst-'+c.k).value);
      if (!vals.length) vacias.push(c.label);
      cambios[CFG.data.listas[c.k].clave] = vals.join('\n');
    });
    if (vacias.length){
      Swal.fire({icon:'warning', title:'Lista vacía',
        text:'Deja al menos una opción en: ' + vacias.join(', ') + '. Una lista vacía volvería a los valores de fábrica.'});
      return;
    }
    try{
      await apiPost('saveConfig', { usuarioId: currentUser.id, cambios });
      g.campos.forEach(c => { CFG.data.listas[c.k].valores = cfgListaValores_($('#lst-'+c.k).value); });
      Swal.fire({icon:'success', title:'Listas guardadas',
        text:'La vista Contador y la de Nivel de Inglés las toman al volver a abrirlas.', timer:1400, showConfirmButton:false});
    }catch(e){ Swal.fire({icon:'error', title:'No se pudo guardar', text:String(e.message||e)}); }
  }));
}

/* Texto del cuadro → opciones limpias, sin repetidos ni líneas en blanco.
   Mismo criterio que contaListaDesdeTexto_ del backend. */
function cfgListaValores_(txt){
  const out = [];
  String(txt||'').split(/[\r\n|;]+/).forEach(l => {
    const v = String(l).trim();
    if (v && out.indexOf(v) < 0) out.push(v);
  });
  return out;
}

/* ============================================================
   CONFIGURACIÓN › NIVEL Y PUNTAJE SEA (Fase 3 SEP · Entrega 2)
   ============================================================
   La escala que traduce el Puntaje SEA a un nivel de inglés y a un
   resultado. Es editable: nombre, rango y resultado de cada nivel.
   El backend valida que no queden huecos ni solapes ANTES de
   guardar; aquí se avisa antes de mandarlo para no hacer un viaje
   en vano. */
const CFG_NIVEL_GRUPOS = [
  { valor:'NO_ACEPTADO',        label:'No aceptado',            color:'#dc2626' },
  { valor:'ACEPTADO_CONDICION', label:'Aceptado con condición', color:'#f59e0b' },
  { valor:'ACEPTADO',           label:'Aceptado',               color:'#16a34a' }
];

function renderCfgNivel_(){
  const cont = $('#cfg-nivel'); if (!cont) return;
  if (!CFG.data.escalaSea){
    cont.innerHTML = '<p class="cfg-hint">Publica la versión nueva del backend para editar la escala del Puntaje SEA.</p>';
    return;
  }
  CFG.escala = JSON.parse(JSON.stringify(CFG.data.escalaSea));
  cfgNivelPintar_();
}

function cfgNivelPintar_(){
  const cont = $('#cfg-nivel'); if (!cont) return;
  /* 5.5-C (08/10/2026) — CERO TABLAS: cada nivel es una tarjeta con su
     franja del resultado, la regla 0–9 con su tramo pintado y los mismos
     campos de siempre (mismas clases: cfgNivelLeer_ los lee igual). */
  const grupoDe = v => CFG_NIVEL_GRUPOS.find(g => g.valor === v) || CFG_NIVEL_GRUPOS[2];
  const filas = CFG.escala.map((e,i)=>{
    const g = grupoDe(e.grupo);
    const ini = isFinite(e.min) ? Math.max(0, Math.min(9, e.min)) : 0;
    const fin = isFinite(e.max) ? Math.max(ini, Math.min(9, e.max)) : ini;
    return `
    <article class="nvl-card" data-i="${i}" style="--g:${g.color}">
      <span class="nvl-card__stripe"></span>
      <div class="nvl-card__top">
        <span class="nvl-card__n">Nivel ${i+1}</span>
        <span class="nvl-card__res">${esc_(g.label)}</span>
        <button type="button" class="act-btn act-btn--rojo nvl-card__x" data-nvldel="${i}" title="Quitar este nivel" aria-label="Quitar el nivel ${i+1}">✕</button>
      </div>
      <label class="nvl-campo nvl-campo--nom"><span>Nombre del nivel</span>
        <input type="text" class="nvl-nombre" value="${esc_(e.nivel)}" placeholder="Nombre del nivel" /></label>
      <div class="nvl-card__rango">
        <label class="nvl-campo"><span>Desde (incluido)</span><input type="text" class="nvl-min" inputmode="decimal" value="${cfgNumTxt_(e.min)}" /></label>
        <label class="nvl-campo"><span>Hasta (excluido)</span><input type="text" class="nvl-max" inputmode="decimal" value="${cfgNumTxt_(e.max)}" /></label>
        <label class="nvl-campo nvl-campo--res"><span>Resultado</span><select class="nvl-grupo">${CFG_NIVEL_GRUPOS.map(gr=>
            `<option value="${gr.valor}"${gr.valor===e.grupo?' selected':''}>${gr.label}</option>`).join('')}</select></label>
      </div>
      <div class="nvl-regla" role="img" aria-label="Tramo de ${cfgNumTxt_(e.min) || '—'} a ${cfgNumTxt_(e.max) || '—'} sobre 9.00">
        <span class="nvl-regla__t" style="left:${ini/9*100}%;width:${(fin-ini)/9*100}%"></span>
      </div>
      <div class="nvl-regla__esc"><span>0</span><span>4.5</span><span>9.00</span></div>
    </article>`;
  }).join('');

  cont.innerHTML = `
    <div class="cfg-card">
      <h3 class="cfg-card__title">Nivel y puntaje SEA</h3>
      <p class="cfg-card__sub">Con esta escala la app traduce el <b>Puntaje SEA</b> del SET a un <b>nivel de inglés</b>
        y decide qué mensaje se le envía al estudiante. Cada rango va de <b>Desde</b> (incluido) a <b>Hasta</b>
        (excluido); el último llega hasta 9.00. No pueden quedar huecos ni rangos montados.</p>
      <div class="nvl-cards" id="nvl-body">${filas}</div>
      <div id="nvl-aviso" class="cfg-hint"></div>
      <div class="nvl-botones">
        <button type="button" class="btn btn-ghost" id="nvl-add">➕ Agregar nivel</button>
        <button type="button" class="btn btn-ghost" id="nvl-fabrica">Volver a los valores de fábrica</button>
        <button type="button" class="btn btn-primary" id="nvl-save">Guardar escala</button>
      </div>
    </div>`;

  $('#nvl-body')?.addEventListener('input', (ev)=>{ cfgNivelLeer_(); cfgNivelRevisar_(); cfgNivelVivo_(ev.target.closest('.nvl-card')); });
  $('#nvl-body')?.addEventListener('change', (ev)=>{ cfgNivelLeer_(); cfgNivelRevisar_(); cfgNivelVivo_(ev.target.closest('.nvl-card')); });
  $$('[data-nvldel]').forEach(b => b.addEventListener('click', ()=>{
    cfgNivelLeer_();
    const i = +b.dataset.nvldel;
    const fuera = CFG.escala[i];
    CFG.escala.splice(i, 1);
    /* Al quitar un nivel se CIERRA el hueco que deja: el de arriba
       estira su final (o el de abajo su inicio, si se quitó el
       primero). Si no, quitar una fila dejaba siempre la escala
       inválida y había que arreglarla a mano. */
    if (fuera && CFG.escala.length){
      if (i > 0) CFG.escala[i-1].max = fuera.max;
      else CFG.escala[0].min = fuera.min;
    }
    cfgNivelPintar_();
  }));
  $('#nvl-add')?.addEventListener('click', ()=>{
    cfgNivelLeer_();
    /* El nivel nuevo PARTE EN DOS el último tramo. Añadirlo al final
       no serviría: el último ya llega a 9.00, así que el nuevo nacería
       con el mismo puntaje de inicio y de fin (min = max = 9.01) y la
       escala quedaría inválida antes de que el usuario escriba nada. */
    const ult = CFG.escala[CFG.escala.length-1];
    if (!ult || !isFinite(ult.min) || !isFinite(ult.max)){
      CFG.escala.push({ nivel:'Nuevo nivel', min:0, max:9.01, grupo:'ACEPTADO' });
    } else {
      const corte = Math.round(((Number(ult.min) + Number(ult.max)) / 2) * 100) / 100;
      if (corte > ult.min && corte < ult.max){
        const finViejo = ult.max;
        ult.max = corte;
        CFG.escala.push({ nivel:'Nuevo nivel', min: corte, max: finViejo, grupo: ult.grupo });
      } else {
        /* Tramo demasiado estrecho para partirlo: se agrega al final y
           el aviso le dirá al usuario qué corregir. */
        CFG.escala.push({ nivel:'Nuevo nivel', min: ult.max, max: Number(ult.max) + 0.5, grupo: ult.grupo });
      }
    }
    cfgNivelPintar_();
  });
  $('#nvl-fabrica')?.addEventListener('click', ()=>{
    CFG.escala = JSON.parse(JSON.stringify(CFG.data.escalaSeaFabrica || []));
    cfgNivelPintar_();
  });
  $('#nvl-save')?.addEventListener('click', guardarEscalaSea_);
  cfgNivelRevisar_();
}

/* 5.5-C — al escribir, la tarjeta se ajusta sola (color del resultado y
   tramo de la regla) sin repintar: no se pierde el cursor. */
function cfgNivelVivo_(card){
  if (!card) return;
  const e = (CFG.escala || [])[+card.dataset.i]; if (!e) return;
  const g = CFG_NIVEL_GRUPOS.find(x => x.valor === e.grupo) || CFG_NIVEL_GRUPOS[2];
  card.style.setProperty('--g', g.color);
  const res = card.querySelector('.nvl-card__res'); if (res) res.textContent = g.label;
  const t = card.querySelector('.nvl-regla__t'); if (!t) return;
  const ini = isFinite(e.min) ? Math.max(0, Math.min(9, e.min)) : 0;
  const fin = isFinite(e.max) ? Math.max(ini, Math.min(9, e.max)) : ini;
  t.style.left = (ini / 9 * 100) + '%'; t.style.width = ((fin - ini) / 9 * 100) + '%';
}

/* Lee las tarjetas al objeto (para no perder lo escrito al repintar). */
function cfgNivelLeer_(){
  const filas = $$('#nvl-body .nvl-card');
  CFG.escala = filas.map(tr => ({
    nivel: tr.querySelector('.nvl-nombre').value.trim(),
    min:   cfgNum_(tr.querySelector('.nvl-min').value),
    max:   cfgNum_(tr.querySelector('.nvl-max').value),
    grupo: tr.querySelector('.nvl-grupo').value
  }));
}
function cfgNum_(v){
  const n = Number(String(v||'').replace(',','.').trim());
  return isFinite(n) ? Math.round(n*100)/100 : NaN;
}
/* Un número que no es número se pinta VACÍO, nunca con el texto "NaN"
   (si no, borrar un puntaje y tocar ➕ dejaba "NaN" escrito en la
   celda y había que adivinar que eso se reescribe a mano). */
function cfgNumTxt_(v){ return isFinite(v) ? String(v) : ''; }

/* Mismo criterio que nivValidarEscala_ del backend, para avisar
   antes de gastar un viaje al servidor. */
function cfgNivelValidar_(esc){
  if (!esc.length) return 'La escala no puede quedar vacía.';
  for (let i=0;i<esc.length;i++){
    const e = esc[i];
    if (!e.nivel) return 'El nivel ' + (i+1) + ' no tiene nombre.';
    if (!isFinite(e.min) || !isFinite(e.max)) return 'El nivel "' + e.nivel + '" tiene un puntaje vacío o que no es número.';
    if (e.min >= e.max) return 'En "' + e.nivel + '" el puntaje inicial debe ser menor que el final.';
    if (e.min < 0) return 'En "' + e.nivel + '" el puntaje inicial no puede ser menor que 0.';
  }
  const vistos = {};
  for (const e of esc){
    const k = e.nivel.toUpperCase();
    if (vistos[k]) return 'El nombre "' + e.nivel + '" está repetido.';
    vistos[k] = 1;
  }
  const o = esc.slice().sort((a,b)=>a.min-b.min);
  if (o[0].min !== 0) return 'El primer nivel debe empezar en 0.00 (hoy empieza en ' + o[0].min + ').';
  if (o[o.length-1].max < 9) return 'El último nivel debe llegar hasta 9.00 (hoy llega a ' + o[o.length-1].max + ').';
  for (let i=1;i<o.length;i++){
    if (o[i].min > o[i-1].max) return 'Queda un hueco entre "' + o[i-1].nivel + '" (termina en ' + o[i-1].max + ') y "' + o[i].nivel + '" (empieza en ' + o[i].min + ').';
    if (o[i].min < o[i-1].max) return 'Se solapan "' + o[i-1].nivel + '" (termina en ' + o[i-1].max + ') y "' + o[i].nivel + '" (empieza en ' + o[i].min + ').';
  }
  return '';
}

function cfgNivelRevisar_(){
  const el = $('#nvl-aviso'); if (!el) return;
  const err = cfgNivelValidar_(CFG.escala || []);
  el.innerHTML = err
    ? '<span style="color:#dc2626;font-weight:700;">⚠️ ' + esc_(err) + '</span>'
    : '<span style="color:#16a34a;font-weight:700;">✓ La escala cubre de 0.00 a 9.00 sin huecos ni rangos montados (' + (CFG.escala||[]).length + ' niveles).</span>';
  const b = $('#nvl-save'); if (b) b.disabled = !!err;
}

async function guardarEscalaSea_(){
  /* 5.5-C — escudo desde el primer toque (el rid lo pone apiPost). */
  const btn = $('#nvl-save');
  if (guardarEscalaSea_.ocupado) return;
  cfgNivelLeer_();
  const err = cfgNivelValidar_(CFG.escala);
  if (err){ Swal.fire({icon:'warning', title:'Revisa la escala', text: err}); return; }
  guardarEscalaSea_.ocupado = true;
  if (btn){ btn.disabled = true; btn.dataset.ocupado = '1'; }
  try{
    const out = await apiPost('saveEscalaSea', { usuarioId: currentUser.id, escala: CFG.escala });
    CFG.data.escalaSea = out.escala;
    CFG.escala = JSON.parse(JSON.stringify(out.escala));
    cfgNivelPintar_();
    /* La vista Nivel de Inglés vuelve a pedir el catálogo al abrirse
       (si todavía no se cargó nivel.js, no pasa nada). */
    try { NIVE.cargado = false; } catch (_) {}
    Swal.fire({icon:'success', title:'Escala guardada',
      text:'La vista Nivel de Inglés la toma al volver a abrirla.', timer:1600, showConfirmButton:false});
  }catch(e){ Swal.fire({icon:'error', title:'No se pudo guardar', text:String(e.message||e)}); }
  finally{
    guardarEscalaSea_.ocupado = false;
    const b = $('#nvl-save'); if (b){ delete b.dataset.ocupado; cfgNivelRevisar_(); }
  }
}

function renderCfgAvanzado_(){
  const cont = $('#cfg-avanzado');
  if (!CFG.data.esDev || !CFG.data.avanzado){ cont.innerHTML = '<p class="cfg-hint">Sección exclusiva del DESARROLLADOR.</p>'; return; }
  const a = CFG.data.avanzado;
  cont.innerHTML = `
    <div class="cfg-card">
      <h3 class="cfg-card__title">💼 BuilderBot · Bot Comercial (solo DESARROLLADOR)</h3>
      <p class="cfg-card__sub">Claves del número COMERCIAL. Estas claves no son visibles para otros roles.</p>
      <div class="cfg-grid">
        ${field_('cf-BB_API_URL_COMERCIAL','BB_API_URL_COMERCIAL', a.BB_API_URL_COMERCIAL, 'full')}
        ${field_('cf-BB_API_KEY_COMERCIAL','BB_API_KEY_COMERCIAL', a.BB_API_KEY_COMERCIAL, 'full')}
        ${field_('cf-BB_ENDPOINT_BASE_COMERCIAL','BB_ENDPOINT_BASE_COMERCIAL', a.BB_ENDPOINT_BASE_COMERCIAL, 'full')}
        ${field_('cf-BB_BOT_ID_COMERCIAL','BB_BOT_ID_COMERCIAL', a.BB_BOT_ID_COMERCIAL, 'text')}
        ${field_('cf-BB_PROJECT_ID_COMERCIAL','BB_PROJECT_ID_COMERCIAL', a.BB_PROJECT_ID_COMERCIAL, 'text')}
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-avanzado">Guardar</button></div>
    </div>
    <div class="cfg-card">
      <h3 class="cfg-card__title">🎓 BuilderBot · Bot Procesos (solo DESARROLLADOR)</h3>
      <p class="cfg-card__sub">Claves del número de PROCESOS (avisos de las ofertas de empleo).
        Mientras estén vacías, ese bot no se vigila ni envía: los avisos salen solo por correo.
        <b>BB_ENDPOINT_BASE_PROCESOS</b> vacío = https://app.builderbot.cloud.</p>
      <div class="cfg-grid">
        ${field_('cf-BB_API_URL_PROCESOS','BB_API_URL_PROCESOS', a.BB_API_URL_PROCESOS, 'full')}
        ${field_('cf-BB_API_KEY_PROCESOS','BB_API_KEY_PROCESOS', a.BB_API_KEY_PROCESOS, 'full')}
        ${field_('cf-BB_ENDPOINT_BASE_PROCESOS','BB_ENDPOINT_BASE_PROCESOS', a.BB_ENDPOINT_BASE_PROCESOS, 'full')}
        ${field_('cf-BB_BOT_ID_PROCESOS','BB_BOT_ID_PROCESOS', a.BB_BOT_ID_PROCESOS, 'text')}
        ${field_('cf-BB_PROJECT_ID_PROCESOS','BB_PROJECT_ID_PROCESOS', a.BB_PROJECT_ID_PROCESOS, 'text')}
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-procesos">Guardar</button></div>
    </div>
    <div class="cfg-card">
      <h3 class="cfg-card__title">🔑 BuilderBot · llave de la cuenta</h3>
      <p class="cfg-card__sub">BB_MANAGER_API es <b>una sola</b> para los dos bots: con ella se consulta el estado,
        se genera el QR y se elimina la sesión de cada proyecto.</p>
      <div class="cfg-grid">
        ${field_('cf-BB_MANAGER_API','BB_MANAGER_API', a.BB_MANAGER_API, 'full')}
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-manager">Guardar llave</button></div>
    </div>
    <div class="cfg-card">
      <h3 class="cfg-card__title">🔗 CRM (botones en Comercial y Procesos)</h3>
      <p class="cfg-card__sub">Enlaces del CRM de BuilderBot que abren los botones "CRM". El de Comercial lo ven SUPER/DEV/COMERCIAL y el de Procesos SUPER/DEV/PROCESOS; solo el DESARROLLADOR los edita aquí.</p>
      <div class="cfg-grid">
        ${field_('cf-CRM_CHAT_URL','CRM_CHAT_URL', a.CRM_CHAT_URL, 'full')}
        ${field_('cf-CRM_CHAT_URL_PROCESOS','CRM_CHAT_URL_PROCESOS', a.CRM_CHAT_URL_PROCESOS, 'full')}
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-crm">Guardar CRM</button></div>
    </div>
    <div class="cfg-card">
      <h3 class="cfg-card__title">🤖 Asesor SEP 24/7 · Gemini</h3>
      <p class="cfg-card__sub">Llave de Google AI Studio con la que el Asesor SEP 24/7 elige la respuesta oficial cuando su buscador
        duda. Sin ella el Asesor responde solo con su buscador. A Gemini solo viajan la pregunta (sin correos, enlaces ni números)
        y los títulos de las respuestas candidatas.</p>
      <div class="cfg-grid">
        ${field_('cf-ASESOR_GEMINI_KEY','ASESOR_GEMINI_KEY', a.ASESOR_GEMINI_KEY, 'full')}
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-gemini">Guardar llave</button></div>
    </div>
    <div class="cfg-card">
      <h3 class="cfg-card__title">🔊 Voz de los Insights (Inworld)</h3>
      <p class="cfg-card__sub">La voz que lee las respuestas del botón <b>Consultar</b>. Si apagas la voz
        o borras la clave, el botón "Escuchar" desaparece de toda la app y lo demás sigue funcionando.
        Al proveedor se le manda <b>solo el resumen en cifras</b>: ni nombres, ni documentos, ni correos.</p>
      <div class="cfg-grid">
        <div class="cfg-field"><label>Voz encendida</label>
          <select id="cf-VOZ_ON">
            <option value="SI"${String(a.VOZ_ON).toUpperCase()!=='NO'?' selected':''}>Sí</option>
            <option value="NO"${String(a.VOZ_ON).toUpperCase()==='NO'?' selected':''}>No</option>
          </select></div>
        <div class="cfg-field"><label>Leer sola cada respuesta</label>
          <select id="cf-VOZ_AUTO">
            <option value="NO"${String(a.VOZ_AUTO).toUpperCase()!=='SI'?' selected':''}>No</option>
            <option value="SI"${String(a.VOZ_AUTO).toUpperCase()==='SI'?' selected':''}>Sí</option>
          </select></div>
        ${field_('cf-VOZ_CLAVE','Clave de Inworld', a.VOZ_CLAVE, 'full', 'Cabecera Authorization Basic. Sin ella no aparece el botón Escuchar.')}
        ${field_('cf-VOZ_ID','Nombre de la voz', a.VOZ_ID, 'text')}
        ${field_('cf-VOZ_MODELO','Modelo', a.VOZ_MODELO, 'text', 'Con inworld-tts-2 se puede usar el estilo.')}
        ${field_('cf-VOZ_IDIOMA','Idioma', a.VOZ_IDIOMA, 'text')}
        ${field_('cf-VOZ_VELOCIDAD','Velocidad', a.VOZ_VELOCIDAD, 'text', 'Entre 0.5 y 1.5. Fuera de ahí Inworld rechaza la petición.')}
        <div class="cfg-field"><label>Estilo</label>
          <select id="cf-VOZ_ENTREGA">
            ${['STABLE','BALANCED','CREATIVE'].map(o => `<option value="${o}"${String(a.VOZ_ENTREGA).toUpperCase()===o?' selected':''}>${o}</option>`).join('')}
          </select></div>
        ${field_('cf-VOZ_TOPE','Caracteres por petición', a.VOZ_TOPE, 'text', 'Inworld corta en 2.000.')}
        ${field_('cf-VOZ_CUOTA','Caracteres por usuario cada 6 h', a.VOZ_CUOTA, 'text', 'Freno de gasto. 0 = sin límite.')}
      </div>
      <div class="cfg-actions"><button class="btn btn-primary" id="cf-save-voz">Guardar voz</button></div>
    </div>`;
  const guardarClavesBot_ = async (keys) => {
    const cambios = {}; keys.forEach(k => cambios[k] = $('#cf-'+k).value.trim());
    try{ await apiPost('saveConfig', { usuarioId: currentUser.id, cambios });
      Object.assign(CFG.data.avanzado, cambios);
      Swal.fire({icon:'success', title:'Guardado', timer:900, showConfirmButton:false});
    }catch(e){ Swal.fire({icon:'error', title:'Error', text:String(e.message||e)}); }
  };
  $('#cf-save-avanzado').addEventListener('click', ()=> guardarClavesBot_(
    ['BB_API_URL_COMERCIAL','BB_API_KEY_COMERCIAL','BB_ENDPOINT_BASE_COMERCIAL','BB_BOT_ID_COMERCIAL','BB_PROJECT_ID_COMERCIAL']));
  $('#cf-save-procesos').addEventListener('click', ()=> guardarClavesBot_(
    ['BB_API_URL_PROCESOS','BB_API_KEY_PROCESOS','BB_ENDPOINT_BASE_PROCESOS','BB_BOT_ID_PROCESOS','BB_PROJECT_ID_PROCESOS']));
  $('#cf-save-manager').addEventListener('click', ()=> guardarClavesBot_(['BB_MANAGER_API']));
  $('#cf-save-voz').addEventListener('click', async ()=>{
    const vel = String($('#cf-VOZ_VELOCIDAD').value).replace(',', '.').trim();
    const nv = Number(vel);
    if (vel && (isNaN(nv) || nv < 0.5 || nv > 1.5)){
      Swal.fire({icon:'warning', title:'Velocidad fuera de rango', text:'Inworld solo acepta entre 0.5 y 1.5.'});
      return;
    }
    const keys = ['VOZ_ON','VOZ_CLAVE','VOZ_ID','VOZ_MODELO','VOZ_IDIOMA','VOZ_VELOCIDAD','VOZ_ENTREGA','VOZ_AUTO','VOZ_TOPE','VOZ_CUOTA'];
    const cambios = {}; keys.forEach(k => cambios[k] = String($('#cf-'+k).value).trim());
    try{ await apiPost('saveConfig', { usuarioId: currentUser.id, cambios });
      Object.assign(CFG.data.avanzado, cambios);
      Swal.fire({icon:'success', title:'Voz guardada',
        text:'Vuelve a abrir el panel de consultas para que tome los cambios.', timer:1600, showConfirmButton:false});
    }catch(e){ Swal.fire({icon:'error', title:'Error', text:String(e.message||e)}); }
  });
  $('#cf-save-gemini').addEventListener('click', async (ev)=>{
    const btn = ev.currentTarget; if (btn.disabled) return; btn.disabled = true;
    const cambios = { ASESOR_GEMINI_KEY: $('#cf-ASESOR_GEMINI_KEY').value.trim() };
    try{ await apiPost('saveConfig', { usuarioId: currentUser.id, cambios, rid: 'gem'+Date.now() });
      Object.assign(CFG.data.avanzado, cambios);
      Swal.fire({icon:'success', title: cambios.ASESOR_GEMINI_KEY ? 'Llave guardada' : 'Llave quitada', timer:1000, showConfirmButton:false});
    }catch(e){ Swal.fire({icon:'error', title:'Error', text:String(e.message||e)}); }
    finally{ btn.disabled = false; }
  });
  $('#cf-save-crm').addEventListener('click', async ()=>{
    const cambios = { CRM_CHAT_URL: $('#cf-CRM_CHAT_URL').value.trim(), CRM_CHAT_URL_PROCESOS: $('#cf-CRM_CHAT_URL_PROCESOS').value.trim() };
    try{ await apiPost('saveConfig', { usuarioId: currentUser.id, cambios });
      Object.assign(CFG.data.avanzado, cambios);
      Object.assign(APP_CFG, cambios);   // refresca los dos botones sin recargar
      Swal.fire({icon:'success', title:'CRM actualizado', timer:900, showConfirmButton:false});
    }catch(e){ Swal.fire({icon:'error', title:'Error', text:String(e.message||e)}); }
  });
}

/* ============================================================
 * RUEDA DE LA AGENDA Y DE LAS FECHAS MÁXIMAS (10/10/2026 · 2)
 * ------------------------------------------------------------
 * Antes era una rueda propia (IOSP, #ios-picker); ahora es la pieza
 * única js/rueda.js con las mismas reglas:
 *   · Agenda (fecha y hora): sin días pasados, año en curso (sin
 *     columna de año), hora en bloques de 30 min de 6:00 a. m. a
 *     8:00 p. m. (Fase 24). Devuelve 'aaaa-mm-ddTHH:MM'.
 *   · soloFecha (fechas máximas de pago, agregar día de la agenda):
 *     sin días pasados, columna de año con el actual y el siguiente
 *     (ajuste 11/08). Devuelve 'aaaa-mm-dd'.
 * onOk(iso, texto) igual que siempre.
 * ============================================================ */
const IOSP_MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
/* Chips de Configuración › Agenda (en punto, 6 AM–8 PM). */
function iospHoraLabel_(h){ const ap = h>=12?'PM':'AM'; let hh=h%12; if(hh===0)hh=12; return hh+':00 '+ap; }
function iospSlotLabel_(m){
  const h = Math.floor(m/60), mi = m%60;
  const ap = h>=12?'PM':'AM'; let hh = h%12; if(hh===0) hh=12;
  return hh+':'+String(mi).padStart(2,'0')+' '+ap;
}
/* Valor guardado → 'aaaa-mm-dd HH:MM' local. Lo que ya viene local
   ('aaaa-mm-dd', 'aaaa-mm-dd 9:00:00', 'aaaa-mm-ddT16:30') se lee tal
   cual: new Date() toma la fecha sola en UTC (en Bogotá daba el día
   anterior) y Safari no entiende el espacio. Un ISO con zona (Z o
   ±hh:mm) sí pasa por Date. Sin valor o ilegible: ahora. */
function iospLocal_(valor){
  const pad = n => String(n).padStart(2,'0');
  const v = String(valor || '').trim();
  const m = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/.exec(v);
  if (m) return m[1] + ' ' + (m[2] != null ? pad(+m[2]) + ':' + m[3] : '09:00');
  let d = v ? new Date(v) : new Date();
  if (isNaN(d.getTime())) d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function abrirRuedaFecha_(valorISO, onOk, opts){
  const soloFecha = !!(opts && opts.soloFecha);
  const pad = n => String(n).padStart(2,'0');
  const hoy = new Date(), y = hoy.getFullYear();
  const hoyIso = `${y}-${pad(hoy.getMonth()+1)}-${pad(hoy.getDate())}`;
  const textoF = f => { const [a,m,d] = f.split('-').map(Number); return `${d} de ${IOSP_MESES[m-1]} de ${a}`; };
  if (soloFecha){
    RUEDA.abrir({ modo:'fecha', valor: iospLocal_(valorISO).slice(0,10), min: hoyIso, desde: y, hasta: y + 1,
      onOk: v => { if (v && onOk) onOk(v, textoF(v)); } });
    return;
  }
  RUEDA.abrir({ modo:'fechahora', valor: iospLocal_(valorISO), min: hoyIso, conAnio:false,
    horaDesde: 6*60, horaHasta: 20*60, paso: 30, horaDef: 9*60,
    onOk: v => {
      if (!v || !onOk) return;
      const [f, h] = v.split(' ');
      const [hh, mm] = h.split(':').map(Number);
      onOk(`${f}T${h}`, `${textoF(f)} · ${iospSlotLabel_(hh*60+mm)}`);
    } });
}

/* Botón de agenda en el modal Comercial */
$('#f-agenda-btn')?.addEventListener('click', ()=>{
  abrirRuedaFecha_($('#f-fecha-hora-agendada').value, (iso, texto)=>{
    $('#f-fecha-hora-agendada').value = iso;
    $('#f-agenda-text').textContent = texto;
  });
});

/* ============================================================
 * CONFIGURACIÓN — AGENDA (disponibilidad)
 * ============================================================ */
const AG_MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const AG_DIAS  = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function labelFechaISO_(iso){ const [y,m,d]=iso.split('-').map(Number); const dt=new Date(y,m-1,d); return `${AG_DIAS[dt.getDay()]} ${d} de ${AG_MESES[m-1]}`; }
/* Fase 24.1 — Tres estados por hora:
     amarillo (.on)  = activa, visible en SEP-AGENDA, con sala creada
     gris     (.off) = apagada, oculta en SEP-AGENDA, la sala se conserva
     blanca          = sin marcar, no hay sala (al guardar se borra si existía)
   El chip cicla amarillo → gris → blanca. El paso a blanca pide confirmación
   porque es el único destructivo. */
const BCHIP_OFF_STYLE = 'background:#eef0f3;color:#8a8f98;border:1px dashed #c3c8d0';
function chipsBloques_(sel, apagados){
  const s=new Set(sel||[]), off=new Set(apagados||[]);
  let o='';
  for(let h=6;h<=20;h++){
    const k=String(h).padStart(2,'0')+':00';
    const esOff = s.has(k) && off.has(k);
    const esOn  = s.has(k) && !esOff;
    const cls   = esOn ? 'on' : (esOff ? 'off' : '');
    const st    = esOff ? ` style="${BCHIP_OFF_STYLE}"` : '';
    const tit   = esOn ? 'Visible en SEP-AGENDA · clic para apagar'
                       : (esOff ? 'Oculta en SEP-AGENDA (la sala se conserva) · clic para desmarcar'
                                : 'Sin marcar · clic para activar');
    o+=`<span class="bchip ${cls}" data-h="${k}" title="${tit}"${st}>${iospHoraLabel_(h)}</span>`;
  }
  return o;
}

function renderCfgAgenda_(){
  const a = CFG.data.agenda || { dias:[] };
  // Fase 24.1 — 'activo' por día (por defecto encendido)
  CFG.agenda = { dias: (a.dias||[]).map(d=>({
    fecha:d.fecha,
    bloques:[...(d.bloques||[])],
    bloquesApagados:[...(d.bloquesApagados||[])],   // Fase 24.1
    activo: d.activo !== false
  })) };
  const cont = $('#cfg-agenda');
  cont.innerHTML = `
    <div class="cfg-card">
      <h3 class="cfg-card__title">📨 Correo de Asesorías</h3>
      <p class="cfg-card__sub">Se le da administración sobre todos los eventos de asesoría (los de la disponibilidad y los que programa el asesor desde Comercial).</p>
      <div class="cfg-grid">
        <div class="cfg-field full">
          <label>Correo de Asesorías</label>
          <input id="cf-EMAIL_ASESORIAS" type="email" value="${esc_(a.correoAsesorias||'')}" placeholder="comercialsepcolombia@gmail.com" />
          <div class="cfg-hint">Si lo dejas vacío se usa <b>comercialsepcolombia@gmail.com</b>.</div>
        </div>
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">🎙️ Anfitrión de las asesorías generales</h3>
      <p class="cfg-card__sub">Las salas de la disponibilidad se crearán en este calendario. Su dueño es el <b>anfitrión</b> de todas ellas: es quien puede admitir a un estudiante que se quede tocando la puerta. Todos los asesores activos van invitados a cada sala, así entran directo y la ven en su calendario.</p>
      <div class="cfg-grid">
        <div class="cfg-field full">
          <label>Calendario anfitrión</label>
          <select id="cf-CALENDAR_GENERALES">
            <option value="">— Calendario general (como hasta ahora) —</option>
            ${(a.calendarCandidatos||[]).map(u=>`<option value="${esc_(u.idCalendar)}"${a.calendarGenerales===u.idCalendar?' selected':''}>${esc_(u.nombre)} · ${esc_(u.idCalendar)}</option>`).join('')}
          </select>
          <div class="cfg-hint">${(a.calendarCandidatos||[]).length
            ? 'Solo aparecen los usuarios activos que ya tienen <b>Id Calendar</b> en Usuarios.'
            : 'Todavía no hay ningún usuario con <b>Id Calendar</b>. Ponle uno en Usuarios y vuelve aquí.'}</div>
        </div>
      </div>
    </div>

    <div class="cfg-card">
      <h3 class="cfg-card__title">📅 Días disponibles</h3>
      <p class="cfg-card__sub">Agrega las fechas concretas en las que atenderás asesorías y marca los horarios de cada día. Cada bloque admite varios estudiantes (cupos compartidos). Al guardar se crea el evento de calendario y el Meet de cada horario. <b>Apagar</b> un día lo oculta en SEP-AGENDA sin borrar su disponibilidad ni sus eventos.</p>
      <button type="button" class="btn btn-accent" id="agenda-add">+ Agregar día</button>
      <p class="cfg-hint" style="margin-top:10px">
        <b>Amarillo</b>: visible en SEP-AGENDA. ·
        <b>Gris</b>: apagada, oculta en SEP-AGENDA pero el evento y el Meet se conservan. ·
        <b>Blanco</b>: sin marcar, no hay evento. Cada clic avanza al siguiente estado.
      </p>
      <div class="agenda-dias" id="agenda-dias"></div>
    </div>
    <div class="cfg-actions"><button class="btn btn-primary" id="agenda-save">Guardar disponibilidad</button></div>`;
  renderDiasAgenda_();

  // Toggle de bloques + quitar día, delegados en #agenda-dias (se recrea
  // en cada render → NO se acumulan listeners como pasaba al colgarlos
  // del contenedor persistente #cfg-agenda).
  $('#agenda-dias').addEventListener('click', async (e)=>{
    const chip = e.target.closest('.bchip');
    if (chip){
      // Fase 24.1 — ciclo amarillo → gris → blanco
      if (chip.classList.contains('on')){            // activa → apagada
        chip.classList.remove('on'); chip.classList.add('off');
        chip.setAttribute('style', BCHIP_OFF_STYLE);
      } else if (chip.classList.contains('off')){    // apagada → sin marcar (destructivo)
        const ok = await Swal.fire({
          icon:'warning', title:'¿Desmarcar esta hora?',
          html:'Al guardar se <b>eliminará el evento de calendario y su Meet</b> de este horario.<br>' +
               'Si prefieres solo ocultarla, déjala en gris.<br><br>' +
               '<small>Los estudiantes ya agendados conservan su asesoría y su enlace.</small>',
          showCancelButton:true, confirmButtonText:'Sí, desmarcar', cancelButtonText:'Cancelar',
          confirmButtonColor:'#d33'
        });
        if (!ok.isConfirmed) return;
        chip.classList.remove('off'); chip.removeAttribute('style');
      } else {                                       // sin marcar → activa
        chip.classList.add('on');
      }
      return;
    }
    // Fase 24.1 — Apagar / Encender el día (no borra nada)
    const tog = e.target.closest('[data-toggle]');
    if (tog){
      sincronizarAgenda_();
      const dia = CFG.agenda.dias.find(d=>d.fecha===tog.dataset.toggle);
      if (dia) dia.activo = (dia.activo === false);
      renderDiasAgenda_();
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del){
      sincronizarAgenda_();
      CFG.agenda.dias = CFG.agenda.dias.filter(d=>d.fecha!==del.dataset.del);
      renderDiasAgenda_();
    }
  });
  // Agregar día
  $('#agenda-add').addEventListener('click', ()=>{
    abrirRuedaFecha_('', (iso)=>{
      sincronizarAgenda_();
      if (!CFG.agenda.dias.some(d=>d.fecha===iso)) CFG.agenda.dias.push({fecha:iso, bloques:[], bloquesApagados:[], activo:true});
      renderDiasAgenda_();
    }, { soloFecha:true });
  });
  // Guardar
  $('#agenda-save').addEventListener('click', async ()=>{
    sincronizarAgenda_();
    if (!CFG.agenda.dias.length) return Swal.fire({icon:'warning', title:'Agrega al menos un día'});
    // Fase 24 — Correo de Asesorías (opcional; si va, debe ser válido)
    const correoAses = $('#cf-EMAIL_ASESORIAS').value.trim();
    if (correoAses && !emailValido_(correoAses)){
      return Swal.fire({icon:'warning', title:'Correo de Asesorías inválido', text:'Revisa el formato del correo.'});
    }
    try{
      CFG.data.agenda = await apiPost('saveAgenda', {
        usuarioId: currentUser.id,
        agenda: CFG.agenda,
        correoAsesorias: correoAses,         // Fase 24
        calendarGenerales: $('#cf-CALENDAR_GENERALES')?.value || ''   // Lote 07/08
      });
      // Fase 24: el backend devuelve el resumen de salas creadas/borradas
      const ev = CFG.data.agenda.eventos || {};
      const detalle = [
        ev.creados    ? `${ev.creados} sala(s) creada(s)`     : '',
        ev.eliminados ? `${ev.eliminados} sala(s) eliminada(s)` : ''
      ].filter(Boolean).join(' · ');
      if (ev.errores && ev.errores.length){
        Swal.fire({icon:'warning', title:'Disponibilidad guardada',
          text:'Algunos horarios no pudieron crear su evento de calendario. Revisa el ID del calendario y los permisos.'});
      } else {
        Swal.fire({icon:'success', title:'Disponibilidad guardada',
          text: detalle || undefined, timer: detalle ? 1800 : 1000, showConfirmButton:false});
      }
    }catch(e){ Swal.fire({icon:'error', title:'Error', text:String(e.message||e)}); }
  });
}

function renderDiasAgenda_(){
  const a = CFG.agenda;
  $('#agenda-dias').innerHTML = (a.dias||[]).slice().sort((x,y)=>x.fecha.localeCompare(y.fecha)).map(d=>{
    // Fase 24.1 — Apagar/Encender: oculta el día en SEP-AGENDA sin borrar
    // la disponibilidad ni los eventos del calendario.
    const on = d.activo !== false;
    return `
    <div class="agenda-dia" data-fecha="${d.fecha}" style="${on?'':'opacity:.62'}">
      <div class="agenda-dia__head" style="display:flex;align-items:center;gap:8px">
        <b>${labelFechaISO_(d.fecha)}</b>
        ${on?'':'<span class="mini-tag" style="margin-left:8px;font-size:11px;font-weight:700;color:#8a8f98;border:1px solid #d7dae0;border-radius:999px;padding:2px 8px">Oculto en SEP-AGENDA</span>'}
        <span style="flex:1"></span>
        <button type="button" class="mini-btn" data-toggle="${d.fecha}" title="${on?'Ocultar este día en SEP-AGENDA':'Volver a mostrar este día en SEP-AGENDA'}">${on?'Apagar':'Encender'}</button>
        <button type="button" class="mini-btn danger" data-del="${d.fecha}">Quitar</button>
      </div>
      <div class="bloques-chips" style="margin-top:10px">${chipsBloques_(d.bloques, d.bloquesApagados)}</div>
    </div>`;
  }).join('') || '<p class="cfg-hint">Aún no agregas días.</p>';
}

/* Lee el DOM y actualiza CFG.agenda (para no perder la selección de
   bloques al re-renderizar). Fase 13: ya no hay modo unificado. */
function sincronizarAgenda_(){
  const a = CFG.agenda;
  $$('#agenda-dias .agenda-dia').forEach(card=>{
    const dia = a.dias.find(d=>d.fecha===card.dataset.fecha); if (!dia) return;
    // Fase 24.1 — 'bloques' = activas + apagadas (ambas tienen sala).
    // 'bloquesApagados' = solo las grises. Las blancas quedan fuera y su
    // sala se borra al guardar.
    const on  = [...card.querySelectorAll('.bchip.on')].map(c=>c.dataset.h);
    const off = [...card.querySelectorAll('.bchip.off')].map(c=>c.dataset.h);
    dia.bloques = on.concat(off).sort();
    dia.bloquesApagados = off.sort();
    if (dia.activo === undefined) dia.activo = true;
  });
}

/* ============================================================
 * MÓDULO USUARIOS (Fase 9) — CRUD del equipo
 * ============================================================
 * Lista del equipo + modal crear/editar/eliminar con foto en
 * Drive. Solo SUPERUSUARIO/DESARROLLADOR. El DESARROLLADOR no es
 * editable ni eliminable (también reforzado en backend). El rol
 * DESARROLLADOR solo puede asignarlo otro DESARROLLADOR.
 * ============================================================ */
const USR_FOTO_FALLBACK = 'img/usuarios.webp';
/* Normaliza cualquier URL de foto a un formato renderizable en <img>.
   - Drive (cualquier formato) → thumbnail?id=...&sz=w1000
   - No-Drive (Cloudinary, etc.) → se usa tal cual
   - Vacío → fallback */
/* 07/10/2026 — DOCUMENTOS PRIVADOS. Comprobantes, cédulas, contratos,
   formulario, Mis documentos y hojas de vida ya no son "cualquiera con el
   enlace": el equipo los ve con su cuenta de Google (el correo de
   USUARIOS) y el participante con el suyo. La nota va bajo cada visor. */
function notaVisorPrivado_(){
  return '';   /* Pausado 07/10/2026: los documentos siguen como estaban (con enlace). */
  const c = (currentUser && currentUser.email) ? String(currentUser.email).trim() : '';
  return '🔒 Documento privado: se abre con tu cuenta de Google del equipo' + (c ? ' (' + c + ')' : '') +
         '. Si ves «Necesitas acceso», toca ↗ Abrir e inicia sesión con ese correo. ' +
         'El enlace solo funciona para el equipo y para el participante: a terceros envíales el archivo descargado.';
}
function driveImg_(url){
  const s = String(url || '');
  if (!s) return USR_FOTO_FALLBACK;
  const m = s.match(/\/d\/([a-zA-Z0-9_-]+)/) || s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (!m) return s; // no es de Drive → respetar (p. ej. Cloudinary)
  return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1000';
}
const USR_ROL_COLOR = {
  DESARROLLADOR: 'var(--rol-dev)',
  SUPERUSUARIO:  'var(--rol-super)',
  CONTADOR:      'var(--rol-contador)',
  COMERCIAL:     'var(--rol-comercial)',
  PROCESOS:      'var(--rol-procesos)',                /* ← FASE 3.1 */
  SUBAGENCIA:    'var(--rol-agencia)'                  /* ← FASE 6.2 */
};
const USR_ROL_CORTO = { DESARROLLADOR:'DEV', SUPERUSUARIO:'SUPER', CONTADOR:'CONTADOR', COMERCIAL:'COMERCIAL', PROCESOS:'PROCESOS', SUBAGENCIA:'AGENCIA' };
/* Roles que SÍ se combinan (Ajuste 6). DEV y SUPER no: ya alcanzan
   todo lo suyo, así que el bloque de adicionales se oculta. */
const USR_ROLES_COMBINABLES = ['CONTADOR','COMERCIAL','PROCESOS'];

let USR = { all: [], filtro: '', pendingFoto: '', _wired: false };

async function abrirUsuarios_(){
  if (!tengoRol_('DESARROLLADOR','SUPERUSUARIO')){
    Swal.fire({ icon:'warning', title:'Sin permiso', text:'Solo SUPERUSUARIO o DESARROLLADOR pueden gestionar usuarios.' });
    return;
  }
  usrWire_();
  showView('usuarios');
  await usrLoad_();
}

async function usrLoad_(silent){
  try{
    USR.all = await apiGet('listUsuarios', { usuarioId: currentUser.id }, { silent: !!silent, vista: 'usuarios' });
  }catch(e){
    if (esCorte_(e)) return;
    Swal.fire({ icon:'error', title:'No se pudo cargar', text:String(e.message||e) });
    USR.all = [];
  }
  usrRenderList_();
}

function usrFiltrados_(){
  const q = USR.filtro.trim().toLowerCase();
  if (!q) return USR.all;
  return USR.all.filter(u =>
    String(u.nombre).toLowerCase().includes(q) ||
    String(u.documento).toLowerCase().includes(q) ||
    String(u.email).toLowerCase().includes(q)
  );
}

function usrRenderList_(){
  const cont = $('#usr-cards');
  const empty = $('#usr-empty');
  const list = usrFiltrados_();
  if (!list.length){ cont.innerHTML = ''; empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  cont.innerHTML = list.map((u, i) => {
    const rolesU = (Array.isArray(u.roles) && u.roles.length) ? u.roles : [u.rol];
    const color = USR_ROL_COLOR[u.rol] || 'var(--text-soft)';
    const foto  = esc_(driveImg_(u.fotoUrl));   // ← ANTES: esc_(u.fotoUrl || USR_FOTO_FALLBACK)
    const meta  = [u.documento, u.email].filter(Boolean).map(esc_).join(' · ');
    const acciones = u.esDev
      ? `<span class="usr-lock" title="Protegido"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>`
      : `<button class="usr-iconbtn" data-edit="${esc_(u.id)}" title="Editar"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>
         <button class="usr-iconbtn danger" data-del="${esc_(u.id)}" title="Eliminar"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>`;
    return `
      <div class="usr-card ${u.activo ? '' : 'is-inactive'}" style="--rolc:${color};">
        <button type="button" class="av-live av-live--54 usr-av" data-foto="${esc_(u.id)}"
                title="Ver la foto en grande" aria-label="Ver la foto de ${esc_(u.nombre)}"
                style="--avd:${((i % 5) * 0.45).toFixed(2)}s;">
          <img src="${foto}" alt="${esc_(u.nombre)}" loading="lazy" onerror="this.src='${USR_FOTO_FALLBACK}'" />
        </button>
        <div class="usr-info">
          <div class="usr-name">${esc_(u.nombre)}</div>
          <div class="usr-meta">${meta || '—'}</div>
          <div class="usr-chips">
            ${rolesU.map(r => `<span class="usr-chip-rol" style="background:${USR_ROL_COLOR[r] || 'var(--text-soft)'};">${esc_(USR_ROL_CORTO[r] || r)}</span>`).join('')}
            <span class="usr-chip-estado ${u.activo ? 'on' : ''}">${u.activo ? 'Activo' : 'Inactivo'}</span>
          </div>
        </div>
        <div class="usr-actions">${acciones}</div>
      </div>`;
  }).join('');
}

/* 05/09/2026 — zoom de la foto de un usuario del equipo, con el mismo
   visor de js/nivel.js que usan los estudiantes y el chip. */
function usrZoomFoto_(u){
  if (typeof window.sepFotoZoom !== 'function') return;
  const roles = (Array.isArray(u.roles) && u.roles.length) ? u.roles : [u.rol];
  window.sepFotoZoom({
    titulo: (u.nombre || '') + (roles.filter(Boolean).length ? ' \u00b7 ' + roles.filter(Boolean).join(' \u00b7 ') : ''),
    alt: 'Foto de ' + (u.nombre || ''),
    url: driveImg_(u.fotoUrl),
    nota: String(u.fotoUrl || '').trim()
      ? ''
      : 'Este usuario todav\u00eda no tiene foto: se sube al editarlo, con el bot\u00f3n <b>Subir foto</b>.'
  });
}

function usrOpcionesRol_(){
  const soyDev = tengoRol_('DESARROLLADOR');
  const base = ['SUPERUSUARIO','CONTADOR','COMERCIAL','PROCESOS'];
  if (soyDev) base.unshift('DESARROLLADOR');
  return base.map(r => `<option value="${r}">${esc_(r)}</option>`).join('');
}

/* ============================================================
 * FASE 3.1 (Ajuste 6) — ROLES ADICIONALES
 * ============================================================
 * Casillas con los roles combinables. Solo se muestran cuando el
 * rol principal también es combinable: SUPERUSUARIO y DESARROLLADOR
 * ya alcanzan todo lo suyo y no necesitan sumar nada.
 * ============================================================ */
function usrPintarRolesExtra_(seleccion){
  const cont = $('#u-roles-extra');
  if (!cont) return;
  const principal = String($('#u-rol').value || '').toUpperCase();
  const sel = (seleccion || []).map(r => String(r||'').toUpperCase());
  const combinables = USR_ROLES_COMBINABLES.filter(r => r !== principal);
  const aplica = USR_ROLES_COMBINABLES.indexOf(principal) >= 0;

  const caja = $('#u-roles-extra-box');
  if (caja) caja.classList.toggle('hidden', !aplica);
  if (!aplica){ cont.innerHTML = ''; return; }

  cont.innerHTML = combinables.map(r => `
    <label class="usr-rolchk">
      <input type="checkbox" value="${r}" ${sel.indexOf(r) >= 0 ? 'checked' : ''} />
      <span style="--rolc:${USR_ROL_COLOR[r] || 'var(--text-soft)'};">${esc_(USR_ROL_CORTO[r] || r)}</span>
    </label>`).join('');
}
function usrRolesExtraSeleccionados_(){
  return $$('#u-roles-extra input[type=checkbox]')
    .filter(c => c.checked)
    .map(c => c.value.toUpperCase());
}

function usrAbrirModal_(u){
  USR.pendingFoto = '';
  const esEdicion = !!u;
  $('#usr-modal-title').textContent = esEdicion ? 'Editar usuario' : 'Nuevo usuario';
  $('#u-rol').innerHTML = usrOpcionesRol_();

  $('#u-id').value        = esEdicion ? u.id : '';
  $('#u-nombre').value    = esEdicion ? (u.nombre || '') : '';
  $('#u-documento').value = esEdicion ? (u.documento || '') : '';
  $('#u-telefono').value  = esEdicion ? (u.telefono || '') : '';
  $('#u-email').value     = esEdicion ? (u.email || '') : '';
  $('#u-idcalendar').value = esEdicion ? (u.idCalendar || '') : '';   // Lote 07/08
  $('#u-pin').value       = esEdicion ? (u.pin && /^\d{4}$/.test(u.pin) ? u.pin : '') : '';
  $('#u-rol').value       = esEdicion ? (u.rol || 'COMERCIAL') : 'COMERCIAL';
  usrPintarRolesExtra_(esEdicion ? (u.rolesExtra || []) : []);   // ← FASE 3.1
  $('#u-activo').value    = esEdicion ? (u.activo ? 'TRUE' : 'FALSE') : 'TRUE';
  $('#u-foto-prev').src   = esEdicion ? driveImg_(u.fotoUrl) : USR_FOTO_FALLBACK;   // ← ANTES: (u.fotoUrl || USR_FOTO_FALLBACK)
  $('#u-foto-ok').textContent = '';
  $('#u-foto-file').value = '';

  $('#modal-usuario').classList.remove('hidden');
}
function usrCerrarModal_(){ $('#modal-usuario').classList.add('hidden'); }

async function usrGuardar_(){
  const id   = $('#u-id').value.trim();
  const pin  = $('#u-pin').value.trim();
  const doc  = onlyDigits($('#u-documento').value);
  const body = {
    usuarioId: currentUser.id,
    id:        id || undefined,
    nombre:    $('#u-nombre').value.trim(),
    documento: doc,
    telefono:  onlyDigits($('#u-telefono').value),
    email:     $('#u-email').value.trim(),
    idCalendar: $('#u-idcalendar').value.trim(),   // Lote 07/08
    pin:       pin,
    rol:       $('#u-rol').value,
    rolesExtra: usrRolesExtraSeleccionados_(),                   // ← FASE 3.1
    activo:    $('#u-activo').value
  };
  if (USR.pendingFoto) body.fotoUrl = USR.pendingFoto;

  // Validación rápida en cliente (el servidor es la verdad)
  if (!body.nombre){ Swal.fire({icon:'warning', title:'Falta el nombre'}); return; }
  if (!doc){ Swal.fire({icon:'warning', title:'Falta el documento'}); return; }
  if (!/^\d{4}$/.test(pin)){ Swal.fire({icon:'warning', title:'PIN inválido', text:'Deben ser 4 dígitos.'}); return; }
  // Lote 07/08 — el Id Calendar es opcional, pero si va tiene que ser un correo
  if (body.idCalendar && !emailValido_(body.idCalendar)){
    Swal.fire({icon:'warning', title:'Id Calendar inválido', text:'Debe ser el correo de un calendario.'}); return;
  }

  try{
    await apiPost('saveUsuario', body);
    usrCerrarModal_();
    await usrLoad_(true);
    Swal.fire({ icon:'success', title: id ? 'Usuario actualizado' : 'Usuario creado', timer:1000, showConfirmButton:false });
  }catch(e){
    Swal.fire({ icon:'error', title:'No se pudo guardar', text:String(e.message||e) });
  }
}

async function usrEliminar_(u){
  const r = await Swal.fire({
    icon:'warning', title:'¿Eliminar usuario?',
    html:`Se eliminará <b>${esc_(u.nombre)}</b> de forma permanente.`,
    showCancelButton:true, confirmButtonText:'Eliminar', cancelButtonText:'Cancelar',
    confirmButtonColor:'#dc3545'
  });
  if (!r.isConfirmed) return;
  try{
    await apiPost('eliminarUsuario', { usuarioId: currentUser.id, id: u.id });
    await usrLoad_(true);
    Swal.fire({ icon:'success', title:'Usuario eliminado', timer:1000, showConfirmButton:false });
  }catch(e){
    Swal.fire({ icon:'error', title:'No se pudo eliminar', text:String(e.message||e) });
  }
}

async function usrSubirFoto_(file){
  if (!file) return;
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)){
    Swal.fire({ icon:'warning', title:'Formato no válido', text:'Usa PNG, JPG o WEBP.' });
    return;
  }
  try{
    $('#u-foto-ok').textContent = 'Subiendo…';
    const base64 = await fileBase64_(file);
    const editId = $('#u-id').value.trim();
    // En edición pasamos id (reemplaza y limpia la anterior en Drive).
    // En alta no hay id: solo subimos y adjuntamos la URL al guardar.
    const payload = { usuarioId: currentUser.id, filename: file.name, base64 };
    if (editId) payload.id = editId;
    const res = await apiPost('uploadFotoUsuario', payload);
    USR.pendingFoto = res.url;
    $('#u-foto-prev').src = res.url;
    $('#u-foto-ok').textContent = '✓ Lista';
  }catch(e){
    $('#u-foto-ok').textContent = '';
    Swal.fire({ icon:'error', title:'No se pudo subir', text:String(e.message||e) });
  }
}

function usrWire_(){
  if (USR._wired) return;
  USR._wired = true;

  $('#usr-search')?.addEventListener('input', (e)=>{ USR.filtro = e.target.value || ''; usrRenderList_(); });
  $('#usr-add')?.addEventListener('click', ()=> usrAbrirModal_(null));

  $('#usr-modal-close')?.addEventListener('click', usrCerrarModal_);
  $('#usr-cancel')?.addEventListener('click', usrCerrarModal_);
  $('#usr-save')?.addEventListener('click', usrGuardar_);
  $('#modal-usuario')?.addEventListener('click', (e)=>{ if (e.target.id === 'modal-usuario') usrCerrarModal_(); });

  $('#u-foto-btn')?.addEventListener('click', ()=> $('#u-foto-file').click());
  $('#u-foto-file')?.addEventListener('change', (e)=> usrSubirFoto_(e.target.files[0]));
  $('#u-rol')?.addEventListener('change', ()=> usrPintarRolesExtra_(usrRolesExtraSeleccionados_()));  // ← FASE 3.1
  $('#u-pin')?.addEventListener('input', (e)=>{ e.target.value = onlyDigits(e.target.value).slice(0,4); });
  $('#u-documento')?.addEventListener('input', (e)=>{ e.target.value = onlyDigits(e.target.value); });

  // Delegación para editar / eliminar en las tarjetas
  $('#usr-cards')?.addEventListener('click', (e)=>{
    const ed = e.target.closest('[data-edit]');
    const dl = e.target.closest('[data-del]');
    const fo = e.target.closest('[data-foto]');
    if (ed){ const u = USR.all.find(x => String(x.id) === ed.getAttribute('data-edit')); if (u) usrAbrirModal_(u); }
    else if (dl){ const u = USR.all.find(x => String(x.id) === dl.getAttribute('data-del')); if (u) usrEliminar_(u); }
    /* 05/09/2026 — la foto de la tarjeta abre el visor con zoom. */
    else if (fo){ const u = USR.all.find(x => String(x.id) === fo.getAttribute('data-foto')); if (u) usrZoomFoto_(u); }
  });
}

/* ============================================================
 * MÓDULO MIS BOTS — desde la Fase 7 · H2 (07/12/2026) vive en
 * js/mis-bots.js (una sola pantalla, un viaje, rutas botsVista y
 * botsAccion). Las rutas viejas (botEstado, botQR…) siguen en el
 * servidor para quien tenga la app sin actualizar.
 * ============================================================ */
function abrirBots_(){ if (window.MISBOTS) MISBOTS.abrir(); }
