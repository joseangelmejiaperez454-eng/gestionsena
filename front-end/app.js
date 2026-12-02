/* ============ CONFIGURACIÓN ============ */
const API = "http://localhost:3000";

const nombreCompleto = r => `${r.nombres} ${r.apellidos}`;

/* Descripción de cada entidad (tabla) del db.json.
   t = tipo de campo: text | email | number | date | textarea | select | bool | fk */
const ENT = {
  programas: {
    titulo: "Programas", singular: "programa", label: r => `${r.codigo} - ${r.nombre}`,
    campos: [
      { k: "nombre", l: "Nombre", t: "text", req: true },
      { k: "codigo", l: "Código", t: "text", req: true },
      { k: "nivel", l: "Nivel", t: "select", opts: ["Técnico", "Tecnólogo", "Especialización"], req: true },
      { k: "duracion", l: "Duración (meses)", t: "number", min: 1, req: true },
      { k: "estado", l: "Estado", t: "bool", si: "Activo", no: "Inactivo" }
    ]
  },
  aprendices: {
    titulo: "Aprendices", singular: "aprendiz", label: nombreCompleto,
    campos: [
      { k: "documento", l: "Documento", t: "text", req: true },
      { k: "nombres", l: "Nombres", t: "text", req: true },
      { k: "apellidos", l: "Apellidos", t: "text", req: true },
      { k: "correo", l: "Correo", t: "email", req: true },
      { k: "telefono", l: "Teléfono", t: "text" },
      { k: "fechaNacimiento", l: "Fecha de nacimiento", t: "date" },
      { k: "ciudad", l: "Ciudad", t: "text" },
      { k: "estado", l: "Estado", t: "select", opts: ["Activo", "Inactivo"], req: true }
    ]
  },
  instructores: {
    titulo: "Instructores", singular: "instructor", label: nombreCompleto,
    campos: [
      { k: "documento", l: "Documento", t: "text", req: true },
      { k: "nombres", l: "Nombres", t: "text", req: true },
      { k: "apellidos", l: "Apellidos", t: "text", req: true },
      { k: "correo", l: "Correo", t: "email", req: true },
      { k: "especialidad", l: "Especialidad", t: "text" },
      { k: "estado", l: "Estado", t: "bool", si: "Activo", no: "Inactivo" }
    ]
  },
  cursos: {
    titulo: "Cursos", singular: "curso", label: r => r.nombre,
    campos: [
      { k: "nombre", l: "Nombre", t: "text", req: true },
      { k: "descripcion", l: "Descripción", t: "textarea" },
      { k: "horas", l: "Horas", t: "number", min: 1, req: true },
      { k: "instructorId", l: "Instructor", t: "fk", ref: "instructores", req: true },
      { k: "estado", l: "Estado", t: "select", opts: ["Disponible", "No disponible"], req: true }
    ]
  },
  matriculas: {
    titulo: "Matrículas", singular: "matrícula",
    label: r => `${etiqueta("aprendices", r.aprendizId)} → ${etiqueta("cursos", r.cursoId)}`,
    campos: [
      { k: "aprendizId", l: "Aprendiz", t: "fk", ref: "aprendices", req: true },
      { k: "cursoId", l: "Curso", t: "fk", ref: "cursos", req: true },
      { k: "fechaMatricula", l: "Fecha de matrícula", t: "date", req: true },
      { k: "estado", l: "Estado", t: "select", opts: ["Matriculado", "Retirado", "Finalizado"], req: true }
    ]
  },
  calificaciones: {
    titulo: "Calificaciones", singular: "calificación", label: r => `Nota ${r.nota}`,
    campos: [
      { k: "matriculaId", l: "Matrícula", t: "fk", ref: "matriculas", req: true },
      { k: "nota", l: "Nota (0 a 5)", t: "number", min: 0, max: 5, step: 0.1, req: true },
      { k: "observacion", l: "Observación", t: "text" },
      { k: "fecha", l: "Fecha", t: "date", req: true }
    ]
  }
};
/* ======================================= */

