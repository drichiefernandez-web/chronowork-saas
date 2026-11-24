# PLAN-004: Inbound Lead Capture & Multi-Channel Webhook Architecture

## 1. Arquitectura de Archivos y Componentes

```
database/
├── schema.sql                         # Añadir tabla demo_bookings y RLS
└── migrations/
    └── 001_demo_bookings.sql          # Migración incremental para Supabase
src/engine/
├── lead-dispatcher.js                 # Lógica pura de clasificación, webhook y calendarios
├── roi-calculator.js                  # Lógica de cálculo de ROI existente
└── attendance.js / telework.js        # Motores de asistencia y Trust Score
tests/
├── lead-dispatcher.test.js            # Pruebas unitarias de webhook, tiers y calendario
└── landing.test.js                    # Pruebas unitarias existentes
web/
├── landing.js                         # Inyección de despachador y generador de calendario
├── index.html                         # Enlaces de añadir a calendario en confirmación
└── landing.html                       # Espejo sincronizado
```

---

## 2. Esquema de Datos (`demo_bookings`)
- `id` UUID PK
- `booking_code` VARCHAR(50) UNIQUE (ej. `DEMO-M8K2A`)
- `full_name` VARCHAR(255) NOT NULL
- `company_name` VARCHAR(255) NOT NULL
- `work_email` VARCHAR(255) NOT NULL
- `phone` VARCHAR(50) NOT NULL
- `employee_count` INT NOT NULL
- `tier` VARCHAR(30) (Enterprise, Mid-Market, Growth)
- `biometric_brand` VARCHAR(100)
- `preferred_slot` VARCHAR(150) NOT NULL
- `primary_challenge` TEXT
- `calendar_google_url` TEXT
- `webhook_status` VARCHAR(30) (dispatched, queued, pending)
- `created_at` TIMESTAMPTZ

---

## 3. Funciones Puras en `src/engine/lead-dispatcher.js`
1. `classifyLeadTier(employeeCount)`: Determina `Enterprise` (>=250), `Mid-Market` (50-249) o `Growth` (<50).
2. `generateGoogleCalendarUrl(bookingData)`: Genera enlace `https://calendar.google.com/calendar/render?action=TEMPLATE...` con título profesional, descripción y 30 min de duración.
3. `generateICalContent(bookingData)`: Genera cadena en estándar iCalendar (RFC 5545 `.ics`) con UID único, zona horaria y alarmas.
4. `buildWebhookPayload(bookingData)`: Estructura la notificación JSON estándar (compatible con Slack Incoming Webhooks, Discord, Zapier, Make, n8n y endpoints REST).
5. `dispatchLeadWebhook(bookingData, options, fetchFn)`: Despacha la solicitud HTTP POST de forma asíncrona y segura con timeout de 3.5s y manejo de errores.
