# Dromel Dev — Astro

Versión de trabajo de **dromel.dev** migrada desde el prototipo sci-fi v8 a **Astro + Tailwind CSS**, manteniendo el diseño, animaciones, modo claro/oscuro, selector de idioma, command palette y Easter Eggs.

Esta versión está pensada como base mantenible para seguir desarrollando el sitio.

## Stack

- Astro 7
- Tailwind CSS 4
- `@tailwindcss/vite`
- `@lucide/astro` para iconos SVG
- JavaScript vanilla para interacciones
- JSON local como fuente de datos temporal

No usa React, Vue ni TypeScript.

## Instalación

```bash
npm install
npm run dev
```

Astro mostrará una URL local, normalmente:

```text
http://localhost:4321
```

### Build

```bash
npm run build
```

El resultado estático se genera en:

```text
dist/
```

### Preview del build

```bash
npm run preview
```

## Cloudflare Pages

El proyecto está configurado como sitio estático, por lo que no necesita adapter de servidor para Cloudflare Pages.

Configuración recomendada:

```text
Build command: npm run build
Build output directory: dist
Node.js: 22 recomendado (mínimo 20.19)
```

Si en el futuro agregas endpoints server-side, autenticación o lógica ejecutada en Cloudflare Workers, entonces sí conviene instalar y configurar `@astrojs/cloudflare`.

## Estructura

```text
dromel-astro-v1/
├── public/
│   └── images/
│       ├── robot.webp
│       ├── beetle.webp
│       ├── pumpkin.webp
│       ├── coamco.webp
│       ├── recital.webp
│       ├── conejos.webp
│       ├── dromeldev-logo.svg
│       └── lost-ship-placeholder.svg
│
├── src/
│   ├── components/
│   │   ├── About.astro
│   │   ├── CommandPalette.astro
│   │   ├── Contact.astro
│   │   ├── EasterEggOverlay.astro
│   │   ├── Experience.astro
│   │   ├── Footer.astro
│   │   ├── Header.astro
│   │   ├── Hero.astro
│   │   ├── PersonalProjectCard.astro
│   │   ├── PersonalProjects.astro
│   │   ├── ProjectCard.astro
│   │   ├── Projects.astro
│   │   ├── Services.astro
│   │   └── TechStack.astro
│   │
│   ├── config/
│   │   └── site.js
│   │
│   ├── data/
│   │   ├── projects.json
│   │   └── personal-projects.json
│   │
│   ├── layouts/
│   │   └── BaseLayout.astro
│   │
│   ├── pages/
│   │   ├── index.astro
│   │   └── 404.astro
│   │
│   ├── scripts/
│   │   └── site.js
│   │
│   └── styles/
│       └── global.css
│
├── astro.config.mjs
├── jsconfig.json
├── package.json
└── README.md
```

Solo existen dos páginas Astro:

- `/` — portfolio
- `/404` — pantalla de nave perdida

No se generaron páginas individuales para proyectos.

---

# Proyectos: JSON como base de datos temporal

Los proyectos profesionales se administran desde:

```text
src/data/projects.json
```

Astro lee el JSON durante el build y genera las cards automáticamente.

## Estructura de un proyecto

```json
{
  "id": 1,
  "slug": "mi-proyecto",
  "title": {
    "es": "Mi Proyecto",
    "en": "My Project"
  },
  "shortDescription": {
    "es": "Descripción corta.",
    "en": "Short description."
  },
  "description": {
    "es": "Descripción completa para uso futuro.",
    "en": "Longer description for future use."
  },
  "coverImage": "/images/mi-proyecto.webp",
  "projectUrl": "https://example.com",
  "githubUrl": null,
  "technologies": ["Astro", "JavaScript", "Tailwind CSS"],
  "category": {
    "es": "Aplicación Web",
    "en": "Web Application"
  },
  "featured": true,
  "status": "published",
  "displayOrder": 1,
  "createdAt": "2026-08-21"
}
```

### Campos

