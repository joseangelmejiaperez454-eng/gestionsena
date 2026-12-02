# Gestión académica SENA

Aplicativo web con formularios para **listar, agregar, editar y eliminar** registros de seis tablas
(programas, aprendices, instructores, cursos, matrículas y calificaciones).
Los datos viven en `db.json`, que **json-server** convierte en una API REST en `http://localhost:3000`.
La página (HTML, CSS y JavaScript) consume esa API con `fetch`, y la misma API se prueba con **Postman**.

## Tecnologías
- HTML5, CSS3 y JavaScript (sin frameworks)
- [json-server](https://github.com/typicode/json-server) 0.17 como API y base de datos
- Node.js y npm
- Postman para pruebas

## Cómo funciona
```
 Página (index.html + js/app.js)  ──fetch──▶  API json-server (localhost:3000)  ──lee/escribe──▶  db.json
 Postman                          ──HTTP───▶  API json-server (localhost:3000)
```
1. `db.json` es la base de datos: cada clave (`aprendices`, `cursos`, ...) es una tabla.
2. `npm start` ejecuta json-server, que crea automáticamente un endpoint por cada tabla.
3. La página pide y envía datos a esos endpoints. Todo lo que se crea, edita o elimina se guarda en `db.json`.

## Requisitos
- [Node.js](https://nodejs.org/en)

## Cómo ejecutarlo
```bash
git clone https://github.com/joseangelmejiaperez454-eng/gestionsena.git
cd gestionsena
npm install
npm start
```
Deja esa terminal abierta y abre `index.html` en el navegador (doble clic).
Arriba a la izquierda debe aparecer **Conectado a json-server**.

## Endpoints de la API
Cada tabla (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas`, `calificaciones`) tiene:

| Método | Ruta | Acción |
|--------|------|--------|
| GET | `/aprendices` | Listar todos |
| GET | `/aprendices/1` | Obtener uno por id |
| POST | `/aprendices` | Crear (el id lo genera el servidor) |
| PUT | `/aprendices/1` | Reemplazar el registro completo |
| PATCH | `/aprendices/1` | Editar solo algunos campos |
| DELETE | `/aprendices/1` | Eliminar |

## Cómo lo usa la página (`js/app.js`)
```js
// GET: listar
const lista = await fetch("http://localhost:3000/aprendices").then(r => r.json());

// POST: crear
await fetch("http://localhost:3000/aprendices", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombres: "Sofía", apellidos: "Torres", estado: "Activo" })
});

// DELETE: eliminar
await fetch("http://localhost:3000/aprendices/1", { method: "DELETE" });
```

## Estructura del proyecto
```
db.json                                        Base de datos (6 tablas)
index.html                                     Estructura de la interfaz
css/styles.css                                 Estilos
js/app.js                                      Lógica CRUD (fetch: GET, POST, PATCH, DELETE)
postman/gestion-sena.postman_collection.json   Colección para probar la API
package.json                                   Script `npm start` y dependencia json-server
.gitignore                                     Excluye node_modules
```

## Relaciones entre tablas
- `cursos.instructorId` → `instructores.id`
- `matriculas.aprendizId` → `aprendices.id`
- `matriculas.cursoId` → `cursos.id`
- `calificaciones.matriculaId` → `matriculas.id`

La página muestra nombres en lugar de ids, usa listas desplegables para elegir las relaciones
y no permite eliminar un registro que otra tabla esté usando.

## Pruebas con Postman
1. Con el servidor corriendo (`npm start`), abre Postman → **Import**.
2. Selecciona `postman/gestion-sena.postman_collection.json`.
3. Ejecuta las peticiones de cada carpeta en orden (o usa **Runner**): GET, POST, GET por id, PUT, PATCH y DELETE.
   El POST guarda el id creado en la variable `{{id}}` y las siguientes peticiones lo usan.
4. La variable `baseUrl` es `http://localhost:3000`; cámbiala si usas otro puerto.

## Problemas comunes
- **"Sin conexión" en la página:** el servidor no está corriendo. Ejecuta `npm start` y recarga con `F5`.
- **`Port 3000 is already in use`:** hay otro servidor abierto. Ciérralo con `Ctrl + C` o cambia el puerto en `package.json` y en `API` de `js/app.js`.
- **`File db.json not found`:** estás en otra carpeta. Entra a la del proyecto antes de `npm start`.

## Autor
Angel Mejía · Tecnólogo en Análisis y Desarrollo de Software · SENA
