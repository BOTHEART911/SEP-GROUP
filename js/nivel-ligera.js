/* ============================================================
 * SEP GROUP — FASE 7 · H13 — PARTICIPANTES: LISTA LIGERA DE CARGA ÚNICA
 * ------------------------------------------------------------
 * Reemplaza la carga de Participantes (cargarNivel_ / recargarNivel_ de
 * js/nivel.js) sin cambiar nada de lo que se pinta ni de lo que hacen los
 * botones y filtros:
 *   · Un viaje (f7NivLista): catálogo + temporadas + filas ligeras, en
 *     gzip. Lo que se repite no viaja y se repone aquí (lig.def, lig.e).
 *   · Cada lista trae su firma (v). Volver a la vista, Actualizar o un
 *     aviso EN VIVO preguntan con esa v: si nada cambió, la respuesta es
 *     «igual» y no se repinta.
 *   · Lo pesado de cada fila (enlaces de Drive, clave, dirección, fechas
 *     de migración/actualización) llega DE FONDO (f7NivExtra) y se pega
 *     en las mismas filas. En la lista esos enlaces vienen como '1' (= hay)
 *     para que los botones salgan igual; un clic en un botón de la tarjeta
 *     antes de que llegue el complemento espera a que llegue (milisegundos).
 *   · Si el servidor todavía no tiene f7NivLista (backend sin desplegar),
 *     se usa la carga de siempre.
 * Va DESPUÉS de js/nivel.js y js/nivel-oper.js.
 * ============================================================ */
(function () {
  'use strict';
  if (typeof cargarNivel_ !== 'function' || typeof NIVE === 'undefined') return;

  const cargarViejo = cargarNivel_, recargarViejo = recargarNivel_;
  const L = { v: '', xv: '', xp: null, sinRuta: false };
  window.NLIG = L;

  const sinRuta_ = e => /no reconocida/i.test(String((e && e.message) || e || ''));

  /* Paquete → { catalogo, temporadas, registros (objetos completos menos el complemento), lig } */
  async function abrir_(d) {
    let p = await apiAbrirGz_(d.p);
    p = apiRehidratar_(p);
    const lig = p.lig || {}, est = {};
    ((p.catalogo || NIVE.catalogo || {}).estados || []).forEach(e => { est[e.clave] = e; });
    const def = lig.def || {}, ks = Object.keys(def), url = lig.u || [];
    (p.registros || []).forEach(r => {
      for (let i = 0; i < ks.length; i++) if (!(ks[i] in r)) r[ks[i]] = def[ks[i]];
      for (let i = 0; i < url.length; i++) {
        const k = url[i], v = r[k];
        if (typeof v === 'string' && v.charAt(0) === '~') r[k] = 'https://drive.google.com/file/d/' + v.slice(1) + '/view';
      }
      if (lig.e) {
        const x = est[r.estado] || ((p.catalogo || NIVE.catalogo || {}).estados || [])[0] || {};
        if (!('estadoLabel' in r)) r.estadoLabel = x.label;
        if (!('estadoColor' in r)) r.estadoColor = x.color;
        if (!('estadoIc' in r)) r.estadoIc = x.ic;
      }
      r._nlx = 1;   // le falta el complemento
    });
    if (lig.x) { await pegar_(p.registros, lig.x); }
    return p;
  }

  /* Complemento: { fmt:2, c:['n', campos…], f } → se pega en las filas por n. */
  async function pegar_(filas, x) {
    const t = typeof x === 'string' ? await apiAbrirGz_(x) : x;
    const cols = t.c || [], porN = {};
    (t.f || []).forEach(f => { porN[f[0]] = f; });
    filas.forEach(r => {
      const f = porN[r.n];
      for (let i = 1; i < cols.length; i++) {
        const k = cols[i], v = f ? f[i] : null;
        if (v === null || v === undefined) { if (k === 'pasU') delete r[k]; else r[k] = ''; }
        else r[k] = v;
      }
      delete r._nlx;
    });
  }

  function pedirExtra_() {
    if (!L.v || L.xv === L.v) return Promise.resolve();
    if (L.xp && L.xpV === L.v) return L.xp;            // ya va en camino
    const v = L.v;
    L.xpV = v;
    L.xp = (async () => {
      try {
        const d = await apiGet('f7NivExtra', { usuarioId: currentUser.id, v: v }, { silent: true, vista: 'nivel' });
        if (v !== L.v || !d || !d.x) return;
        await pegar_(NIVE.todos || [], d.x);
        L.xv = v;
        try { renderNiveCards_(); } catch (e) { console.error(e); }
      } catch (e) {
        if (!esCorte_(e)) console.warn('Participantes · complemento:', e);
      } finally { if (L.xv !== v) { L.xp = null; L.xpV = ''; } }
    })();
    return L.xp;
  }

  function poner_(p, v) {
    if (p.catalogo) {
      NIVE.catalogo = p.catalogo;
      estPartCargar_(p.catalogo && p.catalogo.estadosPart);
    }
    if (p.temporadas) { TEMP.set(p.temporadas); TEMP.montar('nivel'); }
    NIVE.todos = p.registros || [];
    NIVE.firma = v;
    NIVE.registros = TEMP.filtrar(NIVE.todos);
    NIVE.cargado = true;
    L.v = v; L.xv = (p.lig && p.lig.x) ? v : '';
    renderNiveFiltros_(); renderNiveCards_(); renderNiveResumen_();
    pedirExtra_();
  }

  window.cargarNivel_ = async function () {
    if (L.sinRuta || !API_GZ) return cargarViejo();
    try {
      const d = await apiGet('f7NivLista', { usuarioId: currentUser.id }, { vista: 'nivel' });
      poner_(await abrir_(d), d.v || '');
    } catch (e) {
      if (esCorte_(e)) return;
      if (sinRuta_(e)) { L.sinRuta = true; return cargarViejo(); }
      Swal.fire({ icon: 'error', title: 'No se pudo cargar', text: String(e.message || e) });
    }
  };

  window.recargarNivel_ = async function (silencioso) {
    if (L.sinRuta || !API_GZ || !NIVE.cargado || !L.v) return recargarViejo(silencioso);
    try {
      const d = await apiGet('f7NivLista', { usuarioId: currentUser.id, v: L.v }, { silent: !!silencioso, vista: 'nivel' });
      if (d && d.igual) { pedirExtra_(); return; }
      poner_(await abrir_(d), d.v || '');
    } catch (e) {
      if (esCorte_(e)) return;
      if (sinRuta_(e)) { L.sinRuta = true; return recargarViejo(silencioso); }
      if (!silencioso) Swal.fire({ icon: 'error', title: 'No se pudo actualizar', text: String(e.message || e) });
    }
  };

  /* La foto llega con el complemento: mientras tanto, el avatar genérico. */
  if (typeof niveFoto_ === 'function') {
    const fotoVieja = niveFoto_;
    window.niveFoto_ = function (r) { return (r && r.fotoUrl === '1') ? USR_FOTO_FALLBACK : fotoVieja(r); };
  }

  /* Un botón de tarjeta (o Exportar) antes del complemento: espera y repite el clic. */
  function falta_() { return NIVE.cargado && L.v && L.xv !== L.v; }
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('#view-nivel [data-act], #view-nivel [id*="export"], #view-nivel [id*="excel"]');
    if (!b || !falta_() || b.dataset.nlEspera) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    b.dataset.nlEspera = '1';
    pedirExtra_().then(() => { b.click(); delete b.dataset.nlEspera; });
  }, true);
})();
