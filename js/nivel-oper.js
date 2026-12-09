/* ============================================================
   SEP GROUP — PARTICIPANTES · OPERACIÓN B (FASE 7 · H12, 09/12/2026)
   ------------------------------------------------------------
   Lo nuevo de la tarjeta y del Puntaje SEA, aparte de js/nivel.js:
     · Pasaporte y CC (solo si el archivo existe), fechas Inicio / Fin
       disponible y pruebas de inglés extra pagadas (Bloque 5).
     · Invitación a la prueba de inglés en un clic: correo (plantilla
       INVITACION_PRUEBA_INGLES) y WhatsApp de Procesos. El servidor la
       pone en cola y responde al instante; la cola se vacía de fondo y
       el resultado de cada canal se pinta solo. Escudo + rid.
     · Corregir el nivel con el formulario aprobado (motivo y traza) y
       marcar la prueba «Inválida» antes de aprobar.
   Todo viaja en la MISMA lectura de la lista (nivelInit): aquí no hay
   viajes de lectura nuevos. Si el backend todavía no tiene las rutas,
   la invitación vuelve a la marca de siempre (nivelInvitacion).
   ============================================================ */
const NOPER = (function () {
  'use strict';

  /* Íconos de trazo (cada acción el suyo). */
  const SV = (d) => `<svg class="nop-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    pas: SV('<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>'),
    cc:  SV('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16c.6-1.4 1.5-2 2.5-2s1.9.6 2.5 2M14 10h4M14 13h3"/>'),
    env: SV('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>'),
    rep: SV('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>'),
    ext: SV('<path d="M4 6h16M4 12h16M4 18h10"/>'),
    hv:  SV('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>')
  };

  const ocupado = {};            // n → true mientras viaja una escritura de esa tarjeta
  const abiertos = {};           // n → lista de pruebas extra desplegada

  const t_ = (v) => String(v == null ? '' : v).trim();
  /* dd/mm/aaaa (o aaaa-mm-dd) → número aaaammdd para comparar. */
  function fNum_(s) {
    s = t_(s);
    let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
    if (m) return (+m[3]) * 10000 + (+m[2]) * 100 + (+m[1]);
    m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]);
    return 0;
  }
  function fTxt_(s) {
    s = t_(s);
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
  }

  /* ── Tarjeta ─────────────────────────────────────────────── */
  function fechasHtml(r) {
    const chip = (rot, v) => `<span class="nop-chip${v ? '' : ' nop-chip--pend'}">${rot} · ${v ? esc_(v) : 'Pendiente'}</span>`;
    return `<div class="nop-disp">${chip('Inicio disponible', r.dd)}${chip('Fin disponible', r.dh)}</div>`;
  }

  /* ¿Hay un intento pagado DESPUÉS de la última inválida? */
  function nuevoIntento_(r) {
    if (!r || !r.inval) return true;
    const fi = fNum_(r.inval);
    return (r.px || []).some(p => fNum_(p[1]) >= fi);
  }

  function canalTxt_(k, x) {
    const nom = k === 'c' ? 'correo' : 'WhatsApp';
    if (!x) return '';
    if (x.e === 'OK')  return `${nom} enviado`;
    if (x.e === 'SOL') return `${nom} enviándose`;
    return `${nom} no salió`;
  }
  function invEstado_(r) {
    const c = r.invC && r.invC.c, w = r.invC && r.invC.w;
    const ok = [c, w].filter(x => x && x.e === 'OK').length;
    const err = [c, w].filter(x => x && x.e === 'ERR').length;
    const sol = [c, w].filter(x => x && x.e === 'SOL').length;
    return { c, w, ok, err, sol, hay: !!(c || w) };
  }

  /* Reemplaza el sello viejo de la invitación cuando hay resultado por canal. */
  function invHtml(r) {
    const s = invEstado_(r);
    /* Sin resultado por canal, o con la marca quitada a mano: el sello de siempre. */
    if (!s.hay || (!r.invitacion && !s.err && !s.sol)) return (typeof niveInvHtml_ === 'function') ? niveInvHtml_(r) : '';
    const partes = [canalTxt_('c', s.c), canalTxt_('w', s.w)].filter(Boolean).join(' · ');
    const cuando = t_(r.invitacionFecha) || t_((s.c || s.w || {}).f);
    const cls = s.err ? 'nop-flag--av' : (s.sol ? 'nop-flag--az' : 'nop-flag--ok');
    const fallo = [s.c, s.w].filter(x => x && x.e === 'ERR' && x.m).map(x => x.m).join(' · ');
    return `<span class="nop-flag ${cls}">Invitación · ${partes}${cuando ? ' · ' + esc_(cuando) : ''}</span>` +
      (fallo ? `<span class="nop-nota">${esc_(fallo)}</span>` : '');
  }

  function invalHtml(r) {
    if (!r || !r.inval) return '';
    const f = (typeof r.inval === 'string') ? r.inval : '';
    return `<span class="nop-flag nop-flag--ma">Prueba inválida${f ? ' · ' + esc_(f) : ''}</span>` +
      (nuevoIntento_(r) ? '<span class="nop-flag nop-flag--az">Nuevo intento pagado</span>'
                        : '<span class="nop-nota">El nuevo intento se habilita cuando el Contador registre el pago de la prueba.</span>');
  }

  function extraHtml(r) {
    const px = r.px || [];
    if (!px.length) return '';
    const abierto = !!abiertos[r.n];
    return `<button type="button" class="nop-bt nop-bt--sm" data-act="extra" aria-expanded="${abierto}">${IC.ext}Pruebas extra (${px.length})</button>
      <div class="nop-extra${abierto ? '' : ' hidden'}" data-extra>
        <span class="nop-k">Intentos adicionales pagados</span>
        ${px.map(p => `<span>Prueba ${Number(p[0])} · ${esc_(p[2] || '')}${p[1] ? ' · pagada ' + esc_(fTxt_(p[1])) : ''}</span>`).join('')}
      </div>`;
  }

  /* Botones nuevos de la fila de acciones. */
  function docsBtns(r) {
    return (r.pasU ? `<button class="act-btn nop-act" data-act="pasaporte" aria-label="Ver el pasaporte">${IC.pas}Pasaporte</button>` : '') +
           (r.documentoUrl ? `<button class="act-btn nop-act" data-act="cc" aria-label="Ver el documento de identidad">${IC.cc}CC</button>` : '');
  }
  function hvBtn(r) {
    if (!r.hvUrl) return `<button class="act-btn" data-act="hv" disabled title="Todavía no tiene hoja de vida: se crea al marcar Aprobado.">🆔 Ver HV</button>`;
    if (r.hvPend === 1) return `<button class="act-btn nop-act" data-act="hv" title="La hoja de vida se está rehaciendo con los datos nuevos. Mientras tanto se ve la anterior.">${IC.hv}Rehaciendo HV</button>`;
    if (r.hvPend) return `<button class="act-btn nop-act nop-act--av" data-act="hv" title="No se pudo rehacer sola: ${esc_(r.hvPend)}. Usa Regenerar HV en el Puntaje SEA.">${IC.hv}HV por revisar</button>`;
    return `<button class="act-btn" data-act="hv">🆔 Ver HV</button>`;
  }
  function invBtns(r) {
    const s = invEstado_(r);
    const ocup = ocupado[r.n] ? ' disabled aria-busy="true"' : '';
    const on = !!r.invitacion;
    let html = `<button class="act-btn nop-act${on ? ' act-btn--inv-on' : ''}" data-act="invitacion"${ocup}
      title="${on ? 'Ver cómo salió la invitación o quitar la marca' : 'Enviar la invitación por correo y WhatsApp de Procesos'}">${IC.env}${ocupado[r.n] ? 'Enviando…' : (on ? 'Invitado' : 'Invitación')}</button>`;
    ['c', 'w'].forEach(k => {
      const x = s[k];
      if (!on && s.ok) return;                       // la marca se quitó: se invita de nuevo con el botón principal
      if (x && x.e === 'ERR') html += `<button class="act-btn nop-act nop-act--av" data-act="reintentar" data-canal="${k.toUpperCase()}"${ocup}>${IC.rep}Reintentar ${k === 'c' ? 'correo' : 'WhatsApp'}</button>`;
    });
    return html;
  }

  /* Cableado de lo nuevo de la tarjeta (lo llama renderNiveCards_). */
  function cablear(card, r) {
    card.querySelector('[data-act="pasaporte"]')?.addEventListener('click', () => verPasaporte(r));
    card.querySelector('[data-act="cc"]')?.addEventListener('click', () => niveVerDocumento_(r));
    card.querySelector('[data-act="extra"]')?.addEventListener('click', e => {
      abiertos[r.n] = !abiertos[r.n];
      e.currentTarget.setAttribute('aria-expanded', String(!!abiertos[r.n]));
      card.querySelector('[data-extra]')?.classList.toggle('hidden', !abiertos[r.n]);
    });
    card.querySelectorAll('[data-act="reintentar"]').forEach(b =>
      b.addEventListener('click', () => invitar(r, b.dataset.canal)));
  }

  function verPasaporte(r) {
    if (!r.pasU) return;
    if (typeof NPERFIL !== 'undefined' && NPERFIL && NPERFIL.visor) NPERFIL.visor(r.pasU, 'Pasaporte · ' + r.nombres + ' ' + r.apellidos);
  }

  /* ── Invitación ──────────────────────────────────────────── */
  function repintar_() {
    renderNiveFiltros_(); renderNiveResumen_(); renderNiveCards_();
  }
  function parchar_(n, cambios) {
    const i = NIVE.registros.findIndex(x => x.n === n);
    if (i >= 0) Object.assign(NIVE.registros[i], cambios);
    return i >= 0 ? NIVE.registros[i] : null;
  }

  async function clicInvitacion(r) {
    if (ocupado[r.n]) return;
    if (r.invitacion) return resumen_(r);
    return invitar(r, '');
  }

  async function invitar(r, canal) {
    if (ocupado[r.n]) return;
    if (r.inval && !nuevoIntento_(r)) {
      const q = await Swal.fire({
        icon: 'warning', title: 'Sin nuevo intento pagado',
        html: 'La última prueba quedó <b>inválida</b> y el Contador todavía no registra el pago de un nuevo intento.<br>¿Enviar la invitación de todos modos?',
        showCancelButton: true, confirmButtonText: 'Sí, enviar', cancelButtonText: 'Cancelar', focusCancel: true
      });
      if (!q.isConfirmed) return;
    }
    ocupado[r.n] = true; repintar_();
    const rid = ridNuevo_();
    let out;
    try {
      out = await apiPost('f7NivInvitar', { usuarioId: currentUser.id, n: r.n, documento: r.documento, canal: canal || '', rid });
    } catch (e) {
      ocupado[r.n] = false;
      if (/Acción no reconocida/i.test(String(e.message || e))) { repintar_(); return niveInvitacion_(r); }   // backend sin desplegar: la marca de siempre
      repintar_();
      return Swal.fire({ icon: 'error', title: 'No se pudo enviar la invitación', text: String(e.message || e) });
    }
    const fila = parchar_(r.n, Object.assign({ invC: out.inv || null }, out.registro || {})) || r;
    if (!out.cola) {
      ocupado[r.n] = false; repintar_();
      return Swal.fire({ toast: true, position: 'top', icon: 'info', title: 'Ya estaba enviada', showConfirmButton: false, timer: 1600 });
    }
    repintar_();
    /* La cola sale de fondo: la navegación sigue libre. */
    vaciarCola_(fila);
  }

  async function vaciarCola_(r) {
    let res = null;
    try {
      const out = await apiPost('f7MsjCola', { usuarioId: currentUser.id }, { silent: true });
      res = out && out.inv && out.inv[r.n];
    } catch (e) { /* el reloj de 30 min la vacía de respaldo */ }
    ocupado[r.n] = false;
    if (res) parchar_(r.n, Object.assign({ invC: res.inv || null }, res.registro || {}));
    repintar_();
    const fila = NIVE.registros.find(x => x.n === r.n) || r;
    const s = invEstado_(fila);
    if (!res) {
      Swal.fire({ toast: true, position: 'top', icon: 'info', title: 'La invitación quedó en cola', text: 'Sale en unos minutos.', showConfirmButton: false, timer: 2200 });
    } else if (s.err) {
      Swal.fire({ icon: 'warning', title: 'Invitación con un canal fallido',
        html: [canalTxt_('c', s.c), canalTxt_('w', s.w)].filter(Boolean).join(' · ') + '<br><small>Puedes reintentar solo el que falló desde la tarjeta.</small>' });
    } else {
      Swal.fire({ toast: true, position: 'top', icon: 'success', title: 'Invitación enviada',
        text: [canalTxt_('c', s.c), canalTxt_('w', s.w)].filter(Boolean).join(' · '), showConfirmButton: false, timer: 1800 });
    }
  }

  async function resumen_(r) {
    const s = invEstado_(r);
    const linea = (k) => { const x = s[k]; if (!x) return ''; return `<div class="nop-res"><b>${k === 'c' ? 'Correo' : 'WhatsApp'}</b> · ${canalTxt_(k, x)}${x.f ? ' · ' + esc_(x.f) : ''}${x.e === 'ERR' && x.m ? `<br><small>${esc_(x.m)}</small>` : ''}</div>`; };
    const quien = [t_(r.invitacionPor), t_(r.invitacionFecha)].filter(Boolean).join(' · ');
    const falla = ['c', 'w'].filter(k => s[k] && s[k].e === 'ERR');
    const q = await Swal.fire({
      title: 'Invitación a la prueba de inglés',
      html: `${quien ? `<div class="nop-res">Marcada por <b>${esc_(quien)}</b></div>` : ''}${linea('c')}${linea('w')}` +
            (s.hay ? '' : '<div class="nop-res"><small>Marcada a mano antes del envío en un clic.</small></div>'),
      showCancelButton: true, showDenyButton: falla.length > 0,
      confirmButtonText: 'Quitar la marca', denyButtonText: 'Reintentar ' + falla.map(k => k === 'c' ? 'correo' : 'WhatsApp').join(' y '),
      cancelButtonText: 'Cerrar', focusCancel: true
    });
    if (q.isDenied) return invitar(r, falla.length === 1 ? falla[0].toUpperCase() : '');
    if (q.isConfirmed) return niveInvitacion_(r);     // la marca de siempre (quita)
  }

  /* ── Puntaje SEA: corregir el nivel (aprobado) o marcar inválida ── */
  function modalHtml(r) {
    if (r.aprobado) {
      const esc = (NIVE.catalogo && NIVE.catalogo.escala) || [];
      const hist = (r.nh || []).slice().reverse();
      return `<details class="conta-bloque nop-bloque" open>
        <summary>Corregir nivel de inglés</summary>
        <div class="form-grid">
          <div class="fld"><label for="nop-nivel">Nivel</label>
            <select id="nop-nivel">${esc.map(e => `<option value="${esc_(e.nivel)}" ${e.nivel === r.nivel ? 'selected' : ''}>${esc_(e.nivel)}</option>`).join('')}</select></div>
          <div class="fld"><label for="nop-nivelhv">Nivel de Inglés HV</label>
            <select id="nop-nivelhv">${niveOpcionesHv_().map(o => `<option value="${esc_(o)}" ${niveHvSeleccionado_(r.nivelHv, o) ? 'selected' : ''}>${esc_(o)}</option>`).join('')}</select></div>
          <div class="fld fld-full"><label for="nop-motivo">Motivo <small>(obligatorio)</small></label>
            <input id="nop-motivo" type="text" maxlength="300" autocomplete="off" placeholder="Por qué se corrige" /></div>
          <div class="fld fld-full">
            <small class="conta-hint">No hay que quitar la aprobación ni cambia el Puntaje SEA. Se ve al instante en Participantes y Visas, y la hoja de vida se rehace sola.</small>
            <button type="button" class="btn btn-primary nop-guardar" id="nop-corregir">Guardar corrección</button>
          </div>
          ${hist.length ? `<div class="fld fld-full nop-hist"><span class="nop-k">Historial del nivel</span>
            ${hist.map(h => `<div class="nop-hist__i"><b>${esc_(h.f)} · ${esc_(h.q)}</b> · ${esc_(h.a || '—')} → ${esc_(h.b)}${(h.ah || h.bh) && h.ah !== h.bh ? ` · HV ${esc_(h.ah || '—')} → ${esc_(h.bh)}` : ''}<br><small>Motivo: ${esc_(h.m)}</small></div>`).join('')}
          </div>` : ''}
        </div>
      </details>`;
    }
    return `<details class="conta-bloque nop-bloque nop-bloque--av">
      <summary>Prueba inválida</summary>
      <div class="form-grid"><div class="fld fld-full">
        <small class="conta-hint">«Inválida» no guarda puntaje: deja la prueba como reprobada, envía el mensaje oficial (nuevo intento de COP 15.000 y comprobante) por correo y WhatsApp, y libera la invitación para el siguiente intento.</small>
        <button type="button" class="btn btn-ghost nop-guardar" id="nop-invalida">Marcar la prueba inválida</button>
      </div></div>
    </details>`;
  }

  function cablearModal(r) {
    document.querySelector('#nop-corregir')?.addEventListener('click', e => corregir_(r, e.currentTarget));
    document.querySelector('#nop-invalida')?.addEventListener('click', e => invalida_(r, e.currentTarget));
  }

  async function corregir_(r, btn) {
    if (btn.disabled) return;
    const nivel = t_(document.querySelector('#nop-nivel')?.value);
    const nivelHv = t_(document.querySelector('#nop-nivelhv')?.value);
    const motivo = t_(document.querySelector('#nop-motivo')?.value);
    if (motivo.length < 5) { document.querySelector('#nop-motivo')?.focus(); return Swal.fire({ icon: 'warning', title: 'Falta el motivo', text: 'Escribe por qué se corrige el nivel.' }); }
    if (nivel === t_(r.nivel) && niveHvSeleccionado_(r.nivelHv, nivelHv)) return Swal.fire({ icon: 'info', title: 'No hay cambios', text: 'Ese ya es su nivel.' });
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const out = await apiPost('f7NivCorregir', { usuarioId: currentUser.id, n: r.n, documento: r.documento, nivel, nivelHv, motivo, rid: ridNuevo_() });
      parchar_(r.n, { nivel: out.nivel, nivelHv: out.nivelHv, nh: out.nh, hvPend: out.hvPend ? 1 : (r.hvPend || '') });
      cerrarModalNivel_(); repintar_();
      Swal.fire({ toast: true, position: 'top', icon: 'success', title: 'Nivel corregido', text: out.hvPend ? 'La hoja de vida se rehace sola.' : '', showConfirmButton: false, timer: 1800 });
      /* De fondo: auditoría + aviso EN VIVO a las otras pantallas, y la hoja de vida. */
      if (out.cola) apiPost('f7MsjCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
      if (out.hvPend) hvCola();
    } catch (e) {
      btn.disabled = false; btn.removeAttribute('aria-busy');
      Swal.fire({ icon: 'error', title: 'No se pudo corregir', text: String(e.message || e) });
    }
  }

  async function invalida_(r, btn) {
    if (btn.disabled) return;
    const q = await Swal.fire({
      icon: 'warning', title: '¿Marcar la prueba inválida?',
      html: `<b>${esc_(r.nombres + ' ' + r.apellidos)}</b> queda sin puntaje y le llega el mensaje oficial por correo y WhatsApp.`,
      showCancelButton: true, confirmButtonText: 'Sí, marcar inválida', cancelButtonText: 'Cancelar', focusCancel: true
    });
    if (!q.isConfirmed) return;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const out = await apiPost('f7NivInvalida', { usuarioId: currentUser.id, n: r.n, documento: r.documento, rid: ridNuevo_() });
      cerrarModalNivel_();
      /* Se parcha la fila en memoria (sin recargar la lista): sin puntaje, NO_ACEPTADO
         y, si estaba en la etapa de la prueba, «Test reprobado». */
      const def = niveEstadoDef_('NO_ACEPTADO');
      const cambios = { inval: out.inval || 1, puntaje: '', nivel: 'Inválida', invitacion: false, invitacionPor: '', invitacionFecha: '', invC: null,
                        estadoLabel: def.label, estadoColor: def.color, estadoIc: def.ic };
      if (typeof EST_PART !== 'undefined' && EST_PART.porClave && EST_PART.porClave.TEST_REPROBADO && (!r.est || /^(TEST_|INSCRITO|CONTRATO)/.test(r.est))) cambios.est = 'TEST_REPROBADO';
      parchar_(r.n, cambios);
      repintar_();
      Swal.fire({ toast: true, position: 'top', icon: 'success', title: 'Prueba marcada inválida', text: 'El mensaje sale en segundos.', showConfirmButton: false, timer: 1800 });
      apiPost('f7MsjCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
    } catch (e) {
      btn.disabled = false; btn.removeAttribute('aria-busy');
      Swal.fire({ icon: 'error', title: 'No se pudo marcar', text: String(e.message || e) });
    }
  }

  /* Rehacer la hoja de vida de fondo (la cola la deja lista; el reloj es el respaldo). */
  let hvViajando = false;
  function hvCola() {
    if (hvViajando) return;
    hvViajando = true;
    apiPost('f7HvCola', { usuarioId: currentUser.id }, { silent: true })
      .then(out => {
        (out && out.hechos || []).concat(out && out.iguales || []).forEach(n => parchar_(n, { hvPend: '' }));
        if (out && ((out.hechos || []).length || (out.iguales || []).length) && document.querySelector('#nive-cards')) repintar_();
      })
      .catch(() => {})
      .finally(() => { hvViajando = false; });
  }

  /* Buscador: también la oferta elegida o contratada. */
  function textoOferta(r) {
    const s = r && r.seleccion;
    if (!s) return '';
    return [s.oferta, s.titulo, s.empleador, s.posicion, s.sponsor, s.ciudad, s.estadoUsa, s.ofertaId, s.id].filter(Boolean).join(' ');
  }

  return { fechasHtml, invHtml, invalHtml, extraHtml, docsBtns, hvBtn, invBtns, cablear,
           clicInvitacion, invitar, modalHtml, cablearModal, hvCola, textoOferta, verPasaporte };
})();
