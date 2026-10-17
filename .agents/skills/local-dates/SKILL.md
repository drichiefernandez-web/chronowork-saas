---
name: local-dates
description: Úsala siempre que escribas, modifiques o revises código que trabaje con fechas, días, semanas o turnos en ChronoWork.
---

# Fechas y Horarios Locales en ChronoWork
Las fechas y horas son la mayor fuente de bugs en sistemas de turnos y biométricos. Sigue esta guía siempre que toques código con fechas.

## Reglas
- Las fechas se guardan como texto `"AAAA-MM-DD"` y las horas como `"HH:mm"` en la zona horaria local de la empresa.
- Para obtener el día de hoy, construye el texto con `getFullYear()`, `getMonth() + 1` y `getDate()`, rellenando con ceros.
- Para convertir `"AAAA-MM-DD"` en fecha, usa `new Date(año, mes - 1, día)`. Nunca `new Date("AAAA-MM-DD")`: se interpreta en UTC y desplaza el día.
- Nunca uses `toISOString()` para obtener el día: devuelve la fecha en UTC.
- Para sumar o restar días, usa `setDate(getDate() ± n)`, nunca milisegundos (24 h no siempre es un día por los cambios de hora).
- Reutiliza las funciones de cálculo de turnos y fechas puras antes de crear otras nuevas.

## Checklist de revisión
- [ ] ¿Algún `toISOString()` o `new Date("AAAA-MM-DD")`?
- [ ] ¿Algún cálculo con 86400000 milisegundos?
- [ ] ¿Qué pasa con una marcación o turno registrado a las 00:30 (jornada trasnochadora)?
- [ ] ¿Se cruza adecuadamente la medianoche entre turnos?
- [ ] ¿Se ignoran las fechas futuras donde corresponde?

## Al terminar
Indica qué puntos del checklist has comprobado y cómo.
