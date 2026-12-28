# Spec 005 — Separación de Página de Ventas (Cloudflare Pages) y Producto SaaS Independiente (Vercel + Supabase Free)
Estado: aprobada

## Contexto y objetivo
ChronoWork actualmente comparte un único directorio web donde la página comercial de ventas y la aplicación operativa del cliente están acopladas en las mismas rutas y datos en memoria. Para iniciar pruebas internas gratuitas con arquitectura profesional de SaaS, es necesario separar físicamente la **Página de Ventas** (orientada a conversión B2B y desplegable en Cloudflare Pages) del **Producto SaaS real** (aplicación independiente en Vercel conectada a Supabase Free para autenticación, multi-tenancy y persistencia de liquidación biométrica).

## Usuarios / actores
- **Visitante / Prospecto Comercial (RRHH, Gerencia, Finanzas):** Navega la página de ventas, calcula su ROI, explora una demostración visual ligera sin afectar datos reales y agenda una llamada comercial.
- **Administrador de Empresa / Analista de Nómina (Usuario del Producto):** Accede a la aplicación independiente mediante autenticación, gestiona su nómina de colaboradores, importa archivos biométricos, liquida horas extras/recargos en horario local y exporta novedades a Siigo.
- **Evaluador Interno / QA:** Opera la aplicación en pruebas internas conectada a Supabase Free o en modo respaldo local mientras se configuran las credenciales de nube.

## Requisitos funcionales (criterios de aceptación en EARS)
- RF-1: EL SISTEMA debe separar físicamente el código de la Página de Ventas y el código del Producto en directorios independientes desplegables por separado (Cloudflare Pages y Vercel respectivamente).
- RF-2: CUANDO un visitante presione cualquier botón de demostración interactiva en la Página de Ventas, EL SISTEMA debe dirigirlo a una vista demo ligera autocontenida dentro del mismo sitio de ventas, sin exponer rutas ni acceso al Producto real.
- RF-3: CUANDO el visitante esté explorando la vista demo ligera en la Página de Ventas, EL SISTEMA debe permitir alternar vistas de ejemplo y ofrecer un llamado directo para agendar una demostración comercial.
- RF-4: CUANDO un usuario abra el Producto independiente sin sesión activa, EL SISTEMA debe presentar una pantalla de acceso con inicio de sesión / registro contra Supabase Auth y una opción explícita de prueba interna local.
- RF-5: CUANDO un usuario agregue colaboradores, cargue marcaciones biométricas o resuelva aprobaciones en el Producto, EL SISTEMA debe trabajar fechas y turnos en horario local y persistir los cambios en Supabase Free (o almacenamiento local).
- RF-6: SI la configuración de Supabase aún no ha sido ingresada en el Producto, ENTONCES EL SISTEMA debe permitir configurar las credenciales desde la interfaz o iniciar en modo de prueba interna sin errores.
- RF-7: CUANDO el Producto procese solicitudes hacia Supabase Free, EL SISTEMA debe construir las peticiones REST y encabezados mediante funciones puras verificadas con `node --test`.
