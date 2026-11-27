# CERCA RD — Plan por etapas

- **Etapa 1 — Fundación (HECHA, 2026-11-27):** estructura, diseño propio, migraciones SQL (13 tablas + PostGIS + RLS), cliente Supabase, pantalla principal, buscador, mapa, preview web, tests.
- **Etapa 2 — Auth + DB:** crear proyecto Supabase, aplicar migración 001, auth (registro/login/recuperación), perfiles, rutas protegidas.
- **Etapa 3 — Mapa + Buscador:** MapLibre nativo, marcadores reales, filtros (cercanos/valorados/abiertos/populares/ofertas), navegación externa.
- **Etapa 4 — Perfiles + Propietarios:** perfil de negocio completo, panel propietario, fotos, horarios, productos, verificación.
- **Etapa 5 — Reseñas + Favoritos + Ofertas:** 1-5 estrellas, moderación, denuncias, listas de favoritos sincronizadas, ofertas con vencimiento automático.
- **Etapa 6 — Admin + Pagos preparados:** panel admin con permisos en servidor, planes Gratis/Premium/Negocios, arquitectura de suscripciones SIN cobros reales hasta configurar proveedor.
- **Etapa 7 — Pruebas + Publicación:** pruebas en Android/iOS/web real, APK (EAS Build), iOS, web en Vercel.

## Notas de verificación Etapa 1
- MapLibre: la versión ^1.2.0 del brief inicial NO existe en npm; se corrigió a ^11.5.1 (última estable verificada con `npm view`, 2026-11-27). Compatibilidad con Expo SDK 52 / RN 0.76 NO verificada en build real: probar en Etapa 3 con `npx expo run:android`.
- `npm install` completo del proyecto NO se ejecutó con éxito en este sandbox (error de permisos del sistema en el primer intento tras corregir la versión). Las pruebas se ejecutaron en /tmp con jest+typescript+supabase-js instalados aparte: 10/10 pasaron.
