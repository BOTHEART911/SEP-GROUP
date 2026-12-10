/**
 * ============================================================
 * SEP GROUP — VERSIÓN
 * SEP Colombia Group SAS
 * ------------------------------------------------------------
 * AJUSTES DE JAVIER TRAS LA FASE 7 (10/12/2026 · 2).
 *   · Agendar entrevista (Ofertas y Subagencias): la fecha con la rueda
 *     iOS de la app y la hora con un selector táctil: AM o PM en grande y
 *     obligatorio (ya no queda AM por defecto), las 12 horas, los minutos
 *     de 5 en 5 y la hora escogida en grande con «Hora Colombia». Nada se
 *     sale del modal en el celular.
 *   · Guardar la entrevista ya no espera el correo ni el WhatsApp: salen de
 *     fondo y la app avisa por cuál salió. El aviso trae al final las fechas
 *     de disponibilidad del formulario del participante.
 *   · Contador › Bloque 5: en «Concepto» salen los add-ons del catálogo
 *     (Visa Confidence Pack, Embassy Experience, Flight Assistance, Curso de
 *     inglés, Reembolso Flexible si aplica), las pruebas de inglés 2 a 6 y
 *     «Otro», que abre un campo para escribir el concepto. Un add-on sin
 *     contratar se marca en Add-ons al añadirlo. El SEVIS sigue en el
 *     Bloque 4.
 *   Archivos: app.js, js/ofertas.js, js/agencias.js, js/planes.js,
 *   js/rueda.js, css/ofertas.css, version.js, sw.js (caché v97).
 *
 * FASE 7 · H11 — EMBAJADORES CON EL PDF OFICIAL (10/12/2026 · 1).
 *   · Embajadores SEP: el premio de cada nivel como dice el PDF (Silver
 *     vuelo solo ida o bono USD 300; Gold vuelo ida y regreso con maleta
 *     o bono USD 500; Platinum vuelo + bono adicional USD 500, sin elegir).
 *   · El premio se aprueba después del corte del 15 de junio; la
 *     redención espera a que los referidos Financiados terminen sus
 *     cuotas (ya no se autoriza «con motivo»). Si el embajador sube de
 *     nivel con el premio aprobado, se ofrece aprobarlo de nuevo.
 *   · Requisitos del referido: «Pagos en Colombia» y «Resultado de visa».
 *   Archivos: js/embajadores.js, version.js, sw.js (caché v96).
 *
 * FASE 7 · H13 — PARTICIPANTES MÁS RÁPIDO (09/12/2026 · 9).
 *   · Participantes se abre con una lista ligera de carga única: un viaje
 *     de ~80 KB (antes ~187 KB) y los enlaces de Drive, la clave y la
 *     dirección llegan de fondo y se pegan solos. Volver a la vista o un
 *     aviso EN VIVO solo preguntan si algo cambió (0,1 KB). Mismos
 *     botones, filtros y datos: nada cambia en pantalla.
 *   · Si el servidor todavía no tiene la ruta nueva, se carga como antes.
 *   Archivos: js/nivel-ligera.js (nuevo), index.html, version.js, sw.js
 *   (caché v95).
 *
 * CRM COMERCIAL (09/12/2026 · 8).
 *   · Comercial: el botón del CRM se llama «CRM Comercial» (antes
 *     «CRM (HartSync)»).
 *   Archivos: index.html, version.js, sw.js (caché v94).
 *
 * FASE 7 · H12 — OPERACIÓN B (09/12/2026 · 7). Pliego, 8.5–8.8 y sección 9.
 *   · Participantes: botones Pasaporte y CC (solo si el archivo existe; se
 *     ven aquí mismo), fechas Inicio / Fin disponible («Pendiente» si
 *     faltan), búsqueda también por la oferta (empleador, posición,
 *     sponsor), «Pruebas extra (n)» con los intentos pagados del Bloque 5.
 *   · Invitación a la prueba de inglés en un clic: correo (plantilla
 *     INVITACION_PRUEBA_INGLES con el enlace de Configuración) y WhatsApp
 *     de Procesos con el texto exacto; resultado por canal, reintento solo
 *     del que falló, sin duplicados (botón ocupado + rid).
 *   · Puntaje SEA: «Corregir nivel de inglés» con el formulario aprobado
 *     (motivo obligatorio e historial) y «Marcar la prueba inválida» antes
 *     de aprobar (mensaje oficial). La hoja de vida se rehace sola y se
 *     llama «CV - Nombre completo.pdf».
 *   · Entrevistas en 12 h con AM/PM y «Hora Colombia» (Ofertas y
 *     Subagencias); Ofertas → participantes con el correo.
 *   · Visas: Pasaporte encima del Nivel de inglés, «Documentos aprobados»
 *     aparte de «Documentos completos» y aviso de la fecha mínima.
 *   · Comercial: filtro «Fecha de asesoría» (un día o un rango).
 *   · Configuración › General: «Enlace de la prueba de inglés».
 *   · Embajadores: bono acumulable en la ficha.
 *   Archivos: js/nivel-oper.js (nuevo), js/nivel.js, js/nivel-perfil.js,
 *   js/visas.js, js/ofertas.js, js/agencias.js, js/embajadores.js, app.js,
 *   index.html, styles.css, css/nivel.css, css/visas.css, css/ofertas.css,
 *   version.js, sw.js (caché v93).
 *
 * FASE 7 · H11 — EMBAJADORES SEP (09/12/2026 · 6). Pliego, 5.
 *   · Inicio → «Embajadores SEP» (Superusuario y Desarrollador):
 *     indicadores que filtran (en proceso, por validar, efectivos, no
 *     efectivos), la lista de embajadores con buscador y la ficha: avance
 *     al nivel (Silver 6, Gold 10, Platinum 15; de otra universidad máximo
 *     2, 3 o 4), cada referido con sus requisitos, la universidad (misma,
 *     otra o por validar), validar como efectivo, no efectivo con motivo,
 *     cambiar de embajador e historial.
 *   · Premio: aprobar con vuelo o bono (sale el certificado), autorizar la
 *     redención y registrar la entrega después del 15 de junio; reversar
 *     con motivo.
 *   · «Sin vincular»: los que escribieron a mano quién los refirió; se
 *     vinculan a mano, con motivo. Exportar a Excel.
 *   Archivos: js/embajadores.js, css/embajadores.css, img/embaj.svg
 *   (nuevos), app.js, index.html, version.js, sw.js (caché v92).
 *
 * FASE 7 · H10 — DEVOLUCIONES Y PAZ Y SALVO (09/12/2026 · 5). Pliego, 4.
 *   · Inicio → «Devoluciones» (Contador y Superusuario): indicadores por
 *     etapa que filtran, la solicitud con su motivo, cuenta y PDF, la copia
 *     enviada a financiero@ con su evidencia (fecha, hora, asunto, contenido,
 *     adjuntos y huella; reenviar si no salió), los pagos que ya tiene el
 *     Contador (solo referencia), pedir información, la decisión con lo que
 *     autorizó Dirección (la app solo suma), el paz y salvo (generar con el
 *     numeral 4 definitivo y verificar el firmado) e historial.
 *   · Programar el pago (ciclo sugerido: marzo o septiembre) y registrarlo
 *     con fecha, valor y comprobante: solo Superusuario.
 *   Archivos: js/devol.js, css/devol.css, img/devol.svg (nuevos), app.js,
 *   index.html, version.js, sw.js (caché v91).
 *
 * FASE 7 · H9 — FINANCIAMIENTO INTRAX / WISE (09/12/2026 · 4). Pliego, 3.
 *   · Inicio → «Financiamiento» (Procesos, Superusuario y Contador).
 *     Expedientes (Procesos y Superusuario): indicadores por etapa que
 *     filtran, alerta de oferta fuera del plan, revisar cada PDF (Aprobado
 *     / Requiere corrección con observación y versiones), estudio de
 *     viabilidad (Aprobada / No aprobada) y los 4 documentos físicos: con
 *     los 4, «Financiamiento formalizado». Historial de todo.
 *   · Cuotas (Contador y Superusuario): 5 cuotas con Pendiente / Pagada /
 *     Vencida, registrar el pago con comprobante y anular con motivo. El
 *     Contador no ve documentos de identidad ni certificados.
 *   · Ofertas: con plan Financiado solo se escogen las de INTRAX y, de
 *     WISE, las de High Sierra Pools (lo decide el servidor).
 *   Archivos: js/financia.js, css/financia.css, img/financia.svg (nuevos),
 *   app.js, index.html, version.js, sw.js (caché v90).
 *
 * FASE 7 · H8 — LLAVE DE GEMINI EN AVANZADO (09/12/2026 · 3).
 *   · Configuración › Avanzado trae la tarjeta «Asesor SEP 24/7 · Gemini»
 *     para pegar ASESOR_GEMINI_KEY (solo Desarrollador).
 *   Archivos: app.js, version.js, sw.js (caché v89).
 *
 * FASE 7 · H8 — ASESOR SEP 24/7 (09/12/2026 · 2). Pliego, Asesor SEP.
 *   · Inicio → «Asesor SEP 24/7» (Superusuario y Desarrollador):
 *     preguntas pendientes agrupadas con sugerencia, responder con una
 *     respuesta nueva o una existente (y contestar las solicitudes que
 *     llegaron desde el Asesor), descartar.
 *   · Respuestas oficiales: buscar, editar con historial, borrador,
 *     publicar y desactivar. La hoja oficial «FAQ SEP» nunca se toca.
 *   · ¿Les sirvió? y Ajustes (encendido, idioma, voz, Gemini).
 *   Archivos: js/asesor.js, css/asesor.css, img/asesor.svg (nuevos),
 *   app.js, index.html, version.js, sw.js (caché v88).
 *
 * FASE 7 · H7 — CENTRO DE AYUDA (09/12/2026 · 1). Pliego, 6.4 y 6.5.
 *   · Inicio → «Centro de ayuda» (todos los roles; el número rojo del tile
 *     son las solicitudes sin asignar, en vivo): indicadores que filtran,
 *     lista con buscador, tipo y responsable, y la ficha para asignar,
 *     responder, pedir información, resolver y dejar notas internas.
 *   · La queja sobre un asesor la ve el Superusuario, nunca la persona
 *     señalada (aunque sea Superusuario), y no se le puede asignar.
 *   · Calificaciones: promedio por asesor y anular con motivo (solo
 *     Superusuario, nunca una propia). Cada asesor ve solo las suyas.
 *   · Novedades SEP: archivar es al instante (la app de los participantes
 *     la esconde en vivo) y «Publicar», «Guardar borrador» y «Guardar las
 *     reglas» se encienden solo cuando hay algo que guardar.
 *   Archivos: js/ayuda.js, css/ayuda.css, img/ayuda.svg (nuevos),
 *   js/novedades.js, app.js, index.html, version.js, sw.js (caché v87).
 *
 * FASE 7 · H6 — NOVEDADES SEP Y REGLAS DE AVISOS (08/12/2026 · 3). Pliego, 7.1 y 7.2.
 *   · Inicio → «Novedades SEP» (solo Superusuario y Desarrollador): publicar
 *     a todos los activos o por segmento (temporada, etapa, plan, sponsor
 *     seleccionado, sponsor confirmado, asesor de Procesos), con el conteo
 *     en vivo de cada pastilla, vista previa del aviso, PDF opcional y
 *     «novedad crítica» (también por correo, en cola). Historial con
 *     destinatarios y leídas; archivar la saca de la app de todos.
 *   · Pestaña «Reglas de avisos»: los 9 recordatorios por hito (prendido,
 *     frecuencia, correo) y los avisos por evento (entrevista, cita
 *     consular, documento, cambio de oferta, pago verificado).
 *   Archivos: js/novedades.js, css/novedades.css, img/novedades.svg
 *   (nuevos), app.js, index.html, version.js, sw.js (caché v86).
 *
 * FASE 7 · H5 — PLANES, CONTADOR Y SERVICIOS (08/12/2026 · 2). Pliego, 2 y 8.9.
 *   · Contador: plan deseado (Sin definir, Essential, Premium, Diamond,
 *     Financiado) con su color y el ícono solo al cumplir; add-ons con
 *     precio; plan pagado oficial en el Bloque 3 (si cambia, solo los
 *     servicios afectados pasan a revisión); SEVIS incluido en Premium y
 *     Diamond (USD 39 una sola vez si es individual); Bloque 5 solo para
 *     add-ons contratados y pruebas de inglés, con «pagado al 100 %»;
 *     Concepto de promo del catálogo y promociones vigentes a la firma;
 *     ventas de Comercial «Pendiente de registrar» y la solicitud de plan
 *     que hace el participante desde la app.
 *   · Procesos → Servicios y Beneficios: una fila por prestación, pago,
 *     cinco estados, «Requiere atención» por hito, «Pendiente de
 *     revisión», elegibilidad del Reembolso Flexible e historial.
 *   · Comercial → Upgrades y Add-ons: oportunidades con seis estados y
 *     métricas propias, sin montos.
 *   · Promociones: catálogo único con vigencia y PDF obligatorio; reemplaza
 *     el de Configuración (lo de antes queda como historial).
 *   Archivos: js/planes.js, js/servicios.js, js/upgrades.js,
 *   js/promociones.js, css/planes.css, img/servicios.svg,
 *   img/promociones.svg (nuevos), js/contador.js, app.js, index.html,
 *   version.js, sw.js (caché v85).
 *
 * FASE 7 · H4 — REGISTRO POR QR (08/12/2026 · 1). Pliego, 1.2 y 1.3.
 *   · Comercial: botón «QR de registro» en la cabecera. QR oficial de SEP
 *     (abre el registro de SEP-STUDENTS) y, si se escribe una campaña,
 *     el QR de esa feria o sede; se descarga en PNG para imprimir.
 *   · Las tarjetas de los que se registran por la app muestran de dónde
 *     llegaron y el resultado del filtro inicial; Ver trae captación,
 *     rango de edad, si estudia y el filtro.
 *   Archivos: js/registro-qr.js y css/registro-qr.css (nuevos), app.js,
 *   index.html, version.js, sw.js (caché v84).
 *
 * FASE 7 · H3 — OPERACIÓN A (07/12/2026 · 3). Pliego, sección 8.
 *   · Sponsor SELECCIONADO (oferta elegida sin contratar) y DEFINITIVO
 *     (contratado), cada uno con su etiqueta; la ficha del Contador trae
 *     la historia del sponsor. Filtros «Sponsor» y «Sponsor confirmado»
 *     en Contador, Seguimiento y Estadísticas.
 *   · La cita de visa sin contratación ya no mueve la fase: queda el hito
 *     y la marca «VISA» junto al estado (backend, Estados.gs).
 *   · Todos los filtros de Contador, Participantes, Visas, Seguimiento y
 *     Estadísticas admiten varios valores (O dentro, Y entre filtros);
 *     el Excel lleva lo filtrado (pieza única js/multi.js).
 *   · Contador: indicadores por HITO que filtran (Pendiente pago final,
 *     Oferta elegida, Contratados, Visa agendada); Pendiente pago final
 *     ordena por fecha de contratación. Filtros nuevos: plan del
 *     programa, oferta elegida, visa agendada. Botón Notas en cada
 *     tarjeta y en la ficha (notas propias, con usuario y fecha).
 *   · Visas: Contratados por hito e indicadores Entrevista consular,
 *     Visa negada y Proceso administrativo. Estadísticas: visas por hito.
 *   Archivos: js/multi.js y css/multi.css (nuevos), css/operacion.css
 *   (nuevo), js/contador.js, js/nivel.js, js/visas.js, js/seguimiento.js,
 *   js/estadisticas.js, js/capa-11-insights.js, js/exportar.js, app.js,
 *   index.html, version.js, sw.js (caché v83).
 *
 * FASE 7 · H2 — MIS BOTS (07/12/2026 · 2).
 *   · Mensaje de prueba en cada bot (Comercial y Procesos), como Mi bot de
 *     ADMIN-FLANDES: un WhatsApp real y corto para comprobar que envía.
 *   Archivos: js/mis-bots.js, version.js, sw.js (caché v82).
 *
 * FASE 7 · H2 — MIS BOTS (07/12/2026 · 1).
 *   · Mis Bots en una sola pantalla para las dos conexiones (Comercial y
 *     Procesos): se abre al instante con lo último y refresca de fondo en
 *     UN viaje (botsVista: estado y lista negra de las dos + bitácora).
 *     Cada botón es una escritura con rid que devuelve la conexión al día.
 *   · Nuevo «Limpiar sesión QR»: borra la sesión guardada y arranca el bot
 *     con un QR nuevo (cuando el QR se queda «iniciando»). El QR ya no
 *     espera 7 s fijos en el servidor: la vista consulta el estado de
 *     fondo (cada 4 s, máx. 2 min) y lo trae cuando está listo.
 *   · Lista negra visible con búsqueda y Desbloquear; bitácora de quién
 *     hizo qué. Se conserva todo lo de antes (QR, reiniciar, silenciar,
 *     eliminar sesión con ELIMINAR, bloquear, desbloquear, limpiar
 *     conversación).
 *   · Procesos: botón CRM igual al de Comercial; su enlace
 *     (CRM_CHAT_URL_PROCESOS) lo pone el desarrollador en Avanzado.
 *   Archivos: js/mis-bots.js (nuevo), css/mis-bots.css (nuevo), app.js,
 *   index.html, version.js, sw.js (caché v81).
 *
 * AJUSTES DE JAVIER (03/12/2026 · 1).
 *   · Estadísticas → Placement / Procesos: sale «Placement pendiente» (era
 *     el mismo dato que «a) Formulario aprobado»). Nueva «Oferta elegida» =
 *     oferta pagada − los que no han elegido, con su desglose: c) esperando
 *     la entrevista, d) contratados, e) en otra etapa sin entrevista
 *     aprobada, f) retirados con oferta pagada (la suma cuadra).
 *   · Ofertas de empleo → Aplicar un participante: también salen los de
 *     las subagencias (Superusuario y Desarrollador) con el aviso en rojo
 *     «Participante de la agencia X».
 *   Archivos: js/estadisticas.js, js/ofertas.js, css/ofertas.css,
 *   version.js, sw.js (caché v80).
 *
 * CONFIRMACIONES DE JAVIER (18/11/2026 · 1).
 *   · Contador: pastilla de contratación por HITO cumplido (incluye a quien
 *     ya va en Visas); tarjeta con «✅ Contratado · 🤝 sponsor definitivo» y
 *     la fecha de inscripción.
 *   · Visas: dos filtros separados — Documentos de Sponsor y Documentación
 *     consular (las 7 casillas).
 *   · Estadísticas y Seguimiento: «New y Repitente» incluye a quien no
 *     tiene Proceso diligenciado; los Aplazados quedan aparte.
 *   Archivos: js/contador.js, js/capa-11-insights.js, js/visas.js,
 *   js/estadisticas.js, js/seguimiento.js, css/procesos.css, version.js,
 *   sw.js (caché v79).
 *
 * AJUSTES OPERATIVOS DE JAVIER · ENTREGA 4 (17/11/2026 · 4) — SEGUIMIENTO Y ESTADÍSTICAS.
 *   · Seguimiento: rango de fecha real de inscripción (Desde/Hasta, incluye
 *     ambas) y «Exportar datos» (.xlsx, solo Superusuario y Desarrollador)
 *     con lo filtrado: datos, estado, acción futura y los 27 hitos.
 *   · Estadísticas: filtros Asesor de Procesos (con «Sin asesor»), Proceso
 *     (Aplazado, New, Repitente, New y Repitente) y rango de inscripción,
 *     combinables; tarjetas nuevas «Pagaron la oferta y no han elegido»
 *     (a: formulario aprobado / b: por completar o aprobar) e «Inscritos
 *     activos sin pago de oferta».
 *   Archivos: js/seguimiento.js, js/estadisticas.js, css/seguimiento.css,
 *   version.js, sw.js (caché v78).
 *
 * AJUSTES OPERATIVOS DE JAVIER · ENTREGA 3 (17/11/2026 · 3) — RECURSOS.
 *   · Procesos → Recursos: cargar un PDF por recurso (máx. 10 MB), verlo,
 *     descargarlo, reemplazarlo y quitarlo, con los mismos permisos de
 *     los videos. Los participantes lo ven y lo descargan en su portal.
 *   · (Backend) Formulario: «Professional Headshot», instrucción del video
 *     con ejemplo y año académico de los certificados.
 *   Archivos: js/recursos.js, css/recursos.css, version.js, sw.js (caché v77).
 *
 * AJUSTES OPERATIVOS DE JAVIER · ENTREGA 2 (17/11/2026 · 2) — VISAS.
 *   · Filtros combinables: Resultado consular, DS-2019 (Sin solicitar /
 *     Solicitado / Recibido), Documentos completos (documentación
 *     consular), Carpeta, Pre-Arrival y Vuelo; rango de fecha de cita CAS
 *     o consular (Desde/Hasta, incluye ambas); Ordenar por fecha CAS o
 *     consular (próxima o lejana primero); «Limpiar filtros».
 *   · «Descargar Excel» (.xlsx) de lo que está en pantalla, solo
 *     Superusuario y Desarrollador (pieza nueva js/excel-lista.js).
 *   Archivos: js/visas.js, js/excel-lista.js (nuevo), css/visas.css,
 *   index.html, version.js, sw.js (caché v76).
 *
 * AJUSTES OPERATIVOS DE JAVIER · ENTREGA 1 (17/11/2026 · 1).
 *   · Participantes: pastilla «Etapa de la oferta» (Pendiente aplicación /
 *     Contratado); botón «📤 Aplicada al sponsor» en la tarjeta de quien ya
 *     eligió oferta y no está aplicado (la misma acción de Ofertas de
 *     empleo; sale sola del filtro y queda igual en Ofertas); lugar de
 *     trabajo (ciudad, estado) y posición de la oferta elegida.
 *   · Contador: pastilla «Asesor de Procesos» (con «Sin asesor»),
 *     combinable con asesor, etapa y plan.
 *   · Seguimiento y Estadísticas: el sponsor es el DEFINITIVO (con la
 *     contratación); una oferta elegida sin contratar ya no lo pone.
 *   Archivos: js/nivel.js, js/contador.js, js/capa-11-insights.js,
 *   css/procesos.css, version.js, sw.js (caché v75).
 *
 * AJUSTE 22/10/2026 · 2 (Javier) — Panel de Visas, bloque Sistema de Visa:
 *   correo del Sistema de Visa visible y editable (lo registra el
 *   participante en su portal junto con la clave, que sigue oculta).
 *   Archivos: js/visas.js, css/visas.css, version.js, sw.js (caché v74).
 *
 * FASE 6.11 · AJUSTES FINALES DE JAVIER A SUBAGENCIAS (19/10/2026 · 2).
 *   · Formulario de la agencia: ve todas las respuestas, edita cualquier
 *     bloque y lo reabre para que el participante lo corrija (sin
 *     mensajes; lo ve en su portal). Reabrir o reversar un aprobado solo
 *     sin oferta elegida; con oferta, solo lectura con el motivo.
 *   · Primera verificación académica: se abre con el formulario aprobado
 *     (como en SEP). La agencia edita Academic Information y Academic
 *     Verification, escribe sus hallazgos y la manda con "Enviar a SEP".
 *   · Mínimo de viajeros por agencia en Valores (vacío = el general).
 *   · Eliminar participante (Superusuario): arriba del detalle y en cada
 *     tarjeta de Subagencias → Participantes.
 *   Archivos: js/agencias.js, js/nivel-perfil.js, css/agencias.css,
 *   version.js, sw.js (caché v71).
 *
 * FASE 6.10 · 2 FALLAS QUE REPORTÓ JAVIER (19/10/2026 · 1).
 *   · Participantes: "Ver más" se deshacía con cada aviso EN VIVO (la lista
 *     volvía a 24/48). Ahora un repintado conserva lo ya abierto y el
 *     refresco que trae lo mismo no repinta (vale para todas las listas
 *     por tandas).
 *   · Subagencias → detalle → Formulario: botón Ver formulario (solo
 *     lectura, archivos en el visor privado, Ver clave auditada).
 *   · Formulario: Ver clave ya no cierra el bloque donde aparece.
 *   Archivos: app.js, js/nivel.js, js/nivel-perfil.js, js/agencias.js,
 *   css/agencias.css, version.js, sw.js (caché v70).
 *
 * FASE 6.10 · AJUSTES DE JAVIER A SUBAGENCIAS (17/10/2026 · 1).
 *   · Filtro "Falta" (agencia y Superusuario) con Invitación para la prueba.
 *   · Botón Actualizar en Subagencias, Mi agencia y Mis participantes.
 *   · Documentos, hoja de vida, vuelo y comprobantes de la agencia: se ven y
 *     se descargan dentro de la app (privados, los entrega el servidor).
 *   · Oferta → Participantes: los de subagencias (solo consulta) y, para los
 *     de SEP, asesor de Procesos, celular, Ver formulario y Descargar HV.
 *   · Verificación académica: la agencia corrige URL, usuario y clave.
 *   · Eliminar participante de subagencia (solo Superusuario, con motivo).
 *   · Arreglos encontrados: en el teléfono el botón del tema tapaba el último
 *     icono de la cabecera (Actualizar) y en Oferta → Participantes las
 *     insignias de estado se amontonaban en la esquina del modal.
 *   Archivos: js/archivo-visor.js (nuevo), js/agencias.js, js/nivel-docs.js,
 *   js/ofertas.js, css/agencias.css, css/ofertas.css, css/ancho.css,
 *   index.html, version.js, sw.js (caché v69).
 * ------------------------------------------------------------
 * FASE 6.9 · RENDIMIENTO DE LAS ESCRITURAS DE VIAJE (16/10/2026 · 8).
 *   · Verificación, DS-2019, visa, retiro y vuelo de subagencias piden al
 *     servidor la respuesta liviana (vl=1): el detalle conserva los bloques
 *     del formulario que ya tiene (esas acciones no los cambian).
 *   Archivos: js/agencias.js, version.js, sw.js (caché v68).
 * ------------------------------------------------------------
 * FASE 6.8 · CIERRE DE LA FASE 6 DE SUBAGENCIAS (16/10/2026 · 7).
 *   · Documentos del participante de agencia: privados. El detalle dice con
 *     qué correo se abren (contacto de la agencia) y marca "Permiso de
 *     lectura en camino" mientras la cola lo entrega (máx. 30 min).
 *   · Hoja de vida de agencia: ~4 s (antes 13–15 s), mismo diseño.
 *   Archivos: js/nivel-docs.js, js/agencias.js, version.js, sw.js (caché v67).
 * ------------------------------------------------------------
 * FASE 6.7 · CUENTA DE COBRO SEP–SUBAGENCIA Y CIERRE DE TEMPORADA (16/10/2026 · 6).
 *   · Subagencias → pestaña Cuentas (Superusuario y Contador): saldos COP y
 *     USD de cada agencia en la temporada, sin conversión. Cuenta de cada
 *     agencia: cobros (inscripción, Aplicada al Sponsor, DS-2019, volumen),
 *     pagos y abonos con comprobante, saldo pendiente o a favor;
 *     registrar, corregir y anular pagos con motivo e historial.
 *   · Cierre de la temporada (Superusuario): lo que impide cerrar, cargo
 *     por volumen si queda por debajo del mínimo, reabrir con motivo.
 *     Cerrada = solo lectura para la agencia; los pagos siguen.
 *   · Valores con moneda por concepto (inscripción COP, el resto USD).
 *   · La agencia ve su cuenta en Mi agencia (solo lectura).
 *   Archivos: js/agencias.js, css/agencias.css, index.html, app.js, version.js, sw.js (caché v66).
 * ------------------------------------------------------------
 * FASE 6.6 · VERIFICACIÓN, DS-2019, VISA, VUELO Y RETIRO DE LA SUBAGENCIA (16/10/2026 · 5).
 *   · Mis participantes → Detalle: verificación académica en dos niveles
 *     (la agencia la envía con sus notas; SEP la aprueba o la devuelve con
 *     motivo), DS-2019 confirmado (solo SEP, cobro único), panel simple de
 *     visa (inicio del DS-2019, huellas, cita consular y resultado), vuelo
 *     (aprobar / rechazar) y Retirado / Reintegrar.
 *   · La tarjeta de la lista dice la etapa (verificación, DS-2019, visa,
 *     vuelo, viajero o Retirado).
 *   Archivos: js/agencias.js, css/agencias.css, version.js, sw.js (caché v65).
 * ------------------------------------------------------------
 * FASE 6.5 · HOJA DE VIDA, DOCUMENTOS Y OFERTAS DE LA SUBAGENCIA (16/10/2026 · 4).
 *   · Mis participantes → Detalle: hoja de vida (se genera de fondo al
 *     aprobar el formulario, con el nombre de la agencia y "Generated by
 *     SEP Group"), documentos de la sección 10 (siempre abiertos; la
 *     agencia carga, aprueba y rechaza; solo SEP reabre un aprobado) y la
 *     oferta: Aplicada al Sponsor (cobro único), entrevista y Contratado /
 *     Rechazado. El Superusuario además regenera la HV, corrige Aplicada
 *     al Sponsor y libera la oferta, siempre con motivo.
 *   · La tarjeta de la lista dice cómo va la oferta.
 *   Archivos: js/agencias.js, js/nivel-docs.js, version.js, sw.js (caché v64).
 * ------------------------------------------------------------
 * FASE 6.4 · PRUEBA DE INGLÉS Y FORMULARIO DE LA SUBAGENCIA (16/10/2026 · 3).
 *   · Mis participantes: cada tarjeta dice cómo va la prueba (sin
 *     invitar / invitado / nota) y el formulario (en curso / por aprobar
 *     / aprobado). "Prueba y formulario" abre el detalle: la cabecera al
 *     instante y lo demás de fondo en un viaje.
 *   · La agencia marca la invitación (la prueba le aparece al
 *     participante en su portal) y aprueba el formulario terminado. El
 *     Superusuario registra o actualiza la nota y es el único que
 *     reversa una aprobación (con motivo). Todo queda en el historial.
 *   Archivos: js/agencias.js, css/agencias.css, version.js, sw.js
 *   (caché v63).
 * ------------------------------------------------------------
 * FASE 6.3 · REGISTRO DEL PARTICIPANTE DE SUBAGENCIA (16/10/2026 · 2).
 *   · Agencia: "Mis participantes" activo. Registro corto en 2 pasos
 *     (celular + cédula; luego nombres, apellidos, correo, teléfono y
 *     usuario de WhatsApp), con Summer Work and Travel de la temporada
 *     activa ya puesto. Si el número existe solo sale "Este número ya
 *     está registrado; comunícate con SEP"; si es un lead de SEP que
 *     nunca se inscribió, la agencia puede pedir el traspaso. Lista de
 *     carga única con la clave de acceso para copiar y las solicitudes.
 *   · Subagencias (Superusuario): pestaña Participantes con los de todas
 *     las agencias y aprobar/rechazar traspasos.
 *   · Comercial: un WhatsApp de una subagencia avisa sin mostrar datos.
 *   Archivos: app.js, index.html, js/agencias.js, css/agencias.css,
 *   version.js, sw.js (caché v62).
 * ------------------------------------------------------------
 * FASE 6.2 · BASE DE SUBAGENCIAS Y LOGIN SEGURO (16/10/2026 · 1).
 *   · Inicio: cuadro "Subagencias" (Superusuario: todo; Contador:
 *     agencias, valores y cuenta). PROCESOS y Comercial no lo ven.
 *   · Vista Subagencias: crear/editar agencia (nombre, logo, contacto,
 *     estado), cuenta de acceso (usuario, contraseña, cerrar sesiones,
 *     activar/desactivar), valores por agencia + temporada, mínimo de
 *     viajeros y sponsors visibles por temporada, y auditoría.
 *   · Login: pestaña "Agencia" (usuario + contraseña, marca SEP). La
 *     agencia entra con SU logo y un inicio reducido (Mis participantes
 *     llega en la 6.3; Mi agencia). Login e inicio en un solo viaje.
 *   · Toda petición lleva el token de la sesión (tk); si el servidor
 *     dice que venció, la app vuelve al login una sola vez.
 *   Archivos: app.js, index.html, js/agencias.js, css/agencias.css,
 *   img/agencias.svg, version.js, sw.js (caché v61).
 * ------------------------------------------------------------
 * FASE 6.1 · AJUSTES DEL CONTADOR (15/10/2026 · 1).
 *   · Reenviar contrato (bloque Procesos): solo Inscrito + acción
 *     futura "Firmar contrato" y sin contrato firmado; reenvía el
 *     mismo mensaje de la inscripción, sin cambiar estado ni contrato.
 *   · Bloque 4 = SEVIS: sin recargo y la carga se llama "Comprobante
 *     SEVIS". Recargo por incumplimientos (USD) propio en Pago de
 *     oferta y en Pago total. Bloque 5 · Pagos adicionales (concepto,
 *     COP o USD, comprobante), uno a uno, con desglose. Ni recargos ni
 *     Bloque 5 suman al gran total ni a Estadísticas; los Insights ya
 *     no suman el recargo (USD) con los pesos.
 *   Archivos: js/contador.js, js/capa-11-insights.js, styles.css,
 *   css/tema-oscuro.css, version.js, sw.js (caché v60).
 * ------------------------------------------------------------
 * ACCIÓN DEL APROBADO CON CONDICIÓN (13/10/2026 · 1).
 *   · Ajuste de Javier: quien quedó Aprobado con condición (4.5–5.4) y
 *     no tiene el curso de inglés ya no ve "Pagar la oferta de empleo"
 *     como acción futura: ve "Aprobar el curso de inglés o repetir la
 *     prueba" (accionCurso del catálogo + estCur en la fila, Estados.gs).
 *     Tarjetas de estado (Contador, Participantes, Verificación, Visas)
 *     y Seguimiento (tarjeta, pastilla y filtro).
 *   Archivos: app.js, js/seguimiento.js, version.js, sw.js (caché v59).
 * ------------------------------------------------------------
 * UNA SOLA RUEDA EN TODA LA APP (10/10/2026 · 3).
 *   · Las tres ruedas viejas (IOSP de la agenda en app.js, CPICK del
 *     Contador y la de Ofertas) pasan a la pieza única js/rueda.js, que
 *     suma RUEDA.abrir con fecha mínima/máxima, rango de años, columna
 *     de año opcional y hora en bloques (desde/hasta/paso). Reglas
 *     intactas: agenda sin días pasados y en bloques de 30 min de
 *     6:00 a. m. a 8:00 p. m.; fechas máximas desde hoy con el año
 *     siguiente; nacimiento con años por edad (17–28 del catálogo);
 *     inscripción y pago de oferta con 3 años atrás; ofertas, año actual
 *     y 2 más. El valor que viaja no cambia. Se borra el HTML de
 *     #ios-picker y #conta-picker y su código. Además lee bien las
 *     fechas que la hoja guarda como dd/mm/aaaa o 'aaaa-mm-dd 9:00:00'.
 *   Archivos: index.html, app.js, js/rueda.js, js/contador.js,
 *   js/ofertas.js, css/tema-oscuro.css, version.js, sw.js (caché v58).
 * ------------------------------------------------------------
 * RUEDAS iOS EN VEZ DE FECHAS DEL NAVEGADOR (10/10/2026 · 2).
 *   · Pieza única js/rueda.js + css/rueda.css: fecha, hora o fecha y
 *     hora (12 h, a. m./p. m.), con "Quitar" donde el campo puede
 *     quedar vacío. Reemplaza los 11 campos nativos que quedaban:
 *     Visas (Start Date, CAS, Consulado), Exportar (Desde, Hasta) y
 *     Configuración (6 horas: acceso Comercial, silencio del bot y
 *     envío de recordatorios). El valor que viaja no cambia.
 *   Archivos: index.html, app.js, js/rueda.js (nuevo), css/rueda.css
 *   (nuevo), js/visas.js, js/exportar.js, version.js, sw.js (caché v57).
 * ------------------------------------------------------------
 * ANCHO DE PANTALLA Y AVIÓN DE ESCRITURA (10/10/2026).
 *   · Monitores grandes: las rejillas suman columnas del mismo tamaño de
 *     tarjeta del portátil (3 a 1600 px, 4 a 2080 px, 5 a 2540 px; las
 *     tarjetas anchas de Seguimiento y Visas, 3 a 1880 y 4 a 2500). La
 *     cabecera, KPIs, pastillas y buscadores van al mismo ancho. Portátil
 *     igual que antes; teléfono, 1 columna. Modales anchos más grandes en
 *     monitor y sin desbordarse en el teléfono.
 *   · Avión de escritura (pieza única con SEP-AGENDA, efecto de
 *     CONTRATISTA-FLANDES): toda escritura lo abre desde apiPost; se van el
 *     girador global y los Swal.showLoading. Las lecturas, solo esqueleto.
 *     Escudo, rid y mensajes de éxito/error se conservan.
 *   Archivos: index.html, app.js, js/avion.js (nuevo), css/avion.css
 *   (nuevo), css/ancho.css (nuevo), js/contador.js, js/nivel.js,
 *   js/nivel-docs.js, js/ofertas.js, js/recursos.js, js/verif.js,
 *   js/visas.js, version.js, sw.js (caché v56).
 * ------------------------------------------------------------
 * AJUSTES FASE 5 · ELIMINAR CON PURGA COMPLETA (09/10/2026 noche).
 *   · Eliminar desde Comercial o Contador también borra el expediente de
 *     las fases 4 y 5: documentos (y sus archivos), ofertas (el cupo
 *     vuelve a la oferta), visa, verificación académica y recordatorios.
 *   Archivos: app.js, js/contador.js, version.js, sw.js (caché v55).
 * ------------------------------------------------------------
 * AJUSTES FASE 5 · NOTAS DE JAVIER (09/10/2026).
 *   · Documento rechazado / aprobado y felicitación de visa: el aviso
 *     sale en segundos (llamado de fondo 'avisosAhora' tras guardar),
 *     no a los 30 min del reloj.
 *   · Procesos: el panel "Nivel de Inglés" ahora se llama Participantes
 *     ("Perfilamiento y gestión documental de participantes").
 *   · Comercial: fecha de la última nota en la esquina de la tarjeta
 *     (mismo viaje de la lista; se actualiza al enviar una nota).
 *   · Procesos → Recursos: crear, editar, ocultar y eliminar recursos
 *     (título, descripción y video de YouTube) para el portal.
 *   Archivos: app.js, styles.css, index.html, js/nivel.js,
 *   js/capa-11-insights.js, js/capa-5-esqueletos.js, js/recursos.js,
 *   css/recursos.css, img/recursos.svg, version.js, sw.js (caché v54).
 * ------------------------------------------------------------
 * FASE 5.5 · ENTREGA D (09/10/2026) — AUDITORÍA DE ESQUELETOS Y FILTROS.
 *   · Toda lectura con la silueta de lo que llega, dentro de la rejilla
 *     real (2 columnas en Comercial/Contador/Nivel, 3 en Ofertas, KPIs y
 *     pastillas incluidos); detalle de lead y de oferta se abren al
 *     instante con la cabecera; chat, bot y búsquedas sin "Cargando…".
 *   · Pastillas con texto completo (nombre del asesor entero, opciones en
 *     2 líneas) y conteos que incluyen el buscador = lo que se ve;
 *     conteo nuevo en Seguimiento y Estadísticas.
 *   · Corte al salir (AbortController) en Comercial, detalle, Dashboard,
 *     Contador, Nivel, Ofertas, Configuración de ofertas, Usuarios y
 *     Configuración. Tarjetas por tandas de 24 en Comercial, Contador,
 *     Nivel y Verificación (Comercial pasó de 3 s a 0,3 s al abrir).
 *   · Teléfono: el año de la cabecera ya no sale cortado ("📅 202");
 *     el calendario pasa a ícono de fondo en PC.
 *   Archivos: app.js, styles.css, js/contador.js, js/nivel.js,
 *   js/ofertas.js, js/verif.js, js/visas.js, js/seguimiento.js,
 *   js/estadisticas.js, js/temporada.js, css/temporada.css,
 *   js/capa-5-esqueletos.js, css/capa-5-esqueletos.css, version.js,
 *   sw.js (caché v53).
 * ------------------------------------------------------------
 * FASE 5.5 · ENTREGA C (08/10/2026) — DASHBOARD, ESCALA SEA Y VER FORMULARIO
 * EN TARJETAS (cero tablas).
 *   · Dashboard comercial: Rendimiento por asesor y Ventas por programa
 *     en tarjetas (anillo de conversión, leads/asesorías/inscripciones,
 *     ventas y su participación) + tarjeta de total; silueta "minis".
 *   · Configuración › Nivel y SEA: cada nivel es una tarjeta editable con
 *     la regla 0–9 de su tramo; escudo en "Guardar escala".
 *   · Nivel de Inglés › Ver formulario: listas repetibles en tarjetas,
 *     también en edición (➕ / ✕ por registro).
 *   Archivos: app.js, styles.css, js/nivel-perfil.js, css/nivel.css,
 *   css/tema-oscuro.css, js/capa-5-esqueletos.js,
 *   css/capa-5-esqueletos.css, version.js, sw.js (caché v52).
 * ------------------------------------------------------------
 * FASE 5.5 · ENTREGA B (08/10/2026) — VISAS Y VERIFICACIÓN EN TARJETAS.
 *   · Panel de Visas sin tabla: cada participante es una tarjeta con
 *     anillo de pasos, estado, siguiente paso y 14 bloques legibles
 *     (DS-160, Sistema de Visa, Cita, Sponsor, DS-2019, SEVIS, Pago,
 *     Asesoría, Consular, Carpeta, Resultado, Pre-Arrival, Vuelo, Rifa)
 *     con la edición dentro (mismas reglas, escudo, rid y parche), por
 *     tandas de 24. Verificación: listas del detalle en tarjetas.
 *   · Siluetas con la forma de cada tarjeta (visasInit, verifInit,
 *     verifDetalle).
 *   Archivos: js/visas.js, css/visas.css, js/verif.js, css/verif.css,
 *   index.html, js/capa-5-esqueletos.js, css/capa-5-esqueletos.css,
 *   version.js, sw.js (caché v51).
 * ------------------------------------------------------------
 * FASE 5.5 · ENTREGA A (08/10/2026) — VISTAS UNIFICADAS EN TARJETAS.
 *   · Seguimiento sin tablas: cada participante es una tarjeta (franja
 *     del estado, anillo de avance, acción futura, chips y la ruta de 8
 *     bloques con sus 27 hitos legibles sin abrir el detalle), por tandas
 *     de 24 al hacer scroll. Sincronización, fuentes y desfases también
 *     en tarjetas. Silueta con la forma de la tarjeta (capa 5).
 *   · Pastillas de filtro con el texto completo en toda la app (parten
 *     en dos líneas si no caben; nunca puntos suspensivos).
 *   Archivos: js/seguimiento.js, css/seguimiento.css, index.html,
 *   js/capa-5-esqueletos.js, css/capa-5-esqueletos.css, styles.css,
 *   version.js, sw.js (caché v50).
 * ------------------------------------------------------------
 * FASE 5.4 · ENTREGA C (08/10/2026) — ESTADÍSTICAS.
 *   · Módulo principal "Estadísticas" (todos los roles) sobre la MISMA
 *     carga de Seguimiento: Reclutamiento, Pagos, Placement/Procesos,
 *     Visas y Especiales; filtros Programa, Año, Asesor, Sponsor y Mes
 *     de inscripción; cada indicador abre Seguimiento con esa lista.
 *     Valores COP/USD (nunca sumados) solo Contador/Superadmin/Dev.
 *   Archivos: js/estadisticas.js, css/estadisticas.css, js/seguimiento.js,
 *   index.html, app.js, js/capa-5-esqueletos.js, version.js, sw.js (caché v49).
 * ------------------------------------------------------------
 * FASE 5.4 · ENTREGA B (08/10/2026) — HISTORIAL Y SINCRONIZACIÓN.
 *   · Detalle de Seguimiento con pestañas: Historial (línea de tiempo
 *     armada con las fechas de cada módulo, llega de fondo), Hitos y
 *     Sincronización (cada dato con su fuente y sus alertas).
 *   · Botón "Sincronización" en la cabecera: de dónde sale cada dato y
 *     verificador de desfases (solo lectura, dice dónde se corrige).
 *   Archivos: js/seguimiento.js, css/seguimiento.css, index.html,
 *   version.js, sw.js (caché v48).
 * ------------------------------------------------------------
 * FASE 5.4 · ENTREGA A (08/10/2026) — SEGUIMIENTO.
 *   · Módulo principal "Seguimiento" en el inicio, para todos los roles:
 *     estado, acción futura y 27 hitos en 8 bloques (solo consulta),
 *     10 filtros locales + año, búsqueda y detalle del participante.
 *   Archivos: js/seguimiento.js, css/seguimiento.css, img/seguimiento.webp,
 *   index.html, app.js, js/capa-5-esqueletos.js, version.js, sw.js (caché v47).
 * ------------------------------------------------------------
 * FASE 5.3 · ENTREGA C (08/10/2026) — RECORDATORIOS POR CORREO.
 *   · Configuración → General: tarjeta "Recordatorios al participante"
 *     (encendidos/apagados, número de Procesos y franja de envío).
 *   · Los 9 recordatorios viven en el backend (Recordatorios.gs) y sus
 *     textos en Configuración → Plantillas (claves REC_…).
 *   Archivos: app.js, version.js, sw.js (caché v46).
 * ------------------------------------------------------------
 * FASE 5.3 · ENTREGA B (08/10/2026) — PRE-ARRIVAL, VUELO Y RIFA.
 *   · Panel de Visas: Pre-Arrival solo con la visa aprobada; grupo
 *     Vuelo con el itinerario (📁 Revisar abre Ver | Aprobar | Rechazar
 *     en el mismo modal de documentos, y la fila se actualiza sola) y
 *     Rifa 72 h (Sí/No, fecha de la primera carga y horas).
 *   · Indicadores nuevos: Pre-Arrival pendiente, Vuelo por revisar,
 *     Elegibles rifa 72 h y Programa completado (estado 18).
 *   · Documentos del participante: el itinerario admite imagen JPG/PNG.
 *   Archivos: js/visas.js, css/visas.css, js/nivel-docs.js,
 *   css/procesos.css, version.js, sw.js (caché v45).
 * ------------------------------------------------------------
 * FASE 5.3 · ENTREGA A (08/10/2026) — MÓDULO VISA DEL PARTICIPANTE.
 *   · Configuración → Programas: los 6 videos del módulo Visa y el del
 *     Pre-Arrival (solo YouTube, No listado). Guardar con escudo.
 *   · Panel de Visas: debajo de Asesoría Visa, "Portal n/6" = pasos
 *     que el participante ya completó en su módulo Visa.
 *   Archivos: app.js, js/visas.js, css/visas.css, version.js, sw.js (caché v44).
 * ------------------------------------------------------------
 * UNA SOLA RECARGA POR VERSIÓN (08/10/2026).
 *   · El aviso de versión nueva ya no puede recargar la app en bucle
 *     cuando el navegador guarda version.js viejo (app.js, checkVersion).
 *   Archivos: app.js, version.js, sw.js (caché v43).
 * ------------------------------------------------------------
 * FASE 5.2 · ENTREGA C (08/10/2026) — DOCUMENTACIÓN CONSULAR Y RESULTADO.
 *   · Panel de Visas: columna Documentación (lista o qué condición
 *     falta), ☐ Carpeta entregada (solo con la documentación lista) y
 *     Resultado consular (Pendiente, Aprobada, Negada, Proceso
 *     Administrativo, Verificación de redes) con quién y cuándo.
 *   · Indicadores Doc. consular lista, En Embajada y Visa aprobada.
 *   · Estados 8 a 14 del participante encendidos desde el backend.
 *   Archivos: js/visas.js, css/visas.css, version.js, sw.js (caché v42).
 * ------------------------------------------------------------
 * FASE 5.2 · ENTREGA B (08/10/2026) — PANEL DE VISAS.
 *   · Procesos → Visas: tabla tipo Excel con edición en la fila
 *     (DS-160 interno, Sistema de Visa + clave oculta, Pago de Visa,
 *     Cita + Start Date + CAS + Consulado, números DS-160 Real y SEVIS,
 *     Docs Sponsor, DS-2019 solicitado, Asesoría y Pre-Arrival). Las
 *     casillas de documentos (DS-160 Real, DS-2019, Pago SEVIS) se leen
 *     de Mis documentos y el pago del programa del Contador.
 *   · Clave del portal académico oculta también en Nivel de Inglés →
 *     Ver formulario (se ve a pedido, con registro).
 *   · Íconos nuevos de Verificación Académica y Visas (WebP).
 *   Archivos: js/visas.js, css/visas.css, img/visas.webp,
 *   img/verificacion.webp (reemplaza verificacion.svg), index.html,
 *   app.js, js/nivel-perfil.js, js/capa-5-esqueletos.js, version.js,
 *   sw.js (caché v41).
 * ------------------------------------------------------------
 * DOCUMENTOS PRIVADOS (07/10/2026).
 *   · Comprobantes, cédulas, contratos, formulario, Mis documentos y
 *     hojas de vida ya no son "cualquiera con el enlace": el equipo
 *     los abre con su cuenta de Google (el correo de Usuarios) y el
 *     participante con el suyo. Los visores lo explican abajo.
 *   Archivos: app.js, index.html, styles.css, js/contador.js,
 *   js/nivel-perfil.js, version.js, sw.js (caché v39).
 * ------------------------------------------------------------
 * RENDIMIENTO (07/10/2026) — LECTURAS, PESO Y MEDICIÓN.
 *   · Las respuestas grandes viajan comprimidas (gzip) y las listas de
 *     Comercial y Contador en columnas: Contador baja de 839 KB a un
 *     listado ligero; la ficha completa llega al abrirla (se pinta
 *     primero lo que ya se sabe de la fila) y los archivos de la
 *     tarjeta se traen al tocarlos.
 *   · Los tiempos de cada pantalla viajan a la hoja MEDICION pegados a
 *     la siguiente lectura (sin viajes extra).
 *   Archivos: app.js, js/contador.js, version.js, sw.js (caché v38).
 *   Apps Script: Lectura.gs (nuevo), Medicion.gs, Código, Contador,
 *   Seguimientos, Bot, Agenda y OfertasProceso.
 * ------------------------------------------------------------
 * FASE 5.2 · ENTREGA A (07/10/2026) — VERIFICACIÓN ACADÉMICA.
 *   · Procesos → Verificación Académica: filtros Pendiente / Pendiente
 *     de consentimiento / Revisado, Asesor, Sponsor y Año; datos del
 *     participante, secciones 6 y 7 del formulario, certificados con
 *     Ver / Aprobar / Rechazar, notas internas y resultado (Aprobado /
 *     Rechazado / Aprobado condicionalmente + consentimiento firmado).
 *   · La clave del portal académico sale oculta: se ve a pedido y queda
 *     registrado quién la vio.
 *   Archivos: index.html, app.js, js/verif.js, css/verif.css,
 *   img/verificacion.svg, js/capa-5-esqueletos.js, sw.js (caché v37).
 *   Apps Script: VerifAcademica.gs (nuevo), Código + MIGRADOR_F52A.
 * ------------------------------------------------------------
 * FASE 5.1 · ENTREGA D (07/10/2026) — MOTOR DE 18 ESTADOS.
 *   · Estado actual + acción futura en las tarjetas de Contador y de
 *     Nivel de Inglés (y en la ficha del Contador). La definición de
 *     los 18 estados viene del servidor (Estados.gs); aquí no se repite.
 *   · Inactivo: lo marcan y reactivan Procesos y Superadmin; vuelve al
 *     punto del proceso en que estaba. No silencia ni libera la oferta.
 *   Archivos: app.js, js/contador.js, js/nivel.js, styles.css,
 *   css/tema-oscuro.css, sw.js (caché v36). Apps Script: Estados.gs
 *   (nuevo), Contador, NivelVista, Retirados, Código + MIGRADOR_F51D.
 * ------------------------------------------------------------
 * FASE 5.1 · ENTREGA B (07/10/2026) — COMERCIAL Y CONTADOR.
 *   · Candado del estado INSCRITO también en el servidor; Superadmin
 *     y Desarrollador sí lo cambian.
 *   · Dashboard → Resultados: la fecha de inscripción es la que
 *     registró el Contador.
 *   · Proceso (Nuevo / Aplazado / Repitente / Retirado) en las
 *     tarjetas de Contador y de Nivel de Inglés.
 *   · Contador: "Valor programa completo" COP y USD, GRAN TOTAL
 *     (oferta + programa) calculado en pantalla, y casilla "Pago
 *     validado en banco" por comprobante (inscripción, oferta, pago
 *     total y cada adicional) con punto verde en la tarjeta.
 *   · Guardar del Contador con escudo desde el primer toque.
 *   Archivos: app.js, js/contador.js, js/nivel.js, styles.css,
 *   css/tema-oscuro.css, sw.js (caché v34). Apps Script: Comercial,
 *   Contador, Dashboard, NivelVista, Temporadas + MIGRADOR_F51B.
 * ------------------------------------------------------------
 * FASE 5.1 · ENTREGA A (07/10/2026) — TEMPORADAS (Programa + Año).
 *   · Selector de año en Comercial, Contador, Nivel de Inglés y Ofertas
 *     (por defecto el año activo; filtro local, sin viajes extra; un
 *     solo año para toda la sesión).
 *   · Configuración → Temporadas (Superadmin): crear, activar, reabrir,
 *     archivar y mover un registro de temporada.
 *   · Registro Comercial: un WhatsApp de una temporada anterior ya no
 *     bloquea (es alguien que vuelve); avisa en qué año participó.
 *   · Contador: año en la ficha, accesos a los expedientes de otros
 *     años de la misma cédula, aviso de Repitente automático y guardado
 *     en un solo viaje (la fila se parcha en memoria).
 *   · Toda escritura lleva rid y un solo reintento seguro ante fallas
 *     de red o el 404 de echo de Google.
 * ------------------------------------------------------------
 * AJUSTE 07/10/2026 (2) — APLICADO AL SPONSOR (pedido de Javier).
 *   · Ofertas de Empleo → Participantes: filtro Todos · Aplicado al
 *     Sponsor · No aplicado al Sponsor, con su conteo, y distintivo en
 *     cada tarjeta (✅ Aplicado al Sponsor / ⏳ Pendiente Sponsor).
 *     Filtro local, sin viajes extra. Canceladas, no aprobadas y
 *     pendientes de confirmación no entran al filtro.
 *   · Tras Aplicada al Sponsor, entrevista o resultado, la tarjeta se
 *     parcha en memoria y el filtro se conserva (antes: dos recargas).
 * ------------------------------------------------------------
 * AJUSTE 07/10/2026 — LIBERAR SELECCIÓN (pedido de Javier).
 *   · Cuando un participante ya eligió oferta, en su portal deja de
 *     ver el catálogo: solo ve la suya. Para que vuelva a escoger,
 *     Procesos usa el botón "🔓 Liberar selección" (antes "Habilitar
 *     selección"), en Ofertas → Participantes y ahora también en la
 *     ficha del participante en Nivel de Inglés. Motivo obligatorio,
 *     el cupo vuelve SIEMPRE a la oferta, queda en el historial y en
 *     Auditoría, y al participante le llega el correo "ya puedes
 *     volver a escoger" (plantilla OFERTA_LIBERADA). No confundir con
 *     "🎟️ Liberar cupo", que es para el NO APROBADO.
 *   · Tras liberar, la pantalla ya no vuelve a pedir la oferta ni sus
 *     participantes: parcha en memoria lo que responde el servidor.
 *   Archivos tocados: js/ofertas.js, sw.js (caché v31) y, en Apps
 *   Script, OfertasEstudiante.gs, OfertasProceso.gs, OfertasPdf.gs,
 *   Seguimientos.gs y Código.gs.
 * ------------------------------------------------------------
 * AJUSTE 03/10/2026 — COMPATIBILIDAD DE FECHAS DE OFERTAS.
 *   · Las fechas del participante son su DISPONIBILIDAD (desde /
 *     hasta), no una fecha que deba caer dentro del rango de la
 *     oferta. Puede aplicar si existe un inicio y una salida
 *     válidos dentro de los rangos permitidos de la oferta.
 *     La regla vive en Apps Script (OfertasEstudiante.gs,
 *     oselFechasOk_); aquí solo cambian las ayudas de los dos
 *     motivos en Configuración de ofertas.
 *   Archivos tocados: js/ofertas.js, sw.js (caché v30) y, en Apps
 *   Script, OfertasEstudiante.gs y Ofertas.gs.
 * ------------------------------------------------------------
 * LOTE 09/09/2026 — DOS AJUSTES.
 *   · Vista Comercial: cuando un registro ya está INSCRITO, el
 *     ESTADO deja de poder editarse. Aplica al modal Editar y al
 *     modal Acción ✈ (si no, el candado se saltaba en dos clics);
 *     los demás campos —programa, promo, agenda, datos— se siguen
 *     editando igual. Al guardar se conserva el estado que ya
 *     tenía, así ningún otro campo puede bajarlo de estado sin que
 *     nadie lo pida. El DESARROLLADOR queda fuera del candado.
 *   · Ofertas de Empleo: botón "🎟️ Liberar cupo" en el panel de
 *     Participantes. Aparece solo cuando la entrevista terminó en
 *     NO APROBADA y ese cupo quedó ocupado porque la oferta tenía
 *     la política "el cupo se pierde". Al liberarlo, la oferta
 *     vuelve a sumar ese cupo entre los disponibles. Va EN
 *     SILENCIO: no se envía WhatsApp ni correo a nadie, y el
 *     participante sigue como No aprobado. Queda escrito en el
 *     historial de la oferta, en el de la aplicación y en
 *     Auditoría. El cupo no se puede devolver dos veces.
 *   Archivos tocados: app.js, js/ofertas.js, sw.js (caché v29) y,
 *   en Apps Script, OfertasProceso.gs y Código.gs.
 * ------------------------------------------------------------
 * CHIP DEL USUARIO — ARREGLO (05/09/2026).
 *   · El destello faltaba justo en la barra de Bienvenida del Inicio:
 *     la foto de esa barra lleva z-index propio y, al pasar a ser un
 *     ítem flexible, se pintaba por encima del brillo. Ya se ve en las
 *     cinco vistas por igual.
 *   Archivo tocado: styles.css.
 * ------------------------------------------------------------
 * CHIP DEL USUARIO EN LAS CABECERAS (05/09/2026).
 *   · La foto del usuario ya no es una imagen quieta: lleva un DESTELLO
 *     en vivo (un brillo que la cruza) en la barra de Bienvenida, en las
 *     tarjetas de Usuarios y en el chip nuevo. Si el sistema del equipo
 *     pide menos movimiento, el destello no se anima.
 *   · Al tocar cualquiera de esas fotos se abre el MISMO visor con zoom
 *     de Nivel de Inglés (rueda, pellizco, arrastre y doble clic).
 *   · En las 11 vistas con cabecera aparece arriba a la derecha el
 *     usuario en sesión: foto, nombre y rol con el color del sistema.
 *     En teléfono queda solo la foto y al tocarla se abre una tarjetita
 *     con el nombre, los roles y el botón para ver la foto en grande.
 *   · En teléfono el título de la cabecera cede el ancho (se recorta con
 *     puntos suspensivos) para que el chip quepa junto a los iconos.
 *   Archivos tocados: index.html, app.js, styles.css, css/tema-oscuro.css,
 *   js/nivel.js, sw.js (caché v28).
 * ------------------------------------------------------------
 * LOTE MIS BOTS · PARTE 2 (05/09/2026) — CADA VISTA MANDA POR SU BOT.
 *   · Los avisos de WhatsApp del Contador, de Nivel de Inglés y de las
 *     Ofertas de empleo ya salen por el NÚMERO DE PROCESOS. Antes solo
 *     lo hacían los de ofertas: todo lo demás salía por el comercial.
 *   · El bot ya no lo decide la vista sino la PLANTILLA: en
 *     Configuración → Plantillas cada una lleva su área (Comercial ·
 *     Procesos · General) y se ve de un vistazo, con pastilla de color,
 *     por cuál bot sale. Se cambia ahí mismo, sin tocar código, y
 *     arriba hay un resumen de cuántas van por cada bot.
 *   · Lo que quede sin clasificar sigue saliendo por el Bot Comercial,
 *     igual que hoy: nada se cae por un dato que falte.
 *   Archivos tocados: index.html, app.js, styles.css, sw.js.
 * ------------------------------------------------------------
 * FASE 4.3 (05/09/2026) — EL RITMO VISUAL DEL PDF DE OFERTAS.
 *   (incluye los dos ajustes finales del 05/09: aire entre el título
 *   y su texto en la caja PROGRAM DATES / JOB CONDITIONS de la página
 *   1, y los datos cortos —MEALS INCLUDED, HOUSING COST…— con el
 *   mismo tamaño y el mismo aire que los demás subtítulos.)
 *   Solo toca el PDF; ni el portal ni la Zona de estudiantes cambian.
 *   · El aire entre título, subtítulo y texto ya no se hace con
 *     renglones en blanco sino con espaciado de párrafo de verdad, con
 *     una sola tabla de medidas para todo el documento: nada queda
 *     pegado en un lado y suelto en otro.
 *   · Los subtítulos resaltan: antes iban en letra MÁS PEQUEÑA que el
 *     cuerpo (por eso no se veían); ahora van más grandes, en negrilla
 *     y del azul de los títulos. El texto general sigue sin negrilla.
 *   · Los Enter y espacios de más que se escriban en los campos se
 *     siguen ignorando a propósito: el espaciado lo pone el sistema,
 *     no hay que empujarlo a mano desde la configuración de la oferta.
 *   · Los saltos de página se calculan midiendo en PUNTOS lo que de
 *     verdad ocupa cada bloque, no contando renglones: la página se
 *     llena y solo se pasa a la siguiente cuando ya no cabe. Se acabó
 *     la media página vacía. Lo único que sigue bajando de página es
 *     un título que quedaría solo al pie.
 *   Archivo tocado: Apps Script OfertasPdf.gs.
 * ------------------------------------------------------------
 * FASE 4.2 (04/09/2026) — AJUSTES DE OFERTAS Y DEL PDF.
 *   · Horas por semana y Temperatura promedio ya se escriben LIBRES:
 *     además de "32" se puede poner "32–40" o "20–28 °C". El sufijo
 *     (hours/week, °C) lo pone el sistema solo si el texto no lo trae
 *     ya, así que nunca queda duplicado.
 *   · Employer description tiene tope de 270 caracteres, con contador
 *     en vivo bajo el campo (gris mientras haya margen, rojo al
 *     pasarse) y el botón Guardar bloqueado hasta recortarlo. Con ese
 *     tope la descripción siempre cabe en la página 1 del PDF.
 *   · PDF de la oferta: aire entre cada subtítulo y su texto; el
 *     sistema ya NO pone viñetas —salen las que escribe SEP y solo
 *     esas—; la etiqueta de los datos cortos ("Meals included",
 *     "Housing cost"…) va en negrilla; el nombre del empleador ya no
 *     se monta sobre las fotos de la cabecera (la caja se recorta y
 *     la letra se encoge hasta que cabe, sin cortar el nombre); y
 *     ENGLISH LEVEL sale en inglés, que era lo único que quedaba en
 *     español dentro del documento.
 *   · Cuando la selección de una oferta con Sponsor INTRAX queda
 *     confirmada, al participante le llega un correo adicional con la
 *     aplicación de INTRAX: obligatoria, se la envían en 2 días
 *     hábiles, tiene 5 días calendario para devolverla y sin ella no
 *     se asegura su cupo. La plantilla se edita en Configuración →
 *     Plantillas (OFERTA_INTRAX) y no se manda dos veces.
 *   Archivos tocados: js/ofertas.js, css/ofertas.css, sw.js.
 * ------------------------------------------------------------
 * FASE 4.1 (04/09/2026) — LOS 6 PUNTOS QUE RESPONDIÓ JAVIER.
 *   · Cuando SEP aplica POR el participante, la oferta ya no queda
 *     aceptada: queda PROPUESTA. El cupo se RESERVA desde la
 *     asignación (nadie más lo ve libre), el participante confirma o
 *     rechaza desde su portal y tiene 7 días para hacerlo. Si no
 *     responde, la propuesta se cae sola, el cupo se libera y queda
 *     escrito en el historial de la oferta. Tres avisos nuevos: al
 *     proponerla, un recordatorio antes de vencer y el de vencida.
 *   · Panel de participantes: se ve cuántos cupos están RESERVADOS
 *     esperando respuesta y cuántos ya consumidos, con la fecha en
 *     que vence cada propuesta.
 *   · Documentos: cada uno tiene su CONDICIÓN DE APERTURA y ya no
 *     hay que habilitarlos todos a mano (pasaporte y police check
 *     desde la inscripción; los certificados de universidad por
 *     fecha; los cuatro de la visa, manuales). La habilitación
 *     manual se conserva como atajo.
 *   · Nivel de Inglés: interruptor "Curso de inglés confirmado" para
 *     quien quedó aceptado con condición. Sin él ve las ofertas pero
 *     no puede seleccionarlas.
 *   · Reactivar a un participante retirado queda SOLO en
 *     Superadministrador: a los demás se les explica a quién
 *     pedírselo, en vez de dejarles un botón que no funciona.
 *   Archivos tocados: js/ofertas.js, js/nivel.js, js/contador.js,
 *   js/nivel-docs.js, css/ofertas.css, css/nivel.css, css/procesos.css,
 *   sw.js.
 * ------------------------------------------------------------
 * LOTE MIS BOTS (04/09/2026) — DOS CONEXIONES DE WHATSAPP.
 *   · La vista "Mi Bot" pasa a llamarse "Mis Bots" (Conexiones
 *     WhatsApp) y al entrar muestra dos botones: Bot Comercial (Área
 *     Comercial) y Bot Procesos (Área de Procesos). Los dos abren la
 *     misma pantalla de siempre —estado, QR, reiniciar, silenciar,
 *     eliminar sesión y acciones por contacto—, cada uno apuntando a
 *     su propia conexión, con el área rotulada arriba.
 *   · Configuración › Avanzado queda en tres bloques: las claves del
 *     Bot Comercial (las de siempre, ahora con el nombre del área),
 *     las del Bot Procesos (vacías hasta que se peguen) y la llave de
 *     la cuenta BB_MANAGER_API, que es única para los dos.
 *   · Las alertas 🔔 por correo dicen CUÁL bot se cayó y, si son los
 *     dos, los nombran a los dos en un solo mensaje. Cada bot lleva su
 *     propio contador de fallos y el de Procesos no se vigila mientras
 *     no tenga claves.
 *   · Vista Ofertas de Empleo: el resumen de arriba también carga con
 *     esqueleto (antes solo lo hacían las tarjetas).
 *   Archivos tocados: index.html, app.js, js/capa-5-esqueletos.js, sw.js.
 * ------------------------------------------------------------
 * FASE 4 · ENTREGA 6 (04/09/2026) — DOCUMENTOS DEL PARTICIPANTE:
 * desde la ficha de Nivel de Inglés, el botón "📁 Documentos" abre los
 * 10 documentos del punto 4.9 con sus 5 estados. Procesos visualiza,
 * descarga, habilita (uno a uno o varios de golpe), aprueba, pide
 * corrección y carga o reemplaza en nombre del participante. Archivos
 * nuevos: js/nivel-docs.js. Tocados: index.html, js/nivel.js,
 * js/nivel-perfil.js (se expone el visor), js/capa-5-esqueletos.js
 * (se mapean las 7 lecturas de Ofertas, que venían sin silueta desde
 * la Entrega 1, y la de Documentos) y css/procesos.css.
 * ------------------------------------------------------------
 * FASE 4 · ENTREGA 5 (03/09/2026) — PARTICIPANTES RETIRADOS Y
 * ASESOR DE PROCESOS.
 *   · RETIRAR ya no es eliminar: la acción "Retirar participante"
 *     pide un motivo obligatorio, guarda quién y cuándo, saca al
 *     participante de la vista principal del Contador y de Procesos
 *     y lo deja en rojo dentro de su propia sección "Retirados". No
 *     se borra nada: formulario, documentos, pagos, oferta e
 *     historial siguen ahí, y en Comercial continúa como INSCRITO.
 *   · Al retirar se le apagan TODAS las comunicaciones automáticas
 *     (WhatsApp y correo, del número comercial y del de Procesos),
 *     sin tener que marcar nada. El silencio manual de siempre sigue
 *     igual.
 *   · Si tenía una oferta activa, se cancela y el cupo se libera, con
 *     su renglón en el historial de la oferta.
 *   · REACTIVAR pide su propio motivo, devuelve al participante a las
 *     listas normales y apaga el silencio. La oferta NO se le
 *     devuelve: vuelve a escoger desde cero.
 *   · ASESOR DE PROCESOS: se pide al confirmar el comprobante de
 *     inscripción y sin él la inscripción no se completa. Un usuario
 *     de Procesos ve SOLO sus participantes (el recorte lo hace el
 *     servidor); Superadmin ve todos y filtra por asesor. La
 *     reasignación es solo de Superadmin y deja escrito asesor
 *     anterior, nuevo, usuario, fecha y hora.
 *   · Tablero de Procesos: cuatro indicadores que también filtran
 *     (Sin oferta · Entrevista pendiente · Entrevista agendada ·
 *     Retirados).
 *   Archivos tocados: index.html, js/contador.js, js/nivel.js,
 *   js/ofertas.js, css/ofertas.css, css/procesos.css (nuevo), sw.js.
 * ------------------------------------------------------------
 * AJUSTES PENDIENTES DE LA ENTREGA 4, ya incluidos aquí:
 *   · Configuración de ofertas: botón "Ir a plantilla", igual al de
 *     Configuración → Programas (se habilita mientras se escribe el
 *     ID, sin tener que guardar primero).
 *   · Vista Ofertas de Empleo: las ocho pastillas de filtro pasan a
 *     DOS LÍNEAS de cuatro (dos columnas en teléfono) y ya no se
 *     cortan los nombres.
 * ------------------------------------------------------------
 * FASE 4 · ENTREGA 4 (03/09/2026) — PDF AUTOMÁTICO DE LA OFERTA.
 *   · Cada tarjeta de Ofertas de Empleo tiene botón 📄 PDF: arma (o
 *     reutiliza) el PDF de la oferta con la plantilla de SEP y lo abre.
 *     SUPERUSUARIO y DESARROLLADOR pueden además rehacerlo.
 *   · El PDF sale del MISMO registro que alimenta la ficha web: no se
 *     digita nada aparte, y los campos opcionales vacíos no salen ni
 *     con su título.
 *   · No se regenera por gusto: cada PDF guarda la huella de los datos
 *     con los que se imprimió. Si la oferta cambió, se rehace sobre el
 *     MISMO archivo de Drive, así el enlace que ya circuló no se rompe.
 *   · El texto largo (descripción, responsabilidades, requisitos,
 *     housing) se reparte solo por páginas: la plantilla trae una
 *     página de continuación que el sistema duplica cuantas veces haga
 *     falta, sin dejar títulos sueltos al pie ni texto cortado.
 *   · Configuración de ofertas gana dos campos: carpeta de Drive para
 *     los PDF y la nota legal del final del documento.
 *   Archivos tocados: js/ofertas.js, css/ofertas.css, sw.js.
 * ------------------------------------------------------------
 * FASE 4 · ENTREGA 2 (03/09/2026) — CONFIGURACIÓN DE OFERTAS: los
 * textos que lee el participante dejaron de llamarse "Motivo de
 * bloqueo 1..6". Ahora cada uno dice para qué sirve y están los que
 * faltaban del plan: fecha de inicio, fecha de finalización, cierre
 * del periodo, las cuatro puertas del participante y la casilla
 * obligatoria del modal. Archivo tocado: js/ofertas.js.
 * ------------------------------------------------------------
 * © Oscar Polanía — Experto en Soluciones Digitales
 * Contacto: +57 310 323 0712
 * ------------------------------------------------------------
 * Software propietario. Cualquier modificación de este archivo
 * por terceros anula automáticamente la garantía de
 * funcionamiento. Diseñado y desarrollado íntegramente por
 * Oscar Polanía.
 * ------------------------------------------------------------
 * FASE 4 SEP · ENTREGA 1 (03/09) — OFERTAS DE EMPLEO.
 *   · Procesos gana dos botones: "Ofertas de Empleo" (gestión) y
 *     "Configuración" (configura las ofertas).
 *   · Hoja OFERTAS nueva. El formulario de la oferta son 7 bloques
 *     (fotos, información general, características, conoce tu destino,
 *     fechas y filtros, detalles del puesto y housing) que se pintan
 *     con la MISMA definición con la que se creó la hoja y con la que
 *     el backend valida: no hay dos verdades.
 *   · Cinco estados (Disponible · Pocos cupos · Sin cupos · Cerrada ·
 *     Desactivada). NINGUNO se digita: los tres primeros salen de los
 *     cupos, Cerrada de la fecha de cierre o del cierre manual y
 *     Desactivada de la acción de SEP. Los botones son tres: Activar,
 *     Desactivar y Cerrar.
 *   · Fecha de cierre automático por oferta: al llegar el día, la
 *     oferta se cierra sola para nuevas selecciones, sin devolver
 *     cupos ni tocar a los participantes ya asociados.
 *   · "Si el participante no es aprobado, ¿el cupo vuelve a estar
 *     disponible?" se define POR OFERTA, no por Sponsor.
 *   · Cupos: 4 o más libres = Disponible · 1 a 3 = Pocos cupos ·
 *     0 = Sin cupos. No es configurable.
 *   · Configuración de ofertas: plantilla del PDF, carpeta de fotos,
 *     programa y temporada, política del cupo cuando no aprueban,
 *     catálogos (estados de EE. UU. y posiciones) y los ocho textos
 *     que verá el estudiante.
 *   · Todavía NO: la vista del estudiante, la entrevista, el
 *     resultado y el PDF (Entregas 2, 3 y 4).
 * ------------------------------------------------------------
 * LOTE 25/08 · TANDA B — BLOQUE 2 DEL CONTADOR.
 *   · Campo nuevo "Fecha pago de oferta", con la misma rueda de día ·
 *     mes · año parada en el año actual. Esa fecha es ahora la que
 *     registra el pago: con fecha (y su comprobante) el estudiante queda
 *     como pagado y se le abre el formulario; si se quita, deja de
 *     estarlo. Se guarda en la columna de siempre.
 *   · El check "Pago oferta OK" pasa a ser "🔔 Notificar" y ya solo
 *     decide si sale el mensaje. Nace apagado en cada apertura de la
 *     ficha: guardar sin marcarlo NO le escribe nada al estudiante, por
 *     muchas veces que se guarde. Marcándolo se envía (y se puede
 *     reenviar). Si falta la fecha o el comprobante, no se manda y la
 *     pantalla dice qué falta, en vez de invitarlo a un formulario al
 *     que todavía no puede entrar.
 * ------------------------------------------------------------
 * LOTE 25/08 — DOS AJUSTES.
 *   · Vista Contador: la FECHA DE INSCRIPCIÓN ya se puede escribir a
 *     mano, con la misma rueda de siempre (día · mes · año) y parada en
 *     el año actual. Sirve para montar procesos atrasados con su fecha
 *     de verdad. Si se deja vacía sigue poniéndose sola el día que entre
 *     el comprobante, y lo escrito a mano nunca lo pisa el sistema.
 *   · Nivel de Inglés: en el modal del Puntaje SEA hay un check
 *     "Guardar en silencio". Guarda el puntaje y el Nivel de Inglés HV
 *     sin enviarle al estudiante el WhatsApp ni el correo del resultado,
 *     y ese guardado no cuenta como envío. Nace apagado cada vez que se
 *     abre una ficha. No afecta al check Aprobado, que avisa aparte.
 * ------------------------------------------------------------
 * FASE 3.4 (21/08) — DOS AJUSTES.
 *   · Alertas del bot: el SILENCIO NOCTURNO ya funciona. La ventana
 *     (7:00 p. m. a 6:00 a. m.) estaba guardada en la hoja como celda de
 *     HORA y las rutinas de fondo no la entendían, así que el correo de
 *     "bot desconectado" salía cada hora también de madrugada. Ahora la
 *     hora se guarda y se lee como texto, y la marca de la última alerta
 *     se ve en hora de Colombia y no en formato técnico.
 *   · Nivel de Inglés HV: las opciones pasan a Pre-Intermediate,
 *     Intermediate, Upper-Intermediate y Advanced, y se editan en
 *     Configuración › Listas como las demás. Lo que ya estaba escrito en
 *     mayúsculas quedó convertido. Ese nivel además ya se puede filtrar y
 *     exportar desde el botón Exportar de la vista.
 * ------------------------------------------------------------
 * FASE 3.3 · TANDA B (20/08) — LOS DOS PUNTOS QUE FALTABAN.
 *   · Formulario, bloque 5: donde solo cabía un hermano(a) en Estados
 *     Unidos ahora caben HASTA TRES, cada uno con los mismos datos de
 *     siempre (nombre, ciudad/estado, estatus migratorio, correo y
 *     celular). El botón para añadir el siguiente se llama
 *     "Other brother" y la pantalla no deja pasar de tres.
 *   · Nivel de Inglés: la tarjeta muestra quién ya PAGÓ LA OFERTA de
 *     empleo y la fecha en que se le validó, y hay una cuarta pastilla
 *     de filtro para ver de una a los que pagaron o a los que faltan,
 *     con su consulta propia en Insights. El dato lo pone el contador
 *     en su vista: aquí no hay nada que marcar. Si alguien deja el
 *     check del pago sin subir el comprobante, la tarjeta lo avisa en
 *     ámbar, porque en ese caso el estudiante todavía NO puede entrar
 *     al formulario.
 * ------------------------------------------------------------
 * FASE 3.3 · TANDA A (20/08) — 4 AJUSTES DEL PLIEGO DE JAVIER.
 *   · Vista Contador: lo que se pega con Ctrl+V ya cae en el bloque que
 *     está abierto. Antes, todo pegado fuera de la caja se subía al
 *     comprobante de INSCRIPCIÓN aunque se estuviera trabajando el de la
 *     oferta (y podía pisárselo al estudiante). La zona que va a recibir
 *     el archivo se ve resaltada y, si no se puede saber cuál es, se
 *     pregunta en vez de adivinar.
 *   · Formulario, bloque 6: la casilla del semestre aplazado lleva la
 *     indicación del año y el semestre (e.g., 2025,2).
 *   · Formulario, bloque 14: el enlace del video de YouTube pasa a
 *     OBLIGATORIO para cerrar el bloque.
 *   · Modo oscuro del modal de Nivel de Inglés: los textos del
 *     formulario ya se ven. La hoja de esa vista usaba cuatro variables
 *     que no existen (--bg-input, --card-bg, --card-bd, --text), así que
 *     los campos en edición quedaban blancos con letra blanca y los
 *     datos de la ficha, tinta oscura sobre fondo oscuro.
 * ------------------------------------------------------------
 * FASE 3.2 (19/08) — ÚLTIMA ENTREGA: LOS 4 AJUSTES.
 *   · Estado nuevo "Pendiente de Pago Silencio": hace lo mismo que
 *     Pendiente de Pago (crea la clave y pasa el estudiante a la vista
 *     Contador) pero SIN avisarle por WhatsApp ni correo. Sirve para
 *     montar procesos atrasados sin confundir al estudiante. "Inscrito"
 *     sale de los selectores: lo sigue poniendo el sistema solo, al
 *     validar el comprobante.
 *   · En la vista Contador, check "Guardar en silencio": ese guardado no
 *     manda ningún mensaje (ni el de la inscripción, ni el del contrato
 *     validado, ni el del pago de la oferta) y se apaga solo al terminar.
 *   · El acceso al FORMULARIO cambia de sitio: ya no va en los mensajes
 *     del resultado del SET. Ahora se envía desde el Bloque 2 del
 *     Contador cuando quedan puestos el check "Pago oferta OK" y su
 *     comprobante, con la plantilla nueva PAGO_OFERTA_SUMMER (WhatsApp y
 *     correo). Si se desmarca y se vuelve a marcar, se reenvía. La Zona
 *     de estudiantes ahora también exige ese pago para abrir el
 *     formulario.
 *   · Botón INVITACIÓN (✉️) en las tarjetas de Nivel de Inglés: marca la
 *     tarjeta con su color propio, guarda quién la marcó y cuándo, tiene
 *     pastilla de filtro (Con / Sin invitación) y consulta propia en
 *     Insights. No envía ningún mensaje.
 *   · Botón ELIMINAR con purga en Nivel de Inglés, Contador y Comercial
 *     (solo SUPERUSUARIO, DESARROLLADOR y PROCESOS): borra en cascada las
 *     filas y los archivos de Drive de forma definitiva, se confirma
 *     escribiendo el documento del estudiante (en Comercial, el ID del
 *     registro) y AUDITORÍA nunca se toca.
 * ------------------------------------------------------------
 * FASE 3.1 · ENTREGA 1 (19/08) — MULTI-ROL Y ROL NUEVO "PROCESOS".
 *   · Un usuario puede tener varios roles a la vez y ve las vistas de
 *     todos ellos. Se configura en Configuración → Usuarios (solo ADMIN
 *     y DESARROLLADOR), con casillas de roles adicionales.
 *   · Se combinan CONTADOR, COMERCIAL y PROCESOS. SUPERUSUARIO y
 *     DESARROLLADOR no necesitan combinarse: ya alcanzan todo lo suyo.
 *   · Rol nuevo PROCESOS: entra a la vista Procesos y a todo lo que
 *     cuelga de ella (hoy, Nivel de Inglés). Si solo tiene ese rol, es
 *     lo único que ve.
 *   · La ventana de horario del rol COMERCIAL ahora solo aplica a quien
 *     es COMERCIAL y nada más: un asesor que además sea contador entra
 *     a cualquier hora.
 * ------------------------------------------------------------
 * LOTE 17/08 (4 ajustes) — Botón EXPORTAR en Comercial, Contador y Nivel
 *   de Inglés (solo SUPERUSUARIO y DESARROLLADOR): Excel con los datos
 *   (hoja Datos con filtros, formato y totales, más hoja Resumen) o PDF
 *   de informe (portada con el rango y los filtros, totales con barras y
 *   anexo de listado). El archivo solo se descarga: no queda nada en
 *   Drive. · Configuración → Programas avisa en rojo qué variable le
 *   falta a cada programa y qué sale en su lugar. · Nivel de Inglés y
 *   el botón "Ver formulario" ya no muestran girador al abrir: esqueleto.
 *
 * FASE 3 SEP · ENTREGA 5 (17/08) — la última de la Fase 3. En la vista
 *   Nivel de Inglés se encendió todo lo que hasta hoy se veía apagado:
 *   · El check APROBADO ya funciona. Al marcarlo se crea la hoja de
 *     vida del estudiante en PDF (con sus datos, sus habilidades, su
 *     experiencia y su foto) y se le vuelve a enviar, por WhatsApp y
 *     correo, el mensaje de las ofertas de empleo. Si el formulario
 *     todavía no está terminado, el sistema no deja aprobar y dice
 *     exactamente qué le falta al estudiante.
 *   · El botón VER FORMULARIO abre el formulario completo del
 *     estudiante, bloque por bloque, en modo lectura: se ve todo lo
 *     que escribió, sus documentos y en qué va.
 *   · El botón VER HV abre la hoja de vida sin salir de la app, con
 *     Descargar, Abrir y Copiar enlace.
 *   · ADMIN y DESARROLLADOR pueden REGENERAR LA HOJA DE VIDA cuando el
 *     estudiante corrige algo: se rehace en el mismo enlace de siempre
 *     (quien ya lo tenga verá la nueva) y de la anterior no queda copia.
 *   · Desmarcar el check APROBADO ya no es solo quitar una palomita:
 *     abre la pantalla para elegir qué bloques debe corregir el
 *     estudiante y escribir el motivo. Al confirmar, esos bloques se le
 *     vuelven a abrir y se le avisa por WhatsApp y correo con el motivo
 *     tal como se escribió. Su hoja de vida actual se conserva hasta
 *     que se le vuelva a aprobar. Cuando el estudiante termina de
 *     corregir, la tarjeta lo muestra como "Corregido · falta
 *     reaprobar".
 * ------------------------------------------------------------
 * FASE ANTERIOR: Fase 3 SEP · Entregas 3 y 4 (16 y 17/08) — el
 *   formulario del estudiante: sus 14 bloques, la carga de documentos
 *   y la foto, y los avisos de cada paso. En la vista Nivel de Inglés,
 *   la tarjeta muestra la EDAD junto a la fecha de nacimiento (misma
 *   cuenta de la vista Contador) y el emoji 🪪, que en Windows salía
 *   como un cuadro vacío, se cambió por 🆔 en Nivel de Inglés y en
 *   Contador.
 *   Fase 3 SEP · Entrega 2 (16/08) — botón PROCESOS en el
 *   Inicio (solo SUPERUSUARIO y DESARROLLADOR) y dentro de él la vista
 *   NIVEL DE INGLÉS: tarjetas en vivo con la foto del estudiante
 *   (ampliable con zoom), resumen tocable por resultado, filtros por
 *   resultado y por nivel, buscador y panel de consultas propio.
 *   El modal registra el PUNTAJE SEA (0.00 a 9.00), calcula el nivel
 *   solo mientras se escribe y, con una confirmación previa, envía al
 *   estudiante por WhatsApp y correo el mensaje que le corresponde
 *   (no aceptado · aceptado con condición · aceptado). Volver a digitar
 *   el puntaje reenvía el mensaje y queda contado. La escala de niveles
 *   y rangos se edita en Configuración › Nivel y SEA, con validación de
 *   que no queden huecos ni rangos montados. El check "Aprobado" y los
 *   botones Ver formulario y Ver HV se ven pero siguen bloqueados:
 *   llegan en las Entregas 4 y 5.
 *   ARREGLO: en NIVEL_INGLES el documento, el WhatsApp y la fecha de
 *   nacimiento quedaban como número y como fecha; ahora la columna
 *   entera es texto y las filas ya migradas quedaron corregidas.
 *   Fase 3 SEP · Entrega 1 (16/08) — hojas NIVEL_INGLES y
 *   FORMULARIO_SUMMER, migración del estudiante al validarse su
 *   contrato, plantillas del resultado del SET y las llaves nuevas de
 *   Configuración › Programas.
 *   Acuerdo de firma (12/08) — en el modal de la vista
 *   Contador, dentro del bloque del contrato, se ve la fecha y hora en
 *   que el estudiante aceptó el Acuerdo de firma electrónica
 *   (CONTADOR.FECHA_ACEPTA), la misma que queda impresa bajo las firmas
 *   de su contrato en PDF.
 *   Lote 11/08 (3) — INSIGHTS: botón flotante de consultas
 *   en Comercial, Tablero y Contador. Abre un chat con botones fijos;
 *   cada informe se calcula en el navegador con lo que hay en pantalla
 *   y con los filtros puestos (sin IA, sin mandar datos a terceros),
 *   con lectura en voz (Inworld), Copiar y WhatsApp. Nada se envía
 *   solo: el panel se abre y espera. Los ajustes de voz están en
 *   Configuración → Avanzado, solo DESARROLLADOR.
 *   Lote 11/08 (2) — MODO OSCURO en toda la app (botón
 *   fijo arriba a la derecha; sin elección propia sigue al sistema) ·
 *   el botón Descargar de los archivos del Contador vive ahora SOLO
 *   dentro del visor · la rueda de FECHAS MÁXIMAS de pago trae columna
 *   de año (el actual y el siguiente) · las listas de Métodos de pago,
 *   Cuentas y Oferta se editan en Configuración › Listas (ADMIN y DEV)
 *   y dejan de estar escritas en el código.
 *   Contador Fase 5 (11/08) — la vista Contador va EN VIVO
 *   (escucha /meta/contador_rev en Firebase, con sondeo de respaldo) y
 *   las tarjetas van de la más reciente a la más antigua · zona de
 *   archivo que acepta arrastrar, PEGAR (Ctrl+V, también archivos
 *   copiados del explorador) y adjuntar · Ver / Descargar / Reemplazar
 *   en todo archivo guardado · tres comprobantes opcionales nuevos
 *   (pago de oferta, pago total y adicionales) · botón Eliminar con
 *   purga definitiva de archivos, solo para ADMIN y DESARROLLADOR ·
 *   clave de acceso también al pasar a PENDIENTE_PAGO · botón
 *   "Ir a Plantilla" en Configuración → Programas.
 *   Vista CONTADOR (10/08 · Fase 2) — nueva vista para el
 *   contador sobre la hoja CONTADOR: tarjetas con la etapa del proceso
 *   (comprobante, contrato, validación, oferta, pago total, SEVIS),
 *   filtros en 3 pastillas (Asesor · Etapa · Plan), resumen por etapa,
 *   modal de 4 bloques con un solo botón Guardar, subida del comprobante
 *   de inscripción (que deja al estudiante en INSCRITO) y visor de
 *   archivos sin abrir pestaña. Rol CONTADOR + SUPERUSUARIO + DEV.
 *   Fase 1 (10/08) — la hoja CONTADOR se alimenta sola desde COMERCIAL
 *   al pasar el lead a Pendiente de Pago.
 *   Rendimiento del backend (07/08 · 4) — La vista Comercial
 *   pasa de ~28 s a segundos: fechas en JS puro (Utilities.formatDate
 *   costaba 0,872 ms por llamada y se invocaba 50 veces por tarjeta),
 *   respuesta de la lista sin los campos que solo usa el modal Ver,
 *   filtrado por asesor ANTES de mapear, y una sola petición
 *   (comercialInit) en vez de tres al abrir la vista.
 *   Capas y rendimiento (07/08 · 3) — Aviso "Enlace copiado"
 *   visible sobre los modales · imágenes de 9,4 MB a 903 KB · service
 *   worker cache-first · esqueletos en vez del girador en las lecturas
 *   (el girador se queda en guardar y subir) · capas 0, 1, 4, 5 y 7 en
 *   las carpetas css/ y js/.
 *   Lote 07/08 (2) — Anfitrión propio por asesoría (Id Calendar)
 *   · Imágenes servidas desde img/ de este mismo repo (fuera Cloudinary).
 *   Lote 07/08 (1) — Estado APLAZADO · Modal de brochures y
 *   condiciones con histórico y previsualización · Usuario WhatsApp del
 *   lead · Al renombrar un usuario se arrastran sus filas en COMERCIAL.
 *   Fase 25.1 — Filtros de Comercial en 3 pastillas (Asesor · Programa ·
 *   Estado). Fase 25 — Loader silencioso · Antiduplicados · Referido
 * Sube este número en cada despliegue. La app lo lee sin caché:
 * si cambia, limpia caches y recarga automáticamente en todos
 * los dispositivos. También alimenta el texto "Versión X" de las vistas.
 * ============================================================
 */
var APP_VERSION = "2026.12.10.2";
