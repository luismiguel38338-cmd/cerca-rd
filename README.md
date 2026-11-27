# CERCA RD — Todo lo que necesitas, más cerca

Plataforma de negocios, comercios y servicios cercanos en República Dominicana.
Android · iPhone · Web. React Native + Expo + TypeScript + Supabase/PostGIS + MapLibre.

**SIN inteligencia artificial dentro de la app.** No hay ChatGPT, asistentes, chatbots ni APIs de IA en el producto. Solo programación convencional, base de datos y APIs normales.

## Diseño
Fondo #080D19 · Superficies #101A2C · Azul #35B9FF · Verde #20C997 · Texto secundario #8294B0

## Estado — Etapa 1 (2026-11-27)
- Estructura profesional completa: app/ components/ features/ services/ hooks/ types/ constants/ assets/ lib/ supabase/ tests/ docs/
- Migración SQL 001: 13 tablas, PostGIS (geography Point + ST_DWithin), RLS en todas, seed de 18 categorías reales. **businesses empieza VACÍA: no hay negocios inventados.**
- Pantalla principal real, buscador, filtros, mapa, auth Supabase (código listo, sin DB no simula sesión).
- Preview web en `web-preview/index.html` (MapLibre real, tiles OSM, estado vacío honesto).

## Para empezar
Ver `docs/INSTALACION.md` y `docs/VARIABLES-ENTORNO.md`. Sin proyecto Supabase configurado, la app lo dice claro y no inventa datos.

## Repo
https://github.com/luismiguel38338-cmd/cerca-rd
