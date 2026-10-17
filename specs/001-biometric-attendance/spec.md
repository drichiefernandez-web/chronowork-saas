# Spec 001 — Ingesta de Biométricos y Liquidación Automática de Turnos
Estado: implementada

## Contexto y objetivo
Las empresas procesan manualmente los archivos Excel de relojes biométricos, gastando días y cometiendo errores en el cálculo de horas extras y recargos. Esta funcionalidad automatiza la lectura de marcaciones, el emparejamiento de turnos y el cálculo legal de horas ordinarias, extras diurnas, extras nocturnas y recargos nocturnos.

## Usuarios / actores
- Directores y analistas de Talento Humano / Nómina.
- Jefes de operaciones y supervisores de turno.

## Historias de usuario
- HU-1. Como analista de RRHH, quiero cargar un archivo Excel de marcaciones biométricas para que el sistema liquide automáticamente las horas trabajadas de cada empleado.
- HU-2. Como jefe de nómina, quiero ver el desglose legal (Ordinarias, HED, HEN, RN) para exportarlo directamente a Siigo o Excel.

## Definiciones
- **HED (Horas Extras Diurnas)**: Horas laboradas más allá de la jornada ordinaria (8h) en franja diurna (06:00 a 21:00). Factor 1.25x.
- **HEN (Horas Extras Nocturnas)**: Horas laboradas más allá de la jornada ordinaria en franja nocturna (21:00 a 06:00). Factor 1.75x.
- **RN (Recargo Nocturno)**: Horas ordinarias dentro de la jornada prestadas entre 21:00 y 06:00. Factor 0.35x.

## Requisitos funcionales (criterios de aceptación en EARS)
- RF-1: CUANDO se ingesta una lista de marcaciones biométricas con fecha y hora, EL SISTEMA agrupa las marcas por empleado y por fecha.
- RF-2: SI un empleado tiene múltiples marcaciones en menos de 3 minutos, ENTONCES EL SISTEMA aplica un debounce y conserva únicamente la primera marca válida.
- RF-3: CUANDO el tiempo laborado entre primera entrada y última salida supera la jornada ordinaria (8 horas) antes de las 21:00, EL SISTEMA liquida el excedente como Horas Extras Diurnas (HED).
- RF-4: CUANDO el tiempo laborado se extiende más allá de las 21:00, EL SISTEMA liquida las horas excedentes nocturnas como Horas Extras Nocturnas (HEN).
- RF-5: SI un empleado marca entrada después de la hora oficial más la tolerancia (10 min), ENTONCES EL SISTEMA registra los minutos de retardo.
- RF-6: EL SISTEMA exporta la matriz de liquidación a formato CSV compatible con sistemas de nómina (Siigo).

## Casos límite
- Marcaciones sin salida (olvido del empleado): el sistema emite alerta de inconsistencia.
- Turnos que cruzan la medianoche.
- Empleados sin marcaciones registradas en el día laborable.

## Criterios de finalización
- Pruebas unitarias en verde con `node --test` para todos los casos de cálculo legal.
- Visualización interactiva en el panel web de importación y liquidación.