| Campo | Uso |
| --- | --- |
| `id` | Identificador único |
| `slug` | Identificador legible y futuro URL slug |
| `title` | Título ES / EN |
| `shortDescription` | Texto mostrado en la card |
| `description` | Texto largo reservado para una futura página/modal |
| `coverImage` | Imagen desde `public/images` |
| `projectUrl` | URL pública del proyecto |
| `githubUrl` | Repositorio o `null` |
| `technologies` | Lista de tecnologías |
| `category` | Categoría ES / EN |
| `featured` | Si aparece en el index |
| `status` | `published`, `concept` o `draft` |
| `displayOrder` | Orden ascendente |
| `createdAt` | Fecha ISO `YYYY-MM-DD` |

`draft` no aparece en la página.

## Agregar una imagen

Copia la imagen a:

```text
public/images/
```

Y usa una ruta absoluta desde el sitio:

```json
"coverImage": "/images/nombre.webp"
```

---

# Proyectos personales

Se administran por separado desde:

```text
src/data/personal-projects.json
```

Esto permite que la sección personal tenga contenido y diseño diferentes a los proyectos profesionales.

## Estructura

```json
{
  "id": 4,
  "slug": "mi-experimento",
  "type": "experiment",
  "code": "LAB",
  "label": {
    "es": "EXPERIMENTO",
    "en": "EXPERIMENT"
  },
  "title": {
    "es": "Nombre del experimento",
    "en": "Experiment name"
  },
  "description": {
    "es": "Qué estaba probando.",
    "en": "What I was testing."
  },
  "tags": ["ASTRO", "API", "LINUX"],
  "image": null,
  "url": "#",
  "githubUrl": null,
  "displayOrder": 4,
  "enabled": true,
  "variant": "green"
}
```

### `type`

Actualmente se contemplan:

```text
game
experiment
side-project
```

El tipo selecciona el icono Lucide mostrado por la card.

### `variant`

```text
orange
green
wide
```

`wide` está pensado para la tarjeta grande que actualmente utiliza la calabaza.

### Ocultar algo temporalmente

```json
"enabled": false
```

---

# Migración futura a Supabase

Los dos JSON están deliberadamente estructurados como registros de una base de datos.

Más adelante puedes reemplazar:

```js
import projects from '../data/projects.json';
```

por una consulta a Supabase sin tener que rehacer `ProjectCard.astro`.

Una futura tabla `projects` puede utilizar prácticamente los mismos campos. Para los textos bilingües puedes usar columnas `jsonb`, por ejemplo:

```text
title jsonb
short_description jsonb
description jsonb
category jsonb
technologies text[]
```

Lo mismo aplica a una tabla `personal_projects`.

---

# Configuración general

Los enlaces principales están centralizados en:

```text
src/config/site.js
```

Ahí debes reemplazar:

```js
linkedin: '#',
instagram: '#',
itch: '#',
whatsapp: 'https://wa.me/'
```

Ejemplo de WhatsApp:

```js
whatsapp: 'https://wa.me/50760000000'
```

Usa el número completo con código de país y sin `+`, espacios o guiones.

El comando `whatsapp` de la command palette obtiene la URL directamente del enlace de contacto, por lo que no tienes que configurarlo dos veces.

---

# Formulario de contacto

Por ahora el formulario mantiene el comportamiento de demo del prototipo:

1. valida campos;
2. reproduce la animación de transmisión;
3. muestra el estado exitoso.

Todavía **no envía correos**.

Cuando agregues el endpoint real, modifica la sección `CONTACT TRANSMISSION` de:

```text
src/scripts/site.js
```

La idea es reemplazar el `setTimeout` por un `fetch()` al endpoint y mostrar el estado exitoso solo si el servidor responde correctamente.

---

# Idioma

La página inicia en español y guarda la selección en:

```text
localStorage: dromel-language
```

El botón muestra únicamente el idioma al que cambiará:

```text
EN
```

o:

```text
ES
```

Los elementos visibles hacen una animación rápida de escritura al cambiar de idioma. Los elementos fuera de pantalla cambian inmediatamente.

Para agregar un texto traducible:

