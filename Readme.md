# Porplate

Una plantilla de portafolio para que cualquiera tenga el suyo. La página muestra quién sos, tus skills, proyectos, experiencia y certificados, y todo se carga desde un panel de administración, sin tocar el código. No usa ninguna IA ni servicio pago: corre gratis en Vercel, Neon o Supabase y Resend.

Qué trae:

- Foto de perfil (la subís, o usa tu avatar de GitHub, o tus iniciales).
- Skills: lenguajes, frameworks y herramientas con ícono, más un gráfico de tus lenguajes en GitHub. También idiomas que hablás.
- Proyectos con tecnologías, links, destacados, orden, buscador y filtros. Podés pegar el link de un repo de GitHub y se completan los datos.
- Experiencia, educación y certificados.
- Formulario de contacto: te llega por mail (Resend), no se guarda en la base.
- Español e inglés, modo claro y oscuro, color de acento configurable.
- CV imprimible en `/cv`.
- Panel en `/admin`: ordenar, ocultar secciones, copia de seguridad en JSON y datos de ejemplo.

## Cómo funciona

```
Navegador  →  Frontend (Porplate/)  →  API (api/)  →  Base de datos (Neon o Supabase)
```

- **Frontend (`Porplate/`)**: la página (`/`), el CV (`/cv`) y el panel (`/admin`). No guarda nada, le pide todo a la API.
- **API (`api/`)**: recibe los pedidos del frontend y los hace contra la base. El código es el mismo para todos; lo único distinto son las variables de entorno (`.env`) de cada uno.
- **Base de datos**: donde quedan tus datos y tus imágenes. Cada persona tiene la suya.

El panel se protege con una clave que inventás vos (`ADMIN_TOKEN`). Ver el portafolio es público; modificarlo exige la clave.

## Paso a paso

### 1. Forkeá el repositorio

Tocá **Fork** arriba a la derecha en GitHub. Con eso tenés tu propia copia.

### 2. Creá la base de datos

Entrá a [Neon](https://neon.tech) o [Supabase](https://supabase.com), creá una cuenta y un proyecto nuevo (el plan gratis alcanza).

### 3. Creá las tablas

1. Abrí el archivo `api/schema.sql` de tu fork y copiá todo su contenido.
2. En Neon abrí **SQL Editor**; en Supabase, **SQL Editor** también.
3. Pegalo y ejecutalo (**Run**). Se crean las tablas vacías. Se puede correr más de una vez sin romper nada.

### 4. Copiá la connection string

- Neon: botón **Connect** del proyecto, copiá la cadena que empieza con `postgresql://`.
- Supabase: **Connect** → **Connection string**. En Vercel conviene usar la de tipo *Transaction pooler*.

Guardala, es el valor de `DATABASE_URL`.

### 5. Publicá en Vercel

En [Vercel](https://vercel.com) creá **dos proyectos** importando tu fork, uno para la API y otro para la página.

**Proyecto 1: la API**

- Root Directory: `api`
- Variables de entorno (Settings → Environment Variables):

| Variable | Qué poner |
| --- | --- |
| `DATABASE_URL` | La connection string del paso 4. |
| `ADMIN_TOKEN` | Una clave larga que inventes (mínimo 12 caracteres). Es la que usás para entrar a `/admin`. |
| `CORS_ORIGIN` | La dirección del frontend (la del proyecto 2), sin barra al final. Podés poner varias separadas por coma. |
| `RESEND_API_KEY` | Clave de tu cuenta de [Resend](https://resend.com) (empieza con `re_`). |
| `CONTACT_TO` | El mail donde querés recibir los mensajes del formulario. |
| `CONTACT_FROM` | Opcional. Remitente de los mails. Si no lo ponés usa `onboarding@resend.dev`. |

Al terminar el deploy, anotá la dirección de la API.

**Proyecto 2: la página**

- Root Directory: `Porplate`
- Variable de entorno:

| Variable | Qué poner |
| --- | --- |
| `VITE_API_URL` | La dirección de la API (proyecto 1), sin barra al final. |

Después volvé al proyecto 1, completá `CORS_ORIGIN` con la dirección de la página y hacé **Redeploy**. Si cambiás una variable, siempre hay que redeployar para que tome efecto.

### 6. Cargá tu contenido

Entrá a `tu-pagina.vercel.app/admin`, ingresá el `ADMIN_TOKEN` y completá el Perfil, skills, proyectos, etc. Si querés ver cómo queda con contenido, en **Ajustes** hay un botón de datos de ejemplo (reemplaza todo lo que hayas cargado).

## Cosas a tener en cuenta

- **Textos de la pestaña y redes**: editá el título, la descripción y las etiquetas `og:` de `Porplate/index.html` con tus datos. Es lo que ven Google y WhatsApp al compartir el link.
- **Mail de contacto con Resend**: sin dominio verificado, Resend solo envía a la dirección con la que te registraste, así que poné ese mail en `CONTACT_TO`. Con dominio propio verificado, usá `CONTACT_FROM`. Hay un límite de 3 mensajes por hora por persona para evitar spam.
- **Copias de seguridad**: el archivo que descarga el panel incluye tus datos, pero no las imágenes subidas (esas quedan en la base).
- **Imágenes**: se achican en el navegador antes de subirse y se guardan en la base (jpeg, png, webp o gif, hasta 4 MB).
- **Lenguajes de GitHub**: se calculan una vez, desde el panel (Ajustes), contando el lenguaje principal de tus repos públicos.
- **Seguridad**: si no configurás `ADMIN_TOKEN`, nadie puede modificar nada. Los links se validan y solo se aceptan `http` y `https`.

## Porplate 2.0 (varios usuarios)

La rama `porplate-v2` agrega cuentas: registro, verificación de correo, login y un panel donde cada persona edita sus propios portfolios. Se suma lo siguiente.

**Tablas.** Además de `api/schema.sql`, corré en el SQL Editor de Neon los archivos de `api/migrations/` en orden (`001_portfolios.sql` y `002_portfolio_secciones.sql`). Se pueden repetir sin problema.

**Variables de entorno nuevas:**

| Dónde | Variable | Qué es |
| --- | --- | --- |
| API | `NEON_AUTH_ISSUER` | Quién firma los tokens de sesión. Sale de Neon → Auth. |
| API | `NEON_AUTH_AUDIENCE` | Para quién son los tokens. Sale de Neon → Auth. |
| API | `NEON_AUTH_JWKS_URL` | Dirección con las claves públicas para verificarlos. Sale de Neon → Auth. |
| Página | `VITE_NEON_AUTH_URL` | Dirección de Neon Auth de tu proyecto. |

Sin las tres de la API, todo lo demás funciona, pero las rutas de usuarios (`/api/portfolios`) responden que el inicio de sesión no está configurado.

**Cómo se protege cada cuenta.** La API verifica el token de sesión en cada pedido y siempre filtra por el usuario dueño del portfolio. Si alguien pide un portfolio ajeno, recibe "no encontrado". Cada usuario puede tener hasta 10 portfolios y cada sección hasta 200 elementos.

## Autores

Ramiro Langsam ([@RamiroLangsam](https://github.com/RamiroLangsam)) y Leandro Kon ([@leankon](https://github.com/leankon)).
