# Cómo funciona

## La idea

Imagina una oficina. Tú hablas solo con la gerenta (**MONA**). Ella reparte el trabajo entre su equipo y te trae la respuesta. **Euclides** es el escritorio donde ves todo eso.

Los agentes están en [`mona/agentes.json`](../mona/agentes.json), cada uno con su rol y una comparación cotidiana. Se dividen en seis grupos:

1. **Cara y voz:** con quién hablas.
2. **Departamentos:** estudio, vida diaria y proyectos.
3. **Frontera:** los que traen datos de afuera y los revisan.
4. **Memoria y verdad:** guardan y buscan contradicciones.
5. **Filtro y taller:** deciden si vale la pena interrumpirte.
6. **Guardia:** permisos, gasto y botón de emergencia.

## Las tres reglas que buscamos

- **Nada sale sin tu «Sí».** Un agente puede redactar un correo; enviarlo lo decides tú.
- **Lo privado se tapa antes de llegar a un modelo.** Para eso existe Argos. *Pendiente: todavía no está conectado al motor.*
- **Las conexiones oficiales, siempre.** El motor llama a los programas oficiales de cada servicio.

## El motor de relevo

`motor/relevo.mjs` prueba los modelos en orden: Claude, Antigravity y un respaldo. Cuando uno avisa que se quedó sin cupo, anota a qué hora vuelve y le pasa la conversación al siguiente con un resumen. Cuando el primero se recarga, retoma.

```bash
node motor/relevo.mjs nueva "Mi primera sesión" --carpeta .
node motor/relevo.mjs enviar <id> "Hola"
```

Necesitas tener instalado y con sesión iniciada al menos uno: `claude`, `agy` u `omniroute`. Por defecto no les damos permiso para cambiar archivos. Si quieres que editen los de esa carpeta, agrega `--permisos acceptEdits`. Las conversaciones se guardan sin cifrar en `~/.euclides/chat`.

## Argos

`mona/argos/argos.py` usa reglas fijas, sin internet ni IA. Pon tus propias palabras en `reglas.ejemplo.json`. Es un filtro conservador, no una garantía: revisa antes de confiarle algo delicado.

## Qué falta

- Conectar Argos con el motor, y el motor con la pantalla.
- Pruebas para la pantalla.
- El servidor que corre los agentes. Hoy depende de una instalación personal; se irá publicando por partes.
- La app instalable para Windows y Android.
