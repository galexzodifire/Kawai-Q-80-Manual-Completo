/* Visor de imágenes ampliadas (usar con visor.css).
   Funciona con cualquier enlace <a class="zoom" href="imagen.svg">. */
(function () {
  var visor = null, img = null, btnFs = null, btnCerrar = null;

  function soportaFullscreen() {
    var d = document.documentElement;
    return !!(d.requestFullscreen || d.webkitRequestFullscreen);
  }
  function enFullscreen() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }

  function construir() {
    visor = document.createElement('div');
    visor.id = 'visor';
    visor.hidden = true;
    visor.setAttribute('role', 'dialog');
    visor.setAttribute('aria-modal', 'true');

    img = document.createElement('img');
    img.alt = '';

    var botones = document.createElement('div');
    botones.className = 'visor-botones';

    btnFs = document.createElement('button');
    btnFs.type = 'button';
    btnFs.textContent = '⛶ Pantalla completa';
    btnFs.addEventListener('click', function (e) { e.stopPropagation(); alternarFs(); });
    if (soportaFullscreen()) botones.appendChild(btnFs);

    btnCerrar = document.createElement('button');
    btnCerrar.type = 'button';
    btnCerrar.textContent = '✕ Cerrar';
    btnCerrar.addEventListener('click', function (e) { e.stopPropagation(); cerrar(); });
    botones.appendChild(btnCerrar);

    visor.appendChild(img);
    visor.appendChild(botones);
    visor.addEventListener('click', cerrar);   /* clic en cualquier sitio cierra */
    document.body.appendChild(visor);
  }

  function abrir(src, alt) {
    if (!visor) construir();
    img.src = src;
    img.alt = alt || '';
    visor.hidden = false;
    document.documentElement.classList.add('visor-abierto');
    btnCerrar.focus();
  }

  function cerrar() {
    if (!visor || visor.hidden) return;
    if (enFullscreen()) {
      var salir = document.exitFullscreen || document.webkitExitFullscreen;
      try { var p = salir.call(document); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    visor.hidden = true;
    img.removeAttribute('src');
    document.documentElement.classList.remove('visor-abierto');
  }

  function alternarFs() {
    if (enFullscreen()) {
      var salir = document.exitFullscreen || document.webkitExitFullscreen;
      try { var p = salir.call(document); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    } else {
      var pedir = visor.requestFullscreen || visor.webkitRequestFullscreen;
      try { var q = pedir.call(visor); if (q && q.catch) q.catch(function () {}); } catch (e) {}
    }
  }

  function actualizarBotonFs() {
    if (btnFs) btnFs.textContent = enFullscreen() ? '⤡ Salir de pantalla completa' : '⛶ Pantalla completa';
  }
  document.addEventListener('fullscreenchange', actualizarBotonFs);
  document.addEventListener('webkitfullscreenchange', actualizarBotonFs);

  /* Clic en cualquier enlace .zoom (imagen o «Ampliar imagen») */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a.zoom') : null;
    if (!a) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;  /* respeta «abrir en pestaña nueva» */
    var href = a.getAttribute('href') || a.getAttribute('data-href');
    if (!href) return;
    e.preventDefault();
    var im = a.querySelector('img');
    abrir(href, im ? im.alt : '');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && visor && !visor.hidden && !enFullscreen()) cerrar();
  });

  /* Al imprimir / pasar a PDF: se quita el href de los enlaces .zoom para que
     no quede en el PDF un clic que apunte a un archivo inexistente. */
  window.addEventListener('beforeprint', function () {
    var l = document.querySelectorAll('a.zoom');
    for (var i = 0; i < l.length; i++) {
      if (l[i].hasAttribute('href')) {
        l[i].setAttribute('data-href', l[i].getAttribute('href'));
        l[i].removeAttribute('href');
      }
    }
  });
  window.addEventListener('afterprint', function () {
    var l = document.querySelectorAll('a.zoom[data-href]');
    for (var i = 0; i < l.length; i++) {
      l[i].setAttribute('href', l[i].getAttribute('data-href'));
      l[i].removeAttribute('data-href');
    }
  });
})();
