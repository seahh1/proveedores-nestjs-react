# Gestión de Proveedores (NestJS + React)

App para gestionar proveedores (Persona Física / Persona Moral), con login en
dos pasos (usuario/contraseña + código OTP) y permisos por rol (Admin /
Ejecutivo).

El backend está partido en 5 servicios chiquitos que se hablan entre sí por
RabbitMQ, y el frontend es una SPA en React.

---

## 1. Antes de empezar: el archivo `.env`

El backend necesita un archivo `backend/.env` con la configuración (claves
JWT, datos de la base de datos, SMTP, etc.). Ese archivo **no está en GitHub**
(está en `.gitignore`) porque ahí pueden ir contraseñas reales.

En su lugar, en el repo está `backend/.env.example`, que tiene los mismos
nombres de variable con valores de ejemplo. Lo único que hay que hacer es
copiarlo y renombrarlo:

- Copia `backend/.env.example`
- Pégalo en la misma carpeta (`backend/`)
- Renómbralo a `.env`

Con eso ya alcanza para correr todo el proyecto tal cual (más detalle de qué
hace cada variable en la sección 3).

---

## 2. Cómo levantarlo

Hay dos formas de correrlo: con Docker (recomendada para revisar/probar el
proyecto) o sin Docker (por si prefieres ver los logs de cada servicio directo
en tu terminal).

### Opción recomendada: todo con Docker

Requisito: tener Docker y Docker Compose instalados.

Parado en la raíz del proyecto, un solo comando levanta TODO (Postgres,
RabbitMQ, los 5 servicios del backend y el frontend):

    docker compose up -d --build

Cuando termine, ya puedes abrir:

- **Frontend**: http://localhost:5173
- **API (gateway)**: http://localhost:3000/v1
- **RabbitMQ (panel de administración)**: http://localhost:15672 (usuario `provedores`, clave `provedores123`)

Otros comandos útiles:

- Apagar todo: `docker compose down`
- Ver qué está corriendo: `docker compose ps`
- Ver los logs de un servicio (si algo falla): `docker compose logs -f gateway`
- Si cambiaste código y quieres que el contenedor lo refleje, reconstruye solo
  ese servicio: `docker compose up -d --build gateway` (o `frontend`, etc.)

### Alternativa: sin Docker para el backend/frontend

También se puede levantar todo sin depender de las imágenes de Docker para el
backend y el frontend — solo se usa Docker para Postgres y RabbitMQ, y el
código de Node corre directo en tu máquina con `npm`.

**Paso 1 — Levantar solo la infraestructura:**

    docker compose up -d db rabbitmq

**Paso 2 — Backend.** En una terminal, dentro de `backend/`:

    npm install

Y luego, **una terminal por cada microservicio que quieras correr**:

    npm run start:dev gateway
    npm run start:dev users-service
    npm run start:dev token-service
    npm run start:dev proveedores-service
    npm run start:dev notifications-service

No hace falta levantar los 5: para hacer login y probar el CRUD de proveedores
te alcanza con `gateway`, `users-service`, `token-service` y
`proveedores-service` (los primeros tres son obligatorios para poder iniciar
sesión; `notifications-service` solo se usa para mandar el correo del OTP).

**Paso 3 — Frontend.** En otra terminal, dentro de `frontend/`:

    npm install
    npm run dev

> Nota: cuando el backend corre así (fuera de Docker), `DB_HOST` y
> `RABBITMQ_URL` en tu `.env` deben apuntar a `localhost` (que es justo el
> valor que trae `.env.example`). Cuando corre dentro de Docker,
> `docker-compose.yml` sobreescribe esas dos variables para que apunten a los
> contenedores `db` y `rabbitmq` — no necesitas tocar nada para que ambos
> casos funcionen.

---

## 3. Variables de entorno (`backend/.env`)

Con los valores de `.env.example` el proyecto ya funciona completo, incluyendo
login (gracias a `OTP_MASTER_CODE`, ver abajo). Solo necesitarías cambiar algo
si quieres que el OTP llegue por correo de verdad.

### Base de datos (Postgres)

