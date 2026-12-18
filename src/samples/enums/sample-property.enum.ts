/**
 * Propiedades físicas, químicas o biológicas detectadas en una muestra
 * recolectada durante la exploración planetaria.
 */
export enum SampleProperty {
  /** Emite radiación ionizante por encima del umbral base del planeta. */
  RADIOACTIVE = 'Radioactive',

  /** Contiene compuestos de carbono o trazas de actividad biológica. */
  ORGANIC = 'Organic',

  /** Presenta estructura mineral ordenada o formación cristalina anómala. */
  CRYSTALLINE = 'Crystalline',

  /** Muestra inestabilidad térmica, química o presión de vapor elevada. */
  VOLATILE = 'Volatile',
}
