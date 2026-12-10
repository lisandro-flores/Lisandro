# Portafolio — Lisandro Flores Ortega

Portafolio personal bilingüe (**ES / EN**) como **Full Stack Engineer** (React, Angular, Node.js, NestJS, TypeScript y Go), desplegado en GitHub Pages.

- **Sitio en vivo:** https://lisandro-flores.github.io/Lisandro/
- **LinkedIn:** https://www.linkedin.com/in/lisandro-flores/
- **GitHub:** https://github.com/lisandro-flores

## Características principales

- **Identidad *Engineering Telemetry v2*:** tipografía técnica moderna **Space Grotesk** + **Geist** + **Geist Mono**, escala fluida con `clamp()`, KPIs con alineación tabular visibles desde el Hero, bloque de cierre con contraste invertido (`data-surface="inverted"`), header adaptativo (`data-nav-surface`) y barra superior de progreso con física spring.
- **Soporte bilingüe ES / EN y temas Dark / Light:** persistencia en `localStorage`, query string (`?lang=en` / `?lang=es`), inicialización previa al primer render sin parpadeo (FOUC) y contraste validado en ambas paletas.
- **Engineering Command Deck (`⌘K` / `Ctrl+K` o `/`):** paleta de comandos bilingüe con búsqueda instantánea de secciones, casos de estudio (por nombre o stack) y acciones rápidas (tema, idioma, copiar email, CV, GitHub y LinkedIn).
- **Casos de Estudio con Deep-Link (`?project=<id>`):** filtros por dominio con contadores, visuales híbridos (marcos de navegador + telemetría SVG en Go + pipeline CLI), cortinas `clip-path`, modal accesible con focus trap (`Esc`, `←`, `→`) y botón para copiar el enlace directo al proyecto.
- **Interactive Stack Evidence Matrix:** en la sección de Stack Técnico, cada chip de tecnología despliega los proyectos y roles reales donde fue aplicada, con salto directo al caso de estudio o a la trayectoria.
- **Reloj en vivo (`America/Mexico_City`):** indicador de hora local en Puebla, MX (`CST`) junto a la disponibilidad y notificaciones toast editoriales.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **Motion (`motion/react`)** con `LazyMotion` estricto y soporte completo a `prefers-reduced-motion`
- **CSS3 + Tailwind CSS v4** con variables semánticas para modo oscuro, claro y superficies invertidas
- **Font Awesome 6** y **Google Fonts (Space Grotesk, Geist, Geist Mono)**

## Estructura del proyecto

```text
Lisandro/
├── cypress/
│   └── e2e/                    # Pruebas E2E con Cypress
├── public/
│   ├── projects/               # Capturas reales de proyectos con demo (WebP)
│   ├── CV_LisandroFlores.pdf   # CV descargable
│   ├── foto-perfil.jpg         # Fotografía de perfil
│   └── og-image.jpg            # Imagen Open Graph (1376×768)
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── accordion.tsx
│   │   │   ├── animated-shiny-text.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── blur-fade.tsx
│   │   │   ├── border-beam.tsx
│   │   │   ├── button.tsx
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── grid-pattern.tsx
│   │   │   ├── magic-card.tsx
│   │   │   ├── marquee.tsx
│   │   │   ├── number-ticker.tsx
│   │   │   ├── ProjectVisual.tsx
│   │   │   ├── RollingText.tsx
│   │   │   ├── SectionHeader.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── shimmer-button.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── TechMarquee.tsx
│   │   │   ├── Toast.tsx
│   │   │   └── tooltip.tsx
│   │   ├── Header.tsx
│   │   ├── Inicio.tsx
│   │   ├── SobreMi.tsx
│   │   ├── Experiencia.tsx
│   │   ├── Proyectos.tsx
│   │   ├── ProjectModal.tsx
│   │   ├── Skills.tsx
│   │   ├── Formacion.tsx
│   │   ├── Contacto.tsx
│   │   └── Footer.tsx
│   ├── data/
│   │   ├── information.json    # Contenido bilingüe (es / en)
│   │   └── portfolio.ts        # Exports tipados y motor de evidencia
│   ├── i18n/
│   │   ├── languageContext.ts
│   │   └── LanguageProvider.tsx
│   ├── lib/
│   │   └── utils.ts
│   ├── types/
│   │   └── portfolio.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── style.css
│   └── tailwind.css
├── cypress.config.ts
├── index.html
└── vite.config.ts
```

## Desarrollo local

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Verificar linting
npm run lint

# Construir para producción (genera dist/)
npm run build

# Previsualizar build de producción
npm run preview

# Ejecutar pruebas E2E con Cypress
npm run e2e
```

## Personalización rápida

1. **Contenido (perfil, métricas, experiencia, proyectos, habilidades, formación e idiomas en ES/EN):** edita `src/data/information.json`.
2. **CV, foto de perfil y capturas:** reemplaza o agrega archivos en `public/` y actualiza su ruta en `src/data/information.json`.
3. **Estilos y temas:** edita las variables y reglas en `src/style.css`.

---

© 2026 Lisandro Flores Ortega.
