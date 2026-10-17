# ChronoWork - SaaS de Liquidación Biometría & Auditoría de Teletrabajo

Plataforma B2B para automatizar la liquidación de registros biométricos (Excel/CSV de ZKTeco, Anviz, Dahua), cálculo legal de horas extras (Colombia/LatAm) y auditoría no invasiva de productividad en teletrabajo mediante Trust Score.

## 📁 Estructura del Repositorio

- `docs/`: Documentación técnica, modelo de datos, arquitectura y [documento de sustentación para socios](docs/PROYECTO_SUSTENTACION_SOCIOS.md).
- `specs/`: Especificaciones SDD (Spec-Driven Development) de Asistencia Biométrica (001) y Teletrabajo (002).
- `web/`: Aplicación Web frontend moderna (HTML5, Vanilla CSS, JS) con diseño limpio tipo Dabang Soft SaaS.
- `src/engine/`: Motores de cálculo puro testeados con `node --test` (asistencia legal y teletrabajo).
- `agent/`: Prototipo de agente de estación de trabajo con buffer offline (JSONL).
- `database/`: DDL de PostgreSQL / Supabase con RLS multi-tenant.
- `tests/`: Suite de pruebas unitarias 100% verde con `node --test`.

## 🚀 Inicio Rápido

1. **Dashboard Web:** Abrir `web/index.html` o ejecutar `npx serve web -p 3333`.
2. **Ejecutar Pruebas:** `node --test`
3. **Probar Agente:** `node agent/test-verify.js`