| Variable | Para qué es |
|---|---|
| `DB_HOST` | Host de Postgres. En `.env.example` es `localhost`; el `docker-compose.yml` lo cambia a `db` cuando corre dentro de Docker. |
| `DB_PORT` | Puerto de Postgres (`5432`, el de siempre). |
| `DB_USERNAME` / `DB_PASSWORD` | Credenciales con las que se conectan `users-service` y `proveedores-service`. Tienen que coincidir con las que usa el contenedor `db` en `docker-compose.yml`. |
| `DB_NAME` | Nombre de la base de datos donde se crean las tablas (usuarios, proveedores). |

### JWT (tokens de sesión)

| Variable | Para qué es |
|---|---|
| `JWT_SECRET` | Clave con la que `token-service` firma el **access token**. Si la cambias, todos los tokens emitidos antes dejan de ser válidos. |
| `JWT_EXPIRES_IN` | Cuánto dura el access token (`1h` = 1 hora). Pasado ese tiempo, el frontend tiene que pedir uno nuevo con el refresh token. |
| `JWT_REFRESH_SECRET` | Clave con la que se firma el **refresh token**. Es distinta de `JWT_SECRET` a propósito: si una se filtra, la otra sigue siendo segura. |
| `JWT_REFRESH_EXPIRES_IN` | Cuánto dura el refresh token (`7d` = 7 días). Cuando vence, el usuario tiene que volver a hacer login completo. |

### General / RabbitMQ

| Variable | Para qué es |
|---|---|
| `NODE_ENV` | Entorno de la app (`test`, `development`, `production`). Algunas configuraciones de NestJS/TypeORM cambian según este valor. |
| `GATEWAY_PORT` | Puerto donde el `gateway` expone la API HTTP (`3000`). |
| `RABBITMQ_USER` / `RABBITMQ_PASSWORD` | Credenciales del usuario de RabbitMQ (deben coincidir con las del contenedor `rabbitmq` en `docker-compose.yml`). |
| `RABBITMQ_URL` | URL de conexión completa a RabbitMQ que usan los 5 microservicios para hablar entre sí. En Docker, `docker-compose.yml` la sobreescribe para que apunte al contenedor `rabbitmq`. |

### Código OTP (login en dos pasos)

| Variable | Para qué es |
|---|---|
| `OTP_LENGTH` | Cuántos dígitos tiene el código OTP (por defecto 6). |
| `OTP_EXPIRES_IN_MINUTES` | Minutos que el código es válido antes de expirar. |
| `OTP_MAX_ATTEMPTS` | Cuántos intentos fallidos se permiten antes de invalidar el código (hay que pedir uno nuevo). |
| `OTP_MASTER_CODE` | **Código maestro, solo para esta prueba técnica.** Si está definida (`999999`), ese código siempre es aceptado como OTP válido para cualquier usuario, sin importar el código real que se mandó por correo. Se agregó para la revision del proyecto pueda hacer login sin tener que configurar una cuenta SMTP real — no es una práctica que se usaría en producción. Si se borra esta variable del `.env`, la puerta trasera desaparece y el OTP solo llega por correo (comportamiento normal). |

### Usuarios semilla

| Variable | Para qué es |
|---|---|
| `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_EMAIL` | Datos del usuario con rol Admin que `users-service` crea automáticamente la primera vez que arranca (si no existe ya en la base de datos). |
| `SEED_EJECUTIVO_USERNAME` / `SEED_EJECUTIVO_PASSWORD` / `SEED_EJECUTIVO_EMAIL` | Lo mismo, pero para el usuario con rol Ejecutivo. |

### SMTP (envío del correo con el OTP)

Solo importan si **no** vas a usar `OTP_MASTER_CODE` y quieres que el código
llegue de verdad por correo.

| Variable | Para qué es |
|---|---|
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | Datos del servidor de correo saliente (con Gmail: `smtp.gmail.com`, `587`, `false`). |
| `SMTP_USER` / `SMTP_PASSWORD` | Cuenta de correo que envía el OTP. `SMTP_PASSWORD` **no** es la contraseña normal de la cuenta, sino una "contraseña de aplicación" — ver dónde generarla abajo. |
| `SMTP_FROM` | Nombre/correo que aparece como remitente del correo del OTP. |

Dónde generar la "contraseña de aplicación" según tu proveedor:

- **Gmail**: requiere tener activada la verificación en dos pasos. Luego entra
  a https://myaccount.google.com/apppasswords y genera una contraseña para
  "Correo" / "Otra app". Esa es la que va en `SMTP_PASSWORD` (`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`).
