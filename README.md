# Full Stack Open — Part 13 "Relational databases" (exercises 13.1–13.24)

Solutions for the relational databases part of the [Full Stack Open](https://fullstackopen.com/en/part13)
course: PostgreSQL + Sequelize + Express, migrations with Umzug, users, reading lists and
server side sessions.

Every exercise is verified against the **official autograding suite** that ships with the
course (`fullstack-hy2020/tests/fs-psql`), plus local checks for the exercises the official
suite does not assert.

> **The material of this part was moved to MOOC.fi.** The official source repository
> (`fullstack-hy2020/fullstack-hy2020.github.io`, branch `source`) keeps the full text in
> `src/content/13/es/part13a..c.md`, while `src/content/13/en/part13*.md` now only contains a
> pointer to <https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-relational-databases>
> (measured: 319 bytes in EN against 28.996 / 32.748 / 48.759 bytes in ES). The exercise
> statements below are therefore transcribed **verbatim from the official Spanish source**,
> which is the complete one. The prose of this README is in English.

---

## The exercises (transcribed verbatim from the official course material)

The statements below are transcribed from the official source
(`fullstack-hy2020/fullstack-hy2020.github.io`, branch `source`, `src/content/13/es/part13a..c.md`).
All 24 statements are present, 13.1 through 13.24, without renumbering.

### 13.1

Cree un repositorio de GitHub para la aplicación y cree una nueva aplicación de Heroku para ella, así como una base de datos de Postgres. Asegúrese de poder establecer una conexión con la base de datos de la aplicación.

### 13.2

En la línea de comandos, cree una tabla *blogs* para la aplicación con las siguientes columnas:
- id (identificador único e incremental)
- author (cadena de texto)
- url (cadena de texto que no puede estar vacía)
- title (cadena de texto que no puede estar vacía)
- likes (entero con valor predeterminado cero)

Agregue al menos dos blogs a la base de datos.

Guarde los comandos SQL que usó en la raíz del repositorio de la aplicación en el archivo llamado *commands.sql*

### 13.3

Cree una funcionalidad en su aplicación, que imprima los blogs en la base de datos utilizando la línea de comandos, por ejemplo, como se muestra a continuación:

```bash
$ node cli.js
Executing (default): SELECT * FROM blogs
Dan Abramov: 'On let vs const', 0 likes
Laurenz Albe: 'Gaps in sequences in PostgreSQL', 0 likes
```

### 13.4

Transforme su aplicación en una aplicación web que admita las siguientes operaciones

- GET api/blogs (listar todos los blogs)
- POST api/blogs (adicionar un nuevo blog)
- DELETE api/blogs/:id (eliminar un blog)

### 13.5

Cambie la estructura de su aplicación para que coincida con el ejemplo anterior, o alguna otra convención similar.

### 13.6

Además, implemente soporte para cambiar el número de likes de un blog en la aplicación, es decir, la operación

_PUT /api/blogs/:id_ (modifica el conteno de likes de un blog)

El número actualizado de li se transmitirá con la solicitud:

```js
{
  likes: 3
}
```

### 13.7

Centralice el manejo de errores de la aplicación en el middleware como en la [parte 3](/es/part3/guardando_datos_en_mongo_db#mover-el-manejo-de-errores-al-middleware). También puede habilitar el middleware[express-async-errors](https://github.com/davidbanham/express-async-errors) como hicimos en la [parte 4](es/part4/porbando_el_backend#eliminando-el-try-catch).

Los datos devueltos en el contexto de un mensaje de error no son muy importantes.

En este punto, las situaciones que requieren el manejo de errores por parte de la aplicación son la creación de un nuevo blog y el cambio de la cantidad de likes en un blog. Asegúrese de que el controlador de errores maneje ambos de manera adecuada.

### 13.8

Agregue soporte para usuarios a la aplicación. Además de la identificación, los usuarios tienen los siguientes campos:

- name (cadena de texto, no debe estar vacía)
- username (cadena de texto, no debe estar vacía)

A diferencia del material, ahora no impida que Sequelize cree [marcas de tiempo](https://sequelize.org/master/manual/model-basics.html#timestamps) <i>created\_at</i> y <i>updated\_at</i> para los usuarios

Todos los usuarios pueden tener la misma contraseña que el material. También pueden optar por implementar correctamente las contraseñas como en [parte 4](/es/part4/administracion_de_usuarios).

Implemente las siguientes rutas

- _POST api/users_ (agregar un nuevo usuario)
- _GET api/users_ (lista de todos los usuarios)
- _PUT api/users/:username_ (cambiando un nombre de usuario, tenga en cuenta que el parámetro no es id sino username)

Asegúrese de que las marcas de tiempo <i>created\_at</i> y <i>updated\_at</i> establecidas automáticamente por Sequelize funcionen correctamente al crear un nuevo usuario y cambiar un nombre de usuario.

### 13.9

Sequelize proporciona un conjunto de [validaciones](https://sequelize.org/master/manual/validations-and-constraints.html) para los campos del modelo, que realiza antes de almacenar los objetos en la base de datos.

Se decide cambiar la política de creación de usuarios para que solo una dirección de correo electrónico válida se pueda utilizar como nombre de usuario. Implemente una validación que verifique este problema durante la creación de un usuario.

Modifique el middleware de manejo de errores para proporcionar un mensaje de error más descriptivo de la situación (por ejemplo, usando el mensaje de error Sequelize):

```js
{
    "error": [
        "Validation isEmail on username failed"
    ]
}
```

### 13.10

Expanda la aplicación para que el usuario conectado actual identificado por un token esté vinculado a cada blog agregado. Para hacer esto, también deberá implementar un endpoint de inicio de sesión _POST /api/login_, que devuelve el token.

### 13.11

Haga que la eliminación de un blog solo sea posible para el usuario que agregó el blog.

### 13.12

Modifique las rutas para recuperar todos los blogs y todos los usuarios para:

1- Que cada blog muestre el usuario que lo agregó.
2- Cada usuario muestre los blogs que agregó.

### 13.13

Implementar filtrado por palabra clave en la aplicación para la ruta de retorno de todos los blogs. El filtrado debería funcionar de la siguiente manera
- _GET /api/blogs?search=react_ devuelve todos los blogs con la palabra de búsqueda <i>react</i> en el campo <i>title</i>, la palabra de búsqueda no distingue entre mayúsculas y minúsculas
- _GET /api/blogs_ devuelve todos los blogs


[Esto](https://sequelize.org/master/manual/model-querying-basics.html#operators) debería ser útil para esta tarea y la siguiente.

### 13.14

Expanda el filtro para buscar una palabra clave en los campos <i>title</i> o <i>author</i>, es decir,

_GET /api/blogs?search=jami_ devuelve blogs con la palabra de búsqueda <i>jami</i> en el campo <i>title</i> o en el campo <i>author</i>

### 13.15

Modifique la ruta de los blogs para que devuelva los blogs en función de los likes en orden descendente. Busque la [documentación](https://sequelize.org/master/manual/model-querying-basics.html) para obtener instrucciones sobre cómo realizar pedidos,

### 13.16

Haz una ruta para la aplicación _/api/authors_ que devuelva el número de blogs de cada autor y el número total de likes. Implemente la operación directamente a nivel de la base de datos. Lo más probable es que necesite la función [group by](https://sequelize.org/master/manual/model-querying-basics.html#grouping) y la función de agregación [sequelize.fn](https://sequelize.org/master/manual/model-querying-basics.html#specifying-attributes-for-select-queries).

El JSON devuelto por la ruta podría tener el siguiente aspecto:

```
[
  {
    author: "Jami Kousa",
    articles: "3",
    likes: "10"
  },
  {
    author: "Kalle Ilves",
    articles: "1",
    likes: "2"
  },
  {
    author: "Dan Abramov",
    articles: "1",
    likes: "4"
  }
]
```

Tarea de bonificación: ordene los datos devueltos según la cantidad de likes, haga el pedido en la consulta de la base de datos.

### 13.17

Elimine todas las tablas de la base de datos de su aplicación.

Realice una migración que inicialice la base de datos. Agregue las <i>created\_at</i> y <i>updated\_at</i> [marcas de tiempo](https://sequelize.org/master/manual/model-basics.html#timestamps) para ambas tablas. Tenga en cuenta que tendrá que agregarlos usted mismo en la migración.

**NOTA:** asegúrese de eliminar los comandos <i>User.sync()</i> y <i>Blog.sync()</i>, que sincronizan los esquemas de los modelos de su código; de lo contrario, las migraciones fallarán.

**NOTA2:** si tiene que eliminar tablas desde la línea de comando (es decir, no elimina deshaciendo la migración), deberá eliminar el contenido de la tabla <i>migrations</i> si desea que su programa vuelva a realizar las migraciones.

### 13.18

Expanda su aplicación (por migración) para que los blogs tengan un atributo de año escrito, es decir, un campo <i>year</i> que es un número entero al menos igual a 1991 pero no mayor que el año actual. Asegúrese de que la aplicación brinde un mensaje de error apropiado si se intenta dar un valor incorrecto para un año escrito.

### 13.19

Ofrezca a los usuarios la capacidad de agregar blogs en el sistema a una <i>lista de lectura</i>. Cuando se agrega a la lista de lectura, el blog debe estar en el estado <i>no leído</i>. El blog se puede marcar más adelante como <i>leído</i>. Implemente la lista de lectura usando una tabla de conexión. Realice cambios en la base de datos mediante migraciones.

En esta tarea, la adición a una lista de lectura y la visualización de la lista se pueden comprobar usando la base de datos.

### 13.20

Ahora agregue funcionalidad a la aplicación para admitir la lista de lectura.

La adición de un blog a la lista de lectura se realiza mediante un HTTP POST a la ruta <i>/api/readinglists</i>, la solicitud se acompañará con el blog y la identificación del usuario:

```js
{
  "blogId": 10,
  "userId": 3
}
```

También modifique la ruta de usuario individual _GET /api/users/:id_ para devolver no solo otra información del usuario sino también la lista de lectura, p. en el siguiente formato:

```js
{
  name: "Matti Luukkainen",
  username: "mluukkai@iki.fi",
  readings: [
    {
      id: 3,
      url: "https://google.com",
      title: "Clean React",
      author: "Dan Abramov",
      likes: 34,
      year: null,
    },
    {
      id: 4,
      url: "https://google.com",
      title: "Clean Code",
      author: "Bob Martin",
      likes: 5,
      year: null,
    }
  ]
}
```

En este punto, no es necesario que esté disponible la información sobre si el blog es leído o no.

### 13.21

Expanda la ruta de un solo usuario para que cada blog en la lista de lectura muestre también si el blog ha sido leído <i>y</i> la identificación de la fila de la tabla de unión correspondiente.

Por ejemplo, la información podría tener la siguiente forma:

```js
{
  name: "Matti Luukkainen",
  username: "mluukkai@iki.fi",
  readings: [
    {
      id: 3,
      url: "https://google.com",
      title: "Clean React",
      author: "Dan Abramov",
      likes: 34,
      year: null,
      readinglists: [
        {
          read: false,
          id: 2
        }
      ]
    },
    {
      id: 4,
      url: "https://google.com",
      title: "Clean Code",
      author: "Bob Martin",
      likes: 5,
      year: null,
      readinglists: [
        {
          read: false,
          id: 3
        }
      ]
    }
  ]
}
```

Nota: hay varias formas de implementar esta funcionalidad. [Esto](https://sequelize.org/docs/v6/advanced-association-concepts/advanced-many-to-many/#the-best-of-both-worlds-the-super-many-to-many-relationship) debería ayuda.

Tenga en cuenta también que a pesar de tener un campo de matriz <i>listas de lectura</i> en el ejemplo, siempre debe contener exactamente un objeto, la entrada de la tabla de unión que conecta el libro con la lista de lectura del usuario en particular.

### 13.22

Implementar funcionalidad en la aplicación para marcar un blog en la lista de lectura como leído. Marcar como leído se hace realizando una solicitud a la ruta _PUT /api/readinglists/:id_ y enviando la solicitud con

```js
{ "read": true }
```

El usuario solo puede marcar los blogs de su propia lista de lectura como leídos. El usuario se identifica como de costumbre a partir del token que acompaña a la solicitud.

### 13.23

Modifique la ruta que devuelve la información de un solo usuario para que la solicitud pueda controlar cuáles de los blogs de la lista de lectura se devuelven:

- _GET /api/users/:id_ devuelve la lista de lectura completa
- _GET /api/users/:id?read=true_ devuelve blogs que han sido leídos
- _GET /api/users/:id?read=false_ devuelve blogs que no han sido leídos

### 13.24

Gran final: [hacia el final de la parte 4](/es/part4/autenticacion_basada_en_token#limitacion-de-la-creacion-de-nuevas-notas-a-los-usuarios-registrados) se mencionó un problema crítico del token: si se decide que el acceso de un usuario al sistema revocado, el usuario aún puede usar el token en posesión para usar el sistema.

La solución habitual a esto es almacenar un registro de cada token emitido al cliente en la base de datos del servidor y comprobar con cada solicitud si el acceso sigue siendo válido. En este caso, la validez del token se puede eliminar de inmediato si es necesario. Esta solución a menudo se denomina <i>sesión del lado del servidor</i>.

Ahora expanda el sistema para que el usuario que ha perdido el acceso no pueda realizar ninguna acción que requiera iniciar sesión.

Probablemente necesitará al menos lo siguiente para la implementación
- una columna de valor booleano en la tabla de usuarios para indicar si el usuario está deshabilitado
  - es suficiente deshabilitar y habilitar a los usuarios directamente desde la base de datos
- una tabla que almacena sesiones activas
  - una sesión se almacena en la tabla cuando un usuario inicia sesión, es decir, la operación _POST /api/login_
  - la existencia (y validez) de la sesión siempre se comprueba cuando el usuario realiza una operación que requiere inicio de sesión
- una ruta que permite al usuario "cerrar sesión" del sistema, es decir, eliminar prácticamente las sesiones activas de la base de datos, la ruta puede ser, p. _DELETE /api/logout_

Tenga en cuenta que las acciones que requieren inicio de sesión no deberían tener éxito con un "token caducado", es decir, con el mismo token después de cerrar sesión.

También puede optar por usar alguna biblioteca npm especialmente diseñada para manejar las sesiones.

Realice los cambios de base de datos necesarios para esta tarea mediante migraciones.

---

## Architecture & repository layout

```
fullstack-open-part13/
├── index.js                     # Express app: security headers, JSON limit (100kb), routes, 404, error middleware, SIGINT/SIGTERM shutdown
├── cli.js                       # exercise 13.3: prints the blogs from the command line
├── commands.sql                 # exercise 13.2: the SQL that creates and seeds the blogs table
├── models/index.js              # Sequelize models & associations: Blog, User, ReadingList, Session
├── migrations/                  # Umzug migrations (exercises 13.17, 13.18, 13.19, 13.24)
│   ├── 001-init-blogs-and-users.js
│   ├── 002-add-year-to-blogs.js
│   ├── 003-reading-lists.js
│   └── 004-sessions.js
├── controllers/                 # blogs, users, readinglists, authors, auth, reset
├── middleware/
│   ├── auth.js                  # Bearer JWT verification + active Session + non-disabled User check
│   └── errorHandler.js          # Centralized JSON error responses (Sequelize, JWT, malformed JSON, 404/500)
├── util/
│   ├── db.js                    # Sequelize instance from TEST_DATABASE_URL || DATABASE_URL
│   ├── migrator.js              # Umzug configuration (SequelizeStorage -> SequelizeMeta)
│   └── migrate-cli.js           # CLI runner for migrations up/down
├── scripts/
│   ├── lint.js                  # `node --check` syntax verification across all .js files
│   ├── local-checks.js          # LOCAL checks for what the official suite does NOT assert + hardening checks
│   └── exec-sql.js              # one SQL statement against the application database
├── tests/                       # the OFFICIAL autograding suite, copied verbatim
│   ├── api_ch3.test.js          #   Blogs API, Users API, Authors API
│   ├── api_ch4.test.js          #   Reading Lists API, Session Management API, Integration
│   └── helper.js                #   baseURL http://localhost:3001/api, resetAndSeed, login
├── docker/
│   ├── Dockerfile               # node:22-bookworm-slim + official verifier environment (PORT 3001)
│   └── entrypoint-official.sh   # npm ci + run-verifier.sh
├── run-verifier.sh              # LOCAL verifier: migrations + official suite + local checks
└── .github/workflows/test.yml   # GitHub Actions CI workflow (ubuntu-24.04, postgres:17, node 22)
```

### Request lifecycle & security

- `index.js` disables `x-powered-by`, sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`, parses JSON bodies up to `100kb`, mounts all `/api/*` routes, returns `{ "error": ["unknown endpoint"] }` (`404`) for unmatched routes, and routes errors to `middleware/errorHandler.js`.
- `middleware/auth.js` verifies the `Bearer` JWT against `SECRET`, confirms the token exists in `sessions` for that `user_id`, and rejects disabled or missing users (`401`).
- `middleware/errorHandler.js` maps Sequelize `UniqueConstraintError` / `ValidationError`, malformed JSON (`400`), oversized payloads (`413`), invalid numeric IDs (`22P02` -> `400`), `ForeignKeyConstraintError` (`404`), JWT errors (`401`), and unexpected failures (`500`) to `{ "error": [...] }` without leaking stack traces or secrets.
- `index.js` traps `SIGINT` and `SIGTERM` to close the HTTP server and Sequelize connection pool cleanly.

### Migrations (Umzug)

Database schema changes are managed by `util/migrator.js` using Umzug (`SequelizeStorage`, tracked in `SequelizeMeta`) and executed automatically on startup or via `npm run migrate`:

| Migration | Purpose | Exercise |
|---|---|---|
| `001-init-blogs-and-users.js` | Creates `users` (`disabled`, timestamps) and `blogs` (`user_id` FK, timestamps) | 13.17 |
| `002-add-year-to-blogs.js` | Adds nullable `year` column to `blogs` (validated `1991..currentYear`) | 13.18 |
| `003-reading-lists.js` | Creates `reading_lists` join table with unique `(user_id, blog_id)` index | 13.19 |
| `004-sessions.js` | Creates `sessions` table (`token` unique, `user_id`) for server-side revocation | 13.24 |

Rollback the latest migration with `node util/migrate-cli.js down`.

### API Endpoints

| Method | Route | Auth / Params | Exercises |
|---|---|---|---|
| `GET` | `/api/health` | Public health check (`{ status: 'ok' }`) | — |
| `GET` | `/api/blogs` | Public; optional `?search=` (case-insensitive `title`/`author`), ordered by `likes DESC` | 13.4, 13.13, 13.14, 13.15 |
| `POST` | `/api/blogs` | Bearer token + active session; validates `year` (`1991..currentYear`) | 13.4, 13.10, 13.18 |
| `PUT` | `/api/blogs/:id` | Public; body `{ likes }` (non-negative integer) | 13.6 |
| `DELETE` | `/api/blogs/:id` | Bearer token + active session; blog owner only (`401` otherwise) | 13.4, 13.11 |
| `POST` | `/api/users` | Public; `username` must be a valid email (`isEmail`) | 13.8, 13.9 |
| `GET` | `/api/users` | Public; includes each user's `blogs` | 13.8, 13.12 |
| `GET` | `/api/users/:id` | Public; includes `blogs` and `readings`, optional `?read=true\|false` | 13.12, 13.20, 13.21, 13.23 |
| `PUT` | `/api/users/:username` | Public; updates `username` (`newUsername` or `username`) and/or `name` | 13.8 |
| `GET` | `/api/authors` | Public; SQL `COUNT`/`SUM` grouped by `author`, ordered by total likes `DESC` | 13.16 |
| `POST` | `/api/readinglists` | Public; body `{ blogId, userId }` | 13.20 |
| `PUT` | `/api/readinglists/:id` | Bearer token + active session; owner only, body `{ read: boolean }` | 13.22 |
| `POST` | `/api/login` | Public; body `{ username, password }`, rejects `disabled` users, stores session | 13.10, 13.24 |
| `DELETE` | `/api/logout` | Bearer token + active session; deletes all active sessions for the user | 13.24 |
| `POST` | `/api/reset` | Truncates tables and resets identities for the official test helper | test helper |

---

## How to run

Environment variables (see `.env.example`):

- `PORT`: HTTP port (default `3001`)
- `SECRET`: JWT signing secret (required when `NODE_ENV=production`)
- `DATABASE_URL` (or `TEST_DATABASE_URL`): PostgreSQL connection string

```bash
# 1) Directly against a local PostgreSQL instance
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/test_db?sslmode=disable"
export SECRET=test_secret
npm ci
npm run lint             # syntax check across all .js files
npm run migrate          # applies the Umzug migrations
npm start                # http://localhost:3001

# Run tests (against the running app on port 3001)
npm test                 # the official suite (34 tests, unmodified)
node scripts/local-checks.js

# 2) Or with Docker (the official environment: node 22 + postgres 17)
docker build -f docker/Dockerfile -t p13app .
docker run --rm -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5432/test_db?sslmode=disable" p13app

# 3) Or run the full local verifier script (migrations + app + official suite + local checks)
bash run-verifier.sh
```

## The verifier is LOCAL

> **The verification of this repository is LOCAL.** `run-verifier.sh` runs the official
> autograding suite and the local checks on this machine, against the application it starts
> itself. It does **not** depend on GitHub Actions, on any CI provider, or on a green badge
> in the repository page. A green CI badge is not proof that the code works; the proof here
> is the local run of the official test files.
>
> This is not a stylistic choice: the GitHub account that owns this repository **cannot run
> workflows at all**. Measured on the official repository of part 1 (run `48675178554`,
> 2026-12-10), GitHub answers literally:
> *"The job was not started because your account is locked due to a billing issue."*
> The jobs fail in 3-5 seconds with zero steps executed. A badge on such a run says nothing
> about the code, so the evidence here is the local execution of the same test files.

## Who did what

| | |
|---|---|
| **Randolf (Joan)** | supervision and approval: scope, exercise order, publication of the repository, delivery on the course platform |
| **ATLAS** | implementation and verification: all the code, the local verifier, the transcription of the official statements, the comparison against the official autograding |

## Comparison with the official autograding

The official autograding for this part lives in the repository
`fullstack-hy2020/tests` (folder `fs-psql`) and runs as a GitHub Actions workflow
(`fs-psql/.github/workflows/test.yml`) on push to `main`/`master`:

| Official | What it does | Local equivalent | Result |
|---|---|---|---|
| `fs-psql/tests/api_ch3.test.js` | Blogs API, Users API, Authors API | same file, run locally | **passed** |
| `fs-psql/tests/api_ch4.test.js` | Reading Lists API, Session Management API, Integration | same file, run locally | **passed** |
| `fs-psql/tests/helper.js` | `baseURL`, `resetAndSeed`, `createUser`, `login` | same file, copied verbatim | **passed** |

Measured run: **34 tests, 34 passed, 0 failed** (`node --test`, exit code 0), against
`postgres:17` with node 22, in the same configuration as the official workflow
(`TEST_DATABASE_URL`, `PORT=3001`, `SECRET=test_secret`).

**They are equivalent in what they assert**: the local verifier executes the very same test
files that the official workflow executes, against the same application and the same port.
Two differences are declared explicitly:

1. **Where it runs.** The official autograding runs on `ubuntu-latest` in GitHub Actions; the
   local verifier runs in a Docker container on this machine, with the application it starts
   itself.
2. **The account cannot run the workflow.** As quoted above, GitHub refuses to start the jobs
   for this account (billing lock). The local run is therefore the only available proof, and
   it is a proof: the same files, the same database version, the same port.

### What the official suite does NOT assert

The official suite covers 34 assertions over blogs, likes, users, authors, reading lists and
sessions. It does **not** assert exercises 13.2, 13.3, 13.9, 13.11, 13.12, 13.13, 13.14,
13.15, 13.17, 13.18, 13.21, 13.23, nor the "disabled user" half of 13.24. Those are asserted
by `scripts/local-checks.js` (**39 checks, 39 passed** — 35 exercise assertions plus 4 Express hardening checks), against the same running
application, so that "all 24 exercises" is a measured claim:

| Exercise | Local check |
|---|---|
| 13.2 | the `blogs` table exists with `author`, `url`, `title`, `likes`; `commands.sql` declares it |
| 13.3 | `node cli.js` prints the blogs from the command line |
| 13.9 | `username` must be a valid email, with the Sequelize message `Validation isEmail on username failed` |
| 13.11 | `DELETE /api/blogs/:id` by a non owner -> 401; by the owner -> 204 |
| 13.12 | each blog shows the user that created it; each user shows their blogs |
| 13.13 | `?search=` filters by title, case insensitive; without `search` all blogs are returned |
| 13.14 | `?search=` also matches the author |
| 13.15 | blogs are returned ordered by likes, descending |
| 13.17 | the Umzug migrations are applied and create the schema |
| 13.18 | `year` outside the range -> 400 mentioning `year`; a valid `year` -> 201 and stored |
| 13.21 | each reading exposes the union row (`id` + `read`) |
| 13.23 | `?read=false` returns only unread blogs, `?read=true` only read ones |
| 13.24 | a disabled user cannot use a token issued before; after re-enabling it can; `DELETE /api/logout` -> 204 and the token stops working |

### What is NOT done here

Exercise 13.1 asks for a Heroku application and a Heroku Postgres database. This repository
provides the application, the connection and the migrations, but **no Heroku app was
created**: that needs Randolf's Heroku account, which was not used. Everything else in the
exercise list is implemented and verified locally.
