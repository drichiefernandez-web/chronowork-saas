# ChronoWork - Modelo de Datos y Diccionario de Entidades

Este documento describe la arquitectura relacional diseñada para soportar **PostgreSQL / Supabase** con aislamiento multi-inquilino (*multi-tenant*) mediante **Row-Level Security (RLS)**.

---

## 1. Diagrama de Relaciones Principales (ERD)

```mermaid
erDiagram
    COMPANIES ||--o{ COMPANY_CONFIGS : has
    COMPANIES ||--o{ DEPARTMENTS : contains
    COMPANIES ||--o{ USERS : authenticates
    COMPANIES ||--o{ EMPLOYEES : employs
    COMPANIES ||--o{ SHIFTS : configures
    
    EMPLOYEES ||--o{ EMPLOYEE_SHIFTS : assigned_to
    SHIFTS ||--o{ EMPLOYEE_SHIFTS : defines
    
    EMPLOYEES ||--o{ RAW_PUNCHES : registers
    EMPLOYEES ||--o{ ATTENDANCE_RECORDS : generates
    ATTENDANCE_RECORDS ||--o{ OVERTIME_REQUESTS : validates
    
    EMPLOYEES ||--o{ WORKSTATION_DEVICES : uses
    WORKSTATION_DEVICES ||--o{ AGENT_ACTIVITY_SESSIONS : records
    AGENT_ACTIVITY_SESSIONS ||--o{ AGENT_APP_LOGS : breaks_down
    
    COMPANIES ||--o{ PAYROLL_LIQUIDATION_RUNS : consolidates
```

---

## 2. Entidades Clave y Propósito

| Entidad | Propósito | Regla de Negocio Crítica |
| :--- | :--- | :--- |
| `companies` | Inquilino raíz (Tenant). | Todas las tablas hijas derivan de `company_id`. Permite licenciamiento SaaS por empresa. |
| `company_configs` | Parametrización laboral legal. | Define horas de corte nocturno (ej. 21:00 a 06:00), tolerancia de entrada y umbral de inactividad de teletrabajo. |
| `employees` | Ficha del colaborador. | Almacena tanto la identificación legal (`document_id`) como el código asignado en el reloj biométrico (`biometric_device_code`). |
| `shifts` | Catálogo de horarios. | Define horas de inicio/fin, días laborables y tiempo de descanso/almuerzo deducible. |
| `raw_punches` | Marcaciones crudas. | Ingesta directa de Excel de biométrico o del dispositivo sin modificar, para auditoría forense. |
| `attendance_records` | Consolidado diario de asistencia. | Resultado del motor de liquidación: calcula horas ordinarias, extras diurnas, extras nocturnas, recargo nocturno y retardos. |
| `workstation_devices` | Computadores monitoreados. | Registra la laptop corporativa asignada al trabajador remoto con versión de agente y último latido (*heartbeat*). |
| `agent_activity_sessions`| Sesiones de teletrabajo. | Calcula segundos activos vs. inactivos (*idle*) y produce el **Trust Score** (Puntaje de Confianza 0-100%). |
| `agent_app_logs` | Clasificación de aplicaciones. | Mide el tiempo invertido en herramientas de trabajo vs. ocio/distracción sin registrar pulsaciones de teclas (*anti-keylogger*). |
| `overtime_requests` | Gestión y aprobación de horas extras. | Cruza las horas extras reclamadas con el Trust Score del agente si el día fue en teletrabajo. |
| `payroll_liquidation_runs`| Cierre de quincena/mes. | Lote auditado listo para exportar a Siigo, Novasoft, SAP o nómina electrónica. |

---

## 3. Lógica de Corroboración de Horas Extras en Teletrabajo

Cuando un trabajador remoto finaliza su jornada y reclama horas extras:
$$\text{Trust Score (\%)} = \left( \frac{\text{Segundos Activos en Apps Productivas}}{\text{Segundos Totales de la Franja Extra}} \right) \times 100$$

* **Trust Score $\ge 80\%$:** Aprobación automática recomendada (Badge Verde: *Confiable / Verificado*).
* **Trust Score entre $50\%$ y $79\%$:** Requiere justificación del empleado y revisión de jefatura (Badge Amarillo: *Observación*).
* **Trust Score $< 50\%$ o Inactividad Prolongada:** Alerta de posible fraude laboral (Badge Rojo: *Inactivo / Sospechoso*).
