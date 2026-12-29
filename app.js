'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const N = window.Nativo || null; // puente con Android
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const IC = { hoy: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', lib: 'M6 4h12v16l-6-4-6 4z', crear: 'M12 5v14M5 12h14', prog: 'M5 20v-7M12 20V4M19 20v-10', x: 'M6 6l12 12M18 6L6 18', atras: 'M15 5l-7 7 7 7', ajus: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', busca: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', cor: 'M12 20C5 15 3 11.500 4 8.500 5.200 5 10 4.500 12 8c2-3.500 6.800-3 8 .5 1 3-1 6.500-8 11.500z', menos: 'M6 12h12', mas: 'M12 6v12M6 12h12', info: 'M12 11v6M12 7v.1M12 3a9 9 0 100 18 9 9 0 000-18z', sube: 'M12 19V6M6 11l6-6 6 6', baja: 'M12 5v13M6 13l6 6 6-6', play: 'M8 5l11 7-11 7z', pausa: 'M9 5v14M15 5v14', ant: 'M18 6l-7 6 7 6zM7 6v12', sig: 'M6 6l7 6-7 6zM17 6v12', comp: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', son: 'M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6', lapiz: 'M4 20l1-4L16 5l3 3L8 19z', junco: 'M12 21C11 14 12 8 17 3M12 21C12 15 9 11 5 9' };
const ic = (n, f) => `<svg class="ic" viewBox="0 0 24 24"${f ? ' style="fill:currentColor"' : ''}><path d="${IC[n]}"/></svg>`;

/* ---- datos guardados ---- */
const BASE = { v: 1, log: [], marcas: {}, base: null, fav: [], mias: [], serie: {}, dur: {}, aj: { sonFin: true, sonTrans: false, bajar: true, vol: .8, voz: false, volVoz: 1, trans: 5, vibra: true, tema: 'auto', nivel: 1, foco: [], cuida: [], rec: false, recH: '20:30', recD: [1, 2, 3, 4, 5, 6, 0] } };
let S;
function carga(txt) { let o = {}; try { o = JSON.parse(txt || '{}') || {}; } catch (e) { } S = { ...structuredClone(BASE), ...o, aj: { ...BASE.aj, ...(o.aj || {}) } }; }
const lee = () => { try { return N ? N.cargar() : localStorage.getItem('junco'); } catch (e) { return ''; } };
function guarda() { const t = JSON.stringify(S); try { N ? N.guardar(t, JSON.stringify([...dias()])) : localStorage.setItem('junco', t); } catch (e) { } }
const dd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deDia = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const mueve = (s, n) => { const d = deDia(s); d.setDate(d.getDate() + n); return dd(d); };
const MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '), DIA = 'domingo lunes martes miércoles jueves viernes sábado'.split(' ');
const bonito = s => { const d = deDia(s); return `${d.getDate()} de ${MES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''}`; };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const mins = s => s && s < 45 ? Math.round(s) + ' s' : Math.max(1, Math.round(s / 60)) + ' min';

/* ---- rachas ---- */
function dias() { const s = new Set(S.log.map(l => l.d)); for (const d in S.marcas) S.marcas[d] ? s.add(d) : s.delete(d); return s; }
function racha(set = dias()) { let d = dd(), n = 0; if (!set.has(d)) d = mueve(d, -1); while (set.has(d)) { n++; d = mueve(d, -1); } return n; }
function mejor(set = dias()) { let m = 0, n = 0, ant = ''; for (const d of [...set].sort()) { n = mueve(d, -1) === ant ? n + 1 : 1; m = Math.max(m, n); ant = d; } return Math.max(m, S.base?.mejor || 0); }
function constancia(set = dias()) { // +2 por día practicado, -1 por cada día de pausa después del segundo
  const o = [...set].sort(); if (!o.length) return 0; let v = 0, p = 0; const h = dd();
  for (let d = o[0]; d <= h; d = mueve(d, 1)) { if (set.has(d)) { v = Math.min(100, v + 2); p = 0; } else if (d !== h && ++p > 2) v = Math.max(0, v - 1); } return v;
}

