# ChronoWork — Documento de Sustentación para Socios e Inversionistas
## Business Case, Ventaja Competitiva, Arquitectura y Proyecciones Financieras

---

## 1. Resumen Ejecutivo y Tesis de Negocio
**ChronoWork** es una plataforma SaaS B2B diseñada para resolver de manera integral dos de los dolores financieros y operativos más grandes en la gestión de personal en Latinoamérica:
1. **La ineficiencia operativa de nómina:** La conciliación manual de turnos y marcaciones extraídas de relojes biométricos físicos (Excel/CSV).
2. **La fuga de capital por horas extras dudosas en teletrabajo:** Colaboradores remotos que cobran horas extras sin trazabilidad real de actividad.

### Propuesta de Valor Diferencial (*The Moat*):
> El mercado actual está fragmentado entre software que solo controlan asistencia presencial (relojes de huella) y plataformas gringas de monitoreo que no entienden la legislación laboral latinoamericana. **ChronoWork es la única suite que unifica ambos mundos**, integrando biometría física con un agente inteligente no invasivo de teletrabajo en un solo motor de liquidación legal automatizado.

---

## 2. Matriz de Funcionalidades vs. Solución Empresarial (ROI)

| Módulo / Funcionalidad | Dolor que Resuelve | Impacto Financiero y Operativo |
| :--- | :--- | :--- |
| **Ingesta Universal Multi-Biométrico** | Erradica la lectura y digitación manual de archivos de ZKTeco, Anviz, Dahua, Hikvision, etc. | **Ahorro del 70% al 85% del tiempo de RRHH** al cierre de cada quincena. |
| **Motor Legal Automatizado** | Calcula sin errores las Horas Ordinarias (8h), Extras Diurnas (1.25x), Extras Nocturnas (1.75x) y Recargos Nocturnos (0.35x) con tolerancias. | **Blindaje legal total** ante demandas laborales y multas del Ministerio del Trabajo. |
| **Agente de Teletrabajo & Trust Score** | Detecta tiempo activo vs. inactividad (*idle time*) en periféricos y clasifica software laboral vs. ocio sin keylogging. | **Reducción del 30% al 40% en sobrecostos de horas extras no trabajadas**. |
| **Línea de Tiempo Forense** | Da a los directores evidencia minuto a minuto de la franja de hora extra solicitada con veredicto algorítmico. | Descentraliza la aprobación en jefes de área con pruebas objetivas, no por "palabra". |
| **Exportación a Nómina (Siigo / ERP)** | Genera el plano de novedades listo para importar a software contable y nómina electrónica. | Cierre de ciclo sin reprocesos ni doble digitación. |

---

## 3. Arquitectura Técnica y Estructura de Costos

Diseñada con principios de alta disponibilidad, seguridad por diseño (*multi-tenant* con Row-Level Security en PostgreSQL) y **costo mínimo de arranque**:

```
[ Laptops Remotas (Tauri v2 / Rust) ] ──┐
                                        ├──► [ Supabase (PostgreSQL + RLS + Auth) ]
[ Relojes de Huella (Excel / API) ] ────┘                 │
                                                          ▼
[ Dashboard Web (Vercel / Cloudflare) ] ◄───────── [ Motor de Nómina & Exportador ]
```

### Presupuesto Mensual de Infraestructura (Fase Lanzamiento):
* **Base de Datos & Auth Multi-tenant (Supabase Pro):** $25 USD/mes (capacidad para 100,000 usuarios activos y millones de registros).
* **Hosting Dashboard Web & CDN (Vercel Pro / Cloudflare):** $20 USD/mes.
* **Servidor de Ingesta de Telemetría (Hetzner / DigitalOcean):** $15 a $25 USD/mes.
* **Agente de Escritorio (Tauri v2 / Rust):** $0 USD (se ejecuta en la máquina del cliente consumiendo <25 MB de RAM).
* **Servicio de Alertas por Correo (Resend):** $15 USD/mes.
* **TOTAL INFRAESTRUCTURA INICIAL:** **~$60 a $85 USD / mes**.

---

## 4. Escalabilidad y Mercado Objetivo (ICP)

### ¿Soporta empresas de más de 1,000 empleados?
**Sí.** El esquema de base de datos relacional utiliza particionamiento por empresa (`company_id`), índices compuestos sobre `(company_id, work_date, employee_id)` y funciones de liquidación puras. Una empresa de 2,000 colaboradores genera ~100,000 marcaciones al mes, volumen que PostgreSQL maneja en milisegundos sin degradación.

### Segmentos de Clientes Ideales:
1. **Empresas de Logística, Distribución y Retail (150 a 3,000 empleados):** Operación en turnos rotativos, nocturnos y festivos con relojes de huella físicos en bodegas y sedes.
2. **Empresas de Tecnología, BPO y Consultoría (50 a 1,000 teletrabajadores):** Alto volumen de trabajo remoto y desconfianza en el cobro de horas extras en casa.
3. **Plantas Industriales y Manufactureras:** Personal operario presencial combinado con mandos medios administrativos híbridos.

---

## 5. Benchmark Competitivo: ¿Por qué ganamos en el mercado?

| Solución en el Mercado | Enfoque | Limitación Crítica frente a ChronoWork |
| :--- | :--- | :--- |
| **GeoVictoria / Falcon Cloud** | Biometría física y asistencia presencial | **Ciegas al teletrabajo:** Solo registran entrada y salida; no pueden verificar si una hora extra en casa fue real o si la laptop estuvo abandonada. |
| **Buk / Sesame / Factorial** | Gestión general de RRHH | Módulos de asistencia genéricos, sin agente nativo ni auditoría forense de software corporativo. |
| **Hubstaff / Time Doctor** | Monitoreo de computadoras (EE.UU.) | **Desconectadas de la ley local:** No liquidan recargos nocturnos de Colombia/LatAm, no se integran a relojes ZKTeco ni exportan a Siigo. |
| **ChronoWork** | **Híbrido Integral** | **Unifica reloj de huella + agente de laptop + liquidación legal local en un solo tablero.** |

---

## 6. Modelo de Negocio y Unit Economics

* **Modelo:** Suscripción mensual B2B recurrente por empleado activo (Seat-based pricing):
  * **Plan Presencial:** $1.20 USD / empleado / mes.
  * **Plan Híbrido & Remoto (con Agente de Teletrabajo):** $2.40 USD / empleado / mes.
* **Proyección Rápida:**
  * 3 clientes medianos (promedio 300 empleados c/u = 900 empleados): **$2,160 USD / mes** de facturación recurrente (ARR ~$25,900 USD) con costo de servidores inferior a **$100 USD/mes** (**margen bruto > 95%**).
