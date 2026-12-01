# Despliegue en AWS Amplify

La aplicación se ejecuta con TanStack Start y Nitro en modo SSR. Nitro genera
el manifiesto de despliegue y el servidor de Node.js que Amplify Hosting necesita.

## Conectar el repositorio

1. En AWS Amplify Hosting, crea una aplicación y conecta el repositorio Git que
   contiene este proyecto. Selecciona la rama que quieras desplegar.
2. Si el repositorio contiene solo esta aplicación, deja vacía la ruta de la
   aplicación raíz. Si es un monorepo, establece la ruta a
   `pixel-perfect-scene-9890`.
3. Amplify detectará [amplify.yml](../amplify.yml). El build requiere Node.js 24.
4. Añade las variables de entorno indicadas abajo en la configuración de la
   aplicación antes del primer build y vuelve a desplegar.

## Variables de entorno

Configura en Amplify estas variables con los valores del proyecto Supabase:

| Variable | Uso |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto; usada por el servidor |
| `SUPABASE_PUBLISHABLE_KEY` | Clave publicable; usada por el servidor |
| `VITE_SUPABASE_URL` | URL del proyecto; incluida en el cliente web |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave publicable; incluida en el cliente web |

Las variables `VITE_*` se incorporan durante el build y son visibles en el
navegador. Solo deben contener valores públicos, nunca claves secretas.
`SUPABASE_SERVICE_ROLE_KEY` no es necesaria con las rutas actuales; si se añade
una función de servidor que use el cliente administrativo de Supabase, configúrala
como variable secreta solo del servidor y no la prefijes con `VITE_`.

## Base de datos

El despliegue web no crea ni migra la base de datos de Supabase. Aplica las
migraciones SQL del directorio `drizzle/migrations` a tu proyecto Supabase
(por ejemplo, desde el SQL Editor) y revisa las políticas de acceso antes de
publicar.

## Validación local

```sh
npm install
npm run build
```

El resultado de Amplify queda en `.amplify-hosting`; no se debe editar ni subir
manualmente ese directorio.
