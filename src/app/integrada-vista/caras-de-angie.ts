import type { Expresion } from '../components-draw/mascota-viva/expresiones';

/**
 * Angie's face on each of her lines, in the prologue and in the cinematics, by line id. A line
 * missing here is `neutral`. One map and not a field on each line: the scripts stay text, and the
 * whole cast of her faces can be read in one place.
 *
 * - `guia` when she explains how the world works (the laws, the rules of Signal Space).
 * - `nostalgia` on the hints of her loop: what she already lived and they have not yet.
 * - `silencio` while the scout's signal is on the air.
 * - `no_intervenir` when she says she cannot step in.
 */
export const CARAS_DE_ANGIE: Readonly<Record<string, Expresion>> = {
  // Prologue.
  'orden-malinterpretado': 'guia',
  'leccion-no-intervengo': 'no_intervenir',
  'leccion-curso': 'no_intervenir',
  'leccion-comprender': 'guia',
  'leccion-depende': 'nostalgia',
  'leccion-dejar-atras': 'nostalgia',
  'leccion-reglas': 'guia',
  'leccion-armonia': 'guia',
  'leccion-particulas': 'guia',
  'leccion-arbol': 'guia',
  'leccion-guarden': 'nostalgia',
  'frase-complejo': 'guia',
  'frase-angulo': 'guia',
  // Cinematics.
  // She knows the stranded ones because she waited alone among them for a very long time.
  'c1-muchos': 'nostalgia',
  'c1-guardar': 'guia',
  // She dodges the question about her lamp: the lights she signalled with, waiting for them.
  'c2-luces': 'nostalgia',
  'c2-anota': 'guia',
  'c2-nadie-mira': 'guia',
  'c3-leyo': 'guia',
  'c4-igual': 'guia',
  // The chocolate ice cream is the one they will eat when they get out: she already had it.
  'c4-helado': 'nostalgia',
  'c4-criterio': 'guia',
  'c5-pisar': 'guia',
  'c5-lentos': 'nostalgia',
  'c6-no-valor': 'guia',
  'c6-estado': 'guia',
  'c7-frecuencia': 'guia',
  'c7-vivo': 'guia',
  'c7-borde': 'guia',
  'c8-traducen': 'guia',
  'c8-reves': 'guia',
  'c8-valor': 'guia',
  'c9-pinta': 'guia',
  'c10-no-termino': 'silencio',
  'c10-calme': 'guia',
  'c11-atras': 'nostalgia',
  'r-igual': 'silencio',
  'r-entre': 'nostalgia',
  'r-antes': 'nostalgia',
  'r-apurarlos': 'nostalgia',
  'r-tenia': 'no_intervenir',
  'c12-intervenir': 'guia',
  'c12-medias': 'nostalgia',
  'c12-suyas': 'guia',
  // Epilogue. She no longer looks at the sun with longing: she interrupted the fries herself, and
  // now she tells them how to bring signals home without fear.
  'ep-interrumpe': 'nostalgia',
  'ep-aprendieron': 'guia',
  'ep-pesa': 'guia',
  'ep-una-nave': 'guia',
};

export function caraDeAngie(linea: string): Expresion {
  return CARAS_DE_ANGIE[linea] ?? 'neutral';
}
