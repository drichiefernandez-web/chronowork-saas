# Constitución — ChronoWork
Principios innegociables. Toda spec, plan y tarea debe cumplirlos.

1. **Simplicidad primero**: HTML, CSS y JS nativos en interfaz. Funciona con doble clic sin necesidad de bundler.
2. **La spec manda**: nada se implementa si no está en la spec activa. Si falta una decisión, se para y se pregunta.
3. **Lógica separada de interfaz**: los motores de liquidación de horas y Trust Score son funciones puras, sin DOM ni API externa, que reciben parámetros explícitos.
4. **Tests como puerta**: la lógica se prueba obligatoriamente con `node --test`, sin instalar paquetes externos. Prohibido avanzar con tests en rojo.
5. **Los datos y privacidad son sagrados**: almacenamiento seguro, fechas en horario local y cero recolección invasiva (prohibido keylogging y capturas de pantalla indiscriminadas).
6. **Idioma**: código y esquemas en inglés; interfaz, documentación y requisitos en español.
