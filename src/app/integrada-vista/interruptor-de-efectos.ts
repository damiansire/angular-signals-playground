/**
 * The icon of the sound effects switch, shared by every bar that has one: a spark, like the ones the
 * game draws, and a slash across it when they are off. The speaker stays the whole sound's icon.
 */
const CHISPA = 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z';

export function iconoDeEfectos(activos: boolean): string {
  return activos ? CHISPA : CHISPA + 'M4 4l16 16';
}
