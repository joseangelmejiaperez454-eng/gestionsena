# Gestión académica SENA

Aplicativo web con formularios para **listar, agregar, editar y eliminar** registros de seis tablas
(programas, aprendices, instructores, cursos, matrículas y calificaciones).
Los datos viven en `server/db.json`, que **json-server** convierte en una API REST en `http://localhost:3000`.
La página (`front-end/`) consume esa API con `fetch`.

## Tecnologías
- HTML5, CSS3 y JavaScript (sin frameworks)
- [json-server](https://github.com/typicode/json-server) 0.17 como API y base de datos
- Node.js y npm

## Cómo funciona
```
 front-end/ (index.html + app.js)  ──fetch──▶  API json-server (localhost:3000)  ──lee/escribe──▶  server/db.json
```
1. `server/db.json` es la base de datos: cada clave (`aprendices`, `cursos`, ...) es una tabla.
2. `npm start` dentro de `server/` ejecuta `json-server`, que crea automáticamente un endpoint por cada tabla.
3. El cliente en `front-end/` pide y envía datos a esos endpoints. Todo lo que se crea, edita o elimina se guarda en `server/db.json`.

## Requisitos
- [Node.js](https://nodejs.org/en)

## Cómo ejecutarlo
1. Entra a la carpeta `server/`, instala las dependencias e inicia el servidor:
   ```bash
   cd server
   npm install
   npm start
   ```
2. Deja esa terminal abierta y abre `front-end/index.html` en tu navegador (o usa Live Server).
   Abajo a la izquierda debe aparecer **Conectado a json-server**.

## Estructura del proyecto
```
server/
  db.json          Base de datos (6 tablas)
  package.json     Script `npm start` y dependencia json-server
  package-lock.json
front-end/
  index.html       Estructura de la interfaz
  styles.css       Estilos
  app.js           Lógica CRUD (fetch: GET, POST, PUT, DELETE)
.gitignore         Excluye node_modules
README.md          Documentación del proyecto
```

## Endpoints de la API
Cada tabla (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas`, `calificaciones`) tiene:

| Método | Ruta | Acción |
|--------|------|--------|
| GET | `/aprendices` | Listar todos |
| GET | `/aprendices/1` | Obtener uno por id |
| POST | `/aprendices` | Crear (el id lo genera el servidor) |
| PUT | `/aprendices/1` | Actualizar el registro completo |
| PATCH | `/aprendices/1` | Editar solo algunos campos |
| DELETE | `/aprendices/1` | Eliminar |

## Cómo lo usa la página (`front-end/app.js`)
```js
// GET: listar
const lista = await fetch("http://localhost:3000/aprendices").then(r => r.json());

// POST: crear
await fetch("http://localhost:3000/aprendices", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombres: "Sofía", apellidos: "Torres", estado: "Activo" })
});

// PUT: actualizar
await fetch("http://localhost:3000/aprendices/1", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombres: "Sofía", apellidos: "Torres", estado: "Activo" })
});

// DELETE: eliminar
await fetch("http://localhost:3000/aprendices/1", { method: "DELETE" });
```

## Relaciones entre tablas
- `cursos.instructorId` → `instructores.id`
- `matriculas.aprendizId` → `aprendices.id`
- `matriculas.cursoId` → `cursos.id`
- `calificaciones.matriculaId` → `matriculas.id`

La página muestra nombres en lugar de ids, usa listas desplegables para elegir las relaciones
y no permite eliminar un registro que otra tabla esté usando.

## Problemas comunes
- **"Sin conexión" en la página:** el servidor no está corriendo. Entra a `server/`, ejecuta `npm start` y recarga con `F5`.
- **`Port 3000 is already in use`:** hay otro servidor abierto. Ciérralo con `Ctrl + C` o cambia el puerto en `server/package.json` y en `API` de `front-end/app.js`.
- **`File db.json not found`:** estás en otra carpeta. Entra a `server/` antes de `npm start`.

## Autor
Angel Mejía · Tecnólogo en Análisis y Desarrollo de Software · SENA
