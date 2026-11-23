# PLAN-003: Sales Landing Page & Conversion Architecture

## 1. Arquitectura de Archivos y Componentes

### 1.1 Estructura en `web/`
```
web/
├── index.html        # Landing Page principal de ventas y conversión
├── landing.html      # Enlace espejo para compatibilidad directa de rutas
├── landing.css       # Estilos específicos de la landing (Dabang Soft SaaS tokens)
├── landing.js        # Lógica interactiva (Calculadora ROI, Tabs, Modal Agendamiento, Validación)
├── app.html          # Dashboard interactivo del producto (MVP actual)
├── styles.css        # Estilos compartidos / Dashboard
└── app.js            # Lógica del dashboard de RRHH
```

### 1.2 Módulos Lógicos en `src/engine/` y Pruebas en `tests/`
```
src/engine/
├── attendance.js     # Motor de liquidación biométrica
├── telework.js       # Motor de Trust Score
└── roi-calculator.js # Lógica pura de cálculo de ROI y validación de leads
tests/
├── attendance.test.js
├── telework.test.js
├── local-store.test.js
└── landing.test.js   # Pruebas unitarias de cálculo de ROI y validación de formulario
```

---

## 2. Decisiones de Diseño y Token System

- **Tipografía**:
  - Títulos y Display: `Poppins`, 700 / 600, medidas amplias, peso visual contundente.
  - Texto de lectura y datos: `Plus Jakarta Sans`, 400 / 500 / 600.
- **Colores**:
  - Fondo Canvas: `#f3f5f9` (suave y descansado a la vista).
  - Superficies de tarjeta: `#ffffff` con borde uniforme hairline `1px solid #eef2f6`.
  - Color Primario: `#4f46e5` (Índigo Dabang) con hover `#4338ca` y glow `rgba(79, 70, 229, 0.25)`.
  - Pasteles funcionales para badges y acentos:
    - Verde esmeralda: `#ecfdf5` / `#059669` (Ahorro, ROI, Actividad aprobada).
    - Violeta / Lavanda: `#f5f3ff` / `#7c3aed` (Teletrabajo, Algoritmo, IA).
    - Amarillo cálido: `#fffbeb` / `#d97706` (Alertas operacionales, Control).
    - Rosa sutil: `#fff1f2` / `#e11d48` (Fugas de capital evitadas).
- **Iconografía**:
  - Iconos vectoriales SVG limpios (Lucide style), `stroke="currentColor"`, `stroke-width="2"`. Cero emojis.
- **Componentes de Conversión**:
  1. Barra de Navegación fija con botón CTA "Agendar Demostración" y enlace "Probar Demo en Vivo".
  2. Hero Section asimétrico:
     - Izquierda: Propuesta de valor contundente, métricas clave (85% tiempo ahorrado, 40% reducción de fuga), botones de acción dual.
     - Derecha: Tarjeta de demostración en vivo (muestra real de tarjeta de empleado con veredicto biométrico + Trust Score de teletrabajo en tiempo real).
  3. Cintillo de Compatibilidad: Logos e insignias de biométricos (ZKTeco, Anviz, Dahua, Hikvision) y ERPs (Siigo, Novasoft, SAP, Buk).
  4. Los 3 Pilares Fundamentales:
     - Control Operacional (relojes, turnos, tolerancia 10 min, horas extras legales).
     - Productividad Ética (actividad real vs idle, apps laborales vs ocio, sin keylogger ni capturas invasivas).
     - Retorno de Inversión (reducción de errores de digitación, mitigación de demandas laborales).
  5. Calculadora Dinámica de Retorno de Inversión (ROI):
     - Sliders interactivos de tamaño de nómina y gasto en horas extras.
     - Cálculo en tiempo real: Ahorro mensual, horas de RRHH recuperadas y ROI multiplicador.
  6. Demostración Interactiva del Producto (Pestañas interactivas de características con visualizaciones vivas).
  7. Tabla Comparativa vs Competencia (ChronoWork vs Relojes tradicionales vs Software de monitoreo estadounidense).
  8. Planes de Suscripción Transparentes (Starter, Pro Híbrido, Enterprise).
  9. Modal Interactivo de Agendamiento de Demostración:
     - Formulario con campos de negocio (Nombre, Empresa, Correo, Celular, Cantidad de Empleados, Fecha/Hora preferida).
     - Selector personalizado de franja sin `<select>` nativo.
     - Confirmación visual con invitación y botón para ver la demo mientras tanto.
  10. Preguntas Frecuentes (FAQ con acordeón accesible).
  11. Pie de página institucional y garantías de cumplimiento legal (Habeas Data, Ley de Desconexión Laboral).

---

## 3. Accesibilidad y Estándares WCAG 2.2 AA
- Contraste de texto oscuro sobre blanco/canvas superior a 4.5:1.
- Controles interactivos con tamaño objetivo mínimo de 44x44px.
- Enfoque visual claro con `outline: 2px solid var(--primary-blue)` en estado `:focus-visible`.
- Trampa de foco y manejo de tecla Escape en el modal de agendamiento.
