# AGENTS.md — ChronoWork (SaaS Workforce & Biometrics)
Plataforma SaaS para liquidación automática de marcaciones biométricas (Excel/CSV), cálculo legal de horas extras y auditoría no invasiva de productividad en teletrabajo.

## Stack y estructura
- **Web App**: HTML5, CSS3 moderno (Glassmorphism dark UI) y JavaScript Vanilla puro sin bundlers ni compilación.
- **Lógica de Dominio**: Funciones puras en JavaScript probadas con el runner nativo `node --test`.
- **Base de Datos**: PostgreSQL / Supabase multi-tenant con Row-Level Security (`database/schema.sql`).
- **Agente Workstation**: Cliente ligero en Node.js (con migración a Tauri v2 / Rust via skill `tauri-development`) con buffer offline (`agent/local-store.js`).
- **Skills Metodológicas**: `plugin87/ux-ui-agent-skills`, `mindrally/tauri-development`, `obra/superpowers` (`test-driven-development`, `systematic-debugging`, `requesting-code-review`).
- Estructura SDD: `docs/constitution.md`, `specs/001-*/`, `specs/002-*/`, `.agents/`, `.opencode/`.

## Comandos
- Ejecutar tests: `node --test`
- Probar web en local: `npx serve web -p 3333` o abrir `web/index.html` en el navegador
- Probar agente: `node agent/test-verify.js`

## Convenciones
- Código en inglés (variables, funciones, esquemas); interfaz y documentación en español.
- Separación estricta: funciones de cálculo de horas y Trust Score puras, sin dependencias de DOM ni red.
- Manejo de fechas y horas en horario local (`America/Bogota` / UTC-5), nunca convertir fechas de entrada de usuario a UTC con `toISOString()`.

## Reglas de dominio / Trampas conocidas
- Ventana nocturna legal: 21:00 a 06:00 (Recargo Nocturno Ordinario = 35%, Hora Extra Nocturna = 75%).
- Jornada máxima legal sin extras: 8 horas diarias y tolerancia de 10 minutos por defecto.
- Teletrabajo: Cero keylogging y cero capturas continuas de pantalla. Se mide actividad física (idle/active) y app activa en primer plano.

## Forma de trabajar (Flujo SDD)
- Primero la spec (`spec.md` con EARS), luego planificación técnica (`plan.md`), tareas (`tasks.md`) y luego código con tests primero (rojo -> verde).
- Si falta una decisión o requisito ambiguo: parar y preguntar al usuario.
- Actualizar `MEMORY.md` al terminar cada tarea relevante.

## Límites
- ✅ Siempre: respetar la constitución, mantener los tests en verde con `node --test`.
- ⚠️ Pregunta antes: agregar librerías pesadas, modificar esquemas de base de datos existentes.
- 🚫 Nunca: instalar dependencias de build para la interfaz web, guardar contraseñas o datos biométricos crudos sin hashing.

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y decisiones previas.
- Al terminar una fase, actualízalo: estado actual, decisiones y próximos pasos (máximo ~50 líneas).

## Verificación
- Ejecutar `node --test tests/*.test.js` y verificar que todos los casos pasen.
- Para cambios de interfaz, verificar responsividad y consola de desarrollo.