const $ = id => document.getElementById(id);
const data = {};          // data[recurso] = [registros]
let actual = "programas"; // pestaña activa
let editandoId = null;

/* ---------- utilidades ---------- */
function etiqueta(res, id) {
  const r = (data[res] || []).find(x => String(x.id) === String(id));
  return r ? ENT[res].label(r) : `(id ${id} no existe)`;
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, error) {
  const t = $("toast");
  t.textContent = msg; t.className = "ver" + (error ? " error" : "");
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = "", 2800);
}
function valorMostrado(campo, reg) {
  const v = reg[campo.k];
  if (campo.t === "fk") return etiqueta(campo.ref, v);
  if (campo.t === "bool") return v ? campo.si : campo.no;
  return v ?? "";
}

/* ---------- API ---------- */
async function api(ruta, opciones) {
  const r = await fetch(`${API}/${ruta}`, opciones && {
    ...opciones, headers: { "Content-Type": "application/json" }
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.status === 204 ? null : r.json();
}

async function cargarTodo() {
  try {
    const recursos = Object.keys(ENT);
    const listas = await Promise.all(recursos.map(r => api(r)));
    recursos.forEach((r, i) => data[r] = listas[i]);
    $("estado").textContent = "● Conectado a json-server";
    $("estado").className = "ok";
    $("aviso").style.display = "none";
  } catch (e) {
    Object.keys(ENT).forEach(r => data[r] = data[r] || []);
    $("estado").textContent = "● Sin conexión";
    $("estado").className = "error";
    $("aviso").style.display = "block";
    $("aviso").innerHTML = `No se pudo conectar con <code>${API}</code>.<br>
      Abre una terminal en la carpeta <code>server</code> y ejecuta <code>npm start</code>, luego recarga esta página.<br>
      <small>Detalle: ${esc(e.message)}</small>`;
  }
  pintarMenu();
  pintarTabla();
}

/* ---------- interfaz ---------- */
function pintarMenu() {
  $("menu").innerHTML = Object.keys(ENT).map(r =>
    `<button data-tab="${r}" class="${r === actual ? "activo" : ""}">
       ${ENT[r].titulo}<span class="n">${(data[r] || []).length}</span>
     </button>`).join("");
}

function pintarTabla() {
  const e = ENT[actual];
  $("titulo").textContent = e.titulo;
  const q = $("buscar").value.trim().toLowerCase();

  const filas = (data[actual] || []).filter(reg =>
    !q || e.campos.some(c => String(valorMostrado(c, reg)).toLowerCase().includes(q)));

  $("thead").innerHTML = "<tr><th>ID</th>" + e.campos.map(c => `<th>${c.l}</th>`).join("") + "<th>Acciones</th></tr>";
  $("tbody").innerHTML = filas.map(reg => {
    const celdas = e.campos.map(c => {
      const v = esc(valorMostrado(c, reg));
      if (c.k === "estado") {
        const bueno = reg.estado === true || ["Activo", "Disponible", "Matriculado", "Finalizado"].includes(reg.estado);
        return `<td><span class="chip ${bueno ? "bien" : "mal"}">${v}</span></td>`;
      }
      return `<td title="${v}">${v}</td>`;
    }).join("");
    return `<tr><td>${esc(reg.id)}</td>${celdas}
      <td class="acc">
        <button data-editar="${esc(reg.id)}">Editar</button>
        <button data-borrar="${esc(reg.id)}" class="peligro">Eliminar</button>
      </td></tr>`;
  }).join("");
  $("vacio").hidden = filas.length > 0;
}

/* ---------- formulario ---------- */
function campoHTML(c, valor) {
  const req = c.req ? "required" : "";
  const marca = c.req ? ' <span class="req">*</span>' : "";
  let input;
  if (c.t === "textarea") {
    input = `<textarea name="${c.k}" rows="3" ${req}>${esc(valor)}</textarea>`;
  } else if (c.t === "select") {
    input = `<select name="${c.k}" ${req}>` + c.opts.map(o =>
      `<option ${o === valor ? "selected" : ""}>${o}</option>`).join("") + "</select>";
  } else if (c.t === "bool") {
    const v = valor === undefined ? true : valor;
    input = `<select name="${c.k}"><option value="true" ${v ? "selected" : ""}>${c.si}</option>
             <option value="false" ${!v ? "selected" : ""}>${c.no}</option></select>`;
  } else if (c.t === "fk") {
    const lista = data[c.ref] || [];
    input = `<select name="${c.k}" ${req}><option value="">Selecciona…</option>` + lista.map(r =>
      `<option value="${esc(r.id)}" ${String(r.id) === String(valor) ? "selected" : ""}>${esc(ENT[c.ref].label(r))}</option>`).join("") + "</select>";
  } else {
    const extra = [c.min !== undefined ? `min="${c.min}"` : "", c.max !== undefined ? `max="${c.max}"` : "", c.step ? `step="${c.step}"` : ""].join(" ");
    input = `<input name="${c.k}" type="${c.t}" value="${esc(valor)}" ${extra} ${req}>`;
  }
  return `<label>${c.l}${marca}${input}</label>`;
}

function abrirModal(reg) {
  const e = ENT[actual];
  editandoId = reg ? reg.id : null;
  $("modalTitulo").textContent = (reg ? "Editar " : "Agregar ") + e.singular;
  $("campos").innerHTML = e.campos.map(c => campoHTML(c, reg ? reg[c.k] : undefined)).join("");
  $("modal").showModal();
}

function leerForm() {
  const obj = {};
  const fd = new FormData($("form"));
  ENT[actual].campos.forEach(c => {
    let v = fd.get(c.k);
    if (c.t === "number" || c.t === "fk") v = v === "" || v === null ? "" : (isNaN(v) ? v : Number(v));
    if (c.t === "bool") v = v === "true";
    obj[c.k] = v;
  });
  return obj;
}

async function guardar(ev) {
  ev.preventDefault();
  const cuerpo = leerForm();
  try {
    if (editandoId !== null) await api(`${actual}/${editandoId}`, { method: "PUT", body: JSON.stringify(cuerpo) });
    else await api(actual, { method: "POST", body: JSON.stringify(cuerpo) });
    $("modal").close();
    toast(editandoId !== null ? "Cambios guardados" : "Registro creado");
    await cargarTodo();
  } catch (e) { toast("No se pudo guardar: " + e.message, true); }
}

/* No deja borrar un registro que otra tabla está usando */
function enUso(res, id) {
  for (const [nombre, ent] of Object.entries(ENT)) {
    for (const c of ent.campos) {
      if (c.t === "fk" && c.ref === res && (data[nombre] || []).some(r => String(r[c.k]) === String(id)))
        return ENT[nombre].titulo.toLowerCase();
    }
  }
  return null;
}

async function borrar(id) {
  const uso = enUso(actual, id);
  if (uso) return toast(`No se puede eliminar: está relacionado con ${uso}. Elimina primero esos registros.`, true);
  if (!confirm("¿Eliminar este registro? Esta acción no se puede deshacer.")) return;
  try {
    await api(`${actual}/${id}`, { method: "DELETE" });
    toast("Registro eliminado");
    await cargarTodo();
  } catch (e) { toast("No se pudo eliminar: " + e.message, true); }
}

/* ---------- eventos ---------- */
$("menu").addEventListener("click", ev => {
  const b = ev.target.closest("[data-tab]"); if (!b) return;
  actual = b.dataset.tab; $("buscar").value = "";
  pintarMenu(); pintarTabla();
});
$("buscar").addEventListener("input", pintarTabla);
$("btnNuevo").addEventListener("click", () => abrirModal(null));
$("cancelar").addEventListener("click", () => $("modal").close());
$("form").addEventListener("submit", guardar);
$("tbody").addEventListener("click", ev => {
  const ed = ev.target.closest("[data-editar]");
  const bo = ev.target.closest("[data-borrar]");
  if (ed) abrirModal(data[actual].find(r => String(r.id) === ed.dataset.editar));
  if (bo) borrar(bo.dataset.borrar);
});

cargarTodo();
