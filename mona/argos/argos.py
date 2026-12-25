"""Argos: aduana de datos. Etiqueta, enruta y tapa lo privado con reglas fijas, sin red ni IA.

Cada persona pone sus propias palabras en reglas.ejemplo.json.
"""
import hashlib
import json
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

# Coincidencias completas de palabra/frase; el orden resuelve empates.
REGLAS = json.loads((Path(__file__).parent / 'reglas.ejemplo.json').read_text(encoding='utf8'))

CHAT_FUENTES = ('whatsapp', 'notificaciones_telefono')
PALABRAS_CHAT_AXIOMA = ('profe', 'profesor', 'evaluación')  # solo en chats: en correo son ruido (publicidad)
FECHAS = {'fecha', 'dia', 'inicio', 'fin', 'creado', 'editado', 'recibido', 'actualizado_utc', 'ocurrio_utc',
          'inicio_utc', 'fin_utc', 'fecha_evento', 'created_time', 'last_edited_time', 'modifiedTime', 'dateTime', 'date', 'start', 'end'}
SALUD = {'pasos', 'pulso', 'sueno', 'sueño', 'peso', 'calorias', 'calorías', 'distancia', 'frecuencia_cardiaca',
         'presion', 'presión', 'glucosa', 'saturacion', 'saturación', 'bpm', 'steps', 'sleep', 'heart_rate'}
MONTOS = {'monto', 'monto_clp', 'monto (clp)', 'saldo', 'deuda', 'clp', 'ingresos', 'egresos', 'neto'}
FUENTES_SALUD = {'notion_habitos', 'notion_paginas_habitos', 'health_connect', 'notebooklm_salud',
                 'notebooklm_psicologia', 'notion_paginas_entrenos', 'notion_paginas_comidas'}


def digest(obj):
    raw = json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()[:24]


def limpiar(texto):
    s = unicodedata.normalize('NFC', str(texto))
    return ' '.join(''.join(' ' if unicodedata.category(c) in ('Cc', 'Cf', 'Cs', 'So') else c for c in s).split())


def fecha_iso(valor):
    d = datetime.fromisoformat(str(valor).replace('Z', '+00:00'))
    zona = ZoneInfo('America/Santiago')
    if d.tzinfo is None:
        d = d.replace(tzinfo=zona)
        # No convierte silenciosamente una hora inexistente durante el cambio DST.
        if d.astimezone(timezone.utc).astimezone(zona).replace(tzinfo=None) != d.replace(tzinfo=None):
            raise ValueError('hora_local_inexistente')
    return d.astimezone(zona).isoformat(timespec='seconds')


def normalizar(obj, campo=''):
    if isinstance(obj, dict):
        return {limpiar(k): normalizar(v, k) for k, v in obj.items()}
    if isinstance(obj, list):
        return [normalizar(v, campo) for v in obj]
    if isinstance(obj, str):
        s = limpiar(obj)
        if campo in ('fuente', 'origen', 'proceso') and s == 'ayla_recolector':
            return 'metis_recolector'
        if campo in FECHAS and s:
            try:
                return fecha_iso(s)
            except (ValueError, TypeError, OverflowError):
                return s  # Veritas lo aísla; jamás se inventa una fecha válida.
        return s
    return obj


def sin_tildes(texto):
    return ''.join(c for c in unicodedata.normalize('NFD', str(texto).casefold()) if unicodedata.category(c) != 'Mn')


def contiene(texto, palabras):
    t = sin_tildes(texto)
    return any(re.search(r'(?<!\w)' + re.escape(sin_tildes(p)) + r'(?!\w)', t) for p in palabras)


