# Variables de entorno — CERCA RD

Copiar `.env.example` a `.env`:
- `EXPO_PUBLIC_SUPABASE_URL` — URL del proyecto Supabase (ej. https://xxxxx.supabase.co)
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — anon key pública de Supabase
- NUNCA: service_role key, claves privadas ni credenciales de admin en el cliente ni en GitHub.
- En Vercel: Settings → Environment Variables, las mismas dos variables, luego redeploy.
- Sin estas variables la app muestra "Base de datos no configurada todavía" y NO inventa negocios.
