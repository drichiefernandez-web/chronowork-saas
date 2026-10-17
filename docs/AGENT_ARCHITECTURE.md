# ChronoWork - Arquitectura del Agente de Teletrabajo (Workstation Agent)

Este documento detalla el funcionamiento, seguridad, protocolos y ciclo de vida del agente cliente instalado en computadoras remotas.

---

## 1. Objetivos del Agente
1. Medir de forma no intrusiva la actividad real frente al tiempo de ocio o abandono de la máquina.
2. Servir como **notario digital objetivo** para respaldar o rechazar horas extras solicitadas en teletrabajo.
3. Cumplir estrictamente con leyes de privacidad (*Habeas Data*, GDPR y leyes laborales locales).

---

## 2. Diagrama de Funcionamiento y Pipeline de Datos

```
[ Sistema Operativo Windows / macOS ]
       │
       ├── Sensor de Inactividad (Windows API GetLastInputInfo / macOS CGEventSourceSecondsSinceLastEventType)
       │       └── Detecta inactividad > 5 minutos => Entra en estado "IDLE"
       │
       ├── Sensor de Ventana Activa (GetForegroundWindow / AppleScript)
       │       └── Captura nombre de proceso (ej. EXCEL.EXE, Chrome) y título de pestaña
       │
       ▼
[ Motor Local del Agente (Ligero en Node/Rust) ]
       │
       ├── 1. Normalización de Tiempos (Segundos Activos vs Inactivos)
       ├── 2. Clasificador de Software (Productivo / Ocio / Neutro)
       ├── 3. Cálculo de Trust Score de la sesión
       │
       ▼ (Envío cifrado HTTPS / WSS cada 60 segundos)
[ Backend SaaS ChronoWork (Supabase / REST API) ]
       │
       └── Cruce automático con turnos y solicitudes de horas extras
```

---

## 3. Principios de Privacidad y Cumplimiento Legal

> [!IMPORTANT]
> Para evitar problemas sindicales, laborales y demandas de intimidad:
> 1. **CERO Keylogging:** El agente nunca lee ni almacena el texto que el usuario escribe. Solo detecta la presencia del evento de interacción.
> 2. **Sin Capturas de Pantalla Invasivas:** No se toman capturas constantes de la pantalla que puedan exponer datos bancarios, chats personales o fotos familiares.
> 3. **Horario de Silencio:** El agente puede configurarse para suspender automáticamente el registro una vez terminada la jornada laboral autorizada, respetando el derecho a la **desconexión laboral**.

---

## 4. Clasificador de Productividad

El agente o el servidor clasifica las aplicaciones según un diccionario configurable por empresa:

| Categoría | Ejemplos de Software / Sitios | Ponderación en Horas Extras |
| :--- | :--- | :--- |
| **Productivo** | SAP, Siigo, Excel, Word, Teams, Slack, Jira, GitHub, Gmail corporativo, CRM | 100% computable |
| **Neutro** | Explorador de archivos de Windows, Bloc de notas, Calculadora, Configuración | 70% computable |
| **No Productivo / Ocio** | Netflix, YouTube (salvo marketing), Steam, Spotify, Facebook, TikTok, WhatsApp Web personal | 0% computable |
| **Inactivo (Idle)** | Computador encendido sin movimiento de mouse/teclado por más de 5 min | 0% computable (Tiempo Muerto) |
