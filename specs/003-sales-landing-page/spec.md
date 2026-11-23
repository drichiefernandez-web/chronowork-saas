# SPEC-003: Sales Landing Page & Demo Booking Conversion Engine

## 1. Contexto y Propósito
ChronoWork cuenta con un Producto Mínimo Viable (MVP) operativo que incluye:
1. Ingesta y normalización de biométricos físicos multimarca (ZKTeco, Anviz, Dahua, Hikvision) con cálculo legal de horas ordinarias, extras (HED, HEN) y recargos nocturnos.
2. Agente de auditoría de teletrabajo no invasivo con medición de presencia real (idle vs active) y cálculo de Trust Score algorítmico sin spyware ni keyloggers.
3. Dashboard gerencial con estética Dabang Soft SaaS (limpia, moderna, paleta pastel y tipografía Poppins + Plus Jakarta Sans).

El objetivo de esta especificación es definir una Landing Page de ventas B2B de alta conversión orientada a directores de RRHH, CFOs y Gerentes de Operaciones en Latinoamérica, con énfasis en tres pilares:
- **Control Operacional**: Centralización de turnos, biométricos y blindaje legal en nómina.
- **Productividad Ética**: Auditoría forense de horas extras en teletrabajo sin invadir la privacidad.
- **Retorno de Inversión (ROI)**: Ahorro comprobado del 70-85% del tiempo de RRHH y 30-40% en sobrecostos de horas extras no trabajadas.
- **Conversión Principal**: Agendar una llamada de demostración personalizada (Demo Booking) y explorar la demo interactiva en vivo.

---

## 2. Requisitos EARS (Easy Approach to Requirements Syntax)

### 2.1 Requisitos Ubicuos (Ubiquitous Requirements)
- **REQ-UB-01**: El sistema debe coincidir visualmente con la identidad de ChronoWork: tipografía Poppins + Plus Jakarta Sans, paleta con azul índigo vibrante (`#4f46e5`), canvas suave (`#f3f5f9`), tarjetas blancas con bordes sutiles y acentos pastel de estado.
- **REQ-UB-02**: El sistema debe cumplir la regla de diseño sin emojis, utilizando exclusivamente iconos vectoriales SVG limpios con `stroke-width="2"` o `2.5` y `currentColor`.
- **REQ-UB-03**: El sistema debe ser completamente responsivo (Mobile-First) desde 320px hasta pantallas ultra-wide sin desbordamientos horizontales.

### 2.2 Requisitos Basados en Eventos (Event-driven Requirements)
- **REQ-EV-01**: CUANDO el usuario interactúe con el control deslizante (slider) de número de empleados en la calculadora de ROI, EL SISTEMA debe recalcular y mostrar en tiempo real el ahorro mensual estimado en dólares/pesos, el tiempo ahorrado al equipo de RRHH y el período de retorno de la inversión.
- **REQ-EV-02**: CUANDO el usuario presione el botón de llamada a la acción "Agendar Demostración", EL SISTEMA debe desplegar un modal de agendamiento accesible con selección de franja horaria, datos de la empresa, tamaño de equipo y principal desafío operativo.
- **REQ-EV-03**: CUANDO el usuario envíe el formulario de agendamiento con datos válidos, EL SISTEMA debe mostrar una confirmación inmediata con el resumen de la cita, enlace a calendario y un botón para explorar la demo interactiva mientras llega la llamada.
- **REQ-EV-04**: CUANDO el usuario seleccione las pestañas de módulos del producto (Biometría, Motor Legal, Teletrabajo & Trust Score, Liquidación), EL SISTEMA debe alternar interactivamente la visualización y capturas simuladas correspondientes sin recargar la página.

### 2.3 Requisitos Basados en Estado (State-driven Requirements)
- **REQ-ST-01**: MIENTRAS el usuario esté desplazándose por la página, LA BARRA DE NAVEGACIÓN debe permanecer fija (sticky) con efecto de vidrio translúcido (backdrop-filter: blur), mostrando el logotipo, enlaces directos a beneficios/ROI/precios y el botón de acción "Agendar Demo".
- **REQ-ST-02**: MIENTRAS el modal de agendamiento esté abierto, EL FOCO del teclado debe quedar atrapado dentro del modal, impidiendo el scroll del fondo y permitiendo cerrar con la tecla Escape o el botón de cierre.

### 2.4 Requisitos de Comportamiento No Deseado (Unwanted-behavior Requirements)
- **REQ-NB-01**: SI el usuario intenta enviar el formulario de agendamiento con un correo corporativo inválido o campos obligatorios vacíos, EL SISTEMA debe indicar mensajes de error contextuales claros debajo del campo afectado sin perder los datos previamente diligenciados.
- **REQ-NB-02**: SI la pantalla del usuario mide menos de 768px, EL SISTEMA no debe colapsar las tablas ni amontonar el contenido, sino adaptarlo a tarjetas apiladas de lectura fluida con controles táctiles optimizados (mínimo 44px de área táctil).

### 2.5 Requisitos Opcionales (Optional Features)
- **REQ-OP-01**: DONDE esté disponible la preferencia de moneda local, EL SISTEMA debe permitir alternar la calculadora de ROI y precios entre USD y COP (Pesos Colombianos).

---

## 3. Criterios de Aceptación (DoD)
1. La landing page está publicada en `web/index.html` (y accesible como `/index.html` y `/landing.html`).
2. El dashboard de la aplicación actual se preserva en `web/app.html`, enlazado directamente desde la landing page como "Probar Demo Interactiva".
3. La calculadora interactiva de ROI funciona con lógica pura testeada con `node --test`.
4. El modal de agendamiento valida y procesa el lead simulado mostrando el estado de confirmación.
5. Pasa todas las pruebas de unidad existentes y las nuevas pruebas de lógica comercial.
