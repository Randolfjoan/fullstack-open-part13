#!/usr/bin/env node
/**
 * LOCAL checks for the exercises that the OFFICIAL autograding suite does NOT assert.
 *
 * The official suite (fullstack-hy2020/tests/fs-psql -> tests/api_ch3.test.js and
 * tests/api_ch4.test.js) covers blogs CRUD, likes, users, authors, reading lists and
 * sessions. It does NOT assert exercises 13.2, 13.3, 13.9, 13.11, 13.12, 13.13, 13.14,
 * 13.15, 13.17, 13.18, 13.21, 13.23, nor the "disabled user" half of 13.24. Those are
 * asserted here, against the same running application, so that "all 24 exercises" is a
 * MEASURED claim and not a wish.
 *
 * Exit code 0 means every check passed.
 */
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')

const BASE = process.env.BASE_URL || 'http://localhost:3001/api'
const results = []
let failed = 0

const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  if (!ok) failed += 1
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' - ' + detail : ''}`)
}

const req = async (method, path, { body, token } = {}) => {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  // The server closes idle keep-alive sockets; the client may pick one that is
  // being closed at that exact moment (UND_ERR_SOCKET: other side closed).
  // That is a transport race, not an application failure, so it is retried once.
  let lastError = null
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch { json = text }
      return { status: res.status, body: json }
    } catch (error) {
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw lastError
}

const sql = (statement) => {
  const out = execFileSync('node', ['scripts/exec-sql.js', statement], { encoding: 'utf8' })
  try { return JSON.parse(out) } catch { return out }
}

const main = async () => {
  // ---- 13.2 / 13.17: the table exists with the required columns -----------------
  const columns = sql(
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'blogs' ORDER BY ordinal_position"
  )
  const columnNames = Array.isArray(columns) ? columns.map((c) => c.column_name) : []
  record('13.2 la tabla blogs existe con author, url, title, likes',
    ['id', 'author', 'url', 'title', 'likes'].every((c) => columnNames.includes(c)),
    columnNames.join(','))

  const migrations = sql('SELECT name FROM "SequelizeMeta" ORDER BY name')
  record('13.17 las migraciones de Umzug estan aplicadas',
    Array.isArray(migrations) && migrations.length >= 4,
    Array.isArray(migrations) ? migrations.map((m) => m.name).join(',') : String(migrations))

  const reset = await req('POST', '/reset')
  record('reset de la base de datos (endpoint que usa la suite oficial)', reset.status === 200, `status=${reset.status}`)

  // ---- 13.8: create users ------------------------------------------------------
  const u1 = await req('POST', '/users', { body: { username: 'alice@example.com', name: 'Alice', password: 'pw-alice' } })
  const u2 = await req('POST', '/users', { body: { username: 'bob@example.com', name: 'Bob', password: 'pw-bob' } })
  record('13.8 POST /api/users crea un usuario',
    u1.status === 201 && !!u1.body.id && u2.status === 201, `status=${u1.status}/${u2.status}`)

  // ---- 13.9: username must be a valid email ------------------------------------
  const bad = await req('POST', '/users', { body: { username: 'not-an-email', name: 'Bad' } })
  const badMsg = JSON.stringify(bad.body)
  record('13.9 validacion isEmail sobre username, con el mensaje de Sequelize',
    bad.status === 400 && badMsg.includes('isEmail') && badMsg.includes('username'),
    `status=${bad.status} body=${badMsg.slice(0, 140)}`)

  // ---- 13.10: login ------------------------------------------------------------
  const login = await req('POST', '/login', { body: { username: 'alice@example.com', password: 'pw-alice' } })
  const tokenA = login.body && login.body.token
  record('13.10 POST /api/login devuelve token, username y name',
    login.status === 200 && !!tokenA && login.body.username === 'alice@example.com' && login.body.name === 'Alice',
    `status=${login.status}`)

  const loginB = await req('POST', '/login', { body: { username: 'bob@example.com', password: 'pw-bob' } })
  const tokenB = loginB.body && loginB.body.token
  record('13.10 el login de un segundo usuario tambien emite token', loginB.status === 200 && !!tokenB)

  // ---- 13.4 / 13.10: create blogs ----------------------------------------------
  const blogA = await req('POST', '/blogs', {
    token: tokenA,
    body: { title: 'React patterns', author: 'alice@example.com', url: 'https://example.com/react' },
  })
  record('13.4 POST /api/blogs autenticado crea el blog con likes=0',
    blogA.status === 201 && blogA.body.likes === 0, `status=${blogA.status}`)
  record('13.10 el blog queda vinculado al usuario que lo creo',
    !!(blogA.body && blogA.body.user) && blogA.body.user.username === 'alice@example.com',
    JSON.stringify(blogA.body && blogA.body.user))

  const blogB = await req('POST', '/blogs', {
    token: tokenB,
    body: { title: 'Clean Code', author: 'Jami Kousa', url: 'https://example.com/clean' },
  })
  record('13.4 segundo blog creado', blogB.status === 201 && blogB.body.likes === 0)

  const noAuth = await req('POST', '/blogs', { body: { title: 'x', author: 'y', url: 'z' } })
  record('13.10 POST /api/blogs sin token -> 401', noAuth.status === 401, `status=${noAuth.status}`)

  // ---- 13.6: change the number of likes ----------------------------------------
  const likes = await req('PUT', `/blogs/${blogA.body.id}`, { body: { likes: 5 } })
  record('13.6 PUT /api/blogs/:id modifica el contador de likes',
    likes.status === 200 && likes.body.likes === 5, `status=${likes.status}`)

  // ---- 13.13 / 13.14: keyword filtering ----------------------------------------
  const searchTitle = await req('GET', '/blogs?search=react')
  record('13.13 busqueda por palabra clave en title, sin distinguir mayusculas',
    searchTitle.status === 200 && searchTitle.body.length === 1 && searchTitle.body[0].title === 'React patterns',
    `n=${searchTitle.body && searchTitle.body.length}`)

  const searchAuthor = await req('GET', '/blogs?search=jami')
  record('13.14 la busqueda abarca tambien el campo author',
    searchAuthor.status === 200 && searchAuthor.body.length === 1 && searchAuthor.body[0].author === 'Jami Kousa',
    `n=${searchAuthor.body && searchAuthor.body.length}`)

  const allBlogs = await req('GET', '/blogs')
  record('13.13 GET /api/blogs sin search devuelve todos los blogs',
    allBlogs.status === 200 && allBlogs.body.length === 2, `n=${allBlogs.body && allBlogs.body.length}`)

  // ---- 13.15: ordered by likes descending --------------------------------------
  const likesColumn = allBlogs.body.map((b) => b.likes)
  record('13.15 los blogs se devuelven ordenados por likes descendente',
    likesColumn.length === 2 && likesColumn[0] >= likesColumn[1], JSON.stringify(likesColumn))

  // ---- 13.16: author statistics ------------------------------------------------
  const authors = await req('GET', '/authors')
  const firstAuthor = authors.body && authors.body[0]
  record('13.16 GET /api/authors agrupa blogs y likes por autor',
    authors.status === 200 && Array.isArray(authors.body) && !!firstAuthor &&
    !isNaN(Number(firstAuthor.blogs)) && !isNaN(Number(firstAuthor.likes)),
    JSON.stringify(authors.body))
  record('13.16 los autores se ordenan por likes (tarea de bonificacion)',
    authors.body.length === 2 && Number(authors.body[0].likes) >= Number(authors.body[1].likes),
    JSON.stringify(authors.body.map((a) => a.likes)))

  // ---- 13.18: the year attribute ------------------------------------------------
  const badYear = await req('POST', '/blogs', { token: tokenA, body: { title: 'Old', author: 'a', url: 'u', year: 1990 } })
  record('13.18 un year fuera de rango -> 400 mencionando year',
    badYear.status === 400 && JSON.stringify(badYear.body).includes('year'), `status=${badYear.status}`)
  const goodYear = await req('POST', '/blogs', { token: tokenA, body: { title: 'New', author: 'a', url: 'u', year: 2020 } })
  record('13.18 un year valido -> 201 y se guarda', goodYear.status === 201 && goodYear.body.year === 2020, `status=${goodYear.status}`)

  // ---- 13.11: only the owner may delete ----------------------------------------
  const deleteOther = await req('DELETE', `/blogs/${blogB.body.id}`, { token: tokenA })
  record('13.11 DELETE por un usuario que no es el dueno -> 401', deleteOther.status === 401, `status=${deleteOther.status}`)
  const deleteOwner = await req('DELETE', `/blogs/${blogB.body.id}`, { token: tokenB })
  record('13.11 DELETE por el dueno -> 204', deleteOwner.status === 204, `status=${deleteOwner.status}`)

  // ---- 13.12: each blog shows its user, each user shows its blogs --------------
  const userDetail = await req('GET', `/users/${u1.body.id}`)
  record('13.12 GET /api/users/:id incluye los blogs del usuario',
    userDetail.status === 200 && Array.isArray(userDetail.body.blogs) && userDetail.body.blogs.length >= 2,
    `blogs=${userDetail.body && userDetail.body.blogs && userDetail.body.blogs.length}`)
  const userList = await req('GET', '/users')
  record('13.12 GET /api/users incluye blogs por usuario',
    userList.status === 200 && userList.body.every((u) => Array.isArray(u.blogs)))

  // ---- 13.19 / 13.20: the reading list -----------------------------------------
  const readingList = await req('POST', '/readinglists', { body: { blogId: blogA.body.id, userId: u1.body.id } })
  record('13.20 POST /api/readinglists crea la entrada con read=false',
    readingList.status === 201 && readingList.body.read === false && readingList.body.blogId === blogA.body.id,
    `status=${readingList.status}`)

  // ---- 13.21: the union row is exposed -----------------------------------------
  const withReadings = await req('GET', `/users/${u1.body.id}`)
  const reading = withReadings.body.readings && withReadings.body.readings[0]
  record('13.21 cada lectura expone la fila de la tabla de union (id + read)',
    !!reading && !!reading.readingList && typeof reading.readingList.read === 'boolean' && !!reading.readingList.id,
    JSON.stringify(reading && reading.readingList))

  // ---- 13.22: mark as read, owner only ------------------------------------------
  const markOther = await req('PUT', `/readinglists/${readingList.body.id}`, { token: tokenB, body: { read: true } })
  record('13.22 marcar la lectura de otro usuario -> 401', markOther.status === 401, `status=${markOther.status}`)
  const markOwn = await req('PUT', `/readinglists/${readingList.body.id}`, { token: tokenA, body: { read: true } })
  record('13.22 marcar la lectura propia -> read=true',
    markOwn.status === 200 && markOwn.body.read === true, `status=${markOwn.status}`)

  // ---- 13.23: filter the reading list by read status ---------------------------
  const unread = await req('GET', `/users/${u1.body.id}?read=false`)
  const alreadyRead = await req('GET', `/users/${u1.body.id}?read=true`)
  record('13.23 ?read=false devuelve solo los blogs no leidos',
    unread.status === 200 && unread.body.readings.length === 0, `n=${unread.body && unread.body.readings.length}`)
  record('13.23 ?read=true devuelve solo los blogs leidos',
    alreadyRead.status === 200 && alreadyRead.body.readings.length === 1, `n=${alreadyRead.body && alreadyRead.body.readings.length}`)

  // ---- 13.24: server side sessions ---------------------------------------------
  sql("UPDATE users SET disabled = true WHERE username = 'alice@example.com'")
  const disabled = await req('POST', '/blogs', { token: tokenA, body: { title: 'z', author: 'a', url: 'u' } })
  record('13.24 un usuario deshabilitado no puede usar su token -> 401', disabled.status === 401, `status=${disabled.status}`)
  sql("UPDATE users SET disabled = false WHERE username = 'alice@example.com'")
  const enabled = await req('POST', '/blogs', { token: tokenA, body: { title: 'z', author: 'a', url: 'u' } })
  record('13.24 un usuario rehabilitado vuelve a poder operar', enabled.status === 201, `status=${enabled.status}`)

  const logout = await req('DELETE', '/logout', { token: tokenA })
  const afterLogout = await req('POST', '/blogs', { token: tokenA, body: { title: 'z', author: 'a', url: 'u' } })
  record('13.24 DELETE /api/logout -> 204 y el token deja de servir',
    logout.status === 204 && afterLogout.status === 401, `logout=${logout.status} after=${afterLogout.status}`)

  // ---- 13.3: the command line tool ---------------------------------------------
  let cliOut = ''
  try {
    cliOut = execFileSync('node', ['cli.js'], { encoding: 'utf8' })
  } catch (error) {
    cliOut = `ERROR: ${error.message}`
  }
  record('13.3 node cli.js imprime los blogs',
    cliOut.includes('SELECT * FROM blogs') && /\d+ likes/.test(cliOut),
    cliOut.trim().split('\n').slice(0, 2).join(' | '))

  // ---- 13.2: the SQL commands file ---------------------------------------------
  let sqlFile = ''
  try { sqlFile = fs.readFileSync('commands.sql', 'utf8') } catch { sqlFile = '' }
  record('13.2 commands.sql declara la tabla blogs con sus columnas',
    sqlFile.includes('CREATE TABLE') && sqlFile.includes('blogs') && sqlFile.includes('author') &&
    sqlFile.includes('url') && sqlFile.includes('title') && sqlFile.includes('likes'),
    `${sqlFile.length} bytes`)

  // ---- Express hardening & error handling checks -------------------------------
  const healthRes = await fetch(`${BASE}/health`)
  record('hardening: cabeceras de seguridad presentes y sin x-powered-by',
    healthRes.status === 200 &&
    healthRes.headers.get('x-powered-by') === null &&
    healthRes.headers.get('x-content-type-options') === 'nosniff' &&
    healthRes.headers.get('x-frame-options') === 'DENY' &&
    healthRes.headers.get('referrer-policy') === 'no-referrer')

  const notFound = await req('GET', '/does-not-exist')
  record('hardening: ruta desconocida devuelve 404 JSON sin stack',
    notFound.status === 404 &&
    Array.isArray(notFound.body && notFound.body.error) &&
    notFound.body.stack === undefined,
    `status=${notFound.status}`)

  const malformedRes = await fetch(`${BASE}/blogs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"bad":',
  })
  const malformedJson = await malformedRes.json()
  record('hardening: JSON malformado devuelve 400 JSON sin stack',
    malformedRes.status === 400 &&
    Array.isArray(malformedJson.error) &&
    malformedJson.stack === undefined,
    `status=${malformedRes.status}`)

  const badId = await req('GET', '/users/not-an-id')
  record('hardening: id no numerico devuelve 400 JSON',
    badId.status === 400 && Array.isArray(badId.body && badId.body.error),
    `status=${badId.status}`)

  console.log('')
  console.log(`LOCAL CHECKS: ${results.length - failed}/${results.length} passed`)
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((error) => {
  console.error('LOCAL CHECKS ERROR:', error)
  process.exit(1)
})