- **Outlook / Hotmail**: igual, primero activa la verificación en dos pasos en
  https://account.microsoft.com/security, y luego genera la contraseña de
  aplicación desde esa misma sección de seguridad
  (`SMTP_HOST=smtp.office365.com`, `SMTP_PORT=587`).

### CORS y URL de la API (local vs. producción)

Por defecto el proyecto está configurado para correr en `localhost`, pero
tanto el gateway como el frontend leen una variable de entorno para saber si
deben usar otra URL (por ejemplo, al desplegarlos en un servidor real / GCP).
| `SEED_EJECUTIVO_USERNAME` / `SEED_EJECUTIVO_PASSWORD` / `SEED_EJECUTIVO_EMAIL` | Lo mismo, pero para el usuario con rol Ejecutivo. |

### SMTP (envío del correo con el OTP)

Solo importan si **no** vas a usar `OTP_MASTER_CODE` y quieres que el código
**No hay que tocar nada para correrlo en local** — estas variables solo se
configuran al desplegar.

| Variable | Dónde se configura | Qué hace |
|---|---|---|
| `CORS_ORIGIN` | `backend/.env` | El `gateway` solo acepta peticiones que vengan de este origen. **Si está vacía** (valor por defecto), acepta cualquier `http://localhost:<puerto>` — pensado para desarrollo. **En producción**, se le pone la URL pública del frontend (ej. `CORS_ORIGIN=https://mi-frontend.web.app`), y deja de aceptar `localhost`. Acepta varios orígenes separados por coma. |
| `VITE_API_BASE_URL` | `.env` en la raíz del proyecto (lo lee `docker-compose.yml` como build arg del frontend) | A qué URL le pega el frontend para llamar a la API. **Si está vacía** (valor por defecto), el frontend usa `http://localhost:3000/v1`. **En producción**, se le pone la URL pública del gateway (ej. `VITE_API_BASE_URL=https://mi-gateway.run.app/v1`). |

> Importante: `VITE_API_BASE_URL` se "hornea" dentro del bundle del frontend
> en el momento del `build` (no se puede cambiar después con solo reiniciar el
> contenedor) — si cambia la URL del gateway en producción, hay que reconstruir
> la imagen del frontend: `docker compose build --build-arg VITE_API_BASE_URL=... frontend`
> o exportando la variable antes de `docker compose up -d --build frontend`.

---

## 4. Usuarios para probar

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | Admin |
| `ejecutivo` | `ejecutivo123` | Ejecutivo |

Para el código OTP usa `999999` (ver `OTP_MASTER_CODE` arriba).

---

## 5. Cómo está armado el backend

Es un **monorepo de NestJS** (`backend/`) con 5 "apps" que son procesos
independientes, más una carpeta `libs/shared` con código que todas comparten
(tipos, DTOs, validaciones de roles, etc.).

```
Navegador
   │  HTTP (/v1/...)
   ▼
┌─────────────┐
│   gateway    │  único servicio expuesto al exterior (puerto 3000)
└──────┬───────┘
       │  mensajes por RabbitMQ
       ├──────────────► users-service        (login, OTP, refresh tokens, BD)
       ├──────────────► token-service        (firma/verifica los JWT)
       ├──────────────► proveedores-service  (CRUD de proveedores, BD)
       └──────────────► notifications-service (envía el correo con el OTP)
```

- **`gateway`**: es el ÚNICO que recibe peticiones HTTP del navegador. No tiene
  lógica de negocio: valida el JWT, revisa el rol del usuario, y le pasa la
  petición al microservicio correspondiente por RabbitMQ. También tiene
  protecciones generales: Helmet (cabeceras de seguridad) y rate limiting
  (máximo de intentos de login por minuto).
- **`users-service`**: tiene su propia conexión a Postgres. Guarda los
  usuarios, valida usuario/contraseña, genera y valida el OTP, y guarda el
  refresh token de cada usuario (para poder cerrarle la sesión a la fuerza).
- **`token-service`**: NO tiene base de datos. Su único trabajo es firmar y
  verificar los JWT (access y refresh token). Está separado para que la
  llave/lógica de firma esté aislada del resto.
- **`proveedores-service`**: tiene su propia conexión a Postgres (tabla de
  proveedores). Aquí vive el CRUD.
- **`notifications-service`**: solo escucha un evento "enviar OTP por correo"
  y lo manda con Nodemailer. No responde nada, es "fire and forget".

