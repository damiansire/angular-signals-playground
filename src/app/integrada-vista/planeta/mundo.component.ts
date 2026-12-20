import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PIEDRA_DE_LA_COLINA } from '../piedra-de-la-colina';
import { BanquitoComponent } from './banquito.component';
import { CosechaComponent } from './cosecha.component';
import { FocoComponent } from './foco.component';
import { FOCOS_DE_LA_CASA } from './navidad-dibujo';
import { FLORES, FLORES_DE_LEJOS, MANZANAS, MATAS, PRADERAS } from './planeta-dibujo';
import {
  BANQUITO,
  HUERTO_INICIAL,
  LUGARES,
  VOLCANES,
  gradosDelCantero,
  type Cantero,
  type Cultivo,
} from './rutina';

/**
 * Angie's little planet and everything that stands on it, as a square of 2000 scene units with the
 * planet in the middle. Who uses it turns it. With nothing said it is the first morning.
 */
@Component({
  selector: 'app-mundo',
  imports: [BanquitoComponent, CosechaComponent, FocoComponent],
  templateUrl: './mundo.component.html',
  styleUrl: './mundo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MundoComponent {
  readonly canteros = input<readonly Cantero[]>(HUERTO_INICIAL);
  readonly canasta = input<readonly Cultivo[]>(['tomate', 'zanahoria']);
  /** Degrees where her stool stands, or `null` while she carries it. */
  readonly banquito = input<number | null>(BANQUITO);
  readonly puertaAbierta = input(false);
  /** The soot of the night, on the volcano she sweeps. */
  readonly tiznado = input(true);
  readonly hierve = input(false);
  readonly rosaTapada = input(true);
  readonly campanaEnElAire = input(false);
  /** Her house dressed for Christmas. */
  readonly navidad = input(false);
  /** Snow stays on her roof. */
  readonly nevado = input(false);

  protected readonly focosDeLaCasa = FOCOS_DE_LA_CASA;
  protected readonly matas = MATAS;
  protected readonly flores = FLORES;
  protected readonly praderas = PRADERAS;
  protected readonly floresDeLejos = FLORES_DE_LEJOS;
  protected readonly manzanas = MANZANAS;
  protected readonly piedra = PIEDRA_DE_LA_COLINA;
  protected readonly volcanes = VOLCANES;
  protected readonly gradosDelCantero = gradosDelCantero;
  /** The fence goes along the whole garden, a little past its plots. */
  protected readonly cerca = Array.from({ length: 11 }, (_, i) => LUGARES.huerto - 20 + i * 4);

  /** Two rows of three, each thing turned its own way. */
  protected enLaCanasta(i: number): string {
    const x = -26 + (i % 3) * 26;
    const y = i > 2 ? -56 : -40;
    return `translate(${x} ${y}) rotate(${((i * 47) % 80) - 40}) scale(.2)`;
  }
}