RUT_PUNTOS = re.compile(r'(?<![\w.])\d{1,2}\.\d{3}\.\d{3}\s?-\s?[\dkK](?!\w)')
RUT_SIMPLE = re.compile(r'(?<![\w.-])(\d{7,8})-([\dkK])(?!\w)')
TARJETA = re.compile(r'(?<!\d)\d(?:[ -]?\d){12,18}(?!\d)')
GASTO = re.compile(r'\b(?:gast|pagu|pag[oó]|cost|compr|transfer|deb[eo]|cobr)\w*[^\d\n]{0,25}\d[\d.,]*\s*(?:mil|k)?\b', re.I)
LLAVE = re.compile(r'\b(?:sk|pk|ghp|gho|xox[abp]|AIza|AKIA)[-_]?[A-Za-z0-9_-]{16,}')
CORREO = re.compile(r'[\w.+-]+@[\w-]+\.[\w.-]+')
TELEFONO = re.compile(r'(?<!\d)\+\d{1,3}[ -]?\d(?:[ -]?\d){7,10}(?!\d)')
CUENTA = re.compile(r'(?:\bcuenta|\bcta\b\.?|\biban\b)[^\d\n]{0,25}\d[\d\s-]{6,24}\d', re.I)
MONEDA = re.compile(r'\b(?:usd|us\$|eur|uf|utm)\s*\d|\b\d[\d.,]*\s*(?:mil\s+pesos|usd|us\$|d[oó]lares|euros|uf)\b|\b\d[\d.,]*\s*pesos\b', re.I)
MONEDA_INFORMAL = re.compile(r'\b\d[\d.,]*\s*(?:lucas|lukas|palos)\b')  # solo minúsculas: «Lucas» también es un nombre
CLAVE = re.compile(r'\b(?:clave|contraseña|contrasena|password|pin|token)(?:\s+\w+)?\s*(?:es\b|:|=)\s*\S+', re.I)


def _dv_rut(cuerpo):
    suma = sum(int(d) * f for d, f in zip(reversed(cuerpo), [2, 3, 4, 5, 6, 7] * 3))
    r = 11 - suma % 11
    return 'K' if r == 10 else '0' if r == 11 else str(r)


def _luhn(digitos):
    s = 0
    for i, d in enumerate(reversed(digitos)):
        n = int(d) * (2 if i % 2 else 1)
        s += n - 9 if n > 9 else n
    return s % 10 == 0


def texto_sensible(s):
    """RUT, tarjeta, cuenta, monto en palabras o clave dentro de un texto libre (conservador)."""
    if RUT_PUNTOS.search(s) or CUENTA.search(s) or MONEDA.search(s) or MONEDA_INFORMAL.search(s) or CLAVE.search(s) or any(p.search(s) for p in (GASTO, LLAVE, CORREO, TELEFONO)):
        return True
    for m in RUT_SIMPLE.finditer(s):
        if _dv_rut(m.group(1)) == m.group(2).upper():
            return True
    return any(_luhn(re.sub(r'\D', '', m.group(0))) for m in TARJETA.finditer(s))


def departamento(fuente, tipo, clave, carga):
    for nombre, regla in REGLAS.items():
        if fuente in regla['fuentes']:
            return nombre
    s = ' '.join(str(x) for x in (tipo, clave, *(carga.get(k, '') for k in ('titulo', 'asunto', 'de', 'categoria', 'curso'))))
    chat = fuente in CHAT_FUENTES
    if chat and not contiene(str(carga.get('texto', '')), ('prueba mona',)):
        s += ' ' + str(carga.get('texto', ''))
    for nombre, regla in REGLAS.items():
        if contiene(s, regla['palabras']):
            return nombre
    if chat and contiene(s, PALABRAS_CHAT_AXIOMA):
        return 'AXIOMA'
    for nombre, regla in REGLAS.items():
        if fuente in regla.get('fuentes_respaldo', ()):
            return nombre
    return 'GENERAL'


