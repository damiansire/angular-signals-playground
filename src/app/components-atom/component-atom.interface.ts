/** One row of a code snippet shown on the ship's screen; `active` lights it up. */
export interface CodeLine {
  readonly line: string;
  readonly active?: boolean;
}
