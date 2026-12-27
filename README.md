# Euclides

**Tu escritorio para un equipo de agentes de IA.** Un chat que cambia de modelo cuando se acaba el cupo, un filtro que detecta tus datos privados y una pantalla para verlo todo.

*[English below](#in-english)*

![Euclides en el computador](docs/euclides.jpg)

> Versión 0.1. La pantalla es una **maqueta con datos inventados**. El motor del chat y la aduana funcionan y tienen pruebas, pero **las tres partes todavía no están conectadas entre sí**: hoy lo que escribes en el motor llega al modelo sin pasar por la aduana.

## Pruébalo en un minuto

Necesitas [Python](https://www.python.org/downloads/). No hay nada más que instalar.

```bash
git clone https://github.com/lucassotomayor2005-ops/euclides.git
cd euclides
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Abre http://localhost:8000. Verás el computador y el teléfono lado a lado.

## Qué hay adentro

| Carpeta | Qué es | Estado |
|---|---|---|
| `web/` | La pantalla: chat, mensajes, conexiones, agenda, proyectos, salud y finanzas | Maqueta |
| `motor/` | Relevo de modelos: si Claude se queda sin cupo, otro sigue la misma conversación | Funciona |
| `mona/argos/` | Aduana de datos: decide a qué área va cada dato y tapa lo que reconoce como privado (montos, tarjetas, claves, correos) | Funciona |
| `mona/agentes.json` | Los 21 agentes de MONA, con su rol explicado en simple | Referencia |

**MONA** es el sistema de agentes; **Euclides** es su escritorio. La idea que los une: un agente propone, pero nada sale hacia afuera sin tu «Sí». Más en [docs/COMO-FUNCIONA.md](docs/COMO-FUNCIONA.md).

## Quiero ayudar

No hace falta ser experto. Empieza por las [tareas fáciles](https://github.com/lucassotomayor2005-ops/euclides/labels/good%20first%20issue) y lee [CONTRIBUTING.md](CONTRIBUTING.md). También sirve que cuentes qué no se entiende.

## Correr las pruebas

```bash
node motor/prueba.mjs            # Node 22 o más nuevo
python mona/argos/prueba_argos.py   # Python 3.11 o más nuevo; en Windows, antes: pip install tzdata
```

## In English

Euclides is a desktop for a team of personal AI agents (called MONA). This first release includes a clickable UI prototype with made-up data, a working chat relay that hands a conversation from Claude to another model when the quota runs out, and a small rule-based filter that flags private data (amounts, cards, passwords). The three parts are not wired together yet. Code and comments are in Spanish; issues and pull requests in English are welcome.

## Créditos

Varias animaciones se inspiran en demos que circulan en internet; el comentario de cada una nombra la suya. Están escritas de nuevo para este proyecto. Si una es tuya y quieres otro crédito o que se quite, abre un issue. La pantalla carga sus letras desde Google Fonts.

## Licencia

[MIT](LICENSE). Los nombres Claude, Gemini, Antigravity y los demás servicios pertenecen a sus dueños; este proyecto no está afiliado a ellos.
