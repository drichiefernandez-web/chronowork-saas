# ChronoWork HR & Workforce Intelligence
## Especificación Funcional, Arquitectura y Roadmap del Producto SaaS

---

## 1. Visión y Propuesta de Valor del Producto
**ChronoWork** es una plataforma SaaS B2B integral de gestión de asistencia, liquidación de tiempos laborales y supervisión inteligente de productividad para empresas con modalidades presenciales, híbridas y 100% remotas.

### Problemas Críticos que Resuelve:
1. **Fricción Operativa en Talento Humano:** El procesamiento manual de archivos Excel extraídos de relojes biométricos toma días enteros al cierre de cada quincena o mes, propenso a errores humanos de digitación o mala interpretación de turnos y recargos.
2. **Fuga Financiera por Horas Extras No Justificadas en Teletrabajo:** Empleados que se llevan computadores corporativos a casa reclaman horas extras sin que la empresa cuente con pruebas objetivas de actividad laboral real durante esos periodos.
3. **Riesgos de Cumplimiento Legal:** Dificultad para demostrar cumplimiento de límites máximos legales de jornada, recargos nocturnos, descansos obligatorios y la ley de desconexión laboral.

---

## 2. Detalle de Módulos y Funcionalidades

### Módulo 1: Ingesta Biometría & Normalizador Multi-Fabricante
* **Importador Universal:** Carga asistida por Drag & Drop para archivos Excel (`.xlsx`, `.xls`) y CSV exportados por marcas líderes (ZKTeco, Anviz, Dahua, Hikvision, Suprema, etc.).
* **Mapeo Inteligente de Columnas:** Detección automática o mapeo guiado de identificador de empleado (cédula/código), fecha, hora y tipo de marcación (Entrada, Salida, Salida Almuerzo, Regreso Almuerzo).
* **Limpieza y Detección de Inconsistencias:**
  * Detección de marcaciones dobles por error involuntario del empleado (debounce de 3 a 5 minutos).
  * Marcaciones huérfanas: alertas automáticas para "Entrada sin salida" o "Salida sin entrada previa".
  * Sugerencia automática de corrección y justificación por parte de Talento Humano.

### Módulo 2: Motor Legal de Turnos y Liquidación de Horas Extras
* **Configurador de Turnos y Horarios:**
  * Turnos fijos (ej. 7:00 AM – 4:30 PM), rotativos (semana 1 día, semana 2 noche) y horarios flexibles con bolsas de horas.
  * Reglas de tolerancia (ej. 10 minutos de gracia a la entrada; tiempo de almuerzo deducible configurable de 30, 45 o 60 minutos).
* **Motor de Cálculo Automático:**
  * **Horas Ordinarias:** Tiempo regular cumplido según el contrato.
  * **Horas Extras Diurnas (HED):** Trabajo adicional después de la jornada ordinaria en franja diurna (ej. factor 1.25x).
  * **Horas Extras Nocturnas (HEN):** Trabajo adicional en franja nocturna (ej. factor 1.75x).
  * **Recargo Nocturno Ordinario (RN):** Jornada regular prestada en horario nocturno (ej. factor 0.35x adicional).
  * **Horas Dominicales y Festivas Ordinarias y Extras:** Recargos por trabajo en días festivos y de descanso obligatorio (ej. 1.75x, 2.0x, 2.5x según legislación local).
* **Consolidador de Pre-Liquidación:** Tabla resumen por empleado, área y período lista para exportar a formatos compatibles con sistemas de nómina y contables (Siigo, Novasoft, SAP, Buk, Nómina Electrónica DIAN/LatAm).

### Módulo 3: Agente de Teletrabajo & Monitoreo de Productividad (Workstation Agent)
* **Cliente Ligero Multiplataforma (Windows y macOS):**
  * Proceso de bajo impacto (<40 MB de memoria RAM, <1% CPU) que se ejecuta en segundo plano en laptops corporativas.
