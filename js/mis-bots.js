/* ============================================================
 * SEP GROUP — MIS BOTS (Fase 7 · H2 · 07/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Una sola pantalla para las dos conexiones de WhatsApp (Comercial y
 * Procesos), al estilo de «Mi bot» de ADMIN-FLANDES:
 *   · Se abre al instante: pinta lo último que trajo y refresca de
 *     fondo con UN viaje (botsVista: estado y lista negra de las dos
 *     conexiones + bitácora).
 *   · Cada botón es UNA escritura (botsAccion, con rid y avión) que
 *     devuelve la conexión ya al día: no hay segundo viaje.
 *   · «Limpiar sesión QR»: descarta la sesión guardada y arranca el bot
 *     con un QR nuevo (para cuando el QR se queda «inicializando»).
 *   · Mientras se espera el QR se consulta solo el estado (solo=estado),
 *     cada 4 s y por 2 minutos como máximo; se corta al salir.
 *   · Conserva todo lo de antes: QR, reiniciar, silenciar/activar,
 *     eliminar sesión, bloquear, desbloquear y limpiar conversación.
 *   · Mensaje de prueba por cada bot (como Mi bot de ADMIN-FLANDES).
 * ============================================================ */
(function () {
  'use strict';

  var AREAS = ['COMERCIAL', 'PROCESOS'];
  var NOMBRE = { COMERCIAL: 'Bot Comercial', PROCESOS: 'Bot Procesos' };
  var ROTULO = { COMERCIAL: 'Área Comercial', PROCESOS: 'Área de Procesos' };

  var ESTADOS = {
    ONLINE:         { t: 'Conectado', p: 'Está respondiendo y enviando mensajes.', tono: 'ok' },
    READY_TO_SCAN:  { t: 'Esperando el QR', p: 'Genera el QR y escanéalo desde WhatsApp › Dispositivos vinculados.', tono: 'aviso' },
    INITIALIZATION: { t: 'Iniciando', p: 'El bot está arrancando. Si tarda más de 2 minutos, usa Limpiar sesión QR.', tono: 'aviso' },
    OFFLINE:        { t: 'Desconectado', p: 'Genera el QR para volver a vincular WhatsApp.', tono: 'malo' },
    FAILED:         { t: 'Con falla', p: 'Reinícialo. Si sigue igual, usa Limpiar sesión QR.', tono: 'malo' },
    SIN_DESPLIEGUE: { t: 'Sin sesión', p: 'No hay sesión de WhatsApp. Genera el QR para crearla.', tono: 'malo' },
    SIN_CONFIGURAR: { t: 'Sin configurar', p: 'Faltan las claves de esta conexión. Las carga el desarrollador.', tono: 'aviso' },
    ERROR:          { t: 'No se pudo consultar', p: 'Toca Actualizar en unos segundos.', tono: 'malo' },
    UNKNOWN:        { t: 'Estado desconocido', p: 'Toca Actualizar.', tono: 'aviso' }
  };

  /* Íconos de trazo (uno por acción). */
  var I = {
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    limpiarQR: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    limpiar: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    reiniciar: '<path d="M18.36 6.64A9 9 0 1 1 12 3"/><path d="M12 3v6"/>',
    silenciar: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/>',
    activar: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    eliminar: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    bloquear: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    desbloquear: '<path d="M20 6 9 17l-5-5"/>',
    limpiarConv: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="m9 8 6 6M15 8l-6 6"/>',
    telefono: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    prueba: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'
  };
  function ico(n, s) {
    return '<svg class="mb2-ico" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, c) { return (c || document).querySelector(s); }
  function yo() { try { return (0, eval)('currentUser'); } catch (e) { return null; } }

  var S = { datos: null, area: 'COMERCIAL', ocupado: false, qr: {}, espera: null, busca: '', num: '', cel: '', verTodos: false, cableado: false };

  /* ---------- entrar ---------- */
  function abrir() {
    var roles = (typeof misRoles_ === 'function') ? misRoles_() : [];
    if (roles.indexOf('DESARROLLADOR') < 0 && roles.indexOf('SUPERUSUARIO') < 0) {
      Swal.fire({ icon: 'warning', title: 'Sin permiso', text: 'Solo SUPERUSUARIO o DESARROLLADOR pueden gestionar los bots.' });
      return;
    }
    cablear();
    showView('bots');
    pintar();                // al instante: lo último que se trajo (o el esqueleto)
    traer();
  }

  function traer() {
    var u = yo(); if (!u) return Promise.resolve();
    var boton = $('#mb2-refrescar'); if (boton) boton.disabled = true;
    return apiGet('botsVista', { usuarioId: u.id }, { vista: 'bots' })
      .then(function (d) { S.viejo = false; recibir(d); }, function (e) {
        if (!sinRuta(e)) throw e;
        return vistaVieja(u);   // servidor aún sin la versión nueva: rutas de antes
      })
      .catch(function (e) {
        if (e && e.name === 'AbortError') return;
        if (!S.datos) $('#mb2-zona').innerHTML = '<div class="mb2-tarjeta mb2-error"><p>No se pudo consultar los bots: ' + esc(e && e.message || e) + '</p><button type="button" class="btn btn-primary" id="mb2-reintentar">Reintentar</button></div>';
        var r = $('#mb2-reintentar'); if (r) r.addEventListener('click', traer);
      })
      .then(function () { if (boton) boton.disabled = false; });
  }

  /* ---------- respaldo mientras el servidor no tenga botsVista ---------- */
  function sinRuta(e) { return /no reconocida/i.test(String(e && e.message || e)); }
  function vistaVieja(u) {
    S.viejo = true;
    return Promise.all(AREAS.map(function (a) {
      return apiGet('botEstado', { usuarioId: u.id, area: a }, { vista: 'bots' }).then(function (r) {
        var st = r.configurado === false ? 'SIN_CONFIGURAR' : String(r.status || 'UNKNOWN').toUpperCase();
        return { area: a, configurado: r.configurado !== false, estado: st, lista: [], listaError: 'La lista negra aparece cuando se actualice el servidor.' };
      });
    })).then(function (xs) {
      var areas = {}; xs.forEach(function (x) { areas[x.area] = x; });
      recibir({ areas: areas, bitacora: [] });
    });
  }
  var VIEJAS = { reiniciar: 'botReiniciar', silenciar: 'botMute', activar: 'botMute', eliminar: 'botEliminarSesion',
                 bloquear: 'botBloquear', desbloquear: 'botDesbloquear', limpiarConv: 'botLimpiar' };
  function accionVieja(acc, datos) {
    var u = yo();
    if (acc === 'limpiarQR' || acc === 'prueba') return Promise.reject(new Error((acc === 'prueba' ? 'El mensaje de prueba' : 'Limpiar sesión QR') + ' estará disponible en unos minutos, cuando se actualice el servidor.'));
    if (acc === 'qr') return apiGet('botQR', { usuarioId: u.id, area: datos.area }).then(function (r) {
      return r.qr ? { qr: r.qr, areas: {} } : { esperar: true, areas: {} };
    });
    var b = { usuarioId: u.id, area: datos.area, numero: datos.numero, flag: acc === 'silenciar' };
    return apiPost(VIEJAS[acc], b).then(function (r) {
      var areas = {};
      if (acc === 'silenciar' || acc === 'activar') { var x = S.datos.areas[datos.area]; if (x && r.ok) { x.silenciado = acc === 'silenciar'; areas[datos.area] = x; } }
      return { ok: !!r.ok, hecho: r.ok ? 'Listo.' : 'No se confirmó la acción.', areas: areas };
    });
  }
  function llamar(acc, cuerpo, opts) {
    if (S.viejo) return accionVieja(acc, cuerpo);
    return apiPost('botsAccion', cuerpo, opts).catch(function (e) {
      if (!sinRuta(e)) throw e;
      S.viejo = true; return accionVieja(acc, cuerpo);
    });
  }

  /* Junta lo que llega (vista completa o una sola área). */
  function recibir(d) {
    if (!d) return;
    if (!S.datos) S.datos = { areas: {}, bitacora: [] };
    Object.keys(d.areas || {}).forEach(function (a) { S.datos.areas[a] = d.areas[a]; });
    if (d.bitacora) S.datos.bitacora = d.bitacora;
    S.datos.hora = d.hora || S.datos.hora;
    pintar();
  }

  /* ---------- pintar ---------- */
  function pintar() {
    var zona = $('#mb2-zona'); if (!zona) return;
    var D = S.datos;
    $('#mb2-selector').innerHTML = AREAS.map(function (a) {
      var x = D && D.areas[a], E = ESTADOS[(x && x.estado) || ''] || null;
      return '<button type="button" class="mb2-con' + (a === S.area ? ' is-on' : '') + '" data-area="' + a + '" aria-pressed="' + (a === S.area) + '">' +
        '<span class="mb2-con__luz mb2-tono--' + (E ? E.tono : 'nada') + '" aria-hidden="true"></span>' +
        '<span class="mb2-con__txt"><b>' + NOMBRE[a] + '</b><small>' + (E ? esc(E.t) + (x.silenciado ? ' · silenciado' : '') : 'Consultando…') + '</small></span></button>';
    }).join('');

    if (!D || !D.areas[S.area]) {
      zona.innerHTML = '<div class="mb2-tarjeta mb2-estado" aria-busy="true"><span class="sep-sk sep-sk-ring" style="width:44px;height:44px"></span>' +
        '<div style="flex:1"><span class="sep-sk sep-sk-l tit" style="width:45%;margin-bottom:8px"></span><span class="sep-sk sep-sk-l" style="width:70%"></span></div></div>' +
        '<div class="mb2-cols"><div class="mb2-tarjeta"><span class="sep-sk sep-sk-l tit" style="width:40%"></span><span class="sep-sk sep-sk-l" style="width:90%;margin-top:12px;height:44px"></span></div>' +
        '<div class="mb2-tarjeta"><span class="sep-sk sep-sk-l tit" style="width:40%"></span><span class="sep-sk sep-sk-l" style="width:90%;margin-top:12px;height:44px"></span></div></div>';
      return;
    }
    var X = D.areas[S.area], E = ESTADOS[X.estado] || ESTADOS.UNKNOWN, sinClaves = !X.configurado;
    var qr = S.qr[S.area];
    var h = '';
    h += '<section class="mb2-tarjeta mb2-estado mb2-borde--' + E.tono + '">' +
      '<span class="mb2-estado__luz mb2-tono--' + E.tono + '" aria-hidden="true"></span>' +
      '<div class="mb2-estado__txt"><p class="mb2-rotulo">' + esc(ROTULO[S.area]) + '</p><h2>' + esc(NOMBRE[S.area]) + ' · ' + esc(E.t) + '</h2>' +
      '<p>' + esc(X.error || E.p) + '</p>' +
      (X.silenciado ? '<p class="mb2-nota-malo">Silenciado: el bot no responde mensajes hasta que lo actives.</p>' : '') +
      '<small>' + (D.hora ? 'Consultado ' + esc(String(D.hora).slice(11, 16)) : '') + '</small></div></section>';

    h += '<div class="mb2-cols"><div class="mb2-col">';
    /* conectar */
    h += '<section class="mb2-tarjeta"><h3>' + ico('qr') + ' Conectar WhatsApp</h3>' +
      '<p class="mb2-ayuda">Si el bot está desconectado, genera el QR y escanéalo desde el teléfono del bot: WhatsApp › Dispositivos vinculados › Vincular un dispositivo.</p>' +
      '<div class="mb2-fila">' + boton('qr', 'Generar QR', X.estado === 'ONLINE' ? '' : 'principal', sinClaves) +
      boton('limpiarQR', 'Limpiar sesión QR', '', sinClaves) + '</div>' +
      '<p class="mb2-ayuda mb2-ayuda--chica">Usa <b>Limpiar sesión QR</b> cuando el QR se queda «iniciando» o no aparece: borra la sesión guardada y arranca el bot con un QR nuevo.</p>' +
      '<div class="mb2-qr" id="mb2-qr">' + pintarQR(qr) + '</div></section>';
    /* controles */
    h += '<section class="mb2-tarjeta"><h3>' + ico('reiniciar') + ' Controles del bot</h3><div class="mb2-fila">' +
      boton('reiniciar', 'Reiniciar', '', sinClaves) +
      (X.silenciado ? boton('activar', 'Activar', 'principal', sinClaves) : boton('silenciar', 'Silenciar', '', sinClaves)) +
      boton('eliminar', 'Eliminar sesión', 'peligro', sinClaves) + '</div></section>';
    /* mensaje de prueba (como Mi bot de ADMIN-FLANDES) */
    h += '<section class="mb2-tarjeta"><h3>' + ico('prueba') + ' Mensaje de prueba</h3>' +
      '<p class="mb2-ayuda">Envía un WhatsApp corto desde el ' + esc(NOMBRE[S.area]) + ' para comprobar que está enviando. <b>Sale de verdad.</b></p>' +
      '<input id="mb2-prueba" class="mb2-input" inputmode="numeric" autocomplete="off" placeholder="Celular: 3001234567" aria-label="Celular para el mensaje de prueba" value="' + esc(S.cel) + '">' +
      '<div class="mb2-fila">' + boton('prueba', 'Enviar prueba', '', sinClaves || X.silenciado) + '</div>' +
      (X.silenciado ? '<p class="mb2-ayuda mb2-ayuda--chica">Actívalo para poder enviar la prueba.</p>' : '') + '</section>';
    h += '</div><div class="mb2-col">';
    /* contacto */
    h += '<section class="mb2-tarjeta"><h3>' + ico('telefono') + ' Gestionar un contacto</h3>' +
      '<p class="mb2-ayuda">Número con código de país (ej. 573001234567).</p>' +
      '<input id="mb2-num" class="mb2-input" inputmode="numeric" autocomplete="off" placeholder="573001234567" aria-label="Número del contacto" value="' + esc(S.num) + '">' +
      '<div class="mb2-fila">' + boton('bloquear', 'Bloquear', '', sinClaves) + boton('desbloquear', 'Desbloquear', '', sinClaves) + boton('limpiarConv', 'Limpiar conversación', '', sinClaves) + '</div></section>';
    /* lista negra */
    h += '<section class="mb2-tarjeta"><h3>' + ico('bloquear') + ' Lista negra <span class="mb2-cuenta">' + (X.lista || []).length + '</span></h3>' +
      '<p class="mb2-ayuda">El bot no les responde a estos números.</p>';
    if (X.listaError) h += '<p class="mb2-nota-malo">' + esc(X.listaError) + '</p>';
    if ((X.lista || []).length > 6) h += '<label class="mb2-buscar">' + ico('buscar', 16) + '<input id="mb2-buscar" inputmode="numeric" placeholder="Buscar número" aria-label="Buscar en la lista negra" value="' + esc(S.busca) + '"></label>';
    h += '<div id="mb2-ln">' + listaHTML(X, sinClaves) + '</div>';
    h += '</section>';
    /* bitácora */
    var bit = (D.bitacora || []).slice(0, 10);
    h += '<section class="mb2-tarjeta"><h3>' + ico('reloj') + ' Últimas acciones</h3>' +
      (bit.length ? '<ul class="mb2-bit">' + bit.map(function (b) {
        return '<li><b>' + esc(b.x) + '</b> · ' + esc(NOMBRE[b.a] || b.a) + (b.n ? ' · ' + esc(b.n) : '') + (b.ok ? '' : ' · <span class="mb2-malo">no se confirmó</span>') +
          '<small>' + esc(String(b.f || '').slice(0, 16).replace('T', ' ')) + ' · ' + esc(b.q) + '</small></li>';
      }).join('') + '</ul>' : '<p class="mb2-ayuda">Todavía no hay acciones registradas desde esta vista.</p>') + '</section>';
    h += '</div></div>';
    zona.innerHTML = h;
  }

  function listaHTML(X, sinClaves) {
    var lista = (X.lista || []).map(String), q = S.busca.replace(/\D/g, '');
    var vis = q ? lista.filter(function (n) { return n.indexOf(q) >= 0; }) : lista;
    var tope = S.verTodos ? vis.length : 12, h = '';
    if (!vis.length) h += '<p class="mb2-ayuda">' + (q ? 'Ningún número con esa búsqueda.' : 'Nadie está bloqueado.') + '</p>';
    h += '<ul class="mb2-lista">' + vis.slice(0, tope).map(function (n) {
      return '<li><span>' + esc(n) + '</span><button type="button" class="mb2-btn mb2-btn--mini" data-desbloquear="' + esc(n) + '"' + (sinClaves || S.ocupado ? ' disabled' : '') + '>Desbloquear</button></li>';
    }).join('') + '</ul>';
    if (vis.length > tope) h += '<button type="button" class="mb2-btn mb2-btn--plano" id="mb2-ver-todos">Ver los ' + vis.length + '</button>';
    return h;
  }

  function boton(acc, txt, tipo, off) {
    return '<button type="button" class="mb2-btn' + (tipo ? ' mb2-btn--' + tipo : '') + '" data-acc="' + acc + '"' + (off || S.ocupado ? ' disabled' : '') + '>' + ico(acc, 17) + '<span>' + esc(txt) + '</span></button>';
  }

  function pintarQR(q) {
    if (!q) return '';
    if (q.conectado) return '<p class="mb2-ok">WhatsApp conectado. Ya puedes cerrar esta vista.</p>';
    if (q.img) return '<img class="mb2-qr__img" alt="Código QR para vincular WhatsApp" src="' + esc(q.img) + '" width="230" height="230">' +
      '<p class="mb2-ayuda">El código se renueva cada cierto tiempo. Si vence, toca Generar QR otra vez.</p>';
    if (q.esperando) return '<div class="mb2-espera" role="status"><span class="sep-sk sep-sk-ring" style="width:28px;height:28px"></span><span>' + esc(q.texto || 'Preparando el QR…') + '</span></div>';
    if (q.aviso) return '<p class="mb2-ayuda">' + esc(q.aviso) + '</p>';
    return '';
  }

  /* ---------- acciones ---------- */
  var CONFIRMA = {
    limpiarQR: { titulo: '¿Limpiar la sesión QR?', html: 'Se borra la sesión guardada de WhatsApp y el bot <b>se desconecta</b> hasta que escanees el QR nuevo.<br><br>Úsalo cuando el QR se queda «iniciando» o no aparece.', si: 'Sí, limpiar' },
    reiniciar: { titulo: '¿Reiniciar el bot?', html: 'Tarda unos segundos en volver. Los mensajes de ese momento pueden no salir.', si: 'Sí, reiniciar' },
    silenciar: { titulo: '¿Silenciar el bot?', html: 'Deja de responder mensajes hasta que lo actives.', si: 'Sí, silenciar' },
    activar: { titulo: '¿Activar el bot?', html: 'Vuelve a responder mensajes.', si: 'Sí, activar' },
    bloquear: { titulo: '¿Bloquear el número?', si: 'Sí, bloquear' },
    desbloquear: { titulo: '¿Desbloquear el número?', si: 'Sí, desbloquear' },
    limpiarConv: { titulo: '¿Limpiar la conversación?', si: 'Sí, limpiar' },
    prueba: { titulo: '¿Enviar la prueba?', html: 'Le llega un WhatsApp de verdad. ', si: 'Enviar' }
  };
  var AVION = {
    qr: 'Preparando el QR…', limpiarQR: 'Limpiando la sesión…', reiniciar: 'Reiniciando el bot…', silenciar: 'Silenciando el bot…',
    activar: 'Activando el bot…', prueba: 'Enviando la prueba…', eliminar: 'Cerrando la sesión del bot…', bloquear: 'Bloqueando…', desbloquear: 'Desbloqueando…', limpiarConv: 'Limpiando la conversación…'
  };

  function pedir(acc, extra) {
    var area = S.area, datos = Object.assign({ accion: acc }, extra || {});
    var numero = datos.numero;
    if (acc === 'prueba') {
      var cel = String(S.cel || '').replace(/\D/g, '').replace(/^57(?=\d{10}$)/, '');
      if (cel.length !== 10) { Swal.fire({ icon: 'warning', title: 'Celular inválido', text: 'Escribe el celular con 10 dígitos (ej. 3001234567).' }); return; }
      datos.numero = cel; numero = cel;
    }
    if (/^(bloquear|desbloquear|limpiarConv)$/.test(acc)) {
      numero = String(numero || ($('#mb2-num') || {}).value || '').replace(/\D/g, '');
      if (numero.length < 8) { Swal.fire({ icon: 'warning', title: 'Número inválido', text: 'Escribe el número con código de país (ej. 573001234567).' }); return; }
      datos.numero = numero;
    }
    var previa;
    if (acc === 'eliminar') {
      previa = Swal.fire({ icon: 'warning', title: 'Eliminar la sesión del bot',
        html: 'Se cierra la sesión de WhatsApp y se quita el bot. <b>No saldrán mensajes</b> hasta que vuelvas a escanear el QR.<br><br>Escribe <b>ELIMINAR</b> para confirmar.',
        input: 'text', inputAttributes: { autocomplete: 'off', 'aria-label': 'Escribe ELIMINAR' }, showCancelButton: true,
        confirmButtonText: 'Eliminar sesión', cancelButtonText: 'Cancelar',
        preConfirm: function (v) { if (String(v || '').trim().toUpperCase() !== 'ELIMINAR') { Swal.showValidationMessage('Escribe ELIMINAR'); return false; } return 'ELIMINAR'; }
      }).then(function (r) { if (r.isConfirmed) datos.confirmar = r.value; return r.isConfirmed; });
    } else if (CONFIRMA[acc]) {
      var c = CONFIRMA[acc];
      previa = Swal.fire({ icon: 'question', title: c.title || c.titulo, html: (c.html || '') + (numero ? 'Número <b>' + esc(numero) + '</b>.' : ''),
        showCancelButton: true, confirmButtonText: c.si, cancelButtonText: 'Cancelar' }).then(function (r) { return r.isConfirmed; });
    } else previa = Promise.resolve(true);

    previa.then(function (ok) {
      if (!ok || S.ocupado) return;
      S.ocupado = true; pintar();
      var u = yo();
      if (acc === 'qr' || acc === 'limpiarQR') { cortarEspera(); S.qr[area] = { esperando: true, texto: acc === 'qr' ? 'Preparando el QR…' : 'Limpiando la sesión…' }; pintar(); }
      llamar(acc, Object.assign({ usuarioId: u.id, area: area }, datos), { avion: { titulo: AVION[acc] } })
        .then(function (r) {
          S.ocupado = false;
          if (acc === 'qr' || acc === 'limpiarQR') {
            if (r.conectado) S.qr[area] = { conectado: true };
            else if (r.qr) { S.qr[area] = { img: r.qr }; esperar(area, 'conexion'); }
            else if (r.esperar) { S.qr[area] = { esperando: true, texto: acc === 'limpiarQR' ? 'Sesión limpia. Arrancando el bot con un QR nuevo…' : 'Arrancando el bot…' }; esperar(area, 'qr'); }
            else S.qr[area] = { aviso: r.hecho };
          }
          if ((acc === 'bloquear' || acc === 'desbloquear' || acc === 'limpiarConv') && !extra && r.ok !== false) S.num = '';
          recibir(r);
          if (r.ok === false) Swal.fire({ icon: 'info', title: 'Aviso', text: r.hecho || 'No se confirmó la acción.' });
          else if (r.hecho && acc !== 'qr') Swal.fire({ icon: 'success', title: r.hecho, timer: 1400, showConfirmButton: false });
        })
        .catch(function (e) {
          S.ocupado = false;
          if (acc === 'qr' || acc === 'limpiarQR') S.qr[area] = null;
          pintar();
          Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e && e.message || e) });
        });
    });
  }

  /* Espera de fondo: solo el estado, cada 4 s, máx. 2 min (3 min ya con
     el QR en pantalla). Se corta al salir de la vista o al tocar otra cosa. */
  function esperar(area, que) {
    cortarEspera();
    var vueltas = 0, max = que === 'qr' ? 30 : 45, u = yo();
    var tic = function () {
      if (!S.espera || !$('#view-bots.active')) { cortarEspera(); return; }
      vueltas++;
      (S.viejo ? apiGet('botEstado', { usuarioId: u.id, area: area }, { vista: 'bots' }).then(function (r) { return { estado: String(r.status || 'UNKNOWN').toUpperCase() }; })
               : apiGet('botsVista', { usuarioId: u.id, area: area, solo: 'estado' }, { vista: 'bots' })).then(function (d) {
        if (!S.espera) return;
        if (S.datos && S.datos.areas[area]) S.datos.areas[area].estado = d.estado;
        if (d.estado === 'ONLINE') { cortarEspera(); S.qr[area] = { conectado: true }; pintar(); traer(); return; }
        if (que === 'qr' && d.estado === 'READY_TO_SCAN') { cortarEspera(); pintar(); pedirQRDeFondo(area); return; }
        pintar();
        if (vueltas >= max) {
          cortarEspera();
          S.qr[area] = { aviso: que === 'qr' ? 'El bot no terminó de arrancar en 2 minutos. Usa Limpiar sesión QR.' : 'Aún no se ha escaneado. Si el código venció, toca Generar QR.' };
          pintar(); return;
        }
        S.espera = setTimeout(tic, 4000);
      }).catch(function (e) { if (e && e.name === 'AbortError') { cortarEspera(); return; } S.espera = setTimeout(tic, 6000); });
    };
    S.espera = setTimeout(tic, 4000);
  }
  function cortarEspera() { if (S.espera) clearTimeout(S.espera); S.espera = null; }

  /* El QR ya está listo: se trae sin preguntar (es la misma acción). */
  function pedirQRDeFondo(area) {
    var u = yo();
    llamar('qr', { usuarioId: u.id, area: area, accion: 'qr' }, { silent: true }).then(function (r) {
      if (r.conectado) S.qr[area] = { conectado: true };
      else if (r.qr) { S.qr[area] = { img: r.qr }; esperar(area, 'conexion'); }
      else { S.qr[area] = { esperando: true, texto: 'Arrancando el bot…' }; esperar(area, 'qr'); }
      recibir(r);
    }).catch(function () { S.qr[area] = { aviso: 'No se pudo traer el QR. Toca Generar QR.' }; pintar(); });
  }

  /* ---------- eventos ---------- */
  function cablear() {
    if (S.cableado) return;
    S.cableado = true;
    $('#mb2-refrescar').addEventListener('click', function () { traer(); });
    $('#mb2-selector').addEventListener('click', function (e) {
      var b = e.target.closest('[data-area]'); if (!b) return;
      S.area = b.getAttribute('data-area'); S.busca = ''; S.verTodos = false; pintar();
    });
    $('#mb2-zona').addEventListener('click', function (e) {
      var b = e.target.closest('[data-acc]');
      if (b && !b.disabled) { pedir(b.getAttribute('data-acc')); return; }
      var d = e.target.closest('[data-desbloquear]');
      if (d && !d.disabled) { pedir('desbloquear', { numero: d.getAttribute('data-desbloquear') }); return; }
      if (e.target.closest('#mb2-ver-todos')) { var X = S.datos.areas[S.area]; S.verTodos = true; $('#mb2-ln').innerHTML = listaHTML(X, !X.configurado); }
    });
    $('#mb2-zona').addEventListener('input', function (e) {
      if (e.target.id === 'mb2-prueba') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 12); S.cel = e.target.value; }
      if (e.target.id === 'mb2-num') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 15); S.num = e.target.value; }
      if (e.target.id === 'mb2-buscar') {
        S.busca = e.target.value; S.verTodos = false;
        var X = S.datos && S.datos.areas[S.area]; if (X) $('#mb2-ln').innerHTML = listaHTML(X, !X.configurado);
      }
    });
  }

  /* ---------- botón CRM de Procesos (igual al de Comercial) ---------- */
  function crmProcesos() {
    var cfg = {}; try { cfg = (0, eval)('APP_CFG') || {}; } catch (e) {}
    var url = cfg.CRM_CHAT_URL_PROCESOS;
    if (!url) { Swal.fire({ icon: 'info', title: 'CRM no configurado', text: 'Pídele al desarrollador que configure el enlace del CRM de Procesos.' }); return; }
    window.open(url, '_blank', 'noopener');
  }
  function crmVisible() {
    var b = $('#proc-crm-btn'); if (!b) return;
    var ver = typeof tengoRol_ === 'function' && tengoRol_('DESARROLLADOR', 'SUPERUSUARIO', 'PROCESOS');
    b.style.display = ver ? '' : 'none';
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#proc-crm-btn')) crmProcesos(); });

  window.MISBOTS = { abrir: abrir, crmVisible: crmVisible, _s: S };
}());