def es_privado(obj, fuente='', clave=''):
    """Detecta también propiedades anidadas de Notion y números en texto CLP."""
    if isinstance(obj, dict) and contiene(str(clave), SALUD) and 'valor' in obj and not isinstance(obj['valor'], bool):
        return True
    if fuente in FUENTES_SALUD:
        # Casillas de hábitos no son métricas crudas; fotos de páginas sí son privadas.
        if not (isinstance(obj, dict) and isinstance(obj.get('valor'), bool) and set(obj) <= {'dia','valor','pagina'}):
            return True
    if fuente in ('finanzas', 'notion_finanzas', 'sheets_finanzas', 'finanzas_csv', 'notion_paginas_finanzas'):
        return True
    if fuente == 'noticias' and isinstance(obj, dict) and set(obj) == {'titular'} and isinstance(obj['titular'], str):
        # Titular público: «dólar a $950» no es una cifra personal.
        # Solo el contrato exacto del recolector; otros campos siguen la regla general.
        return False
    if isinstance(obj, dict):
        for k, v in obj.items():
            if str(k).casefold() in MONTOS | SALUD and v is not None:
                return True
            if es_privado(v):
                return True
    elif isinstance(obj, list):
        return any(es_privado(v) for v in obj)
    elif isinstance(obj, str):
        return bool(re.search(r'\$\s*\d|\bCLP\s*[\d.,]+|[\d.,]+\s*CLP\b', obj, re.I)) or texto_sensible(obj)
    return False


def metadato(carga):
    """Lista cerrada: el texto libre podría repetir el monto o la medición."""
    out = {'evento': 'dato_privado_registrado', 'privacidad': 'restringido_sheets'}
    if isinstance(carga, dict):
        for k in ('id', 'pagina', 'dia', 'fecha', 'categoria', 'tipo', 'last_edited_time'):
            v = carga.get(k)
            if isinstance(v, str) and not re.search(r'\$|\bCLP\b|\d{3,}', v, re.I):
                out[k] = v
            elif k in ('id', 'pagina', 'dia', 'fecha', 'last_edited_time') and isinstance(v, str) and not es_privado(v):
                # Fechas/IDs son referencias, no valores clínicos ni financieros.
                out[k] = v
    return out


def clasificar(dato):
    """Recibe los argumentos reales de registrar_evento como un dict; devuelve la ficha ARGOS."""
    d = normalizar(dato)
    fuente, tipo = d.get('fuente', ''), d.get('tipo', '')
    c = d.get('carga') or {}
    if not isinstance(c, dict):
        c = {'datos': c}
    dep = departamento(fuente, tipo, d.get('clave', ''), c)
    privado = es_privado(c, fuente, d.get('clave', '')) or es_privado(d.get('clave', '')) or (tipo == 'animo' and 'valor' in c)
    mensaje = fuente in ('gmail', 'correo', 'whatsapp', 'notificaciones_telefono') or tipo in ('mensaje_recibido', 'correo_recibido', 'mensaje_libre')
    if tipo in ('gasto', 'movimiento_financiero') or fuente in ('finanzas', 'notion_finanzas', 'sheets_finanzas'):
        naturaleza = 'transaccion'
    elif mensaje:
        naturaleza = 'mensaje'
    elif fuente in ('notion', 'notion_tareas') or tipo.startswith('tarea_'):
        naturaleza = 'tarea'
    elif fuente in ('calendar', 'aula', 'aula_ical') or tipo in ('agenda_evento', 'evaluacion_planificada') or (c.get('inicio') and c.get('fin')):
        naturaleza = 'compromiso'
    elif fuente in ('spotify', 'activitywatch', 'pc') or tipo.startswith(('pc_', 'uso_app')):
        naturaleza = 'consumo'
    else:
        naturaleza = 'estado'
    conocida = any(fuente in r['fuentes'] or fuente in r.get('fuentes_respaldo', ()) for r in REGLAS.values()) or dep != 'GENERAL'
    identidad = {k: d.get(k) for k in ('fuente', 'tipo', 'ocurrio_utc', 'clave', 'sesion_id', 'carga')}
    return {'huella_id': digest(identidad), 'fecha_evento': d.get('ocurrio_utc', ''),
            'fuente': fuente, 'procedencia': d.get('procedencia', ''), 'departamento': dep,
            'naturaleza': naturaleza, 'subcategoria': (tipo if conocida else 'sin_regla') if tipo else '',
            'privacidad': 'restringido_terceros' if fuente == 'whatsapp' else 'restringido_sheets' if privado else 'restringido_terceros' if mensaje else 'estandar',
            'payload_json': json.dumps(metadato(c) if privado else c, ensure_ascii=False)}
