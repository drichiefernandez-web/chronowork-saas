# SPEC-004: Inbound Lead Capture, Supabase Persistence & Multi-Channel Webhook Notifications

## 1. Contexto y Propósito
La Landing Page comercial de ChronoWork ([web/index.html](file:///c:/Users/dipto/OneDrive/Desktop/Saas%20MCP/web/index.html)) cuenta con un formulario y modal interactivo para agendar llamadas de demostración de 30 minutos.
Para convertir este flujo en una máquina de adquisición B2B activa, se requiere:
1. **Persistencia Estructurada**: Guardar cada reserva en una tabla relacional `demo_bookings` en PostgreSQL / Supabase, con trazabilidad de hardware actual, tamaño de nómina, horario preferido y estado del lead.
2. **Despacho Multicanal de Webhooks**: Enviar una notificación inmediata vía Webhook (formato Slack / Discord / CRM / Zapier / Make / n8n) cuando ingrese un nuevo lead, clasificándolo por nivel de prioridad según el tamaño de la nómina.
3. **Generación Instantánea de Enlaces de Calendario**: Proveer al prospecto botones de acción inmediata para agendar en Google Calendar o descargar el archivo `.ics` de iCalendar / Outlook directamente desde la pantalla de confirmación.
4. **Resiliencia Offline y Respaldo Local**: Almacenar el lead en un buffer local en caso de falla de red o desconexión temporal, garantizando cero pérdida de prospectos comerciales.

---

## 2. Requisitos EARS (Easy Approach to Requirements Syntax)

### 2.1 Requisitos Ubicuos (Ubiquitous Requirements)
- **REQ-UB-01**: El sistema debe clasificar automáticamente cada lead según su volumen de colaboradores en tres tiers comerciales: `Enterprise` (>= 250 empleados), `Mid-Market` (50 - 249 empleados) o `Growth` (< 50 empleados).
- **REQ-UB-02**: Toda reserva debe generar un identificador único alfanumérico (ej. `DEMO-XXXXX`) inmutable y trazable.
- **REQ-UB-03**: El sistema debe generar enlaces válidos de Google Calendar y archivos descargables `.ics` para el huso horario `America/Bogota` (UTC-5) con los detalles de la sesión 1 a 1 de 30 minutos.

### 2.2 Requisitos Basados en Eventos (Event-driven Requirements)
- **REQ-EV-01**: CUANDO el usuario confirme el formulario de agendamiento, EL SISTEMA debe formatear la carga útil (`leadPayload`), guardarla en el buffer de contingencia local e intentar el envío vía Webhook / API.
- **REQ-EV-02**: CUANDO el webhook reciba los datos de un nuevo lead, EL SISTEMA debe despachar una carga estructurada con formato enriquecido (Markdown / Slack Blocks) indicando datos de contacto, tamaño de la empresa y dolor principal.
- **REQ-EV-03**: CUANDO la llamada de red hacia el webhook falle o demore más de 4000ms, EL SISTEMA no debe bloquear la interfaz ni mostrar un error al usuario; debe confirmar la reserva al prospecto en pantalla y mantener el lead encolado para reintento.

### 2.3 Requisitos Basados en Estado (State-driven Requirements)
- **REQ-ST-01**: MIENTRAS la confirmación esté visible en el modal, EL SISTEMA debe presentar botones claros: "Añadir a Google Calendar", "Descargar invitación (.ics)" y "Probar Demo Interactiva".

### 2.4 Requisitos de Comportamiento No Deseado (Unwanted-behavior Requirements)
- **REQ-NB-01**: SI el webhook URL no está configurado o está deshabilitado en el cliente, EL SISTEMA debe operar en modo simulado/local sin arrojar excepciones no controladas en la consola.
- **REQ-NB-02**: SI los datos ingresados no superan las reglas de validación (email inválido, teléfono con menos de 7 dígitos o empresa vacía), EL SISTEMA debe bloquear el despacho y resaltar los campos obligatorios.

---

## 3. Criterios de Aceptación (DoD)
1. Esquema relacional `database/migrations/001_demo_bookings.sql` y tabla añadida a `database/schema.sql`.
2. Módulo de dominio puro `src/engine/lead-dispatcher.js` con funciones de clasificación, despacho y generación de enlaces de calendario, probado al 100% con `node --test`.
3. Integración en `web/landing.js` conectando el modal de agendamiento con el despachador de webhooks, buffer local y enlaces dinámicos de calendario.
4. Batería completa de pruebas de unidad pasando en verde con `node --test`.
