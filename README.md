# ChronoWork - Suite SaaS de Gestión de Asistencia y Teletrabajo

Plataforma B2B para automatizar la liquidación de registros biométricos, cálculo legal de horas extras y auditoría no invasiva de productividad en teletrabajo.

---

## 📁 Estructura del Repositorio

```
Saas MCP/
├── docs/                                # Documentación formal del producto
│   ├── PRODUCT_SPECIFICATION.md         # Especificación funcional completa, requerimientos y roadmap
│   ├── DATA_MODEL.md                    # Diccionario de entidades, reglas de negocio y diagrama ERD
│   └── AGENT_ARCHITECTURE.md            # Arquitectura técnica, seguridad y compliance del agente
│
├── database/                            # Esquema relacional
│   └── schema.sql                       # DDL completo para PostgreSQL / Supabase con RLS multi-tenant
│
├── web/                                 # Interfaz Web del SaaS (Dashboard de RRHH y Operaciones)
│   ├── index.html                       # Shell principal con vistas de Dashboard, Importador, Liquidación y Teletrabajo
│   ├── styles.css                       # Diseño moderno glassmorphism en modo oscuro con micro-interacciones
│   └── app.js                           # Motor de cálculo de horas, simulación de biométricos y exportador a nómina
│
└── agent/                               # Prototipo del Agente de Escritorio (Windows / macOS)
    ├── package.json                     # Metadatos del agente
    ├── agent.js                         # Motor de telemetría de actividad (Idle/Active) y clasificador de software
    └── test-verify.js                   # Script de prueba de validación algorítmica de horas extras
```

---

## 🚀 Cómo Ejecutar los Proyectos Localmente

### 1. Probar la Plataforma Web (Dashboard de RRHH)
Puedes abrir directamente el archivo [web/index.html](file:///c:/Users/dipto/OneDrive/Desktop/Saas%20MCP/web/index.html) en tu navegador preferido (Google Chrome, Edge, etc.) o servirlo con cualquier servidor local:

```bash
# Opción con npx serve:
npx serve web -p 3000
```
Luego visita `http://localhost:3000` en tu navegador.

### 2. Probar el Prototipo del Agente de Teletrabajo
El prototipo del agente audita horas extras y calcula el **Trust Score** de productividad:

```bash
# Ejecutar la simulación de corroboración de horas extras:
node agent/test-verify.js
```

---

## 💡 Módulos Principales del Producto

1. **Importador Universal de Biométricos:** Procesa archivos Excel/CSV de ZKTeco, Anviz, Dahua, etc., detectando entradas, salidas y turnos sin intervención manual.
2. **Motor Legal de Liquidación de Horas:** Calcula automáticamente horas ordinarias, Horas Extras Diurnas (HED 1.25x), Horas Extras Nocturnas (HEN 1.75x) y Recargos Nocturnos (RN 0.35x).
3. **Agente de Teletrabajo No Invasivo:** Mide tiempo activo vs inactivo en laptops corporativas sin vulnerar la intimidad (cero keylogging ni capturas de pantalla continuas).
4. **Auditoría y Corroboración de Horas Extras Remotas:** Cruza las horas solicitadas con la actividad real registrada por el agente, asignando un puntaje de confiabilidad (*Trust Score*).
5. **Exportación a Software de Nómina:** Descarga archivos planos listos para importar a Siigo, Novasoft, SAP o sistemas de nómina electrónica.