/* ---- rutinas ---- */
const todas = () => [...S.mias, ...RUT], ruta = id => todas().find(x => x.id === id);
const conDur = q => ({ ...q, it: q.it.map((i, k) => ({ ...i, s: S.dur[q.id]?.[k] ?? i.s })) });
const total = q => conDur(q).it.reduce((t, i) => t + i.s * (EX[i.e].lado ? 2 : 1), 0);
const zonasDe = q => { const c = {}; q.it.forEach(i => EX[i.e].ar.forEach(a => c[a] = (c[a] || 0) + 1)); return Object.keys(c).filter(a => AREAS[a]).sort((a, b) => c[b] - c[a]); };
const choca = q => S.aj.cuida.filter(c => q.it.some(i => EX[i.e].cu?.includes(c)));
const tono = q => 't' + ((q.c ?? 0) % 4);
const mini = (e, c = '') => `<span class="q ${c}">${thumb(EX[e])}</span>`;
const filaR = (q, extra = '') => `<button class="item" data-a="ruta" data-id="${esc(q.id)}">${mini(q.it[Math.min(2, q.it.length - 1)].e, tono(q))}<span><h3>${esc(q.n)}</h3><span class="mut sm">${mins(total(q))} · ${extra || zonasDe(q).slice(0, 2).map(a => AREAS[a]).join(', ') || 'Descanso'}</span></span></button>`;
function sugeridas() {
  const h = new Date().getHours(), m = h < 11 ? 'mañana' : h < 18 ? 'día' : 'noche', f = S.aj.foco;
  const p = q => (q.m === m ? 3 : 0) + zonasDe(q).filter(a => f.includes(a)).length * 1.2 - choca(q).length * 2 - (S.aj.nivel === 1 && ['split', 'largo'].includes(q.id) ? 3 : 0) + (S.aj.nivel === 3 && ['split', 'largo'].includes(q.id) ? 1.5 : 0);
  return RUT.map((q, i) => [p(q) - i * .01, q]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

/* ---- pantallas ---- */
let tab = 'hoy', mesV = new Date(), filtroE = '', anim = [];
const VIS = {
  hoy() {
    const d = new Date(), n = racha(), hecho = dias().has(dd());
    const act = SER.find(s => S.serie[s.id] > 0 && S.serie[s.id] < s.dias.length);
    return `<div class="fila ent"><div><p class="mut">${DIA[d.getDay()][0].toUpperCase() + DIA[d.getDay()].slice(1)}, ${d.getDate()} de ${MES[d.getMonth()]}</p><h1>${hecho ? 'Hoy ya cumpliste' : n ? 'Sigue tu racha' : 'Muévete un poco'}</h1></div>
      <div class="fila" style="gap:4px"><button class="chip" data-a="tab" data-id="prog" aria-label="Racha de ${n} días">${ic('junco')}<b>${n}</b></button><button class="bi" data-a="ajustes" aria-label="Ajustes">${ic('ajus')}</button></div></div>
      <div class="tira" style="margin-top:20px">${sugeridas().slice(0, 6).map(q => `<button class="hero ${tono(q)}" data-a="ruta" data-id="${q.id}"><h3>${esc(q.n)}</h3><span>${mins(total(q))} · ${q.it.length} ejercicios</span><span class="g" data-anim="${q.it[Math.min(3, q.it.length - 1)].e}"></span><span class="minis">${q.it.slice(0, 6).map(i => thumb(EX[i.e])).join('')}</span></button>`).join('')}</div>
      ${act ? `<h2>Tu plan</h2>${cajaSerie(act)}` : ''}
      <button class="busca" style="width:100%;min-height:54px;margin-top:22px" data-a="buscar">${ic('busca')}Busca una rutina o un ejercicio</button>
      <h2>Por zona del cuerpo</h2><div class="tira">${Object.keys(AREAS).map((a, i) => `<button class="zona" data-a="zona" data-id="${a}">${mini(ZF[a], 't' + i % 4)}${AREAS[a]}</button>`).join('')}</div>
      ${[['mañana', 'Para empezar el día'], ['día', 'En medio de la jornada'], ['noche', 'Antes de dormir'], ['ejercicio', 'Con tu entrenamiento']].map(([m, t]) => `<h2>${t}</h2>${RUT.filter(q => q.m === m).map(q => filaR(q)).join('')}`).join('')}`;
  },
  lib() {
    const f = S.fav.map(ruta).filter(Boolean);
    return `<h1>Biblioteca</h1><h2>Planes de varios días</h2>${SER.map(cajaSerie).join('<div style="height:10px"></div>')}
      <h2>Favoritas</h2>${f.length ? f.map(q => filaR(q)).join('') : '<p class="mut">Toca el corazón de una rutina para tenerla aquí.</p>'}
      <h2>Historial</h2>${histo(12)}<h2>Ejercicios</h2><button class="btn sec" data-a="catalogo">Ver los ${EJ.length} ejercicios</button>`;
  },
  crear() {
    return `<h1>Crear</h1><h2>Descríbela y te la armo</h2><div class="caja"><textarea class="in" id="pide" rows="3" maxlength="200" placeholder="10 minutos para cadera y espalda baja, acostado, sin cargar las rodillas" aria-label="Describe tu rutina"></textarea>
      <div class="tira" style="margin:10px -18px 12px">${['5 minutos de cuello en silla', '15 min de piernas después de correr', 'Algo suave para dormir'].map(t => `<button class="chip sm" data-a="ej-pide">${t}</button>`).join('')}</div><button class="btn" data-a="armar">Armar rutina</button>
      <p class="mut sm" style="margin-top:10px">Entiende tiempo, zonas, posición, momento del día y qué cuidar. Funciona sin internet.</p></div>
      <h2>Mis rutinas</h2>${S.mias.map(q => filaR(q)).join('') || '<p class="mut" style="margin-bottom:14px">Elige tus ejercicios, ordénalos y ponles tiempo.</p>'}<button class="btn sec" style="margin-top:8px" data-a="nueva">${ic('mas')}Crear desde cero</button><button class="btn sec" style="margin-top:10px" data-a="pegar">Pegar código de rutina</button>`;
  },
  prog() {
    const s = dias(), n = racha(s), k = constancia(s), seg = S.log.reduce((t, l) => t + l.s, 0), ult = [...s].sort().pop();
    const sem = [...Array(7)].map((_, i) => { const d = mueve(dd(), i - 6); return [d, S.log.filter(l => l.d === d).reduce((t, l) => t + l.s, 0) / 60]; }), mx = Math.max(5, ...sem.map(x => x[1]));
    return `<h1>Progreso</h1><div class="caja" style="margin-top:18px;background:var(--main);color:var(--on)"><div class="fila ent"><div><b style="font-size:58px;line-height:1;font-weight:750;letter-spacing:-.03em">${n}</b><p>${n === 1 ? 'día seguido' : 'días seguidos'}${s.has(dd()) || !n ? '' : '. Practica hoy para no perderla'}</p></div><svg viewBox="0 0 90 100" width="96" height="106">${junco(k)}</svg></div></div>
      <div class="nums" style="margin-top:10px"><div class="caja"><b>${mejor(s)}</b><span class="mut">mejor racha</span></div><div class="caja"><b>${s.size + (S.base?.dias || 0)}</b><span class="mut">días practicados</span></div><div class="caja"><b>${Math.round(seg / 60)}</b><span class="mut">minutos en Junco</span></div><div class="caja"><b>${k}%</b><span class="mut">constancia</span></div></div>
      <p class="mut sm" style="margin-top:8px">La constancia sube 2 puntos por día y baja 1 tras dos días de pausa. ${ult ? 'Última sesión: ' + bonito(ult) + '.' : ''}</p>
      <h2>Minutos esta semana</h2><div class="caja barras">${sem.map(([d, m]) => `<div>${m >= 1 ? Math.round(m) : ''}<i style="height:${m / mx * 62}px"></i>${DIA[deDia(d).getDay()].slice(0, 2)}</div>`).join('')}</div>
      <div class="fila ent" style="margin-top:22px"><button class="bi" data-a="mes" data-id="-1" aria-label="Mes anterior">${ic('atras')}</button><h3>${MES[mesV.getMonth()]} ${mesV.getFullYear()}</h3><button class="bi" data-a="mes" data-id="1" aria-label="Mes siguiente" style="transform:scaleX(-1)">${ic('atras')}</button></div>${calen(s)}
      <p class="mut sm" style="margin:10px 0 12px">Toca un día para marcarlo o quitarlo.</p><button class="btn sec" data-a="restaurar">Restaurar una racha</button><h2>Historial</h2>${histo(40)}`;
  }
};
const ZF = { cuello: 'cuellolat', hombros: 'cruzado', pecho: 'pechomarco', espalda: 'gato', lumbar: 'rodillas', cadera: 'estocada', gluteos: 'cuatro', isquios: 'sentado', cuadriceps: 'cuadpie', aductores: 'mariposa', pantorrillas: 'gemelo', brazos: 'munecas' };
const junco = k => [...Array(7)].map((_, i) => { const h = 26 + k * .62 - Math.abs(i - 3) * 6, x = 18 + i * 9, l = (i - 3) * (3 + k * .08); return `<path d="M${x} 98Q${x} ${98 - h * .6} ${x + l} ${98 - h}" fill="none" stroke="var(--hot)" stroke-width="4.500" stroke-linecap="round" opacity="${i % 2 ? 1 : .62}"/>`; }).join('');
function cajaSerie(s) { const n = S.serie[s.id] || 0, fin = n >= s.dias.length, q = ruta(s.dias[Math.min(n, s.dias.length - 1)]); return `<button class="caja" style="width:100%" data-a="serie" data-id="${s.id}"><span class="fila"><span style="flex:1"><h3>${s.n}</h3><span class="mut sm">${fin ? 'Completado. Toca para repetirlo' : n ? `Día ${n + 1} de ${s.dias.length}: ${q.n}` : s.d}</span></span>${mini(q.it[1].e, tono(q))}</span><span class="prog" style="display:block"><i style="width:${n / s.dias.length * 100}%"></i></span></button>`; }
function histo(n) { return S.log.slice(-n).reverse().map(l => { const q = ruta(l.r); return `<div class="item">${mini(q ? q.it[Math.min(2, q.it.length - 1)].e : 'reposo', q ? tono(q) : 't0')}<span><h3>${esc(l.n)}</h3><span class="mut sm">${bonito(l.d)} · ${mins(l.s)}</span></span><button class="bi mut" data-a="borralog" data-id="${l.id}" aria-label="Borrar sesión">${ic('x')}</button></div>`; }).join('') || '<p class="mut">Aquí verás cada sesión que termines.</p>'; }
function calen(s) { const y = mesV.getFullYear(), m = mesV.getMonth(), o = (new Date(y, m, 1).getDay() + 6) % 7, t = new Date(y, m + 1, 0).getDate(), h = dd(); return `<div class="caja cal" style="padding:12px">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<span class="mut sm">${x}</span>`).join('')}${'<i></i>'.repeat(o)}${[...Array(t)].map((_, i) => { const d = dd(new Date(y, m, i + 1, 12)); return `<button data-a="dia" data-id="${d}" class="${s.has(d) ? 'si ' : ''}${d === h ? 'hoy' : ''}" ${d > h ? 'disabled' : ''} aria-pressed="${s.has(d)}">${i + 1}</button>`; }).join('')}</div>`; }

function pinta(arriba) {
  const a = $('#app'), y = a.scrollTop; a.innerHTML = VIS[tab](); a.scrollTop = arriba ? 0 : y;
  $('#nav').innerHTML = [['hoy', 'Hoy'], ['lib', 'Biblioteca'], ['crear', 'Crear'], ['prog', 'Progreso']].map(([i, t]) => `<button data-a="tab" data-id="${i}" class="${tab === i ? 'on' : ''}">${ic(i)}${t}</button>`).join(''); vivas();
}
/* un solo reloj mueve las figuras visibles */
const ojo = new IntersectionObserver(es => es.forEach(e => e.target._ve = e.isIntersecting));
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
function vivas() { $$('[data-anim]').forEach(n => { if (n._ok) return; n._ok = 1; n.innerHTML = thumb(EX[n.dataset.anim]); n._ve = false; ojo.observe(n); anim.push(n); }); anim = anim.filter(n => n.isConnected); }
let ultF = 0;
(function reloj(t) { requestAnimationFrame(reloj); if (t - ultF < 30) return; ultF = t; if (R) pasoR(t); if (quieto.matches) return; for (const n of anim) if (n._ve && n.isConnected && (!R || n.closest('.velo'))) { const e = EX[n.dataset.anim], [k, g] = phase(e, t / 1000); n.firstChild.innerHTML = figure(e, k, g, n._flip); } })(0);

/* ---- capas ---- */
const pila = [];
function capa(html, tipo = 'capa') { const d = document.createElement('div'); d.className = tipo; d.innerHTML = tipo === 'velo' ? `<div class="hoja" role="dialog" aria-modal="true">${html}</div>` : html; $('#capas').append(d); pila.push(d); vivas(); return d; }
function cierra() { const d = pila.pop(); if (d) { d.remove(); d._fin?.(); } }
const cab = (t, x = '') => `<div class="barra"><button class="bi" data-a="cierra" aria-label="Volver">${ic('atras')}</button><b>${t}</b>${x}</div>`;
let avT; function aviso(t, des) { const a = $('#aviso'); a.innerHTML = `<span></span>${des ? '<button>Deshacer</button>' : ''}`; a.firstChild.textContent = t; a.style.display = 'flex'; if (des) a.lastChild.onclick = () => { a.style.display = 'none'; des(); guarda(); pinta(); }; clearTimeout(avT); avT = setTimeout(() => a.style.display = 'none', des ? 6000 : 3000); }
const foto = () => { const t = JSON.stringify(S); return () => { S = JSON.parse(t); }; };
window.atras = () => { if (R && pila.length > R.capas) { cierra(); return true; } if (R) { pausaR(true); confirma('¿Salir de la rutina?', 'No se guardará como completada.', 'Salir', () => finR(false)); return true; } if (pila.length) { cierra(); return true; } if (tab !== 'hoy') { tab = 'hoy'; pinta(1); return true; } return false; };
function confirma(t, p, b, f) { if (pila.at(-1)?._conf) { cierra(); return; } const d = capa(`<h2 style="margin-top:0">${t}</h2><p class="mut" style="margin-bottom:18px">${p}</p><button class="btn" data-si>${b}</button><button class="btn sec" style="margin-top:10px" data-a="cierra">Cancelar</button>`, 'velo'); d._conf = 1; d.style.zIndex = 35; $('[data-si]', d).onclick = () => { cierra(); f(); }; }

function verRuta(q, serie) {
  const d = capa(''), base = q; d._serie = serie;
  d._pinta = () => {
    q = ruta(base.id) || base; const c = conDur(q), mia = S.mias.includes(q), ch = choca(q), y = d.scrollTop, t = total(q);
    d.innerHTML = `${cab(esc(q.n), `<button class="bi" data-a="fav" aria-label="Favorita" style="color:var(--hot)">${ic('cor', S.fav.includes(q.id))}</button><button class="bi" data-a="son" aria-label="Sonido y tiempos">${ic('son')}</button>`)}
      ${q.d ? `<p class="mut">${esc(q.d)}</p>` : ''}<p style="margin:6px 0 10px;font-weight:650">${t ? mins(t) : '0 min'} · ${c.it.filter(i => i.s).length} ejercicios</p>
      ${ch.length ? `<div class="caja" style="margin-bottom:10px"><b>Ojo con: ${ch.map(x => CUID[x].toLowerCase()).join(', ')}</b><p class="sm mut">Marcaste ${ch.length > 1 ? 'esas zonas' : 'esa zona'} para cuidar.</p><button class="btn sec" style="margin-top:10px" data-a="omite">Omitir esos ejercicios</button></div>` : ''}
      ${c.it.map((i, k) => { const e = EX[i.e]; return `<div class="item" ${i.s ? '' : 'style="opacity:.5"'}><button data-a="ejer" data-id="${e.id}" aria-label="Ver ${e.n}">${mini(e.id, tono(q))}</button><span><h3>${e.n}</h3><span class="mut sm">${i.s ? e.lado ? 'Por lado' : e.id === 'reposo' ? 'Respira' : e.din ? 'En movimiento' : 'Sostener' : 'Omitido'}</span></span><div class="mas"><button data-a="dur" data-k="${k}" data-n="-5" aria-label="Menos">${ic('menos')}</button><b>${mmss(i.s)}</b><button data-a="dur" data-k="${k}" data-n="5" aria-label="Más">${ic('mas')}</button></div></div>`; }).join('')}
      <div class="fila" style="margin:14px 0 70px"><button class="btn sec" data-a="${mia ? 'edita' : 'copia'}">${ic('lapiz')}${mia ? 'Editar' : 'Personalizar'}</button><button class="btn sec" data-a="comparte">${ic('comp')}Compartir</button></div>
      <div class="pie"><button class="btn" data-a="empieza" ${t ? '' : 'disabled'}>${ic('play', 1)}Empezar</button></div>`; d.scrollTop = y; d._q = q;
  }; d._pinta();
}
function verEj(id) { const e = EX[id]; capa(`<div class="q t0" style="height:min(64vw,300px);border-radius:24px" data-anim="${id}"></div><h2 style="font-size:26px;margin:18px 0 2px">${e.n}</h2><p class="mut" style="margin-bottom:18px">${e.ar.map(a => AREAS[a]).filter(Boolean).join(', ') || 'Relajación'}${e.lado ? ' · por lados' : ''}</p><ol class="pasos">${e.p1.map(p => `<li>${p}</li>`).join('')}</ol><div class="caja"><b>Cuídate</b><p>${e.tip}</p></div>${e.z.length ? '<p class="mut sm" style="margin:12px 0">En naranja, la zona que más trabaja.</p>' : ''}<button class="btn sec" style="margin-top:12px" data-a="cierra">Cerrar</button>`, 'velo').style.zIndex = 32; }

const limpio = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function buscar(inicial = '') {
  const d = capa(`${cab('Buscar')}<label class="busca">${ic('busca')}<input id="qb" placeholder="Cadera, dormir, gato…" autocomplete="off" aria-label="Buscar"></label><div id="res"></div>`);
  const f = () => { const t = limpio($('#qb', d).value.trim()); const rs = todas().filter(q => limpio(q.n + ' ' + q.d + ' ' + q.m + ' ' + zonasDe(q).map(a => AREAS[a]).join(' ')).includes(t)), es = EJ.filter(e => limpio(e.n + ' ' + e.en + ' ' + e.ar.map(a => AREAS[a]).join(' ')).includes(t));
    $('#res', d).innerHTML = (rs.length ? '<h2>Rutinas</h2>' + rs.map(q => filaR(q)).join('') : '') + (es.length ? '<h2>Ejercicios</h2>' + es.map(filaE).join('') : '') || '<p class="mut" style="margin-top:20px">Nada con ese nombre. Prueba con una zona del cuerpo.</p>'; };
  $('#qb', d).value = inicial; $('#qb', d).oninput = f; f(); if (!inicial) $('#qb', d).focus();
}
const filaE = e => `<button class="item" data-a="ejer" data-id="${e.id}">${mini(e.id)}<span><h3>${e.n}</h3><span class="mut sm">${e.ar.map(a => AREAS[a]).filter(Boolean).join(', ') || 'Relajación'}</span></span></button>`;
function zona(a) { const rs = todas().map(q => [zonasDe(q).indexOf(a), q]).filter(x => x[0] >= 0 && x[0] < 4).sort((x, y) => x[0] - y[0]); capa(`${cab(AREAS[a])}<h2>Rutinas</h2>${rs.map(x => filaR(x[1])).join('')}<h2>Ejercicios</h2>${EJ.filter(e => e.ar.includes(a)).map(filaE).join('')}`); }

/* ---- generador por palabras ---- */
function genera(txt) {
  const t = ' ' + limpio(txt) + ' ', has = (...w) => w.some(x => t.includes(x));
  const NUM = { cinco: 5, siete: 7, diez: 10, quince: 15, veinte: 20, treinta: 30 }; let m = +(t.match(/(\d+)\s*(m|min)/)?.[1] || 0);
  if (!m) for (const k in NUM) if (t.includes(' ' + k + ' ')) m = NUM[k]; if (!m && has('media hora')) m = 30; m = Math.min(60, Math.max(2, m || 8));
  const W = { cuello: ['cuello', 'cervical', 'nuca'], hombros: ['hombro'], pecho: ['pecho'], lumbar: ['espalda baja', 'lumbar', 'cintura'], espalda: ['espalda', 'postura', 'columna'], cadera: ['cadera', 'psoas'], gluteos: ['gluteo', 'piriforme', 'ciatic'], isquios: ['isquio', 'femoral', 'pierna'], cuadriceps: ['cuadricep', 'muslo', 'pierna'], aductores: ['aductor', 'ingle', 'split'], pantorrillas: ['pantorrilla', 'gemelo', 'tobillo', 'pie ', 'pies', 'pierna', 'correr'], brazos: ['muneca', 'antebrazo', 'brazo', 'teclado'] };
  const cui = new Set(S.aj.cuida); let u = t;
  for (const c in CUID) { const w = limpio(c).replace(/s$/, ''), re = new RegExp(`(sin |cuid\\w* |evit\\w* |proteg\\w* )([a-z]+ ){0,3}?${w}\\w*`); const k = u.match(re); if (k) { cui.add(c); u = u.replace(k[0], ' '); } }
  if (has('lumbar', 'espalda baja')) u = u.replace('espalda baja', 'lumbar');
  let z = Object.keys(W).filter(a => W[a].some(x => u.includes(x))); 
  const pos = has('silla', 'oficina', 'escritorio') ? ['silla'] : has('acostad', 'cama') ? ['acostado'] : has('de pie', 'parado', 'sin colchoneta') ? ['pie'] : has('dormir', 'noche', 'sueno') ? ['acostado', 'suelo'] : null;
  const din = has('antes de', 'calentar', 'calentamiento', 'dinamic'), sua = has('suave', 'dormir', 'noche', 'relaj', 'facil', 'principiante'), dur = has('intens', 'fuerte', 'avanzad', 'dificil');
  const niv = dur ? 3 : sua ? 1 : Math.max(2, S.aj.nivel); if (!z.length) z = S.aj.foco.length ? S.aj.foco : [];
  let c = EJ.filter(e => e.id !== 'reposo' && e.niv <= niv && !(e.cu || []).some(x => cui.has(x)) && (pos || e.pos !== 'silla') && (!pos || pos.includes(e.pos) || pos[0] === 'silla' && e.c));
  const p = e => (z.length ? e.ar.filter(a => z.includes(a)).length * 4 - e.ar.filter(a => !z.includes(a)).length * .5 : 1) + (din ? e.din ? 4 : -2 : 0) + (dur ? e.niv : 0) + Math.random() * 2;
  let o = c.map(e => [p(e), e]).filter(x => !z.length || x[1].ar.some(a => z.includes(a))).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  if (!o.length) return null;
  const s = din ? 30 : m >= 20 ? 45 : m <= 4 ? 25 : sua ? 45 : 35, it = [], sue = pos?.includes('acostado') && sua; let q = m * 60 - (sue ? 60 : 0);
  const el = []; for (const e of o) { const x = s * (e.lado ? 2 : 1); if (q < x * .6) { if (q < 25) break; continue; } el.push(e); q -= x; }
  if (!el.length) el.push(o[0]);
  const ord = { silla: 0, pie: 1, suelo: 2, acostado: 3 }; el.sort((a, b) => ord[a.pos] - ord[b.pos] || (b.din ? 1 : 0) - (a.din ? 1 : 0));
  const uso = el.reduce((a, e) => a + (e.lado ? 2 : 1), 0), tm = Math.min(90, Math.max(15, Math.round((m * 60 - (sue ? 60 : 0)) / uso / 5) * 5));
  el.forEach(e => it.push({ e: e.id, s: tm })); if (sue) it.push({ e: 'reposo', s: 60 });
  return { id: 'm' + Date.now(), n: (z.length ? z.slice(0, 2).map(a => AREAS[a]).join(' y ').replace(/ y (.)/, (_, l) => ' y ' + l.toLowerCase()) : sua ? 'Rutina suave' : 'Rutina a tu medida') + ` en ${m} min`, d: '', m: 'día', c: Math.floor(Math.random() * 4), it, corta: tm === 90 };
}

/* ---- editor ---- */
function elige(act, hecho) {
  let sel = [...act], ar = '', po = '';
  const d = capa(`${cab('Elige ejercicios')}<label class="busca">${ic('busca')}<input id="qe" placeholder="Buscar" autocomplete="off" aria-label="Buscar ejercicio"></label><div class="tira" style="margin-top:10px" id="fp"></div><div class="tira" style="margin:8px -18px 14px" id="fa"></div><div class="reja" id="rj" style="padding-bottom:20px"></div><div class="pie"><button class="btn" id="ok"></button></div>`);
  const f = () => { const t = limpio($('#qe', d).value);
    $('#fp', d).innerHTML = [['', 'Todas'], ...Object.entries(POS)].map(([k, v]) => `<button class="chip ${po === k ? 'on' : ''}" data-p="${k}">${v}</button>`).join(''); $('#fa', d).innerHTML = Object.entries(AREAS).map(([k, v]) => `<button class="chip ${ar === k ? 'on' : ''}" data-z="${k}">${v}</button>`).join('');
    $('#rj', d).innerHTML = EJ.filter(e => (!ar || e.ar.includes(ar)) && (!po || e.pos === po) && limpio(e.n + e.en).includes(t)).map((e, i) => { const n = sel.indexOf(e.id); return `<button data-e="${e.id}" class="${n >= 0 ? 'on' : ''}" aria-pressed="${n >= 0}">${mini(e.id, 't' + EJ.indexOf(e) % 4)}${e.n}${n >= 0 ? `<span class="n">${n + 1}</span>` : ''}</button>`; }).join('') || '<p class="mut" style="grid-column:1/-1">Ningún ejercicio cumple esos filtros.</p>';
    $('#ok', d).textContent = sel.length ? `Seguir con ${sel.length}` : 'Elige al menos uno'; $('#ok', d).disabled = !sel.length; };
  $('#qe', d).oninput = f; d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('p' in b.dataset) { const l = $('#fp', d).scrollLeft; po = b.dataset.p; f(); $('#fp', d).scrollLeft = l; } else if (b.dataset.z) { const l = $('#fa', d).scrollLeft; ar = ar === b.dataset.z ? '' : b.dataset.z; f(); $('#fa', d).scrollLeft = l; } else if (b.dataset.e) { const i = sel.indexOf(b.dataset.e); i < 0 ? sel.push(b.dataset.e) : sel.splice(i, 1); f(); } else if (b.id === 'ok') { cierra(); hecho(sel); } }); f();
}
function editor(q0) {
  const q = structuredClone(q0), d = capa(''), nueva = !S.mias.some(x => x.id === q.id);
  const f = () => { const y = d.scrollTop, nom = $('#nm', d); if (nom) q.n = nom.value;
    d.innerHTML = `${cab(nueva ? 'Nueva rutina' : 'Editar rutina')}<label class="mut sm" for="nm">Nombre</label><input class="in" id="nm" maxlength="40" value="${esc(q.n)}" placeholder="Mi rutina"><div class="fila" style="margin:12px 0">${[0, 1, 2, 3].map(i => `<button class="t${i}" data-c="${i}" aria-label="Color ${i + 1}" style="flex:1;border-radius:14px;${q.c === i ? 'box-shadow:0 0 0 3px var(--hot)' : ''}"></button>`).join('')}</div>
      <p style="font-weight:650">${mins(q.it.reduce((t, i) => t + i.s * (EX[i.e].lado ? 2 : 1), 0))} en total</p>
      ${q.it.map((i, k) => `<div class="caja" style="padding:10px 12px;margin-top:8px"><div class="fila">${mini(i.e, 't' + q.c).replace('class="q', 'style="width:52px;height:52px" class="q')}<h3 style="flex:1">${EX[i.e].n}</h3><button class="bi" data-x="${k}" aria-label="Quitar">${ic('x')}</button></div><div class="fila ent"><div class="fila" style="gap:0"><button class="bi" data-m="${k}" data-n="-1" aria-label="Subir">${ic('sube')}</button><button class="bi" data-m="${k}" data-n="1" aria-label="Bajar">${ic('baja')}</button></div><div class="mas"><button data-t="${k}" data-n="-5" aria-label="Menos">${ic('menos')}</button><b>${mmss(i.s)}</b><button data-t="${k}" data-n="5" aria-label="Más">${ic('mas')}</button></div></div></div>`).join('')}
      <button class="btn sec" style="margin-top:12px" id="add">${ic('mas')}Agregar o quitar ejercicios</button>${nueva ? '' : '<button class="btn sec" style="margin-top:10px;color:var(--hot)" id="del">Borrar rutina</button>'}<div style="height:40px"></div><div class="pie"><button class="btn" id="gu" ${q.it.length ? '' : 'disabled'}>Guardar</button></div>`; d.scrollTop = y; };
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.c) q.c = +D.c; else if (D.x) q.it.splice(+D.x, 1); else if (D.m) { const k = +D.m, j = k + +D.n; if (j < 0 || j >= q.it.length) return; [q.it[k], q.it[j]] = [q.it[j], q.it[k]]; } else if (D.t) q.it[+D.t].s = Math.min(600, Math.max(5, q.it[+D.t].s + +D.n));
    else if (b.id === 'add') { q.n = $('#nm', d).value; elige(q.it.map(i => i.e), s => { const v = [...q.it]; q.it = [...v.filter(i => s.includes(i.e)), ...s.filter(x => !v.some(i => i.e === x)).map(x => ({ e: x, s: 30 }))]; f(); }); return; }
    else if (b.id === 'gu') { q.n = $('#nm', d).value.trim() || 'Mi rutina'; delete q.corta; const i = S.mias.findIndex(x => x.id === q.id); i < 0 ? S.mias.unshift(q) : S.mias[i] = q; delete S.dur[q.id]; guarda(); cierra(); const a = pila.at(-1); if (a?._q?.id === q.id) a._pinta(); else { while (pila.length) cierra(); tab = 'crear'; verRuta(q); } pinta(); aviso('Rutina guardada'); return; }
    else if (b.id === 'del') { confirma('¿Borrar esta rutina?', 'Tu historial y tu racha se conservan.', 'Borrar', () => { const u = foto(); S.mias = S.mias.filter(x => x.id !== q.id); S.fav = S.fav.filter(x => x !== q.id); guarda(); while (pila.length) cierra(); pinta(); aviso('Rutina borrada', u); }); return; } else return; f(); }); f();
}
const codigo = q => 'JUNCO:' + btoa(unescape(encodeURIComponent(JSON.stringify([q.n, q.it.map(i => [i.e, i.s])]))));
function decod(t) { try { const [n, it] = JSON.parse(decodeURIComponent(escape(atob(t.match(/JUNCO:([A-Za-z0-9+/=]+)/)[1])))); const v = it.filter(i => EX[i[0]]).map(i => ({ e: i[0], s: Math.min(600, Math.max(5, +i[1] || 30)) })); return v.length ? { id: 'm' + Date.now(), n: String(n).slice(0, 40), d: '', m: 'día', c: 0, it: v } : null; } catch (e) { return null; } }

/* ---- ajustes ---- */
const sw = (k, t) => `<button class="op" role="switch" aria-checked="${!!S.aj[k]}" data-sw="${k}"><span>${t}</span><span class="sw ${S.aj[k] ? 'on' : ''}"></span></button>`;
const htmlSon = () => `<div class="caja" style="padding:4px 18px">${sw('sonFin', 'Sonido al terminar cada ejercicio')}${sw('sonTrans', 'Sonido al terminar el cambio')}${sw('voz', 'Decir el nombre del ejercicio')}
  <label class="op"><span>Volumen de sonidos</span><input type="range" min="0" max="1" step=".1" value="${S.aj.vol}" data-r="vol" style="accent-color:var(--hot)"></label><label class="op"><span>Volumen de voz</span><input type="range" min="0" max="1" step=".1" value="${S.aj.volVoz}" data-r="volVoz" style="accent-color:var(--hot)"></label></div><h2>Tiempo entre ejercicios</h2><div class="chips">${[0, 3, 5, 10, 15, 20].map(n => `<button class="chip ${S.aj.trans === n ? 'on' : ''}" data-v="trans" data-n="${n}">${n ? n + ' s' : 'Sin pausa'}</button>`).join('')}</div>`;
const multi = (k, o) => `<div class="chips">${Object.entries(o).map(([i, t]) => `<button class="chip ${S.aj[k].includes(i) ? 'on' : ''}" data-l="${k}" data-n="${i}">${t}</button>`).join('')}</div>`;
function ajustes(solo) {
  const d = capa('', solo ? 'velo' : 'capa'), raiz = () => solo ? d.firstChild : d; if (solo) d.style.zIndex = 34;
  const f = () => { const e = raiz(), y = e.scrollTop; e.innerHTML = solo ? `<h2 style="margin-top:0">Sonido y tiempos</h2>${htmlSon()}<button class="btn" style="margin-top:20px" data-a="cierra">Listo</button>` : `${cab('Ajustes')}
    
    <h2>Sonido y tiempos</h2>${htmlSon()}
    <h2>Apariencia</h2><div class="chips">${[['auto', 'Como el teléfono'], ['claro', 'Clara'], ['osc', 'Oscura']].map(([i, t]) => `<button class="chip ${S.aj.tema === i ? 'on' : ''}" data-v="tema" data-n="${i}">${t}</button>`).join('')}</div>
    <h2>Tu nivel</h2><div class="chips">${['Empezando', 'Con práctica', 'Avanzado'].map((t, i) => `<button class="chip ${S.aj.nivel === i + 1 ? 'on' : ''}" data-v="nivel" data-n="${i + 1}">${t}</button>`).join('')}</div>
    <h2>Quiero trabajar</h2>${multi('foco', AREAS)}<h2>Debo cuidar</h2>${multi('cuida', CUID)}<p class="mut sm" style="margin-top:10px">Te avisa si una rutina carga esas zonas y las evita al armar rutinas. No reemplaza a un fisioterapeuta.</p>
    <h2>Tus datos</h2><button class="btn sec" id="cop">Guardar copia de seguridad</button><label class="btn sec" style="margin-top:10px">Restaurar una copia<input type="file" id="res" accept="application/json,.json" style="display:none"></label>
    <p class="mut sm" style="margin:22px 0">Junco 1.0. Dibujos, textos y rutinas propios. Letra Onest, con licencia SIL OFL. Si algo duele, para.</p>`; e.scrollTop = y; };
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset, A = S.aj;
    if (D.sw) { A[D.sw] = !A[D.sw]; if (D.sw === 'rec' && A.rec) N?.pedirAvisos(); if (D.sw === 'sonFin' && A.sonFin) suena(); if (D.sw === 'voz' && A.voz) habla('Gato y vaca'); } else if (D.v) A[D.v] = D.v === 'tema' ? D.n : +D.n; else if (D.l) { const l = A[D.l], i = l.indexOf(D.n); i < 0 ? l.push(D.n) : l.splice(i, 1); } else if (D.dia) { const n = +D.dia, i = A.recD.indexOf(n); i < 0 ? A.recD.push(n) : A.recD.splice(i, 1); }
    else if (b.id === 'cop') { const t = JSON.stringify(S); if (N) N.respaldo('junco-' + dd() + '.json', t); else bajaCopia('junco-' + dd() + '.json', t); return; } else return; aplica(); f(); });
  d.addEventListener('input', e => { const k = e.target.dataset.r; if (k) { S.aj[k] = +e.target.value; guarda(); } });
  d.addEventListener('change', async e => { if (e.target.dataset.r === 'vol') suena(); if (e.target.id === 'rh' && e.target.value) { S.aj.recH = e.target.value; aplica(); } if (e.target.id === 'res' && e.target.files[0]) { const t = await e.target.files[0].text(); let o; try { o = JSON.parse(t); } catch (x) { } if (!o || !Array.isArray(o.log) || !o.aj) { aviso('Ese archivo no es una copia de Junco'); return; } confirma('¿Reemplazar tus datos?', `La copia trae ${o.log.length} sesiones. Lo que hay ahora se reemplaza.`, 'Restaurar', () => { const u = foto(); carga(t); aplica(); f(); pinta(); aviso('Copia restaurada', () => { u(); aplica(); }); }); e.target.value = ''; } });
  d._fin = () => solo ? 0 : pinta(); f();
}
const oscSis = matchMedia('(prefers-color-scheme:dark)');
function aplica() { const o = S.aj.tema === 'osc' || S.aj.tema === 'auto' && oscSis.matches; document.documentElement.classList.toggle('osc', o); N?.barra(o); N?.recordatorio(S.aj.rec, S.aj.recH, S.aj.recD.join(',')); guarda(); }
oscSis.addEventListener('change', aplica);

function restaurar() {
  const d = capa(`<h2 style="margin-top:0">Restaurar una racha</h2><p class="mut">Marca de una vez varios días seguidos.</p><label class="op"><span>¿Cuántos días?</span><input class="in" style="width:110px" type="number" inputmode="numeric" min="1" max="3650" id="rn" value="7"></label><label class="op"><span>Último día</span><input class="in" style="width:170px" type="date" id="ru" max="${dd()}" value="${dd()}"></label><button class="btn" style="margin-top:16px" id="rk">Marcar días</button>`, 'velo');
  $('#rk', d).onclick = () => { const n = Math.min(3650, Math.floor(+$('#rn', d).value)), h = $('#ru', d).value; if (!(n > 0) || !h || h > dd()) { aviso('Revisa los días y la fecha'); return; } const u = foto(); for (let i = 0, x = h; i < n; i++, x = mueve(x, -1)) S.marcas[x] = 1; guarda(); cierra(); mesV = deDia(h); mesV.setDate(1); pinta(); aviso(`${n} días marcados`, u); };
}

/* ---- sonido ---- */
let ctx; function suena(suave) { const v = S.aj.vol; if (!v) return; try { if (S.aj.bajar) N?.atenuar(); ctx = ctx || new AudioContext(); ctx.resume(); const t = ctx.currentTime + .02; for (const [f, d] of suave ? [[660, 0]] : [[523, 0], [784, .16]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(v * .5, t + d + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + 1.1); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + 1.2); } } catch (e) { } }
function habla(t) { if (N) N.voz(t, S.aj.volVoz); else if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(t); u.lang = 'es'; u.volume = S.aj.volVoz; speechSynthesis.cancel(); speechSynthesis.speak(u); } }

/* ---- reproductor ---- */
let R = null;
function empieza(q, serie) {
  const c = conDur(q), pasos = []; c.it.forEach(i => { if (i.s) { pasos.push({ ...i }); if (EX[i.e].lado) pasos.push({ ...i, dos: 1 }); } }); if (!pasos.length) return;
  const d = document.createElement('div'); d.id = 'rep'; d.className = tono(q); document.body.append(d);
  R = { capas: pila.length, q, serie, pasos, i: 0, d, hecho: 0, pausa: false, ult: performance.now() }; pantalla(true); try { ctx = ctx || new AudioContext(); ctx.resume(); } catch (e) { } ponPaso(0, true);
}
function ponPaso(i, trans) {
  R.i = i; const p = R.pasos[i], e = EX[p.e]; R.tr = trans && S.aj.trans ? S.aj.trans : 0; R.t = 0; R.dur = p.s; R.a0 = performance.now(); R.ult = performance.now();
  R.d.innerHTML = `<div class="agua"></div><div class="fila"><button class="bi" data-a="salir" aria-label="Salir">${ic('x')}</button><b style="flex:1;text-align:center">${i + 1} de ${R.pasos.length}</b><button class="bi" data-a="son" aria-label="Sonido y tiempos">${ic('son')}</button></div><div class="seg">${R.pasos.map((_, k) => `<i class="${k <= i ? 'h' : ''}"></i>`).join('')}</div><div class="g"><svg viewBox="${rig(e).box}"></svg></div><div class="fila" style="justify-content:center;gap:4px"><h1 style="font-size:28px;text-align:center">${e.n}</h1><button class="bi" data-a="ejer" data-id="${e.id}" aria-label="Instrucciones">${ic('info')}</button></div><p style="text-align:center;min-height:24px;margin-bottom:8px" class="es"></p><div class="t" role="timer"></div><div class="ctl"><button data-a="ant" aria-label="Anterior">${ic('ant')}</button><button class="pl" data-a="pausa" aria-label="Pausa"></button><button data-a="sig" aria-label="Siguiente">${ic('sig')}</button></div>`;
  R.svg = $('.g svg', R.d); R.agua = $('.agua', R.d); R.txt = $('.t', R.d); R.es = $('.es', R.d); R.flip = !!p.dos; botonP(); if (S.aj.voz) habla(e.n + (e.lado ? p.dos ? ', otro lado' : ', primer lado' : ''));
  if (S.aj.vibra && i) N?.vibrar(60); pasoR(performance.now());
}
const botonP = () => { const b = $('.pl', R.d); b.innerHTML = ic(R.pausa ? 'play' : 'pausa', R.pausa); b.setAttribute('aria-label', R.pausa ? 'Seguir' : 'Pausa'); };
function pausaR(v) { if (!R) return; R.pausa = v; R.ult = performance.now(); botonP(); }
function pasoR() {
  const t = performance.now(), dt = Math.max(0, (t - R.ult) / 1000); R.ult = t; const p = R.pasos[R.i], e = EX[p.e];
  if (!R.pausa) { if (R.tr > 0) { R.tr -= dt; if (R.tr <= 0) { R.tr = 0; if (S.aj.sonTrans) suena(1); } } else { R.t += dt; R.hecho += Math.min(dt, 1); } }
  if (R.t >= R.dur) { if (S.aj.sonFin) suena(); if (R.i + 1 < R.pasos.length) ponPaso(R.i + 1, true); else finR(true); return; }
  const lado = e.lado ? p.dos ? 'Otro lado' : 'Primer lado' : e.din && e.id !== 'reposo' ? 'Muévete con la respiración' : 'Respira y sostén'; R.es.textContent = R.pausa ? 'En pausa' : R.tr ? 'Prepárate' + (e.lado ? ' · ' + lado.toLowerCase() : '') : lado;
  R.txt.textContent = R.tr ? Math.ceil(R.tr) : mmss(Math.ceil(R.dur - R.t)); R.txt.style.opacity = R.tr ? .5 : 1; R.agua.style.transform = `scaleY(${R.t / R.dur})`;
  let k, g; if (quieto.matches) [k, g] = [1, 1]; else if (e.din || R.tr) [k, g] = phase(e, (t - R.a0) / 1000); else { const s = Math.min(1, R.t / 2.4), f = Math.min(1, (R.dur - R.t) / 1.6); k = ease(s) * ease(f); g = k; k *= 1 - .03 * (1 - Math.cos(R.t * 1.5)) / 2; }
  R.svg.innerHTML = figure(e, k, g, R.flip);
}
function finR(ok) {
  const r = R; R = null; r.d.remove(); pantalla(false); if (!ok) return; const antes = dias().has(dd());
  S.log.push({ id: Date.now(), d: dd(), r: r.q.id, n: r.q.n, s: Math.round(r.hecho) }); if (S.marcas[dd()] === 0) delete S.marcas[dd()];
  if (r.serie) S.serie[r.serie] = (S.serie[r.serie] || 0) + 1; guarda(); while (pila.length) cierra(); pinta(1); if (S.aj.vibra) N?.vibrar(220);
  const n = racha(), s = SER.find(x => x.id === r.serie); capa(`<div style="min-height:100%;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:10px;padding-top:var(--top)"><svg viewBox="0 0 90 100" height="180" style="margin:0 auto">${junco(Math.min(100, 30 + n * 4))}</svg><h1>${antes ? 'Otra sesión hecha' : n === 1 ? 'Primer día en pie' : `${n} días seguidos`}</h1><p class="mut">${esc(r.q.n)}, ${mins(r.hecho)}.${s ? (S.serie[s.id] >= s.dias.length ? ` Terminaste ${s.n}.` : ` Vas en el día ${S.serie[s.id]} de ${s.dias.length} de ${s.n}.`) : ''}</p><div style="height:18px"></div><button class="btn" data-a="cierra">Listo</button></div>`);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && R) pausaR(true); if (!document.hidden && !R) pinta(); });

/* ---- acciones ---- */
const ACC = {
  tab(b) { if (tab === b.dataset.id) { $('#app').scrollTo({ top: 0, behavior: 'smooth' }); return; } tab = b.dataset.id; pinta(1); },
  cierra() { cierra(); if (!pila.length) pinta(); }, ruta(b) { verRuta(ruta(b.dataset.id)); }, ejer(b) { if (R) pausaR(true); verEj(b.dataset.id); }, zona(b) { zona(b.dataset.id); }, buscar() { buscar(); },
  catalogo() { capa(`${cab('Ejercicios')}${Object.entries(POS).map(([k, t]) => `<h2>${t}</h2>${EJ.filter(e => e.pos === k).map(filaE).join('')}`).join('')}`); }, ajustes() { ajustes(); }, son() { if (R) pausaR(true); ajustes(true); },
  serie(b) { const s = SER.find(x => x.id === b.dataset.id), n = S.serie[s.id] || 0; if (n >= s.dias.length) { confirma(`¿Repetir ${s.n}?`, 'Empiezas otra vez desde el día 1.', 'Repetir', () => { S.serie[s.id] = 0; guarda(); pinta(); }); return; }
    capa(`${cab(s.n)}<p class="mut" style="margin-bottom:12px">${s.d}</p>${s.dias.map((r, i) => `<div style="${i === n ? '' : 'opacity:' + (i < n ? .5 : .8)}">${filaR(ruta(r), `Día ${i + 1}${i < n ? ', hecho' : ''}`).replace('data-a="ruta"', i === n ? `data-a="dserie" data-s="${s.id}"` : 'data-a="ruta"')}</div>`).join('')}<div class="pie"><button class="btn" data-a="dserie" data-s="${s.id}" data-id="${s.dias[n]}">Ir al día ${n + 1}</button></div>`); },
  dserie(b) { verRuta(ruta(b.dataset.id), b.dataset.s); },
  fav(b) { const q = pila.at(-1)._q, i = S.fav.indexOf(q.id); if (!ruta(q.id)) { S.mias.unshift(q); } i < 0 ? S.fav.unshift(q.id) : S.fav.splice(i, 1); guarda(); pila.at(-1)._pinta(); aviso(i < 0 ? 'Agregada a favoritas' : 'Quitada de favoritas'); },
  dur(b) { const d = pila.at(-1), q = d._q, k = +b.dataset.k, a = S.dur[q.id] || (S.dur[q.id] = q.it.map(i => i.s)); a[k] = Math.min(600, Math.max(0, (a[k] ?? q.it[k].s) + +b.dataset.n)); guarda(); d._pinta(); },
  omite() { const d = pila.at(-1), q = d._q; S.dur[q.id] = conDur(q).it.map(i => EX[i.e].cu?.some(c => S.aj.cuida.includes(c)) ? 0 : i.s); guarda(); d._pinta(); },
  copia() { const q = conDur(pila.at(-1)._q); editor({ ...structuredClone(q), id: ruta(q.id) ? 'm' + Date.now() : q.id, n: ruta(q.id) ? q.n + ' (mía)' : q.n, it: q.it.filter(i => i.s) }); }, edita() { const q = pila.at(-1)._q; editor({ ...conDur(q), it: conDur(q).it.filter(i => i.s) }); },
  comparte() { const q = conDur(pila.at(-1)._q), t = `${q.n}\n${q.it.filter(i => i.s).map(i => `• ${EX[i.e].n}: ${i.s} s${EX[i.e].lado ? ' por lado' : ''}`).join('\n')}\n\n${codigo({ ...q, it: q.it.filter(i => i.s) })}`; if (N) N.compartir(t); else if (navigator.share) navigator.share({ text: t }).catch(() => {}); else navigator.clipboard?.writeText(t).then(() => aviso('Rutina copiada')); },
  empieza() { const d = pila.at(-1); empieza(d._q, d._serie); }, 'ej-pide'(b) { $('#pide').value = b.textContent; },
  armar() { const t = $('#pide').value.trim(); if (!t) { aviso('Escribe qué necesitas'); return; } const q = genera(t); if (!q) { aviso('No hay ejercicios que cumplan todo eso'); return; } verRuta(q); if (q.corta) aviso('Hay pocos ejercicios así; quedó más corta'); },
  nueva() { elige([], s => editor({ id: 'm' + Date.now(), n: '', d: '', m: 'día', c: 0, it: s.map(e => ({ e, s: 30 })) })); },
  pegar() { const d = capa(`<h2 style="margin-top:0">Pegar código</h2><textarea class="in" rows="4" id="cj" placeholder="JUNCO:…" aria-label="Código"></textarea><button class="btn" style="margin-top:14px" id="ck">Abrir rutina</button>`, 'velo'); $('#ck', d).onclick = () => { const q = decod($('#cj', d).value); if (!q) { aviso('Ese código no es válido'); return; } cierra(); verRuta(q); }; },
  mes(b) { mesV = new Date(mesV.getFullYear(), mesV.getMonth() + +b.dataset.id, 1); pinta(); }, dia(b) { const d = b.dataset.id, u = foto(), si = dias().has(d); if (si) { if (S.log.some(l => l.d === d)) S.marcas[d] = 0; else delete S.marcas[d]; } else S.marcas[d] = 1; guarda(); pinta(); aviso(`${bonito(d)}: ${si ? 'quitado' : 'marcado'}`, u); },
  borralog(b) { const u = foto(); S.log = S.log.filter(l => l.id !== +b.dataset.id); guarda(); pinta(); aviso('Sesión borrada', u); }, restaurar() { restaurar(); },
  pausa() { pausaR(!R.pausa); }, salir() { window.atras(); }, ant() { ponPaso(R.t > 4 ? R.i : Math.max(0, R.i - 1), false); }, sig() { R.i + 1 < R.pasos.length ? ponPaso(R.i + 1, true) : R.hecho >= 20 ? finR(true) : confirma('Fue muy corta', 'Con menos de 20 segundos no cuenta para tu racha.', 'Terminar sin guardar', () => finR(false)); }
};
document.addEventListener('click', e => { if (e.target.classList?.contains('velo')) { cierra(); return; } const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACC[b.dataset.a]?.(b); });
window.margen = (a, b) => { const r = document.documentElement.style; r.setProperty('--top', a + 'px'); r.setProperty('--bot', b + 'px'); };
let candado = null;
async function pantalla(si) { try { if (si) { const c = await navigator.wakeLock?.request('screen'); if (R) { candado?.release(); candado = c; } else c?.release(); } else { candado?.release(); candado = null; } } catch (e) { } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && R) pantalla(true); });
function bajaCopia(n, t) {
  const f = new File([t], n, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) { navigator.share({ files: [f] }).catch(() => { }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
function instalar() { capa(`<h2 style="margin-top:0">Instala Junco en tu iPhone</h2><ol class="pasos"><li>Abre este enlace en Safari.</li><li>Toca Compartir. Si no lo ves, está en el menú de los tres puntos.</li><li>Elige "Agregar a inicio" y confirma.</li></ol><p class="mut" style="margin-bottom:16px">Hazlo antes de empezar: lo que guardes en Safari no pasa a la app instalada.</p><button class="btn" data-a="cierra">Entendido</button>`, 'velo'); }
carga(lee()); aplica(); pinta(1); navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone) instalar();