¿Por qué partirlo así en vez de un solo backend monolítico? Para esta prueba
sirve para mostrar separación de responsabilidades y comunicación por colas
(RabbitMQ), que es como suelen estar armados los sistemas grandes en empresas.
En este proyecto chico, esto probablemente es excesivo jeje.

### Cómo se comunican entre sí

Cuando el `gateway` necesita algo de otro servicio, le manda un "mensaje" por
RabbitMQ con un patrón (string identificador, ej. `users.validate_credentials`)
y espera la respuesta — se siente como una llamada normal a una función, pero
viaja por la cola. Cada microservicio responde siempre con la misma forma:

```ts
{ success: true,  data: ... }
// o
{ success: false, error: { code: '401', message: 'Credenciales inválidas' } }
```

El `gateway` revisa esa respuesta (`unwrapResult`) y, si vino un error, lo
convierte en el código HTTP correspondiente (401, 404, etc.) para el frontend.

---

## 6. Cómo está armado el frontend

`frontend/` es un proyecto Vite + React + TypeScript normal:

```
src/
├── api/        → funciones que llaman al gateway con Axios (login, proveedores, etc.)
├── context/    → AuthContext (usuario logueado) y ThemeContext (claro/oscuro)
├── components/ → piezas reutilizables (layout con menú lateral, botón de tema)
├── pages/
│   ├── Welcome/      → pantallas de Login y verificación de OTP
│   └── Proveedores/  → listado y formulario de proveedores
├── router/     → define las rutas y cuáles requieren estar logueado
├── i18n/       → textos en español/inglés, para no tener texto hardcodeado
└── styles/     → tokens.scss (colores, espaciados — variables CSS globales)
```

Flujo cuando abres la app:

1. `router` revisa si hay un token guardado (`AuthContext`). Si no hay, manda
   a la pantalla de Login.
2. Login pide usuario/contraseña → el backend manda el OTP → pantalla de OTP.
3. Al validar el OTP, el backend devuelve `access_token` + `refresh_token`,
   que se guardan en `localStorage`.
4. A partir de ahí, todas las peticiones a la API (vía `src/api/http.ts`)
   mandan el `access_token` en el header `Authorization`.
5. Si el `access_token` expira (1h), `http.ts` automáticamente pide uno nuevo
   con el `refresh_token` y reintenta la petición — el usuario no nota nada,
   solo se desloguea si el `refresh_token` también expiró o fue revocado
   (logout).

**Estilos**: cada componente tiene su propio archivo `Componente.module.scss`
(nada de CSS metido en el JSX). Los colores y tamaños comunes están en
`src/styles/tokens.scss` como variables (`--color-primary`, etc.), y cambian
solo de valor cuando se activa el modo oscuro — así no hay que duplicar estilos
para el dark mode.

---

## 7. Decisiones técnicas

- **Arquitectura por capas (estilo MVC) en cada microservicio**: NestJS
  organiza cada feature en `Controller` (recibe la petición/mensaje) →
  `Service`/`Handler` (lógica de negocio) → `Repository`/`Entity` (acceso a
  datos). El "modelo" es la entidad de TypeORM, el "controlador" es el
  `*Controller` con los `@MessagePattern`, y la "vista" — en una API — es la
  respuesta JSON (`ServiceResult`). En el frontend, React separa de forma
  parecida: `pages` (vista), `context`/`api` (estado y datos), `components`
  (presentación reutilizable).
- **Por qué microservicios y no un solo NestJS**: además de mostrar manejo de
  comunicación asíncrona (RabbitMQ) y separación de responsabilidades, en una
  empresa real esto da **resiliencia**: si `notifications-service` se cae (por
  ejemplo, falla el SMTP), el resto del sistema sigue funcionando — el login
  por OTP seguiría fallando solo en el paso de envío de correo, pero
  `proveedores-service` sigue respondiendo el CRUD con normalidad. En un
  monolito, un error/caída en un módulo puede tumbar toda la aplicación.
  También permite escalar cada servicio por separado (si `proveedores-service`
  recibe mucho tráfico, se pueden levantar más réplicas de ese sin tocar los
  demás) y desplegar actualizaciones de un servicio sin reiniciar los otros.
- **`token-service` separado de `users-service`**: la firma/verificación de
  JWT no depende de la base de datos ni de la lógica de usuarios — así, si el
  día de mañana cambia el proveedor de identidad, solo se toca este servicio.
