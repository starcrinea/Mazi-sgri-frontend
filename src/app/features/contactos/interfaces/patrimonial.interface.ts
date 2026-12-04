/**
 * Fase Patrimoniales -- tipado de la pestaña "Patrimoniales" de la Ficha
 * Contacto, tal como lo devuelve/espera el Backend
 * (contactoPatrimonial.repository.ts / contactoPatrimonial.validator.ts).
 */

// Catálogo cerrado -- ingresos mensuales netos (soles), persona NATURAL.
export type RangoIngresoMensual = 'HASTA_2500' | 'DE_2501_A_5000' | 'DE_5001_A_10000' | 'MAS_DE_10000';

// Catálogo cerrado -- tamaño de empresa por ventas anuales (Ley 30056,
// en UIT), persona JURIDICA.
export type TamanoEmpresa = 'MICRO' | 'PEQUENA' | 'MEDIANA' | 'GRANDE';

export interface OpcionCatalogo<T extends string> {
  valor: T;
  etiqueta: string;
}

export const RANGOS_INGRESO_MENSUAL: OpcionCatalogo<RangoIngresoMensual>[] = [
  { valor: 'HASTA_2500', etiqueta: 'S/ 0 - 2,500' },
  { valor: 'DE_2501_A_5000', etiqueta: 'S/ 2,501 - 5,000' },
  { valor: 'DE_5001_A_10000', etiqueta: 'S/ 5,001 - 10,000' },
  { valor: 'MAS_DE_10000', etiqueta: 'Más de S/ 10,000' },
];

export const TAMANOS_EMPRESA: OpcionCatalogo<TamanoEmpresa>[] = [
  { valor: 'MICRO', etiqueta: 'Microempresa (hasta 150 UIT)' },
  { valor: 'PEQUENA', etiqueta: 'Pequeña empresa (más de 150 hasta 1,700 UIT)' },
  { valor: 'MEDIANA', etiqueta: 'Mediana empresa (más de 1,700 hasta 2,300 UIT)' },
  { valor: 'GRANDE', etiqueta: 'Gran empresa (más de 2,300 UIT)' },
];

export interface ContactoPatrimonialDatos {
  contactoId: string;
  rangoIngresoMensual: RangoIngresoMensual | null;
  casaPropia: boolean | null;
  automovil: boolean | null;
  otrosInmuebles: boolean | null;
  tamanoEmpresa: TamanoEmpresa | null;
  inmuebles: boolean | null;
  vehiculosMaquinaria: boolean | null;
  inversionesFinancieras: boolean | null;
  creado: { fecha: string | null; nombre: string | null; correo: string | null; id: string | null };
  actualizado: { fecha: string | null; nombre: string | null; correo: string | null; id: string | null } | null;
}

/**
 * Respuesta de GET y PATCH `/api/contactos/{id}/patrimonial` (mismo
 * shape). `patrimonial` es null si el contacto nunca guardó la pestaña.
 */
export interface ContactoPatrimonialRespuesta {
  tipoContacto: 'NATURAL' | 'JURIDICA';
  patrimonial: ContactoPatrimonialDatos | null;
}

// Payload PATCH para NATURAL -- mismo contrato `.strict()` del Backend.
export interface PatrimonialNaturalInput {
  rangoIngresoMensual: RangoIngresoMensual;
  casaPropia: boolean;
  automovil: boolean;
  otrosInmuebles: boolean;
}

// Payload PATCH para JURIDICA -- mismo contrato `.strict()` del Backend.
export interface PatrimonialJuridicaInput {
  tamanoEmpresa: TamanoEmpresa;
  inmuebles: boolean;
  vehiculosMaquinaria: boolean;
  inversionesFinancieras: boolean;
}
