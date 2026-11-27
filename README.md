# CERCA RD — Todo lo que necesitas, más cerca

Plataforma de negocios, comercios y servicios cercanos en República Dominicana.
Android · iPhone · Web. React Native + Expo + TypeScript + Supabase/PostGIS + MapLibre.

**SIN inteligencia artificial dentro de la app.** No hay ChatGPT, asistentes, chatbots ni APIs de IA en el producto. Solo programación convencional, base de datos y APIs normales.

## Diseño
Fondo #080D19 · Superficies #101A2C · Azul #35B9FF · Verde #20C997 · Texto secundario #8294B0

## Estado — Etapa 2 (2026-11-27)
- Etapa 1: estructura, migración SQL 001 (13 tablas, PostGIS, RLS, 18 categorías reales, **businesses VACÍA: sin negocios inventados**), pantalla principal, buscador, mapa, preview web.
- Etapa 2: auth real con Supabase (registro/login/recuperación/cierre, perfil, errores en español), panel de propietario completo (registrar/editar negocio, horarios, productos, ofertas con vencimiento automático, estadísticas reales desde la DB, solicitar verificación, responder reseñas), perfil de negocio completo (fotos, horarios, productos, ofertas vigentes, reseñas, llamar/WhatsApp/indicaciones/compartir), reseñas 1-5 estrellas + denuncias, favoritos sincronizados por cuenta, filtros reales (abiertos ahora, con ofertas), paginación. Migración 002 (review_replies + trigger de average_rating/review_count).
- Tests: 10 (Etapa 1) + 16 (Etapa 2) = 26, todos pasan. `tsc --noEmit` sin errores.

## Para empezar
Ver `docs/INSTALACION.md` y `docs/VARIABLES-ENTORNO.md`. Sin proyecto Supabase configurado, la app lo dice claro y no inventa datos.

## Repo
https://github.com/luismiguel38338-cmd/cerca-rd
