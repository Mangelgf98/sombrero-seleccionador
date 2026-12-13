# El Sombrero Seleccionador

[Hacer el test](https://mangelgf98.github.io/sombrero-seleccionador/) · [Mangelgf98](https://github.com/Mangelgf98)

Un test de personalidad de fans de Harry Potter, en español. Descubre qué proporción de tus respuestas encaja con Gryffindor, Slytherin, Ravenclaw y Hufflepuff.

- En cada partida se sortean 12 preguntas de un banco de 48. Las opciones también cambian de orden. Si repites en la misma página, tienen prioridad las preguntas que no viste en la partida anterior.
- Cada pregunta es obligatoria. Solo avanzas al elegir una respuesta. Las preguntas de las dos rondas quedan fijadas al empezar la partida.
- Al terminar puedes volver al menú, repetir o afinar tu resultado con otras 12 preguntas distintas. El resultado ampliado reúne las 24 respuestas. Los enlaces compartidos admiten ambos formatos.
- Puedes volver atrás y corregir una respuesta. En ordenador también puedes usar las teclas A, B, C y D para responder y la flecha izquierda para retroceder.
- Cada respuesta suma un voto. Se reparten 10 000 centésimas de porcentaje mediante el método del mayor resto. El resultado suma el 100 %. Los empates se deciden por votos antes de redondear.
- Puedes compartir el resultado, copiar el enlace o descargar una tarjeta PNG. El sonido es opcional y las animaciones respetan la preferencia del dispositivo de reducir el movimiento.

## Privacidad

El test se calcula en el navegador. La aplicación no guarda respuestas ni estadísticas de visitantes. Al recargar se pierde la partida. El fragmento de un enlace compartido, por ejemplo `#casas=6-14-3-1`, contiene únicamente los votos de las cuatro casas en el orden indicado arriba. Cualquiera puede crear un enlace con números válidos. El resultado es lúdico y no está certificado.

Los recursos se sirven desde el propio sitio. Se aplica la [política de alojamiento de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

## Desarrollo

Web estática sin dependencias de ejecución ni compilación. Para probarla, sirve la carpeta con `python -m http.server 8000 --bind 127.0.0.1` y abre [localhost](http://127.0.0.1:8000/). Para comprobar los recursos, el banco, el sorteo y las 3.380 distribuciones de votos de las dos modalidades, ejecuta `node --test`.

GitHub Pages publica la raíz de la rama `main`.

## Créditos

Proyecto de fans de Mangelgf98, sin vinculación oficial con Harry Potter ni sus titulares. Ilustraciones generadas para este proyecto con ayuda de IA. Tipografías Cinzel, Cormorant Garamond y DM Sans distribuidas bajo SIL Open Font License. Las licencias se incluyen en `assets`.
