# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- MVP Rediseñado con estética limpia (Dabang Soft SaaS Light Theme), tipografía Poppins + Plus Jakarta Sans.
- Barra superior con menú frontal derecho completo (selector de país/moneda, campana con alerta, avatar con rol y botón CTA).
- Tarjetas de resumen en 4 colores pastel (Rosa, Amarillo, Verde menta, Lavanda) y gráficos de curvas suaves / columnas dobles.
- 10 pruebas unitarias en verde con `node --test` (asistencia, teletrabajo y buffer offline).
- Base de datos relacional multi-tenant (`database/schema.sql`) lista para PostgreSQL/Supabase con RLS.
- Dashboard web interactivo (`web/`) funcional con importador de Excel, matriz de liquidación y monitor de teletrabajo.
- Prototipo del agente de teletrabajo (`agent/`) con algoritmo de validación de Trust Score verificado.

- Documento ejecutivo de sustentación para socios generado en docs/PROYECTO_SUSTENTACION_SOCIOS.md.
- Repositorio remoto sincronizado en GitHub: https://github.com/drichiefernandez-web/chronowork-saas (rama main).
- Despliegue en producción activo en Vercel: https://chronowork-saas.vercel.app (público para visualización directa).

## Decisiones (y por qué)
- **Vanilla Web (HTML/CSS/JS)**: Permite carga instantánea sin proceso de build (`npm run build`) ni roturas de empaquetadores.
- **Spec-Anchored (SDD)**: Las especificaciones se mantienen vivas en `specs/` guiando cada iteración y cambio.
- **Algoritmos de cálculo puros**: Separados en módulos testeables con `node --test` nativo sin librerías de prueba externas.
- **Habeas Data & Privacidad**: Monitoreo de presencia real (idle vs active) sin registrar pulsaciones de teclas (anti-keylogger).

## Aprendizajes y errores a evitar
- Nunca calcular fechas con milisegundos crudos ni parsear fechas con `toISOString()` en horas locales.
- No procesar marcaciones biométricas sin tolerancia (debounce de 3-5 min para evitar doble marcación accidental).

## Próximos pasos
- [x] Documento de sustentación para socios e inversionistas finalizado.
- [x] Repositorio en GitHub generado y desplegado con historial de commits.
- [x] Despliegue en producción en Vercel activo y accesible públicamente.
- [ ] Fase 2: Configurar cliente ligero en Tauri v2 / Rust e integraciones webhook para Siigo Nube.

