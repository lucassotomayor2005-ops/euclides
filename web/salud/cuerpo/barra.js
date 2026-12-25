'use strict';
/* ============================================================
   BARRA SUPERIOR de Cuerpo: acciones siempre a la vista (las personales, .solo-i, desaparecen en Dúo),
   el selector Individual | Dúo, la campana y la entrada animada de «Fotos»
   ============================================================ */
const htmlAcciones = () => `<div class="acc-c" role="group" aria-label="Acciones de Cuerpo">
      <button class="btn prim a-com solo-i" data-cp="comida" data-fk="a-com" aria-haspopup="dialog" aria-label="Anotar comida">${ic('mas')}<span>Anotar comida</span></button>
      <button class="ico-b solo-i" data-cp="escanear" data-fk="a-esc" aria-haspopup="dialog" aria-label="Escanear etiqueta, código de barras o QR" title="Escanear">${ic('camara')}</button>
      <button class="btn a-fot solo-i" data-acc="fotos" data-fk="fotos" aria-haspopup="dialog">${ic('imagen')}<span>Fotos</span></button>
      <button class="btn a-coa solo-i" data-cp="coach" data-fk="a-coa" aria-haspopup="dialog">${ic('coach')}<span>Coach IA</span></button>
      <div class="seg seg-modo" role="group" aria-label="Modo"><button data-acc="modo" data-v="individual" data-fk="moi">Individual</button><button data-acc="modo" data-v="duo" data-fk="mod">Dúo</button></div>${htmlCampana()}</div>`;
/* «Fotos» se abre creciendo desde su botón, con el fondo que se desenfoca y aparece en 320 ms */
function abrirDesde(b) {
  if (!panel || reducido()) return; const ov = panel, p = ov.firstElementChild, r = p.getBoundingClientRect(), o = b && b.offsetParent ? b.getBoundingClientRect() : { left: r.left + r.width / 2, top: r.top, width: 0, height: 0 };
  const dx = o.left + o.width / 2 - (r.left + r.width / 2), dy = o.top + o.height / 2 - (r.top + r.height / 2), op = { duration: 320, easing: 'cubic-bezier(.2,.85,.25,1)' };
  ov.classList.add('ov-fotos'); p.animate([{ opacity: 0, transform: `translate(${dx * .5 / Z}px, ${dy * .5 / Z}px) scale(.62)` }, { opacity: 1, offset: .55 }, { opacity: 1, transform: 'none' }], op);
}
