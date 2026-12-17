/**
 * Representa los estados posibles del ciclo de vida de una muestra planetaria
 * dentro del sistema de catalogación científica.
 */
export enum SampleStatus {
  /** Muestra aislada en cuarentena preventiva tras su recolección. */
  QUARANTINED = 'Quarantined',

  /** Muestra sometida actualmente a análisis espectroscópico o biológico. */
  SCANNING = 'Scanning',

  /** Muestra completamente analizada y registrada en el catálogo científico. */
  CATALOGED = 'Cataloged',

  /** Muestra dada de baja, agotada o descartada del inventario activo. */
  DECOMMISSIONED = 'Decommissioned',
}
