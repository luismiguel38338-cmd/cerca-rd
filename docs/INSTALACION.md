# Instalación — CERCA RD

## Requisitos
Node 20+, npm, Expo CLI (`npx expo`), cuenta Supabase, cuenta Expo (para EAS Build).

## Pasos
1. `git clone https://github.com/luismiguel38338-cmd/cerca-rd.git && cd cerca-rd`
2. `npm install`
3. Copiar `.env.example` a `.env` y rellenar Supabase (ver docs/VARIABLES-ENTORNO.md).
4. En Supabase SQL Editor, aplicar `supabase/migrations/001_cerca_rd_schema.sql`.
5. `npm start` (Expo Go) / `npm run android` / `npm run ios` / `npm run web`
6. Tests: `npm test` — `npm run typecheck`

## APK Android
`npx eas build -p android --profile preview` (requiere cuenta Expo y `eas.json`).
Sin cuenta Expo no hay APK: es un paso del usuario, no se simula.

## iOS
Requiere Mac con Xcode + cuenta Apple Developer. `npm run ios` en Mac.

## Web (Vercel)
Conectar el repo en Vercel, poner las 2 variables de entorno, deploy. La preview estática está en `web-preview/index.html`.