- **Refresh token con rotación**: cada vez que se usa un refresh token, se
  invalida y se entrega uno nuevo. Si alguien roba un refresh token viejo, ya
  no sirve. Y desde "logout" se puede revocar el actual sin esperar a que
  expire.
- **Strategy Pattern para Persona Física / Persona Moral**: en vez de un
  `if/else` gigante mezclando las reglas de validación de ambos tipos de
  proveedor, cada tipo tiene su propia clase de validación con la misma
  interfaz, y se elige la que corresponde según el tipo de proveedor.
- **CQRS en proveedores**: separa "comandos" (crear/editar/eliminar, que
  cambian datos) de "queries" (listar/obtener, que solo leen). Cada uno tiene
  su propio archivo/handler, así que agregar una validación a "crear" no
  arriesga romper "listar".
- **Sin ternarios, todo if/else**: acuerdo de estilo del proyecto para que la
  lógica condicional sea más fácil de leer/debuggear.
- **SCSS Modules en vez de estilos inline**: cada componente tiene su propio
  `Componente.module.scss`, en vez de `style={{ ... }}` directo en el JSX.
  Esto evita reescribir los mismos valores (colores, espaciados) en cada
  componente, permite anidar selectores y usar variables (los design tokens de
  `tokens.scss`), y separa el "qué se ve" del "qué hace" — además, los nombres
  de clase quedan con scope local (no chocan entre componentes) sin tener que
  inventar convenciones tipo BEM a mano.
- **i18n en backend y frontend**: todos los mensajes de error y textos de UI
  están en archivos `es`/`en`, no hardcodeados — facilita agregar otro idioma
  o cambiar un mensaje sin tocar lógica. Como bonus, en el frontend esto
  también ayuda a que el bundle minificado quede más "limpio": en vez de tener
  cientos de strings literales en español regados por el código (que delatan
  qué hace cada función con solo leer el JS minificado), el código solo usa
  claves cortas (`auth.OTP_INVALID`) y los textos reales viven aparte en los
  JSON de `i18n/locales` — hace un poco más difícil "leer" la lógica del
  negocio solo a partir del bundle.

---

## 8. Librerías externas y para qué se usan

(No se incluyen los paquetes `@nestjs/*` propios del framework, son los que
ya vienen al crear cualquier proyecto NestJS.)

### Backend

| Librería | Para qué es |
|---|---|
| `amqplib` / `amqp-connection-manager` | Conexión a RabbitMQ, para que los 5 microservicios se manden mensajes entre sí. |
| `typeorm` / `pg` | ORM y driver de Postgres para `users-service` y `proveedores-service`. |
| `bcrypt` | Hashea las contraseñas de los usuarios antes de guardarlas. |
| `otplib` | Genera y valida los códigos OTP del login en dos pasos. |
| `nodemailer` | Envía el correo con el código OTP (`notifications-service`). |
| `nestjs-i18n` | Mensajes de error/textos del backend en español/inglés según el idioma del usuario. |
| `ms` | Convierte strings tipo `"7d"`/`"1h"` a milisegundos para calcular cuándo expira el refresh token. |
| `class-validator` / `class-transformer` | Validan y transforman los datos que llegan en cada petición (ej. `CreateProveedorDto`). |
| `helmet` | Cabeceras HTTP de seguridad en el `gateway`. |
| `passport` / `passport-jwt` | Estrategia de autenticación con JWT que protege las rutas del `gateway`. |

### Frontend

| Librería | Para qué es |
|---|---|
| `react-router-dom` | Define las rutas (`/`, `/proveedores`, etc.) y protege las que requieren login. |
| `axios` | Cliente HTTP para llamar al `gateway` (`src/api/http.ts`), incluye el interceptor que renueva el `access_token` con el `refresh_token`. |
| `antd` / `@ant-design/icons` | Componentes de UI ya hechos (tablas, formularios, modales, botones, íconos) para no construir todo desde cero. |
| `@tanstack/react-query` | Maneja las peticiones al backend en `Proveedores`: cachea, refresca y muestra estados de carga/error sin manejarlos a mano. |
| `i18next` / `react-i18next` | Textos de la UI en español/inglés, sin texto hardcodeado en los componentes. |
| `jwt-decode` | Lee la fecha de expiración del JWT en el frontend para saber cuándo pedir uno nuevo. |
| `sass` | Compila los `.module.scss` (SCSS Modules) que usa cada componente. |

---