* **Métricas Clave Registradas:**
  * **Tiempo Activo vs. Tiempo Inactivo (Idle Time):** Medición de actividad física en periféricos (teclado/ratón). Si no hay interacción tras un período parametrizable (ej. 5 o 10 minutos), el tiempo se marca como inactivo.
  * **Categorización de Aplicaciones y Navegación:** Identifica el software y dominios en primer plano clasificados en:
    * *Productivas:* ERP, CRM, Excel, Word, IDEs, Slack, Teams, Google Workspace.
    * *Neutras:* Utilidades del sistema, explorador de archivos.
    * *No Productivas / Ocio:* Plataformas de streaming, videojuegos, redes sociales personales.
  * **Privacidad y Ética (Compliance):** NO realiza keylogging (no guarda texto tipeado) ni capturas continuas invasivas de pantalla, garantizando el respeto al derecho a la intimidad y regulaciones de protección de datos (Habeas Data).
* **Corroboración de Horas Extras Remotas:**
  * Cruce automático entre la hora extra solicitada (ej. Lunes 18:00 – 20:00) y el registro del agente en esa ventana temporal.
  * Cálculo de **Puntaje de Confianza Laboral (Trust Score)**:
    * *Verificado / Aprobado Automático:* Actividad productiva > 80%.
    * *Alerta / Requiere Justificación:* Inactividad > 35% o uso prolongado de aplicaciones no laborales.
    * *Rechazado:* Máquina apagada o inactiva durante toda la franja reclamada.

### Módulo 4: Flujo de Aprobaciones Jerárquicas
* **Flujo Multietapa:**
  1. El sistema liquida automáticamente las horas a partir de biométrico o agente.
  2. El Jefe Inmediato recibe una notificación y aprueba o rechaza con observaciones.
  3. Talento Humano consolida el lote final para pago.
* **Trazabilidad Inmutable:** Cada cambio o ajuste manual queda registrado con usuario, fecha, hora y motivo.

### Módulo 5: Marcación Móvil con Geocercas (Geofencing) & Reconocimiento Facial
* Para personal en campo (comerciales, supervisores, técnicos en sitio).
* Marcación mediante App Web Móvil validando radio GPS permitido alrededor de la sede o cliente asignado.
* Selfie instantánea de validación para evitar suplantaciones entre compañeros.

### Módulo 6: Portal del Empleado (Autoservicio)
* Acceso móvil y web para cada trabajador:
  * Visualización de sus marcaciones en tiempo real y turnos programados.
  * Consulta del acumulado de horas extras pre-liquidadas.
  * Solicitud de permisos, licencias, vacaciones y reporte de incapacidades médicas con adjuntos.

### Módulo 7: Inteligencia de Negocio & Salud Laboral
* **Alertas de Burnout y Desconexión Laboral:** Advertencias preventivas cuando un colaborador supera las horas extras máximas legales semanales o mensuales.
* **Control Presupuestal:** Detección de departamentos o proyectos con desviación en costos de horas extras frente al presupuesto asignado.

---

## 3. Modelo de Monetización del SaaS (Pricing B2B)
1. **Plan Starter (Presencial):**
   * Importación de biométricos, cálculo legal de turnos y exportación a nómina.
   * Cobro: $1.20 USD por empleado activo / mes.
2. **Plan Pro (Híbrido & Remoto):**
   * Todo lo de Starter + Agente de Teletrabajo para computadoras + Verificación de Horas Extras + Portal del Empleado.
   * Cobro: $2.80 USD por empleado activo / mes.
3. **Plan Enterprise:**
   * Todo lo de Pro + Marcación móvil con Geofencing + Integración directa vía API con ERPs + Soporte Dedicado.
   * Cobro: $4.00 USD por empleado activo / mes.

---

## 4. Fases de Implementación (Roadmap)
* **Fase 1 (MVP Funcional - Actual):**
  * Modelo relacional multi-tenant en PostgreSQL / Supabase.
  * Dashboard de Talento Humano interactivo de alto impacto visual.
  * Motor de importación de Excel de biométrico y cálculo automático de horas ordinarias/extras/recargos.
  * Prototipo del Agente de Teletrabajo con sensor de inactividad y clasificador de aplicaciones.
* **Fase 2:** Flujo de aprobación para jefes inmediatos y exportador nativo para Siigo/Excel.
* **Fase 3:** Marcación móvil con GPS y geocercas.
