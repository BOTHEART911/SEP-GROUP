/* ============================================================
 * SEP GROUP — FASE 7 · H5 · PROMOCIONES (pliego 8.9 + respuesta 17)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Un solo catálogo oficial: nombre, concepto breve, vigencia y PDF de
 * términos OBLIGATORIO. Crea y edita solo Superusuario; Comercial,
 * Contador y Procesos lo consultan. Nada se borra: se archiva. El
 * catálogo anterior (sin fechas ni PDF) queda como historial y se puede
 * completar para pasarlo al catálogo. Un viaje para abrir (f7Promos).
 * ============================================================ */
(function () {
  'use strict';
  const P = { lista: [], usos: {}, hoy: '', cargado: false, f: 'vig', edit: null, pdf: null };
  const $ = s => document.querySelector(s);
  const esc = s => esc_(s);
  const MAX_MB = 8;

  function esSuper() {
    const r = (typeof misRoles_ === 'function') ? misRoles_(currentUser) : [currentUser && currentUser.rol];
    return r.indexOf('SUPERUSUARIO') >= 0 || r.indexOf('DESARROLLADOR') >= 0;
  }
  function grupo(p) {
    if (p.legado) return 'leg';
    if (p.est !== 'ACTIVA') return 'arch';
    if (p.hasta && p.hasta < P.hoy) return 'ven';
    if (p.desde && p.desde > P.hoy) return 'pro';
    return 'vig';
  }
  const NOMBRES = { vig: 'Vigentes', pro: 'Próximas', ven: 'Vencidas', arch: 'Archivadas', leg: 'Catálogo anterior' };
  const fmt = iso => (typeof contaFechaTexto_ === 'function' && iso) ? contaFechaTexto_(iso) : (iso || '');

  function pintar() {
    const cuenta = {}; P.lista.forEach(p => { const g = grupo(p); cuenta[g] = (cuenta[g] || 0) + 1; });
    $('#f7pr-tabs').innerHTML = Object.keys(NOMBRES).map(g => `<button type="button" class="f7u-pil${P.f === g ? ' is-on' : ''}" data-g="${g}" aria-pressed="${P.f === g}">${NOMBRES[g]} · ${cuenta[g] || 0}</button>`).join('');
    document.querySelectorAll('#f7pr-tabs [data-g]').forEach(b => b.addEventListener('click', () => { P.f = b.dataset.g; pintar(); }));
    const ls = P.lista.filter(p => grupo(p) === P.f);
    const sup = esSuper();
    $('#f7pr-lista').innerHTML = ls.length ? ls.map(p => `
      <div class="f7pr-item">
        <div class="f7pr-item__a"><b>${esc(p.nombre)}</b>
          <span>${p.legado ? (p.pct ? p.pct + ' % · ' : '') + 'sin fechas ni PDF' : esc(p.concepto)}</span>
          ${p.desde ? `<small>Del ${esc(fmt(p.desde))} al ${esc(fmt(p.hasta))}</small>` : ''}</div>
        <span class="f7pr-uso">${P.usos[p.nombre] ? P.usos[p.nombre] + (P.usos[p.nombre] === 1 ? ' ficha la usa' : ' fichas la usan') : 'sin uso'}</span>
        <div class="f7pr-item__b">
          ${p.pdf ? `<a class="btn btn-ghost" href="https://drive.google.com/file/d/${encodeURIComponent(p.pdf)}/view" target="_blank" rel="noopener">Ver términos</a>` : ''}
          ${sup ? `<button type="button" class="btn btn-ghost" data-edit="${esc(p.id)}">${p.legado ? 'Completar y pasar al catálogo' : 'Editar'}</button>` : ''}
          ${sup && !p.legado ? `<button type="button" class="btn btn-ghost" data-arch="${esc(p.id)}" data-v="${p.est === 'ACTIVA' ? '1' : '0'}">${p.est === 'ACTIVA' ? 'Archivar' : 'Reactivar'}</button>` : ''}
        </div>
      </div>`).join('') : `<p class="muted f7s-vacio">${P.f === 'vig' && !P.lista.some(x => !x.legado) ? 'Aún no hay promociones con fechas y PDF.' + (sup ? ' Crea la primera con el formulario.' : '') : 'Nada en este grupo.'}</p>`;
    document.querySelectorAll('#f7pr-lista [data-edit]').forEach(b => b.addEventListener('click', () => editar(P.lista.find(x => x.id === b.dataset.edit))));
    document.querySelectorAll('#f7pr-lista [data-arch]').forEach(b => b.addEventListener('click', () => archivar(b.dataset.arch, b.dataset.v === '1', b)));
    $('#f7pr-form').hidden = !sup;
    if (P.f === 'leg') $('#f7pr-nota').hidden = false; else $('#f7pr-nota').hidden = true;
  }

  function editar(p) {
    P.edit = p || null; P.pdf = null;
    $('#f7pr-tit').textContent = p ? (p.legado ? 'Completar «' + p.nombre + '»' : 'Editar promoción') : 'Nueva promoción';
    $('#f7pr-nombre').value = p ? p.nombre : '';
    $('#f7pr-concepto').value = p ? (p.concepto || '') : '';
    $('#f7pr-desde').value = p ? (p.desde || '') : '';
    $('#f7pr-hasta').value = p ? (p.hasta || '') : '';
    $('#f7pr-pdf-txt').textContent = p && p.pdf ? 'Ya tiene PDF (' + (p.pdfNombre || 'términos') + '). Elige otro solo si cambia.' : 'Ningún PDF elegido';
    $('#f7pr-cancelar').hidden = !p;
    $('#f7pr-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function leerPdf(file) {
    return new Promise((ok, mal) => {
      if (!file) return ok(null);
      if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) return mal(new Error('El archivo debe ser PDF.'));
      if (file.size > MAX_MB * 1024 * 1024) return mal(new Error('El PDF pesa más de ' + MAX_MB + ' MB.'));
      const rd = new FileReader();
      rd.onload = () => ok({ base64: String(rd.result).split(',')[1], nombre: file.name });
      rd.onerror = () => mal(new Error('No se pudo leer el PDF.'));
      rd.readAsDataURL(file);
    });
  }
  async function guardar(btn) {
    if (btn.disabled) return;
    const body = { usuarioId: currentUser.id, nombre: $('#f7pr-nombre').value.trim(), concepto: $('#f7pr-concepto').value.trim(),
      desde: $('#f7pr-desde').value, hasta: $('#f7pr-hasta').value };
    if (P.edit) body.id = P.edit.id;
    const falta = [];
    if (body.nombre.length < 3) falta.push('el nombre');
    if (body.concepto.length < 5) falta.push('el concepto breve');
    if (!body.desde || !body.hasta) falta.push('las fechas de vigencia');
    if (!P.pdf && !(P.edit && P.edit.pdf)) falta.push('el PDF de términos');
    if (falta.length) { Swal.fire({ icon: 'warning', title: 'Falta información', text: 'Escribe ' + falta.join(', ') + '.' }); return; }
    if (body.hasta < body.desde) { Swal.fire({ icon: 'warning', title: 'Revisa las fechas', text: 'La fecha final no puede ser anterior a la inicial.' }); return; }
    if (P.pdf) body.pdf = P.pdf;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const d = await apiPost('f7PromoGuardar', body);
      P.lista = d.lista || []; P.usos = d.usos || {}; P.hoy = d.hoy || P.hoy;
      editar(null); P.f = 'vig'; pintar();
      Swal.fire({ icon: 'success', title: 'Promoción guardada', timer: 1300, showConfirmButton: false });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
    } finally { btn.disabled = false; btn.removeAttribute('aria-busy'); }
  }
  async function archivar(id, arch, btn) {
    if (btn.disabled) return;
    if (arch) {
      const q = await Swal.fire({ icon: 'question', title: '¿Archivar la promoción?', text: 'Deja de aparecer para elegir; las fichas que la tienen la conservan. Se puede reactivar.', showCancelButton: true, confirmButtonText: 'Archivar', cancelButtonText: 'Volver' });
      if (!q.isConfirmed) return;
    }
    btn.disabled = true;
    try {
      const d = await apiPost('f7PromoArchivar', { usuarioId: currentUser.id, id: id, archivar: arch });
      P.lista = d.lista || []; P.usos = d.usos || {}; pintar();
    } catch (e) { btn.disabled = false; Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) }); }
  }

  async function abrirVista() {
    showView('promociones');
    if (P.cargado) pintar(); else $('#f7pr-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4);
    try {
      const d = await apiGet('f7Promos', { usuarioId: currentUser.id }, { vista: 'promociones' });
      P.lista = d.lista || []; P.usos = d.usos || {}; P.hoy = d.hoy || ''; P.cargado = true;
      pintar();
    } catch (e) {
      if (esCorte_(e)) return;
      $('#f7pr-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    }
  }

  document.addEventListener('change', async e => {
    if (e.target && e.target.id === 'f7pr-pdf') {
      try { P.pdf = await leerPdf(e.target.files[0]); $('#f7pr-pdf-txt').textContent = P.pdf ? P.pdf.nombre : 'Ningún PDF elegido'; }
      catch (err) { P.pdf = null; e.target.value = ''; Swal.fire({ icon: 'warning', title: 'PDF', text: String(err.message || err) }); }
    }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('#f7pr-guardar')) guardar(e.target.closest('#f7pr-guardar'));
    if (e.target.closest('#f7pr-cancelar')) editar(null);
    if (e.target.closest('[data-abrir-promos]')) abrirVista();
  });
  window.F7PR = { abrir: abrirVista };
})();
