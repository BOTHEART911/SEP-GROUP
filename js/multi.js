/* ============================================================
 * SEP GROUP — FILTROS DE SELECCIÓN MÚLTIPLE (Fase 7 · H3 · 07/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 8.3: todo filtro admite varios valores (O dentro del filtro) y
 * se combina con los demás (Y entre filtros). Una sola pieza para todas
 * las vistas: usa la MISMA hoja inferior (.fsheet) de cada vista, así
 * que no cambia el diseño ni el HTML. Todo es local: cero viajes.
 *
 *   MULTI.norm(v)        → arreglo de valores o undefined (= todos).
 *                          Acepta lo viejo ('__ALL__', '', un texto).
 *   MULTI.pasa(v, ok)    → true si no hay filtro o si ok(valor) para
 *                          alguno de los valores elegidos.
 *   MULTI.etiqueta(v, todos, lbl) → texto de la pastilla.
 *   MULTI.texto(v)       → «a, b, c» (para el Excel y el informe).
 *   MULTI.abrir({ sheet, lista, tituloEl, titulo, todos, ic, opciones,
 *                 sel, contar, alAplicar, cerrar })
 *     opciones: [{ valor, label, count, ic, color }]; contar(valores) da
 *     cuántos quedan con esa selección (para el botón Aplicar).
 * ============================================================ */
const MULTI = (() => {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function norm(v) {
    if (Array.isArray(v)) return v.length ? v : undefined;
    if (v === undefined || v === null || v === '' || v === '__ALL__') return undefined;
    return [v];
  }
  function pasa(v, ok) { const a = norm(v); return !a || a.some(ok); }
  function etiqueta(v, todos, lbl) {
    const a = norm(v); if (!a) return todos;
    const p = lbl ? lbl(a[0]) : a[0];
    return a.length === 1 ? p : p + ' +' + (a.length - 1);
  }
  function texto(v, lbl) { const a = norm(v); return a ? a.map(x => lbl ? lbl(x) : x).join(', ') : ''; }

  const CHECK = '<svg class="msel__box" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><polyline class="msel__tick" points="7 12.5 10.5 16 17 8.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function abrir(o) {
    const sheet = typeof o.sheet === 'string' ? document.querySelector(o.sheet) : o.sheet;
    const lista = typeof o.lista === 'string' ? document.querySelector(o.lista) : o.lista;
    if (!sheet || !lista) return;
    const tit = typeof o.tituloEl === 'string' ? document.querySelector(o.tituloEl) : o.tituloEl;
    if (tit) tit.textContent = o.titulo || 'Filtrar';
    const sel = new Set(norm(o.sel) || []);
    const opts = o.opciones || [];
    const ic = x => x.color ? `<span class="fopt__dot" style="background:${esc(x.color)}"></span>`
                            : `<span class="fopt__ic">${x.ic || o.ic || '•'}</span>`;
    lista.innerHTML =
      `<button type="button" class="fopt is-all msel__todos" data-msel-todos>
         ${ic({ ic: o.ic })}<span class="fopt__label">${esc(o.todos || 'Todos')}</span>
         <span class="fopt__count">${o.total != null ? o.total : ''}</span><span class="fopt__check">✓</span></button>` +
      `<p class="msel__ayuda">Puedes marcar varios. Se muestran los que cumplan cualquiera de los marcados.</p>` +
      opts.map((x, i) => `<button type="button" class="fopt msel__op" data-msel="${i}" role="checkbox" aria-checked="false">
         ${CHECK}${ic(x)}<span class="fopt__label">${esc(x.label != null ? x.label : x.valor)}</span>
         <span class="fopt__count">${x.count != null ? x.count : ''}</span></button>`).join('') +
      `<div class="msel__pie">
         <button type="button" class="msel__limpiar" data-msel-limpiar>Quitar</button>
         <button type="button" class="msel__aplicar" data-msel-aplicar>Aplicar</button>
       </div>`;
    const pintar = () => {
      lista.querySelectorAll('[data-msel]').forEach(b => {
        const on = sel.has(opts[Number(b.dataset.msel)].valor);
        b.classList.toggle('is-sel', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      lista.querySelector('[data-msel-todos]').classList.toggle('is-sel', !sel.size);
      const ap = lista.querySelector('[data-msel-aplicar]');
      const n = (typeof o.contar === 'function') ? o.contar(sel.size ? Array.from(sel) : undefined) : null;
      ap.textContent = sel.size
        ? `Aplicar ${sel.size} ${sel.size === 1 ? 'filtro' : 'filtros'}${n != null ? ' · ' + n : ''}`
        : `Ver todos${n != null ? ' · ' + n : ''}`;
      lista.querySelector('[data-msel-limpiar]').disabled = !sel.size;
    };
    const aplicar = () => {
      const v = sel.size ? opts.filter(x => sel.has(x.valor)).map(x => x.valor) : undefined;
      if (typeof o.cerrar === 'function') o.cerrar();
      else { sheet.classList.add('hidden'); sheet.setAttribute('aria-hidden', 'true'); }
      if (typeof o.alAplicar === 'function') o.alAplicar(v);
    };
    lista.onclick = e => {
      const b = e.target.closest('button'); if (!b || !lista.contains(b)) return;
      if (b.hasAttribute('data-msel-aplicar')) { aplicar(); return; }
      if (b.hasAttribute('data-msel-todos')) { sel.clear(); aplicar(); return; }
      if (b.hasAttribute('data-msel-limpiar')) { sel.clear(); pintar(); return; }
      if (b.dataset.msel !== undefined) {
        const v = opts[Number(b.dataset.msel)].valor;
        if (sel.has(v)) sel.delete(v); else sel.add(v);
        pintar();
      }
    };
    pintar();
    lista.scrollTop = 0;
    sheet.classList.remove('hidden'); sheet.setAttribute('aria-hidden', 'false');
  }

  return { norm, pasa, etiqueta, texto, abrir };
})();
