import {
  CAPITULO_EPILOGO_COLINA,
  CAPITULO_EPILOGO_FLOTA,
  CAPITULO_REVELACION,
  type Cinematica,
} from './cinematica-guion';

/**
 * Los guiones de los capítulos 1 a 11 y el final. El capítulo 0 se fue con la Introducción: su
 * pregunta ("¿Y quién le avisó a la pantalla?") la hace ahora la tripulación en el prólogo, cuando
 * Angie les muestra el árbol de Signal Space. Una línea declara quién habla, qué dice y qué beat
 * visual enciende; el reloj lo calcula `relojDe`. Las reglas (ocho palabras por línea, sin raya,
 * beats declarados) las verifica `cinematica-guion.spec.ts` sobre este mismo arreglo.
 *
 * El arco: la tripulación deja atrás, capítulo a capítulo, sus reflejos de RxJS y Zone.js. En el 6
 * (el pico) llega la primera transmisión de la exploradora desde afuera; en el 11 contestan la
 * pregunta del viaje; en la revelación (13, que va antes del final) Angie dice quién es; el final se
 * abre entero o a medias según lo que quedó establecido. The epilogue (14 and 15) comes after the
 * ending in both of its branches.
 */
export const CINEMATICAS: readonly Cinematica[] = [
  {
    capitulo: 1,
    titulo: $localize`El que avisa`,
    ley: $localize`Un valor avisa solo a quien lo lee.`,
    // The amber box opens the chapter as before: it lies next to Remache on her planet, and it
    // becomes the society's money box (docs/historia/propuesta-la-sociedad.md).
    apertura: ['titulo', 'naves', 'planeta'],
    beats: ['planeta', 'remache', 'varados', 'sociedad', 'base', 'moneda', 'guardar'],
    lineas: [
      {
        id: 'c1-estrellada',
        quien: 'naveB',
        txt: $localize`:@@c1-estrellada:Ahí abajo.\nUna nave estrellada.`,
      },
      {
        id: 'c1-varada',
        quien: 'remache',
        txt: $localize`:@@c1-varada:¡Al fin alguien!\nLlevo años varada.`,
        beat: 'remache',
      },
      { id: 'c1-mas', quien: 'cap', txt: $localize`:@@c1-mas:¿Hay más como tú?`, beat: 'mascota' },
      {
        id: 'c1-muchos',
        quien: 'mascota',
        txt: $localize`:@@c1-muchos:Muchos.\nVarados a lo largo de este espacio.`,
        beat: 'varados',
        hueco: 400,
      },
      {
        id: 'c1-sociedad',
        quien: 'naveA',
        txt: $localize`:@@c1-sociedad:Si nos juntamos…\nsomos una sociedad.`,
        beat: 'sociedad',
      },
      {
        id: 'c1-base',
        quien: 'naveA',
        txt: $localize`:@@c1-base:Este planeta puede ser la base.`,
        beat: 'base',
      },
      {
        id: 'c1-moneda',
        quien: 'cap',
        txt: $localize`:@@c1-moneda:Y una sociedad\nnecesita una moneda.`,
        beat: 'moneda',
      },
      {
        id: 'c1-guardar',
        quien: 'mascota',
        txt: $localize`:@@c1-guardar:Empiecen por guardar un número.`,
        beat: 'guardar',
      },
    ],
  },
  {
    capitulo: 2,
    titulo: $localize`El que se entera por otro`,
    ley: $localize`Un derivado no se toca: sigue a su fuente.`,
    // The dotted molecule became the market network: planets joined by dotted lines
    // (docs/historia/propuesta-la-sociedad.md). The first two lines are the hint of Angie's lamp.
    apertura: ['titulo', 'naves', 'planetas', 'mascota'],
    beats: [
      'planetas',
      'lucecita',
      'luces',
      'vecino',
      'carga',
      'precios',
      'flota',
      'red',
      'reposo',
    ],
    lineas: [
      {
        id: 'c2-lucecita',
        quien: 'remache',
        txt: $localize`:@@c2-lucecita:Tu lucecita…\n¿eras tú, de noche?`,
        beat: 'lucecita',
      },
      {
        id: 'c2-luces',
        quien: 'mascota',
        txt: $localize`:@@c2-luces:Muchas luces se ven de noche.`,
        beat: 'luces',
        hueco: 400,
      },
      {
        id: 'c2-vecino',
        quien: 'remache',
        txt: $localize`:@@c2-vecino:En el planeta vecino\nhay más varados.`,
        beat: 'vecino',
      },
      {
        id: 'c2-carga',
        quien: 'naveA',
        txt: $localize`:@@c2-carga:Ellos tienen combustible.\nNosotros, repuestos.`,
        beat: 'carga',
      },
      {
        id: 'c2-precio',
        quien: 'cap',
        txt: $localize`:@@c2-precio:Entonces cada cosa\nnecesita un precio.`,
        beat: 'precios',
      },
      {
        id: 'c2-flota',
        quien: 'naveB',
        txt: $localize`:@@c2-flota:¿Y cuánto tiene\nla flota entera?`,
        beat: 'flota',
      },
      {
        id: 'c2-anota',
        quien: 'mascota',
        txt: $localize`:@@c2-anota:Nadie lo anota.\nSe entera por otro.`,
        beat: 'red',
        hueco: 400,
      },
      {
        id: 'c2-nadie-mira',
        quien: 'mascota',
        txt: $localize`:@@c2-nadie-mira:Fíjense qué pasa si nadie lo mira.`,
        beat: 'reposo',
      },
    ],
  },
  {
    capitulo: 3,
    titulo: $localize`El que sale a hacer algo`,
    ley: $localize`El que actúa repite cuando cambia lo que leyó.`,
    apertura: ['titulo', 'naves', 'baliza-coral'],
    beats: ['baliza-coral', 'hilo-lectura', 'baliza-doble', 'rastro'],
    lineas: [
      {
        id: 'c3-baliza',
        quien: 'naveB',
        txt: $localize`:@@c3-baliza:Puse una baliza:\nsuena cuando cambia la caja.`,
      },
      {
        id: 'c3-sono',
        quien: 'naveA',
        txt: $localize`:@@c3-sono:Cambié la caja. Sonó sola.`,
        beat: 'hilo-lectura',
      },
      { id: 'c3-viento', quien: 'cap', txt: $localize`:@@c3-viento:Cambié el viento. No sonó.` },
      {
        id: 'c3-leyo',
        quien: 'mascota',
        txt: $localize`:@@c3-leyo:Solo vuelve por lo que leyó.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c3-dos',
        quien: 'naveB',
        txt: $localize`:@@c3-dos:Y ahora suenan dos.\nLa vieja no paró.`,
        beat: 'baliza-doble',
        hueco: 500,
      },
      {
        id: 'c3-rastro',
        quien: 'naveA',
        txt: $localize`:@@c3-rastro:Salir a hacer algo deja rastro.`,
        beat: 'rastro',
      },
      {
        id: 'c3-apagar',
        quien: 'cap',
        txt: $localize`:@@c3-apagar:¿Cómo se apaga la anterior\nantes de repetir?`,
      },
    ],
  },
  {
    capitulo: 4,
    titulo: $localize`¿Cambió, o solo se parece?`,
    ley: $localize`Antes de avisar, el valor compara: ¿cambió de verdad?`,
    apertura: ['titulo', 'naves'],
    beats: ['siete-dos-veces', 'coordenadas-gemelas', 'balanza', 'criterio'],
    lineas: [
      {
        id: 'c4-siete',
        quien: 'naveA',
        txt: $localize`:@@c4-siete:Escribí siete. Y siete otra vez.`,
        beat: 'siete-dos-veces',
      },
      {
        id: 'c4-nadie',
        quien: 'naveB',
        txt: $localize`:@@c4-nadie:La segunda vez nadie se enteró.`,
      },
      {
        id: 'c4-igual',
        quien: 'mascota',
        txt: $localize`:@@c4-igual:Si no cambió, no hay aviso.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c4-coordenadas',
        quien: 'cap',
        txt: $localize`:@@c4-coordenadas:Copié las coordenadas, idénticas.\nY todos se enteraron.`,
        beat: 'coordenadas-gemelas',
        hueco: 500,
      },
      {
        id: 'c4-quien',
        quien: 'naveA',
        txt: $localize`:@@c4-quien:¿Idénticas para quién?`,
        beat: 'balanza',
      },
      // Pista: nadie le contó que a la Nave B le gusta el chocolate (`casa-helado`).
      {
        id: 'c4-helado',
        quien: 'mascota',
        txt: $localize`:@@c4-helado:Dos helados de chocolate\ntambién parecen idénticos.`,
      },
      {
        id: 'c4-criterio',
        quien: 'mascota',
        txt: $localize`:@@c4-criterio:Y el criterio se puede elegir.`,
        beat: 'criterio',
      },
      {
        id: 'c4-cual',
        quien: 'cap',
        txt: $localize`:@@c4-cual:¿Con qué criterio comparó mis coordenadas?`,
      },
    ],
  },
  {
    capitulo: 5,
    titulo: $localize`Cuando el observador interviene`,
    ley: $localize`Puedes pisar un derivado; su fuente lo reinicia.`,
    apertura: ['titulo', 'naves', 'mapa-rutas'],
    beats: ['mapa-rutas', 'mano-pisa', 'sector-nuevo', 'marcador-suspenso'],
    lineas: [
      {
        id: 'c5-primera',
        quien: 'naveA',
        txt: $localize`:@@c5-primera:El mapa propone la primera ruta.`,
      },
      {
        id: 'c5-tercera',
        quien: 'naveB',
        txt: $localize`:@@c5-tercera:Yo prefiero la tercera.\nLa marco a mano.`,
        beat: 'mano-pisa',
      },
      {
        id: 'c5-no-tocaba',
        quien: 'cap',
        txt: $localize`:@@c5-no-tocaba:Lo derivado no se tocaba.`,
      },
      {
        id: 'c5-pisar',
        quien: 'mascota',
        txt: $localize`:@@c5-pisar:Este sí se deja pisar.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c5-sector',
        quien: 'naveA',
        txt: $localize`:@@c5-sector:Cambió el sector.\nEl mapa trae rutas nuevas.`,
        beat: 'sector-nuevo',
        hueco: 500,
      },
      {
        id: 'c5-mi-tercera',
        quien: 'naveB',
        txt: $localize`:@@c5-mi-tercera:¿Y mi tercera? No está en la lista.`,
        beat: 'marcador-suspenso',
      },
      {
        id: 'c5-huerfana',
        quien: 'cap',
        txt: $localize`:@@c5-huerfana:¿Queda huérfana o vuelve a la fuente?`,
      },
      // Pista: la muletilla de la exploradora (`casa-apuren`), y la paciencia que le dejó la espera.
      {
        id: 'c5-lentos',
        quien: 'mascota',
        txt: $localize`:@@c5-lentos:Vamos, lentos… Perdón.\nTómense su tiempo.`,
      },
    ],
  },
  {
    capitulo: 6,
    titulo: $localize`El dato que todavía viaja`,
    ley: $localize`Un dato que viaja tiene estado: cargando, error, valor.`,
    apertura: ['titulo', 'naves', 'estado-en-viaje'],
    beats: ['estado-en-viaje', 'onda-debil', 'dos-paquetes', 'cruce'],
    lineas: [
      {
        id: 'c6-banda',
        quien: 'naveA',
        txt: $localize`:@@c6-banda:¿Escucharon? Hay algo en la banda vieja.`,
        beat: 'transmision',
      },
      {
        id: 'c6-reciben',
        quien: 'nave4',
        txt: $localize`:@@c6-reciben:…cap… ¿me… reciben?…`,
        beat: 'onda-debil',
        hueco: 600,
      },
      {
        id: 'c6-exploradora',
        quien: 'naveB',
        txt: $localize`:@@c6-exploradora:¡Es la exploradora! Sigue afuera.`,
      },
      { id: 'c6-donde', quien: 'cap', txt: $localize`:@@c6-donde:¡Exploradora! ¿Dónde estás?` },
      {
        id: 'c6-de-nuevo',
        quien: 'cap',
        txt: $localize`:@@c6-de-nuevo:No contesta. Pregunta de nuevo,\nmás fuerte.`,
        hueco: 900,
      },
      {
        id: 'c6-llega',
        quien: 'naveB',
        txt: $localize`:@@c6-llega:Llega 'sector ocho'…\ny ahora 'sector siete'.`,
        beat: 'dos-paquetes',
      },
      {
        id: 'c6-cual-vieja',
        quien: 'cap',
        txt: $localize`:@@c6-cual-vieja:¿Cuál es la vieja?\nDos preguntas, dos respuestas.`,
        beat: 'cruce',
      },
      {
        id: 'c6-no-valor',
        quien: 'mascota',
        txt: $localize`:@@c6-no-valor:Lo que viaja todavía no es un valor.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c6-estado',
        quien: 'mascota',
        txt: $localize`:@@c6-estado:Pregunten en qué estado está.`,
      },
      {
        id: 'c6-cancela',
        quien: 'cap',
        txt: $localize`:@@c6-cancela:Si pregunto de nuevo,\n¿la anterior se cancela?`,
      },
    ],
  },
  {
    capitulo: 7,
    titulo: $localize`Los bordes del aparato`,
    ley: $localize`Un aparato recibe por un borde, avisa por otro.`,
    apertura: ['titulo', 'naves'],
    beats: ['repetidor', 'frecuencia-vieja', 'borde-salida', 'vacio'],
    lineas: [
      {
        id: 'c7-repetidor',
        quien: 'cap',
        txt: $localize`:@@c7-repetidor:Armemos un repetidor\npara la exploradora.`,
      },
      // Pista: Angie sabe la frecuencia de la exploradora, que nadie le dijo.
      {
        id: 'c7-frecuencia',
        quien: 'mascota',
        txt: $localize`:@@c7-frecuencia:Pásenle la ciento cuarenta y dos.`,
        beat: 'repetidor',
      },
      {
        id: 'c7-vieja',
        quien: 'naveB',
        txt: $localize`:@@c7-vieja:Cambié la frecuencia\ny sigue en la vieja.`,
        beat: 'frecuencia-vieja',
        hueco: 500,
      },
      {
        id: 'c7-vivo',
        quien: 'mascota',
        txt: $localize`:@@c7-vivo:Lo que entra sigue vivo adentro.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c7-avisa',
        quien: 'naveA',
        txt: $localize`:@@c7-avisa:¿Y cuando encuentre algo,\ncómo nos avisa?`,
      },
      {
        id: 'c7-borde',
        quien: 'mascota',
        txt: $localize`:@@c7-borde:Por otro borde, hacia afuera.`,
        beat: 'borde-salida',
      },
      {
        id: 'c7-sin',
        quien: 'cap',
        txt: $localize`:@@c7-sin:Lo encendí sin frecuencia.`,
        beat: 'vacio',
        hueco: 500,
      },
      {
        id: 'c7-exigir',
        quien: 'naveB',
        txt: $localize`:@@c7-exigir:Está escuchando la nada.\n¿Se puede exigir?`,
      },
    ],
  },
  {
    capitulo: 8,
    titulo: $localize`Mirar la pantalla misma`,
    ley: $localize`Pantalla y streams también se leen como valores.`,
    apertura: ['titulo', 'naves'],
    beats: ['pipes-esclusa', 'puente', 'pantalla-vacia', 'pantalla-aparece'],
    lineas: [
      {
        id: 'c8-pipes',
        quien: 'naveB',
        txt: $localize`:@@c8-pipes:Tiro los pipes de RxJS.\nAquí no sirven.`,
        beat: 'pipes-esclusa',
      },
      {
        id: 'c8-traducen',
        quien: 'mascota',
        txt: $localize`:@@c8-traducen:No los tiren. Se traducen.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c8-stream',
        quien: 'naveA',
        txt: $localize`:@@c8-stream:¿Un stream puede volverse\nun valor que avisa?`,
        beat: 'puente',
      },
      {
        id: 'c8-reves',
        quien: 'mascota',
        txt: $localize`:@@c8-reves:Y al revés. Nada de lo suyo sobra.`,
      },
      {
        id: 'c8-pantalla',
        quien: 'cap',
        txt: $localize`:@@c8-pantalla:Ahora el repetidor.\nQuiero mirar su pantalla.`,
        hueco: 500,
      },
      {
        id: 'c8-no-estaba',
        quien: 'naveB',
        txt: $localize`:@@c8-no-estaba:La busqué apenas encendió. No estaba.`,
        beat: 'pantalla-vacia',
      },
      {
        id: 'c8-valor',
        quien: 'mascota',
        txt: $localize`:@@c8-valor:Miren la pantalla como un valor más.`,
        beat: 'pantalla-aparece',
      },
      {
        id: 'c8-cuando',
        quien: 'naveA',
        txt: $localize`:@@c8-cuando:Ahora sí está.\n¿Desde cuándo se puede leer?`,
      },
    ],
  },
  {
    capitulo: 9,
    titulo: $localize`Medir después de pintar`,
    ley: $localize`Para medir la pantalla, espera a que esté pintada.`,
    apertura: ['titulo', 'naves', 'antena-boceto'],
    beats: ['antena-boceto', 'regla-cero', 'pintado', 'oidos-apilados'],
    lineas: [
      {
        id: 'c9-midan',
        quien: 'cap',
        txt: $localize`:@@c9-midan:Midan la antena del repetidor. Exacta.`,
      },
      {
        id: 'c9-cero',
        quien: 'naveA',
        txt: $localize`:@@c9-cero:Mide cero. Pero la estoy viendo.`,
        beat: 'regla-cero',
      },
      {
        id: 'c9-antes',
        quien: 'naveB',
        txt: $localize`:@@c9-antes:¿La mediste antes o después de pintarla?`,
      },
      {
        id: 'c9-pinta',
        quien: 'mascota',
        txt: $localize`:@@c9-pinta:Este mundo primero pinta.\nDespués se mide.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c9-oido',
        quien: 'naveA',
        txt: $localize`:@@c9-oido:Le puse un oído a la antena.`,
        beat: 'pintado',
        hueco: 500,
      },
      {
        id: 'c9-tres',
        quien: 'naveB',
        txt: $localize`:@@c9-tres:Repintaron dos veces.\nAhora hay tres oídos.`,
        beat: 'oidos-apilados',
      },
      {
        id: 'c9-rastro',
        quien: 'cap',
        txt: $localize`:@@c9-rastro:Otra vez el rastro. Como la baliza.`,
      },
      { id: 'c9-cuando', quien: 'naveA', txt: $localize`:@@c9-cuando:¿Y cuándo sé que ya pintó?` },
    ],
  },
  {
    capitulo: 10,
    titulo: $localize`Esperar a que se estabilice`,
    ley: $localize`Ante una ráfaga de avisos, actúa cuando se calme.`,
    apertura: ['titulo', 'naves'],
    beats: ['rafaga', 'eco-multiple', 'temperatura', 'calma'],
    lineas: [
      {
        id: 'c10-tormenta',
        quien: 'naveA',
        txt: $localize`:@@c10-tormenta:¡Tormenta en la banda! Es ella.`,
        beat: 'transmision',
      },
      {
        id: 'c10-sector',
        quien: 'nave4',
        txt: $localize`:@@c10-sector:…sec… sector… sector oc…\n¡sector ocho!`,
        beat: 'rafaga',
        hueco: 300,
      },
      {
        id: 'c10-pedacito',
        quien: 'naveB',
        txt: $localize`:@@c10-pedacito:El repetidor contesta cada pedacito.`,
        beat: 'eco-multiple',
      },
      {
        id: 'c10-cuatro',
        quien: 'cap',
        txt: $localize`:@@c10-cuatro:Cuatro respuestas para un solo mensaje.`,
      },
      {
        id: 'c10-fundir',
        quien: 'naveA',
        txt: $localize`:@@c10-fundir:Se va a fundir contestando a medias.`,
        beat: 'temperatura',
      },
      {
        id: 'c10-no-termino',
        quien: 'mascota',
        txt: $localize`:@@c10-no-termino:Ella todavía no terminó de hablar.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c10-calme',
        quien: 'mascota',
        txt: $localize`:@@c10-calme:Esperen a que la banda se calme.`,
        beat: 'calma',
      },
      {
        id: 'c10-cuanto',
        quien: 'cap',
        txt: $localize`:@@c10-cuanto:¿Cuánto? ¿Y si vuelve a hablar\nmientras esperamos?`,
      },
    ],
  },
  {
    capitulo: 11,
    titulo: $localize`Quien lee, avisa`,
    ley: $localize`Nadie revisa todo el árbol: quien lee, avisa.`,
    apertura: ['titulo', 'naves', 'arbol-completo'],
    beats: ['arbol-completo', 'lectores-encendidos', 'zone-se-apaga', 'pregunta-brilla'],
    lineas: [
      {
        id: 'c11-repasemos',
        quien: 'cap',
        txt: $localize`:@@c11-repasemos:Repasemos. Nadie revisó el árbol entero.`,
      },
      {
        id: 'c11-igual',
        quien: 'naveA',
        txt: $localize`:@@c11-igual:Y la pantalla se repintó igual.`,
      },
      {
        id: 'c11-donde',
        quien: 'naveB',
        txt: $localize`:@@c11-donde:Solo donde alguien leía algo que cambió.`,
        beat: 'lectores-encendidos',
      },
      {
        id: 'c11-casa',
        quien: 'cap',
        txt: $localize`:@@c11-casa:En casa, Zone.js lo revisaba\ntodo por nosotros.`,
      },
      {
        id: 'c11-atras',
        quien: 'mascota',
        txt: $localize`:@@c11-atras:Dejar atrás lo que conocen.\n¿Se acuerdan?`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c11-quien',
        quien: 'naveB',
        txt: $localize`:@@c11-quien:Entonces, ¿quién le avisó a la pantalla?`,
        beat: 'pregunta-brilla',
        hueco: 500,
      },
      { id: 'c11-sabemos', quien: 'naveA', txt: $localize`:@@c11-sabemos:Creo que ya lo sabemos.` },
      {
        id: 'c11-comprobar',
        quien: 'cap',
        txt: $localize`:@@c11-comprobar:Sin Zone.js, entonces. Comprobémoslo.`,
        beat: 'zone-se-apaga',
      },
    ],
  },
  // La revelación, la penúltima etapa: la banda está limpia y la exploradora, desde afuera, avisa
  // que va a entrar. Angie lo sabe porque ya entró. Es el borrador del recorrido pasado en limpio.
  {
    capitulo: CAPITULO_REVELACION,
    titulo: $localize`Porque entré`,
    ley: $localize`Quien espera sabe cómo termina el mensaje.`,
    apertura: ['titulo', 'naves', 'molecula-entera'],
    beats: ['molecula-entera', 'salida-iris', 'nave4-entra', 'regreso'],
    lineas: [
      {
        id: 'r-entrar',
        quien: 'nave4',
        txt: $localize`:@@r-entrar:No los encuentro. Voy a entrar.`,
        beat: 'transmision',
      },
      { id: 'r-afuera', quien: 'naveA', txt: $localize`:@@r-afuera:¡No! ¡Quédate afuera!` },
      {
        id: 'r-igual',
        quien: 'mascota',
        txt: $localize`:@@r-igual:Va a entrar igual.`,
        beat: 'mascota',
        hueco: 500,
      },
      { id: 'r-como', quien: 'cap', txt: $localize`:@@r-como:¿Cómo lo sabes?` },
      {
        id: 'r-entre',
        quien: 'mascota',
        txt: $localize`:@@r-entre:Porque entré.`,
        beat: 'nave4-entra',
        hueco: 700,
      },
      {
        id: 'r-exploradora',
        quien: 'naveA',
        txt: $localize`:@@r-exploradora:¿Exploradora?`,
        hueco: 600,
      },
      {
        id: 'r-antes',
        quien: 'mascota',
        txt: $localize`:@@r-antes:Llegué antes que ustedes.\nMucho antes.`,
      },
      // The wait is what turned the impatient scout into the patient guide: one line says why.
      { id: 'r-cuanto', quien: 'naveB', txt: $localize`:@@r-cuanto:¿Cuánto tiempo?`, hueco: 500 },
      {
        id: 'r-apurarlos',
        quien: 'mascota',
        txt: $localize`:@@r-apurarlos:Lo suficiente para\ndejar de apurarlos.`,
      },
      {
        id: 'r-tenia',
        quien: 'mascota',
        txt: $localize`:@@r-tenia:No podía decirlo.\nElla tenía que entrar.`,
      },
      {
        id: 'r-aguafiestas',
        quien: 'naveA',
        txt: $localize`:@@r-aguafiestas:Siempre tan aguafiestas.`,
        hueco: 500,
      },
    ],
  },
  {
    capitulo: 12,
    titulo: $localize`Quien lee, vuelve`,
    ley: $localize`No se escapa de un mundo: se lo entiende.`,
    apertura: ['titulo', 'naves', 'molecula-entera'],
    beats: ['molecula-entera', 'salida-iris', 'nave4-entra', 'regreso'],
    lineas: [
      // Después de la revelación: la exploradora ya entró, y Angie por fin puede intervenir.
      {
        id: 'c12-banda',
        quien: 'naveA',
        txt: $localize`:@@c12-banda:La banda está limpia.\nYa nadie transmite.`,
      },
      {
        id: 'c12-intervenir',
        quien: 'mascota',
        txt: $localize`:@@c12-intervenir:Ahora sí puedo intervenir.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'c12-juntos',
        quien: 'cap',
        txt: $localize`:@@c12-juntos:Sus signals y nuestros operadores.\nJuntos.`,
      },
      {
        id: 'c12-salida',
        quien: 'naveB',
        txt: $localize`:@@c12-salida:Todos los enlaces encendidos.\nSe abrió la salida.`,
        beat: 'salida-iris',
        hueco: 500,
        si: 'completo',
      },
      {
        id: 'c12-lentos',
        quien: 'mascota',
        txt: $localize`:@@c12-lentos:Salgan de una vez, lentos.`,
        si: 'completo',
      },
      {
        id: 'c12-helado',
        quien: 'naveB',
        txt: $localize`:@@c12-helado:Y después, helado de chocolate.`,
        beat: 'regreso',
        si: 'completo',
      },
      {
        id: 'c12-punteados',
        quien: 'naveB',
        txt: $localize`:@@c12-punteados:Quedan enlaces punteados.\nLa salida está a medias.`,
        beat: 'salida-iris',
        hueco: 500,
        si: 'incompleto',
      },
      {
        id: 'c12-medias',
        quien: 'mascota',
        txt: $localize`:@@c12-medias:Los espero. Tengo práctica.`,
        si: 'incompleto',
      },
      {
        id: 'c12-casa',
        quien: 'cap',
        txt: $localize`:@@c12-casa:Todavía no.\nEste mundo también es casa.`,
        beat: 'regreso',
        si: 'incompleto',
      },
      {
        id: 'c12-suyas',
        quien: 'mascota',
        txt: $localize`:@@c12-suyas:Este mundo sigue reglas.\nAhora son suyas.`,
        beat: 'mascota',
        hueco: 600,
      },
    ],
  },
  // The epilogue (H12, approved by Damian on 2026-12-21, word for word: docs/historia/recorrido.md,
  // "Epílogo"). It tells how Angular changed without naming it: first the attitude, then the API.
  {
    capitulo: CAPITULO_EPILOGO_COLINA,
    titulo: $localize`La colina, todos juntos`,
    ley: $localize`Lo que se entiende, se lleva a casa.`,
    apertura: ['titulo', 'naves', 'mascota'],
    beats: ['helado', 'papas', 'sol-puerta', 'sin-apuro'],
    lineas: [
      {
        id: 'ep-helado',
        quien: 'naveB',
        txt: $localize`:@@ep-helado:Helado de chocolate. Lo prometido.`,
        beat: 'helado',
      },
      {
        id: 'ep-papas',
        quien: 'naveA',
        txt: $localize`:@@ep-papas:¿Y mis papas fritas?`,
        beat: 'papas',
      },
      {
        id: 'ep-interrumpe',
        quien: 'mascota',
        txt: $localize`:@@ep-interrumpe:Esta vez nadie te interrumpe.`,
      },
      {
        id: 'ep-volvamos',
        quien: 'cap',
        txt: $localize`:@@ep-volvamos:Allá nos esperan.\nVolvamos a casa.`,
        beat: 'sol-puerta',
        hueco: 500,
      },
      {
        id: 'ep-entienden',
        quien: 'naveB',
        txt: $localize`:@@ep-entienden:¿Y si en casa no entienden signals?`,
      },
      {
        id: 'ep-aprendieron',
        quien: 'mascota',
        txt: $localize`:@@ep-aprendieron:Ustedes tampoco entendían.\nY aprendieron.`,
      },
      {
        id: 'ep-sin-apuro',
        quien: 'mascota',
        txt: $localize`:@@ep-sin-apuro:Vamos. Sin apuro.`,
        beat: 'sin-apuro',
        hueco: 400,
      },
    ],
  },
  // The fleet from the lore: heavy and far away, a huge manual nobody opens and a bridge behind
  // closed doors. The kid is the one who waved from a porthole; that window is the first to change.
  {
    capitulo: CAPITULO_EPILOGO_FLOTA,
    titulo: $localize`La flota`,
    ley: $localize`Un cambio se adopta cuando deja de dar miedo.`,
    apertura: ['titulo', 'arca', 'naves'],
    beats: ['arca', 'nino', 'toda-la-flota', 'tocable', 'una-nave', 'ventana-signal'],
    lineas: [
      {
        id: 'ep-convencemos',
        quien: 'cap',
        txt: $localize`:@@ep-convencemos:Traemos signals.\n¿Cómo los convencemos?`,
      },
      {
        id: 'ep-pesa',
        quien: 'mascota',
        txt: $localize`:@@ep-pesa:No los convenzan.\nPregunten qué les pesa.`,
        beat: 'mascota',
        hueco: 400,
      },
      {
        id: 'ep-manual',
        quien: 'nino',
        txt: $localize`:@@ep-manual:El manual.\nMe da miedo abrirlo.`,
        beat: 'nino',
        hueco: 500,
      },
      { id: 'ep-miedo', quien: 'naveB', txt: $localize`:@@ep-miedo:A mí también me daba miedo.` },
      {
        id: 'ep-tocar',
        quien: 'naveA',
        txt: $localize`:@@ep-tocar:Entonces, uno que se pueda tocar.`,
        beat: 'tocable',
      },
      // The camera, close on the kid's window since the kid spoke, opens again on the whole fleet.
      {
        id: 'ep-toda',
        quien: 'cap',
        txt: $localize`:@@ep-toda:¿Cambiamos toda la flota hoy?`,
        beat: 'toda-la-flota',
        hueco: 400,
      },
      {
        id: 'ep-una-nave',
        quien: 'mascota',
        txt: $localize`:@@ep-una-nave:Una nave a la vez.`,
        beat: 'una-nave',
      },
      {
        id: 'ep-la-tuya',
        quien: 'cap',
        txt: $localize`:@@ep-la-tuya:Empecemos por la tuya.`,
        beat: 'ventana-signal',
        hueco: 500,
      },
    ],
  },
];

export function cinematicaDe(capitulo: number): Cinematica | null {
  return CINEMATICAS.find((c) => c.capitulo === capitulo) ?? null;
}
