# DAVID FITNESS 5.0

## Publicación
1. Crea un proyecto en https://supabase.com/dashboard . En SQL Editor ejecuta `supabase.sql` una sola vez.
2. En Connect / API Keys copia Project URL y la clave publishable (o anon). Edita las dos constantes al principio de `cloud.js`. Nunca uses service_role o secret.
3. Publica la carpeta con Vercel (Framework: Other, sin build, raíz como output), mediante un repositorio GitHub privado conectado en https://vercel.com/new o desde la terminal: `npx vercel login` y `npx vercel --prod` dentro de la carpeta.
4. En Supabase Authentication > URL Configuration establece Site URL a la URL HTTPS definitiva y permite esa URL como redirect. Crea tu cuenta en la aplicación y confirma el correo si se requiere. Para uso exclusivamente personal, desactiva nuevas altas después de crear tu cuenta.
5. Si tienes datos anteriores, exporta JSON desde la versión 4 e impórtalo en la nueva antes de pulsar Subir respaldo local. En el segundo dispositivo inicia sesión y pulsa Recuperar respaldo nube. Espera el indicador Sincronizado antes de cambiar de equipo. Si existen cambios en ambos equipos, exporta ambos respaldos y elige cuál conservar: no hay fusión automática.
6. iPhone: Safari > Compartir > Añadir a pantalla de inicio. Android: Chrome > menú > Instalar aplicación / Añadir a pantalla de inicio.

## Tutoriales
Edita `tutorials.js`: añade entradas con el nombre EXACTO del ejercicio y una pareja [ID de YouTube, segundo inicial]. Por ejemplo, `window.tutorialVideos = {"Press de pecho en máquina": ["ID_REAL", 0]};`. Los vídeos deberán permitir inserción y requieren Internet. Publica de nuevo. Mientras tanto se conservan las búsquedas alternativas.

## Privacidad y limitaciones
Los registros locales permanecen en ese navegador incluso después de cerrar sesión; usa un dispositivo personal y exporta respaldos. La nube usa RLS para separar los datos por usuario. No compartas contraseñas ni claves privadas. No se ha conectado un proyecto real ni probado la instalación o sincronización en un dispositivo. No incluye IA ni notificaciones push. La caché PWA conserva la interfaz después de una primera visita online exitosa; los vídeos y autenticación inicial necesitan Internet. El guardado nube requiere una cuenta activa y respaldo inicial elegido.