```html
<span
  data-i18n
  data-es="Hola"
  data-en="Hello"
>
  Hola
</span>
```

---

# Tema claro / oscuro

La selección se guarda en:

```text
localStorage: dromel-theme
```

Si el navegador soporta View Transitions, el nuevo tema aparece mediante un círculo que crece desde el switch.

Si no lo soporta, se realiza el cambio normal.

La animación se desactiva automáticamente con:

```css
prefers-reduced-motion: reduce
```

---

# Iconos

Todos los iconos de interfaz utilizan:

```text
@lucide/astro
```

Ejemplo:

```astro
---
import { ArrowUpRight } from '@lucide/astro';
---

<ArrowUpRight size={18} strokeWidth={1.8} />
```

El botón **Ver proyectos** ya no utiliza el símbolo/emoji anterior; ahora utiliza `ArrowUpRight` de Lucide.

---

# Command palette

Se puede abrir mediante:

```text
/
```

O desde el botón superior.

Comandos disponibles incluyen:

```text
sobre mi
tecnologias
experiencia
proyectos
personal
contacto
github
whatsapp
lol
arcade
easter eggs
```

Las flechas arriba/abajo mantienen automáticamente visible el comando seleccionado.

---

# Easter Eggs

## League of Legends

Comandos:

```text
lol
league
rank
```

Muestran un HUD local preparado para conectar posteriormente el rango a una fuente real.

El valor actual está en:

```html
<strong id="lol-rank">SIN SINCRONIZAR</strong>
```

## Arcade Mode

```text
arcade
```

Activa/desactiva efectos visuales secundarios.

## Desactivar Easter Eggs

```text
easter eggs
```

La preferencia queda guardada en `localStorage`.

---

# 404 — nave perdida

La página se encuentra en:

```text
src/pages/404.astro
```

Incluye una nave balanceándose lentamente para conservar el estilo sci-fi del portfolio.

La imagen actual es un placeholder local:

```text
public/images/lost-ship-placeholder.svg
```

Puedes reemplazarla por una imagen propia y cambiar en `404.astro`:

```astro
<img src="/images/lost-ship-placeholder.svg" alt="" />
```

La clase responsable del balanceo es:

```css
.lost-ship-visual
```

Y la animación:

```css
@keyframes lostShipDrift
```

---

# Tailwind vs CSS personalizado

El proyecto sí utiliza Tailwind CSS para layout, responsive utilities y composición en los componentes Astro.

Sin embargo, los efectos más específicos del diseño original —robot HUD, scanner de proyectos, command palette, radar, tema claro/oscuro, animaciones y decoraciones— permanecen en:

```text
src/styles/global.css
```

Esto es intencional: convertir esos efectos complejos en cientos de utility classes haría el diseño más difícil de mantener y modificar.

La regla práctica para continuar el proyecto puede ser:

- **Tailwind:** layout, spacing, flex/grid, responsive y ajustes rápidos.
- **global.css:** efectos sci-fi, animaciones, variables de tema y componentes visuales complejos.

---

# Antes de publicar

Revisa estos puntos:

1. Cambiar los links `#` de redes sociales.
2. Configurar el número de WhatsApp.
3. Reemplazar proyectos placeholder.
4. Completar la experiencia real que quieras hacer pública.
5. Configurar el enlace del Résumé.
6. Conectar el formulario de contacto.
7. Reemplazar la nave placeholder del 404 si encuentras una ilustración que prefieras.
8. Actualizar el rango del Easter Egg o conectarlo a una fuente real.


## Fix de compatibilidad de iconos

La tarjeta de Desarrollo Web usa `Monitor` de `@lucide/astro` para evitar incompatibilidades con exports no disponibles como `MonitorCode`.

## Nota sobre iconos de marca

Lucide no incluye logos de marcas como GitHub, Instagram o LinkedIn. Para evitar componentes `undefined`, esta versión usa iconos neutrales de Lucide (`Code2`, `Camera` y `Briefcase`) junto al texto de cada servicio. Si luego quieres los logos oficiales, conviene añadir una librería específica de brand icons en lugar de importarlos desde Lucide.
