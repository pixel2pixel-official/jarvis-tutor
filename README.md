# JARVIS · ジャーヴィス

Entorno interactivo de estudio para 2.º de ESO con JARVIS, un tutor pixel-art.
Estilo Mac clásico + Claude Code, con un color por asignatura.

- **Escritorio del alumno:** `/`
- **Panel de progreso (solo tutor, con login):** `/#/panel`

## Tecnología

- Vite + Svelte 5 + TypeScript (web estática, carga rápida)
- KaTeX para fórmulas · Chart.js para el panel
- Supabase para registrar el progreso (`supabase/schema.sql`)
- Despliegue en Vercel (cada `git push` a `main` publica)

## Variables de entorno

Ver `.env.example`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY` (clave *publishable*) y `VITE_ALUMNA`.

## Añadir contenido

Cada tema es un JSON en `src/content/<asignatura>/<tema>.json` con el formato de
`src/content/types.ts`: pasos de explicación (pizarra), ejercicios (numéricos, test,
huecos, unir, ordenar, clasificar), test y dudas frecuentes.
Para añadir una asignatura nueva, añadirla a `src/content/subjects.ts`.

El tema `matematicas/ejemplo-ecuaciones.json` es de demostración; se puede borrar
cuando haya temas reales del libro.

## Desarrollo

```bash
npm install
npm run dev
npm run build
```
