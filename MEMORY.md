# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- Repositorio remoto sincronizado y versionado en GitHub: https://github.com/drichiefernandez-web/chronowork-saas (rama `main`).
- Despliegue en producción 100% activo y verificado en Vercel: https://chronowork-saas.vercel.app
- Landing Page comercial B2B servida en la raíz `/` con diseño adaptativo móvil Dabang Soft SaaS.
- Dashboard funcional de liquidación y auditoría servido en `/app` con navegación bidireccional.
- Header móvil optimizado: botón CTA compacto ("Agendar") con espaciado intencional de 12px respecto al botón de menú hamburguesa, sin colisiones ni desbordamientos horizontales.
- Botón hamburguesa con líneas sólidas de alto contraste (2.5px dark navy) y animación fluida a "X" al abrir el drawer.
- Pie de página (footer) actualizado con atribución de autoría: "Diseñado y Desarrollado por Vektra Automation. Todos los derechos reservados."
- 22 pruebas unitarias en verde con `node --test` (asistencia, teletrabajo, buffer offline, ROI y lead dispatcher).

## Decisiones (y por qué)
- **Header CTA Adaptativo (`btn-text-short` / `btn-text-full`)**: Muestra "Agendar" en móviles (<640px) y "Agendar Demostración" en tablets/escritorio, preservando el llamado a la acción sin ahogar el logo ni expulsar el botón de menú.
- **Líneas Hamburguesa en 2.5px Solid Navy (#0f172a)**: Garantiza máxima visibilidad y legibilidad en pantallas táctiles AMOLED e IPS bajo cualquier condición de luz.
- **Configuración `rootDirectory: "web"` en Vercel**: Resuelve estáticos naturalmente y mantiene rutas limpias.

## Aprendizajes y errores a evitar
- Nunca usar textos largos (>15 caracteres) en botones de barra de navegación móvil sin truncamiento responsive si comparte fila con el logotipo y el selector de menú.

## Próximos pasos
- [x] Corrección de colisión en navbar móvil y visibilidad de líneas de menú hamburguesa.
- [x] Inclusión de créditos y derechos a Vektra Automation en el footer.
- [ ] Exportador nativo de planos para Siigo Nube y nómina electrónica desde el Dashboard.
- [ ] Fase 2: Configurar cliente ligero en Tauri v2 / Rust con buffer local SQLite.
