"""Pruebas de Argos con datos inventados.  Uso: python mona/argos/prueba_argos.py"""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import argos as G


def dato(**kw):
    return {'fuente': 'calendar', 'tipo': 'agenda_evento', 'ocurrio_utc': '2026-10-29T16:00:00Z', 'clave': 'Clase de ejemplo',
            'carga': {'titulo': '  Clase\n de ejemplo  '}, **kw}


class Argos(unittest.TestCase):
    def test_normaliza_y_enruta(self):
        f = G.clasificar(dato())
        self.assertEqual(f['fecha_evento'], '2026-10-29T13:00:00-03:00')
        self.assertEqual(json.loads(f['payload_json'])['titulo'], 'Clase de ejemplo')
        self.assertEqual((f['departamento'], f['naturaleza']), ('AXIOMA', 'compromiso'))

    def test_palabra_completa(self):
        self.assertEqual(G.clasificar(dato(fuente='nueva', clave='entregaremos', carga={}))['departamento'], 'GENERAL')

    def test_huella_estable(self):
        d = dato()
        self.assertEqual(G.clasificar(d), G.clasificar(dict(reversed(list(d.items())))))
        self.assertNotEqual(G.clasificar(d)['huella_id'], G.clasificar(dato(carga={'titulo': 'Otra'}))['huella_id'])

    def test_tapa_montos(self):
        f = G.clasificar(dato(fuente='finanzas', clave='pago', carga={'monto': 987654, 'descripcion': 'Pago $987654'}))
        self.assertEqual(f['privacidad'], 'restringido_sheets')
        self.assertNotIn('987654', f['payload_json'])

    def test_texto_sensible(self):
        for s in ('RUT 11.111.111-1', 'tarjeta 4111 1111 1111 1111', 'mi clave es perro123', 'cuenta 12345678901',
                  '4111111111111111', 'gasté 50 mil', 'clave wifi: abc', 'sk-' + 'a1' * 12, 'ana@ejemplo.com', '+1 555 010 9999'):
            self.assertTrue(G.texto_sensible(s), s)
        for s in ('nos vemos a las 18:00', 'capítulo 12 de 40', 'caminé 9000 pasos'):
            self.assertFalse(G.texto_sensible(s), s)


if __name__ == '__main__':
    unittest.main()
