# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- Repositorio remoto sincronizado y versionado en GitHub: https://github.com/drichiefernandez-web/chronowork-saas (rama `main`).
- Despliegue en producción 100% activo y verificado en Vercel: https://chronowork-saas.vercel.app
- Landing Page comercial B2B servida en la raíz `/` con diseño adaptativo móvil Dabang Soft SaaS.
- Dashboard funcional de liquidación y auditoría servido en `/app` con navegación bidireccional.
- Menú drawer móvil 100% funcional: despliega navegación completa, botones y animación a "X" con fijación de scroll.
- Header móvil optimizado: botón CTA compacto ("Agendar") con espaciado de 12px respecto al menú hamburguesa.
- Pie de página (footer) actualizado con atribución a Vektra Automation.
- 22 pruebas unitarias en verde con `node --test`.

## Decisiones (y por qué)
- **Eliminación de llave redundante en `web/landing.js`**: Resolvió el fallo de parseo sintáctico que impedía el registro de listeners en el cliente.
- **Inicialización Resiliente (`readyState`)**: Verifica si el DOM ya está listo antes de registrar `DOMContentLoaded`, asegurando ejecución inmediata del menú móvil, calculadora de ROI y acordeones FAQ.
- **`pointer-events: none` en SVG del menú**: Asegura que el evento click siempre registre el elemento `<button>` padre sin delegaciones fallidas en navegadores móviles.
- **`z-index: 999` en Drawer y bloqueo de scroll en `<body>`**: Mantiene el menú por encima del contenido y previene desalineaciones de desplazamiento.

## Aprendizajes y errores a evitar
- Siempre validar la sintaxis de archivos JS puros con `vm.Script` antes de desplegar en producción.

## Próximos pasos
- [x] Corrección de despliegue del menú drawer móvil en producción.
- [ ] Exportador nativo de planos para Siigo Nube y nómina electrónica desde el Dashboard.
- [ ] Fase 2: Configurar cliente ligero en Tauri v2 / Rust con buffer local SQLite.
