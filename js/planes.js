/* ============================================================
 * SEP GROUP — FASE 7 · H5 · PLANES Y SERVICIOS (08/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pieza común de los planes (pliego 2.1–2.3): colores, íconos al cumplir
 * y el bloque del Contador (plan deseado, add-ons, plan pagado oficial,
 * promociones a la firma, SEVIS incluido, Bloque 5 por add-on y ventas
 * de Comercial por registrar). El catálogo es el mismo de F7Planes.gs.
 * Si el servidor todavía no trae `r.f7`, la ficha sigue como antes.
 * ============================================================ */
(function () {
  'use strict';

  const PLANES = {
    SIN: { n: 'Sin definir', usd: null, inc: [] },
    ESS: { n: 'Essential', usd: 0, inc: ['WT', 'GUIA'] },
    PRE: { n: 'Premium', usd: 150, inc: ['WT', 'GUIA', 'SEVIS', 'VCP', 'EMB', 'FLY'] },
    DIA: { n: 'Diamond', usd: 450, inc: ['WT', 'GUIA', 'SEVIS', 'VCP', 'EMB', 'FLY', 'ING', 'RF'] },
    FIN: { n: 'Financiado', usd: 2400, inc: ['WT', 'GUIA'] }
  };
  const ORDEN = ['SIN', 'ESS', 'PRE', 'DIA', 'FIN'];
  /* Lo que se guarda en la hoja (FIN se sigue llamando «Financiamiento»). */
  const GUARDA = { SIN: '', ESS: 'Essential', PRE: 'Premium', DIA: 'Diamond', FIN: 'Financiamiento' };
  const SRV = {
    WT: 'Work & Travel', GUIA: 'Guía multimedia', SEVIS: 'Pago SEVIS', VCP: 'Visa Confidence Pack',
    EMB: 'Embassy Experience', FLY: 'Flight Assistance', ING: 'Curso de inglés', RF: 'Reembolso Flexible'
  };
  const ADDON = {           // nombre guardado y precio del add-on individual (Bloque 5 / Bloque 4)
    SEVIS: ['SEVIS individual', 39], VCP: ['Visa Confidence Pack', 125], EMB: ['Embassy Experience', 25],
    FLY: ['Flight Assistance', 25], ING: ['Curso de inglés', 125], RF: ['Reembolso Flexible', 300]
  };
  const ADDONS = ['SEVIS', 'VCP', 'EMB', 'FLY', 'ING', 'RF'];
  const EJ = ['Pendiente', 'Contactado', 'Programado', 'En proceso', 'Completado'];
  const EJK = ['PENDIENTE', 'CONTACTADO', 'PROGRAMADO', 'EN_PROCESO', 'COMPLETADO'];
  const AT = { oferta: 'Oferta de USD 500 confirmada', ds2019: 'DS-2019 recibido', feb: 'Febrero–marzo 2027', visa: 'Visa aprobada', eleg: 'Validar elegibilidad' };

  /* Íconos de trazo (solo al cumplir; pliego 2.3). */
  const IC = {
    ESS: '<path d="M5 21c0-9 6-15 15-16-1 9-7 15-15 16z"/><path d="M5 21l8-8"/>',
    PRE: '<circle cx="12" cy="15" r="5"/><path d="M8 3l2.5 7.5M16 3l-2.5 7.5"/>',
    DIA: '<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 18M15 3l-3 18"/>',
    FIN: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v.01M18 15v.01"/>'
  };
  const ICTXT = { ESS: 'Hoja verde: pago base completo', PRE: 'Medalla oro: base + USD 150 verificados',
    DIA: 'Diamante: base + USD 450 verificados', FIN: 'Billetes: viabilidad aprobada' };

  const esc = s => (typeof esc_ === 'function') ? esc_(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kDe = txt => {
    const s = String(txt || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!s) return 'SIN';
    if (/diamond/.test(s)) return 'DIA'; if (/premium/.test(s)) return 'PRE';
    if (/financ/.test(s)) return 'FIN'; if (/essential/.test(s)) return 'ESS';
    return 'SIN';
  };
  const addonK = txt => {
    const s = String(txt || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (/sevis/.test(s)) return 'SEVIS'; if (/confidence/.test(s)) return 'VCP'; if (/embassy/.test(s)) return 'EMB';
    if (/flight|vuelo/.test(s)) return 'FLY'; if (/embols/.test(s)) return 'RF';
    if (/prueba/.test(s) || /entrevista.*ingl/.test(s)) return 'PRUEBA'; if (/ingl/.test(s)) return 'ING';
    return '';
  };
  const icono = (k, tam) => IC[k] ? `<svg class="f7p-ic" width="${tam || 16}" height="${tam || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>` : '';

  /* Pastilla del plan: color al elegirlo; ícono solo si se cumplió. */
  function chip(k, ic, extra) {
    k = PLANES[k] ? k : 'SIN';
    const t = ic && IC[k] ? ` title="${esc(ICTXT[k])}"` : '';
    return `<span class="f7p-chip f7p-${k.toLowerCase()}${ic ? ' is-ok' : ''}"${t}>${ic ? icono(k, 14) : ''}${esc(PLANES[k].n)}${extra ? ' · ' + esc(extra) : ''}</span>`;
  }
  function pagoChip(pg) {
    return pg ? '<span class="f7p-pg f7p-pg--ok">Pagado</span>' : '<span class="f7p-pg">Pendiente</span>';
  }

  /* ---------- Contador · tarjeta ---------- */
  function contaCardChips(r) {
    if (!r || !r.f7pd) return null;                // backend viejo: la tarjeta sigue igual
    const k = r.f7pp || r.f7pd;
    const extra = (r.f7pp && r.f7pp !== r.f7pd) ? 'deseado ' + PLANES[r.f7pd].n : '';
    let h = chip(k, !!r.f7ic, extra);
    if (r.f7pr) h += `<span class="f7p-aviso">Venta por registrar</span>`;
    if (r.f7sol) h += `<span class="f7p-aviso">Pidió plan desde la app</span>`;
    return h;
  }

  /* ---------- Contador · ficha ---------- */
  const F = { r: null, pd: 'SIN', adds: [], sol: false };

  function cabeceraHtml(r) {
    const f = r.f7; if (!f || f.err) return '';
    const pend = (f.pend || []).map(o => `
      <div class="f7p-venta" data-op="${esc(o.id)}">
        <div class="f7p-venta__t"><b>Pendiente de registrar · venta de Comercial</b>
          <span>${esc(nombreOp(o.k))} · ${esc(o.com || 'Comercial')} · ${esc(o.act || '')}</span></div>
        <button type="button" class="btn btn-ghost" data-op-dec="RECHAZAR">Rechazar</button>
        <button type="button" class="btn btn-primary" data-op-dec="APROBAR">Aprobar y registrar</button>
      </div>`).join('');
    const sol = (f.sol && !f.sol.res) ? `
      <div class="f7p-venta f7p-venta--sol">
        <div class="f7p-venta__t"><b>El participante pidió su plan desde la app</b>
          <span>${esc(PLANES[f.sol.plan] ? PLANES[f.sol.plan].n : f.sol.plan)}${(f.sol.adds || []).length ? ' + ' + f.sol.adds.map(a => esc(SRV[a] || a)).join(', ') : ''} · ${esc(f.sol.f || '')}</span></div>
        <button type="button" class="btn btn-primary" id="f7p-usar-sol">Usar esta solicitud</button>
      </div>` : '';
    const srv = (f.srv || []).map(s => `
      <div class="f7p-srv${s.fuera ? ' is-fuera' : ''}">
        <span class="f7p-srv__n">${esc(SRV[s.k] || s.k)}${s.fuera ? ' <small>(salió del plan)</small>' : ''}</span>
        ${s.rev ? '<span class="f7p-rev">Pendiente de revisión</span>' : ''}
        ${pagoChip(s.pg)}
      </div>`).join('') || '<span class="conta-hint">Sin plan definido: no hay servicios todavía.</span>';
    return `${pend}${sol}
      <details class="conta-bloque" open>
        <summary>Plan y servicios</summary>
        <div class="f7p-cab">
          <div class="f7p-plan f7p-${f.po.toLowerCase()}">
            <span class="f7p-plan__ic${f.ic ? ' is-ok' : ''}">${icono(f.po === 'SIN' ? '' : f.po, 22) || ''}</span>
            <div><b>${esc(PLANES[f.po].n)}</b>
              <small>${f.po === 'SIN' ? 'Sin paquete oficial.' : f.ic ? esc(ICTXT[f.po]) : 'El ícono aparece al cumplir el pago' + (f.po === 'FIN' ? ' (viabilidad aprobada)' : '') + '.'}
              ${f.pp && f.pp !== f.pd ? '<br>Deseado: ' + esc(PLANES[f.pd].n) + ' · pagado (oficial): ' + esc(PLANES[f.pp].n) : ''}</small></div>
          </div>
          <div class="f7p-srvs">${srv}</div>
        </div>
      </details>`;
  }

  /* Plan deseado + add-ons (sección «Datos del estudiante»). */
  function datosHtml(r) {
    const f = r.f7; if (!f || f.err) return null;
    F.r = r; F.pd = f.pd; F.adds = (f.adds || []).slice(); F.sol = false;
    return `<div class="fld fld-full"><label>Plan deseado</label>
        <input type="hidden" id="c-planPrograma" value="${esc(GUARDA[f.pd])}" />
        <div class="f7p-planes" role="group" aria-label="Plan deseado">${ORDEN.map(k => `
          <button type="button" class="f7p-op f7p-${k.toLowerCase()}" data-plan="${k}" aria-pressed="${k === f.pd}">${esc(PLANES[k].n)}${PLANES[k].usd !== null ? ' · USD ' + PLANES[k].usd.toLocaleString('es-CO') : ''}</button>`).join('')}
        </div></div>
      <div class="fld fld-full"><label>Add-ons contratados <small>(aunque estén pendientes de pago)</small></label>
        <div class="f7p-adds" id="f7p-adds"></div>
        <small class="conta-hint" id="f7p-adds-hint"></small></div>`;
  }
  function pintarAdds() {
    const cont = document.querySelector('#f7p-adds'); if (!cont) return;
    const inc = PLANES[F.pd].inc;
    const rf = (F.r.f7.srv || []).find(s => s.k === 'RF');
    const noEleg = rf && rf.eleg === 'NO_ELEGIBLE';
    cont.innerHTML = ADDONS.map(k => {
      const incluido = inc.indexOf(k) >= 0;
      const bloq = !incluido && (k === 'RF' && (F.pd === 'FIN' || noEleg));
      const marcado = incluido || F.adds.indexOf(k) >= 0;
      return `<label class="conta-chk f7p-add${incluido ? ' is-inc' : ''}${bloq ? ' is-bloq' : ''}">
        <input type="checkbox" class="c-adds" value="${esc(ADDON[k][0])}" data-k="${k}"${marcado ? ' checked' : ''}${incluido || bloq ? ' disabled' : ''}/>
        <span>${esc(SRV[k])}${incluido ? ' · incluido' : ' · USD ' + ADDON[k][1]}</span></label>`;
    }).join('');
    const h = [];
    if (F.pd === 'FIN') h.push('Financiado no puede tomar Diamond ni Reembolso Flexible.');
    if (noEleg) h.push('Procesos marcó NO elegible para Reembolso Flexible.');
    else if (rf) h.push('Reembolso Flexible: elegibilidad ' + (rf.eleg === 'ELEGIBLE' ? 'validada' : 'por validar (la valida Procesos)') + '.');
    document.querySelector('#f7p-adds-hint').textContent = h.join(' ');
    cont.querySelectorAll('input.c-adds:not([disabled])').forEach(c => c.addEventListener('change', () => {
      const k = c.dataset.k;
      F.adds = F.adds.filter(x => x !== k).concat(c.checked ? [k] : []);
      pintarBloque5Conceptos();
    }));
    /* Los incluidos no viajan como add-on: el servidor los quita igual. */
    cont.querySelectorAll('.f7p-add.is-inc input').forEach(c => { c.classList.remove('c-adds'); });
  }
  function elegirPlan(k) {
    const dia = k === 'DIA', rf = (F.r.f7.srv || []).find(s => s.k === 'RF');
    if (dia && (rf && rf.eleg === 'NO_ELEGIBLE')) {
      Swal.fire({ icon: 'warning', title: 'No elegible', text: 'Procesos marcó a este participante como NO elegible para Reembolso Flexible: no puede tomar Diamond.' });
      return;
    }
    F.pd = k;
    if (k === 'FIN') F.adds = F.adds.filter(a => a !== 'RF');
    document.querySelector('#c-planPrograma').value = GUARDA[k];
    document.querySelectorAll('.f7p-planes [data-plan]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.plan === k)));
    pintarAdds(); avisoPagado(); pintarSevis();
  }

  /* Concepto de promo + promociones vigentes a la firma (Bloque 1). */
  function promoHtml(r) {
    const f = r.f7; if (!f || f.err) return null;
    const cat = (f.promos || []).filter(p => !p.legado && p.est === 'ACTIVA');
    const nombres = cat.map(p => p.nombre);
    if (r.promo && nombres.indexOf(r.promo) < 0) nombres.push(r.promo);
    return `<div class="fld"><label>Concepto de promo</label>${contaSelect_('c-promo', nombres, r.promo, '— Ninguna —')}
      <button type="button" class="btn btn-ghost f7p-promos-btn" id="f7p-promos">${'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>'}Promociones a la firma del contrato</button></div>`;
  }
  function verPromos() {
    const f = F.r && F.r.f7; if (!f) return;
    const firma = f.firma;
    const vig = (f.promos || []).filter(p => !p.legado && p.est === 'ACTIVA' && p.desde && p.hasta && firma && p.desde <= firma && firma <= p.hasta);
    const fecha = firma ? (typeof contaFechaTexto_ === 'function' ? contaFechaTexto_(firma) : firma) : '';
    Swal.fire({
      title: 'Promociones a la firma del contrato',
      html: !firma ? '<p>Este participante todavía no ha firmado el contrato: no hay fecha para comparar.</p>'
        : `<p class="f7p-sw-sub">Vigentes el ${esc(fecha)}. Los requisitos y el descuento se aplican a mano.</p>` +
          (vig.length ? vig.map(p => `<div class="f7p-sw-promo"><b>${esc(p.nombre)}</b><span>${esc(p.concepto)}</span>
            <small>${esc(p.desde)} a ${esc(p.hasta)}</small>
            ${p.pdf ? `<a class="btn btn-ghost" href="https://drive.google.com/file/d/${encodeURIComponent(p.pdf)}/view" target="_blank" rel="noopener">Ver términos (PDF)</a>` : ''}
            <button type="button" class="btn btn-primary" data-usar-promo="${esc(p.nombre)}">Usar en Concepto de promo</button></div>`).join('')
          : '<p>No había promociones vigentes en esa fecha.</p>'),
      showConfirmButton: false, showCloseButton: true,
      didOpen: el => el.querySelectorAll('[data-usar-promo]').forEach(b => b.addEventListener('click', () => {
        const sel = document.querySelector('#c-promo'); if (sel) sel.value = b.dataset.usarPromo; Swal.close();
      }))
    });
  }

  /* Bloque 3 · plan pagado (oficial). */
  function pagadoHtml(r) {
    const f = r.f7; if (!f || f.err) return null;
    const ops = ['ESS', 'PRE', 'DIA', 'FIN'].map(k => `<option value="${GUARDA[k]}"${f.pp === k ? ' selected' : ''}>${esc(PLANES[k].n)}</option>`).join('');
    return `<div class="fld"><label>Plan pagado (oficial)</label><select id="c-planPagado"><option value="">Sin confirmar</option>${ops}</select></div>
      <div class="fld fld-full" id="f7p-pagado-aviso" hidden></div>`;
  }
  function avisoPagado() {
    const el = document.querySelector('#f7p-pagado-aviso'), sel = document.querySelector('#c-planPagado');
    if (!el || !sel) return;
    const pp = sel.value ? kDe(sel.value) : '';
    if (!pp || pp === F.pd) { el.hidden = true; el.innerHTML = ''; return; }
    const a = PLANES[F.pd].inc, b = PLANES[pp].inc;
    const cambia = Object.keys(SRV).filter(k => (a.indexOf(k) >= 0) !== (b.indexOf(k) >= 0)).map(k => SRV[k]);
    el.hidden = false;
    el.innerHTML = `<div class="f7p-alerta">El plan pagado (${esc(PLANES[pp].n)}) no es el deseado (${esc(PLANES[F.pd].n)}). Al guardar, el pagado queda como oficial${cambia.length ? ' y pasan a <b>Pendiente de revisión</b> en Procesos solo: ' + cambia.map(esc).join(', ') : ''}.</div>`;
    pintarSevis();
  }

  /* Bloque 4: con Premium o Diamond el SEVIS va incluido (respuesta 3 de Javier). */
  function planOficial() {
    const sel = document.querySelector('#c-planPagado');
    return (sel && sel.value) ? kDe(sel.value) : F.pd;
  }
  function sevisIncluido() { return PLANES[planOficial()].inc.indexOf('SEVIS') >= 0; }
  function pintarSevis() {
    const caja = document.querySelector('#f7p-sevis'); if (!caja) return;
    const inc = sevisIncluido();
    caja.innerHTML = inc ? `<span class="f7p-pg f7p-pg--inc">Incluido en ${esc(PLANES[planOficial()].n)}</span>
      <small class="conta-hint">El SEVIS no se cobra aparte y no suma USD 39 al gran total.</small>`
      : `<small class="conta-hint">SEVIS individual: USD 39 (USD 35 + USD 4 de transferencia). Se registra aquí, nunca en el Bloque 5; al marcarlo pagado suma USD 39 una vez al gran total.</small>`;
    const chk = document.querySelector('#c-pagoSevis');
    if (chk) chk.disabled = inc && !(F.r && F.r.pagoSevis);
    if (typeof contaPintarGranTotal_ === 'function') contaPintarGranTotal_();
  }
  function sevisExtraUsd() {
    if (!F.r || !F.r.f7) return 0;
    const chk = document.querySelector('#c-pagoSevis');
    return (chk && chk.checked && !sevisIncluido()) ? ADDON.SEVIS[1] : 0;
  }

  /* Bloque 5: el concepto sale del catálogo de add-ons (pliego 2.4), las pruebas
     de inglés 2 a 6 y «Otro».
     10/12/2026 (Javier) — antes solo salían los add-ons ya contratados, así que
     a quien no tenía ninguno solo le salían las pruebas. Ahora salen todos los
     del catálogo que su plan no incluye: los contratados primero; uno sin
     contratar se marca en Add-ons al añadirlo y queda contratado al Guardar
     (así Servicios y Beneficios lo trae). El SEVIS sigue solo en el Bloque 4
     (respuesta 3 de Javier, 07/12). «Otro» abre un campo para escribirlo:
     se guarda con k OTRO y nunca se amarra a un servicio. */
  function conceptosB5() {
    const plan = planOficial(), inc = PLANES[plan].inc;
    const rf = ((F.r && F.r.f7 && F.r.f7.srv) || []).find(x => x.k === 'RF');
    const rfNo = (plan === 'FIN' || F.pd === 'FIN') || (rf && rf.eleg === 'NO_ELEGIBLE');
    const cat = ADDONS.filter(k => k !== 'SEVIS' && inc.indexOf(k) < 0 && !(k === 'RF' && rfNo));
    const contr = cat.filter(k => F.adds.indexOf(k) >= 0), resto = cat.filter(k => F.adds.indexOf(k) < 0);
    const lista = contr.map(k => ({ k: k, c: ADDON[k][0], v: 'USD ' + ADDON[k][1], g: 'Add-ons contratados' }))
      .concat(resto.map(k => ({ k: k, c: ADDON[k][0], v: 'USD ' + ADDON[k][1], g: 'Otros add-ons del catálogo', nuevo: true })));
    [2, 3, 4, 5, 6].forEach(n => lista.push({ k: 'PRUEBA', c: 'Prueba de inglés ' + n, v: 'COP 15.000', g: 'Pruebas extra de inglés' }));
    lista.push({ k: 'OTRO', c: 'Otro (escribir el concepto)', v: '', g: 'Otro' });
    return lista;
  }
  function pintarBloque5Conceptos() {
    const inp = document.querySelector('#c-pad-c'); if (!inp || !F.r || !F.r.f7) return;
    let sel = document.querySelector('#c-pad-k');
    if (!sel) {
      sel = document.createElement('select'); sel.id = 'c-pad-k';
      sel.setAttribute('aria-label', 'Concepto del pago adicional');
      inp.insertAdjacentElement('beforebegin', sel);
      inp.hidden = true; inp.placeholder = 'Escribe el concepto';
      const aviso = document.createElement('small'); aviso.id = 'c-pad-k-aviso'; aviso.className = 'conta-hint'; aviso.hidden = true;
      inp.insertAdjacentElement('afterend', aviso);
      sel.addEventListener('change', alCambiarConcepto);
      document.querySelector('#c-pad-cancel')?.addEventListener('click', () => { sel.value = ''; alCambiarConcepto(); });
      const lbl = inp.closest('.fld') && inp.closest('.fld').querySelector('label');
      if (lbl) lbl.textContent = 'Concepto (add-on, prueba de inglés u otro)';
      const ok = document.createElement('label');
      ok.className = 'conta-chk fld-full f7p-ok100';
      ok.innerHTML = '<input type="checkbox" id="c-pad-ok100"/><span>Con este pago el servicio queda pagado al 100 % (pasa a Pagado en Servicios y Beneficios)</span>';
      const zona = document.querySelector('#c-pad-form .form-grid');
      if (zona) zona.appendChild(ok);
    }
    const ls = conceptosB5(), antes = sel.value;
    const grupos = [];
    ls.forEach((x, i) => { let g = grupos.find(y => y.g === x.g); if (!g) grupos.push(g = { g: x.g, ops: [] }); g.ops.push(`<option value="${x.k}" data-i="${i}"${x.nuevo ? ' data-nuevo="1"' : ''}>${esc(x.c)}${x.v ? ' · ' + esc(x.v) : ''}</option>`); });
    sel.innerHTML = '<option value="">— Elige el concepto —</option>' + grupos.map(g => `<optgroup label="${esc(g.g)}">${g.ops.join('')}</optgroup>`).join('');
    if (antes && [...sel.options].some(o => o.value === antes)) sel.value = antes;
    alCambiarConcepto();
  }
  function alCambiarConcepto() {
    const sel = document.querySelector('#c-pad-k'), inp = document.querySelector('#c-pad-c');
    const aviso = document.querySelector('#c-pad-k-aviso'), ok = document.querySelector('#c-pad-ok100');
    if (!sel || !inp) return;
    const o = sel.selectedOptions[0], k = sel.value;
    const otro = k === 'OTRO';
    inp.hidden = !otro;
    if (otro) { if (inp.dataset.auto === '1') inp.value = ''; inp.dataset.auto = ''; setTimeout(() => inp.focus(), 0); }
    else { inp.value = o && k ? o.textContent.replace(/ · .*$/, '') : ''; inp.dataset.auto = '1'; }
    const nuevo = !!(o && o.dataset.nuevo);
    if (aviso) {
      aviso.hidden = !(nuevo || otro);
      aviso.textContent = nuevo ? 'Este add-on no está marcado como contratado: al añadir el pago se marca en Add-ons y queda contratado al pulsar Guardar.'
        : otro ? 'Escribe el concepto (máx. 120 caracteres). Queda en la ficha y en el Excel; no cambia Servicios y Beneficios.' : '';
    }
    if (ok) { const lab = ok.closest('label'); if (lab) lab.hidden = !k || k === 'PRUEBA' || otro; if (!k || k === 'PRUEBA' || otro) ok.checked = false; }
  }
  /* contaPadAnadir_ pide el concepto, la moneda y el comprobante; aquí se
     le suma a qué add-on va y si queda al 100 %. */
  function padExtra(p) {
    const sel = document.querySelector('#c-pad-k'); if (!sel) return p;
    if (sel.value) p.k = sel.value;
    const ok = document.querySelector('#c-pad-ok100');
    if (ok && ok.checked && p.k && p.k !== 'PRUEBA' && p.k !== 'OTRO') p.ok = 1;
    if (ok) ok.checked = false;
    /* Add-on del catálogo sin contratar: se marca en Add-ons (se contrata al Guardar). */
    if (p.k && ADDON[p.k] && F.adds.indexOf(p.k) < 0) {
      const c = document.querySelector('.c-adds[data-k="' + p.k + '"]');
      if (c && !c.disabled) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    sel.value = '';
    alCambiarConcepto();
    return p;
  }
  function padEtiqueta(p) {
    return p && p.ok ? ' <span class="f7p-pg f7p-pg--ok">100 %</span>' : '';
  }

  /* Datos que suma el guardado. */
  function payload(body) {
    if (!F.r || !F.r.f7) return body;
    const pp = document.querySelector('#c-planPagado');
    if (pp) body.planPagado = pp.value;
    const pr = document.querySelector('#c-promo');
    if (pr) body.promo = pr.value;
    if (F.sol) body.f7SolResuelta = true;
    if (Array.isArray(body.pagosAdicionales) && Array.isArray(CONTA.pad)) {
      body.pagosAdicionales = CONTA.pad.map(p => ({ id: p.id || '', c: p.c, cop: p.cop, usd: p.usd, url: p.url, k: p.k || '', ok: p.ok ? 1 : '' }));
    }
    return body;
  }

  function cablear(r) {
    if (!r || !r.f7 || r.f7.err) return;
    F.r = r;
    document.querySelectorAll('.f7p-planes [data-plan]').forEach(b => b.addEventListener('click', () => elegirPlan(b.dataset.plan)));
    pintarAdds();
    document.querySelector('#c-planPagado')?.addEventListener('change', () => { avisoPagado(); pintarBloque5Conceptos(); });
    document.querySelector('#f7p-promos')?.addEventListener('click', verPromos);
    document.querySelector('#c-pagoSevis')?.addEventListener('change', () => { if (typeof contaPintarGranTotal_ === 'function') contaPintarGranTotal_(); });
    avisoPagado(); pintarSevis(); pintarBloque5Conceptos();
    document.querySelector('#f7p-usar-sol')?.addEventListener('click', () => {
      const s = r.f7.sol; if (!s) return;
      F.sol = true; F.adds = (s.adds || []).slice();
      elegirPlan(s.plan);
      Swal.fire({ icon: 'info', title: 'Solicitud aplicada', text: 'Revisa el plan y los add-ons y pulsa Guardar para dejarlos como oficiales.', timer: 2600, showConfirmButton: false });
    });
    document.querySelectorAll('[data-op][data-op] [data-op-dec]').forEach(b => b.addEventListener('click', () => resolverVenta(b.closest('[data-op]').dataset.op, b.dataset.opDec, b)));
  }
  async function resolverVenta(id, dec, btn) {
    let motivo = '';
    if (dec === 'RECHAZAR') {
      const q = await Swal.fire({ title: 'Rechazar la venta', input: 'text', inputLabel: 'Motivo (Comercial lo verá)', showCancelButton: true, confirmButtonText: 'Rechazar', cancelButtonText: 'Volver' });
      if (!q.isConfirmed) return; motivo = q.value || '';
    }
    const caja = btn.closest('[data-op]');
    caja.querySelectorAll('button').forEach(x => { x.disabled = true; });
    btn.setAttribute('aria-busy', 'true');
    try {
      const out = await apiPost('f7OpResolver', { usuarioId: currentUser.id, id: id, dec: dec, motivo: motivo });
      if (out && out.ficha && typeof abrirModalContadorCompleto_ === 'function') {
        if (typeof contaParchar_ === 'function') contaParchar_(out.ficha);
        abrirModalContadorCompleto_(out.ficha);
      }
      Swal.fire({ icon: 'success', title: dec === 'APROBAR' ? 'Venta registrada' : 'Venta rechazada', timer: 1600, showConfirmButton: false });
    } catch (e) {
      caja.querySelectorAll('button').forEach(x => { x.disabled = false; });
      btn.removeAttribute('aria-busy');
      Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) });
    }
  }
  function nombreOp(k) {
    if (k === 'UP_PRE') return 'Upgrade a Premium';
    if (k === 'UP_DIA') return 'Upgrade a Diamond';
    return SRV[k] || k;
  }

  window.F7P = {
    PLANES, ORDEN, SRV, ADDON, ADDONS, EJ, EJK, AT, GUARDA,
    kDe, addonK, icono, chip, pagoChip, nombreOp,
    contaCardChips, cabeceraHtml, datosHtml, promoHtml, pagadoHtml, cablear, payload,
    sevisExtraUsd, padExtra, padEtiqueta,
    activo: r => !!(r && r.f7 && !r.f7.err)
  };
})();
