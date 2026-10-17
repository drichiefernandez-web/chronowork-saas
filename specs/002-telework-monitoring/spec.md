# Spec 002 — Auditoría y Validación de Horas Extras en Teletrabajo
Estado: implementada

## Contexto y objetivo
Los colaboradores en teletrabajo solicitan horas extras sin que la empresa pueda verificar objetivamente si realmente estuvieron laborando o si dejaron la computadora encendida sin uso. Esta funcionalidad mide la presencia real y calcula el Trust Score para respaldar o desestimar las horas reclamadas sin violar la privacidad.

## Usuarios / actores
- Jefes inmediatos que aprueban horas extras.
- Directores de Talento Humano y auditores laborales.

## Historias de usuario
- HU-1. Como supervisor, quiero ver el nivel de actividad real de los colaboradores remotos durante las horas extras solicitadas para aprobar únicamente tiempo productivo verificado.
- HU-2. Como empleado remoto, quiero que mi esfuerzo en horas extras quede respaldado objetivamente por métricas de actividad sin invasión a mi intimidad.

## Definiciones
- **Trust Score**: Puntuación de 0 a 100% que combina el ratio de actividad física (mouse/teclado) y el tiempo en aplicaciones de trabajo autorizadas.
- **Tiempo Inactivo (Idle)**: Intervalo de 5 minutos o más sin interacción del usuario en los periféricos.

## Requisitos funcionales (criterios de aceptación en EARS)
- RF-1: CUANDO el usuario interactúa con teclado o ratón, EL SISTEMA registra tiempo activo; SI transcurren 5 minutos sin interacción, ENTONCES EL SISTEMA acumula tiempo inactivo.
- RF-2: EL SISTEMA clasifica las aplicaciones en primer plano en Productivas, Neutras o De Ocio según su nombre y título de ventana.
- RF-3: CUANDO se audita una franja de horas extras solicitadas en teletrabajo, EL SISTEMA calcula el Trust Score basado en la telemetría del agente en esa franja.
- RF-4: SI el Trust Score es superior o igual a 80%, ENTONCES EL SISTEMA sugiere veredicto "Aprobado (Confiable)".
- RF-5: SI el tiempo inactivo supera el 40% de la franja solicitada o el Trust Score es menor a 50%, ENTONCES EL SISTEMA emite veredicto "Requiere Justificación / Sospechoso".

## Casos límite
- Computadora apagada durante la franja de hora extra: veredicto automático "Rechazado (Sin telemetría)".
- Reuniones virtuales largas (Zoom/Teams) con poco movimiento de mouse: se computan como 100% productivas por detección de la app en foco.

## Criterios de finalización
- Pruebas unitarias de cálculo de Trust Score y dictamen en verde con `node --test tests/telework.test.js`.
- Monitor en vivo y modal de auditoría interactivo en la plataforma web.
