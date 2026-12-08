/* ============================================================
 * SEP GROUP — QR OFICIAL DE REGISTRO (Fase 7 · H4 · 08/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la garantía.
 * ------------------------------------------------------------
 *  · Botón «QR de registro» en la cabecera de Comercial. Arma el enlace
 *    oficial de SEP-STUDENTS (?r=qr) y, si se escribe una campaña (feria,
 *    sede, colegio), le suma &c=<campaña>: así Comercial ve en cada lead
 *    de dónde llegó. El mismo QR sirve para siempre (no vence).
 *  · El QR se dibuja aquí mismo (librería qrcode-generator, se carga solo
 *    al abrir) y se descarga en PNG listo para imprimir. Sin viajes al
 *    servidor.
 *  · En la tarjeta y en Ver: la captación (App SEP · QR · campaña) y el
 *    resultado del filtro inicial (rango de edad, si estudia, resultado).
 * ============================================================ */
(function () {
  'use strict';
  var APP = 'https://botheart911.github.io/SEP-STUDENTS/';
  var LIB = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  var IC_QR = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v7h-6"/></svg>';
  var cargando = null;
  function esc(s) { return (typeof esc_ === 'function') ? esc_(s) : String(s == null ? '' : s); }
  function lib() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (cargando) return cargando;
    cargando = new Promise(function (ok, mal) {
      var s = document.createElement('script'); s.src = LIB; s.async = true;
      s.onload = function () { window.qrcode ? ok(window.qrcode) : mal(new Error('qr')); };
      s.onerror = function () { cargando = null; mal(new Error('No se pudo cargar el generador de QR. Revisa tu conexión.')); };
      document.head.appendChild(s);
    });
    return cargando;
  }
  function enlace(campana) {
    var c = String(campana || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    return APP + '?r=qr' + (c ? '&c=' + encodeURIComponent(c) : '');
  }
  /* Lienzo listo para imprimir: QR grande, margen blanco y el rótulo. */
  function dibujar(canvas, url, campana) {
    var q = window.qrcode(0, 'M'); q.addData(url); q.make();
    var n = q.getModuleCount(), celda = Math.floor(880 / (n + 8)), lado = celda * (n + 8);
    var alto = lado + 150;
    canvas.width = lado; canvas.height = alto;
    var g = canvas.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, lado, alto);
    g.fillStyle = '#263143';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + 4) * celda, (r + 4) * celda, celda, celda);
    g.textAlign = 'center';
    g.font = '700 44px Sora, system-ui, sans-serif';
    g.fillText('Regístrate en SEP', lado / 2, lado + 30);
    g.fillStyle = '#44546b';
    g.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
    g.fillText(campana ? String(campana).slice(0, 48) : 'SEP Colombia Group', lado / 2, lado + 90);
  }
  async function abrir() {
    var campana = '';
    var html = '<div class="qrr">' +
      '<label class="qrr-l" for="qrr-c">Campaña o lugar (opcional)</label>' +
      '<input id="qrr-c" class="swal2-input qrr-in" maxlength="60" placeholder="Ej. Feria UIS 2027">' +
      '<p class="qrr-nota">Sin campaña es el QR oficial de SEP. Con campaña, cada registro queda marcado con ella en Comercial.</p>' +
      '<div class="qrr-lienzo"><canvas id="qrr-canvas" aria-label="Código QR de registro"></canvas></div>' +
      '<div class="qrr-url" id="qrr-url"></div>' +
      '<div class="qrr-acc"><button type="button" class="btn btn-accent" id="qrr-bajar">Descargar PNG</button>' +
      '<button type="button" class="btn btn-ghost" id="qrr-copiar">Copiar enlace</button></div></div>';
    Swal.fire({ title: 'QR de registro', html: html, showConfirmButton: false, showCloseButton: true, width: 520,
      didOpen: function () {
        var inp = document.getElementById('qrr-c'), cv = document.getElementById('qrr-canvas'), u = document.getElementById('qrr-url');
        var pintar = function () {
          campana = inp.value.trim();
          var url = enlace(campana); u.textContent = url;
          lib().then(function () { dibujar(cv, url, campana); }, function (e) { u.textContent = e.message; });
        };
        var t = null; inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(pintar, 180); });
        pintar();
        document.getElementById('qrr-bajar').addEventListener('click', function () {
          var a = document.createElement('a');
          a.download = 'QR registro SEP' + (campana ? ' - ' + campana.replace(/[^\wáéíóúñÁÉÍÓÚÑ .-]/g, '') : '') + '.png';
          a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
        });
        document.getElementById('qrr-copiar').addEventListener('click', function () {
          var url = enlace(campana), b = this;
          (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
            b.textContent = 'Enlace copiado'; setTimeout(function () { b.textContent = 'Copiar enlace'; }, 1600);
          }, function () { window.prompt('Copia el enlace', url); });
        });
      } });
  }
  /* Botón en la cabecera de Comercial (al lado del CRM). */
  function montar() {
    var h = document.querySelector('#view-comercial .app-header');
    if (!h || document.getElementById('com-qr-btn')) return;
    var b = document.createElement('button');
    b.className = 'app-header__icon'; b.id = 'com-qr-btn'; b.type = 'button';
    b.title = 'QR de registro'; b.setAttribute('aria-label', 'QR de registro'); b.innerHTML = IC_QR;
    var ref = document.getElementById('com-dashboard-btn');
    h.insertBefore(b, ref || null);
    b.addEventListener('click', abrir);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();

  /* ── Captación y filtro inicial en Comercial ───────────── */
  var IC_APP = '<svg class="qrr-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M20 14v7h-6"/></svg>';
  var RANGOS = { A: 'Menos de 18', B: '18 a 22', C: '23 a 26', D: '27 a 32', E: '33 o más' };
  window.REGQR = {
    abrir: abrir,
    /* chip de la tarjeta (lista ligera: f7c y f7f) */
    chip: function (r) {
      if (!r || !r.f7c) return '';
      return '<span class="qrr-chip" title="' + esc(r.f7c) + '">' + IC_APP + esc(String(r.f7c).replace(/^App SEP · /, 'App · ')) +
        (r.f7f ? ' · ' + esc(r.f7f) : '') + '</span>';
    },
    /* filas del detalle (Ver) */
    detalle: function (r, d) {
      var f = r && r.f7; if (!f) return '';
      var rango = f.rango ? f.rango + ' · ' + (RANGOS[f.rango] || '') + ' años' : '—';
      var est = f.estudia === 'SI' ? 'Sí' : (f.estudia === 'NO' ? 'No' : '—');
      return '<div class="d-item full">' + d('Captación', f.captacion) + '</div>' +
        d('Rango de edad', rango) + d('¿Estudia?', est) +
        '<div class="d-item full">' + d('Filtro inicial', f.filtro || 'Aún no lo responde') + '</div>';
    }
  };
})();
