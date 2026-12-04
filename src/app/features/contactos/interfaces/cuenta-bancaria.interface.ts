/**
 * Fase Cuentas bancarias -- tipado de la pestaña "Cuentas bancarias" de la
 * Ficha Contacto, tal como lo devuelve/espera el Backend
 * (cuentaBancaria.repository.ts / cuentaBancaria.validator.ts).
 *
 * Mismos campos para persona NATURAL y JURIDICA.
 */
export type CodigoBanco =
  | 'BCP'
  | 'BBVA'
  | 'INTERBANK'
  | 'SCOTIABANK'
  | 'BANBIF'
  | 'PICHINCHA'
  | 'NACION'
  | 'MIBANCO'
  | 'GNB'
  | 'FALABELLA'
  | 'RIPLEY'
  | 'SANTANDER'
  | 'CITIBANK'
  | 'OTRO';

export type TipoCuenta = 'AHORROS' | 'CORRIENTE';

export type Moneda = 'PEN' | 'USD';

export const BANCOS: { valor: CodigoBanco; etiqueta: string }[] = [
  { valor: 'BCP', etiqueta: 'BCP' },
  { valor: 'BBVA', etiqueta: 'BBVA' },
  { valor: 'INTERBANK', etiqueta: 'Interbank' },
  { valor: 'SCOTIABANK', etiqueta: 'Scotiabank' },
  { valor: 'BANBIF', etiqueta: 'BanBif' },
  { valor: 'PICHINCHA', etiqueta: 'Banco Pichincha' },
  { valor: 'NACION', etiqueta: 'Banco de la Nación' },
  { valor: 'MIBANCO', etiqueta: 'Mibanco' },
  { valor: 'GNB', etiqueta: 'Banco GNB' },
  { valor: 'FALABELLA', etiqueta: 'Banco Falabella' },
  { valor: 'RIPLEY', etiqueta: 'Banco Ripley' },
  { valor: 'SANTANDER', etiqueta: 'Santander' },
  { valor: 'CITIBANK', etiqueta: 'Citibank' },
  { valor: 'OTRO', etiqueta: 'Otro' },
];

export const TIPOS_CUENTA: { valor: TipoCuenta; etiqueta: string }[] = [
  { valor: 'AHORROS', etiqueta: 'Ahorros' },
  { valor: 'CORRIENTE', etiqueta: 'Corriente' },
];

export const MONEDAS: { valor: Moneda; etiqueta: string }[] = [
  { valor: 'PEN', etiqueta: 'Soles (PEN)' },
  { valor: 'USD', etiqueta: 'Dólares (USD)' },
];

/**
 * Una cuenta bancaria. En el LISTADO, `numeroCuenta` y `cci` llegan
 * ENMASCARADOS desde el Backend (ej. "•••• 0123"); al consultar una cuenta
 * puntual (para editarla) llegan completos.
 */
export interface CuentaBancaria {
  id: string;
  contactoId: string;
  banco: CodigoBanco;
  bancoOtro: string | null;
  tipoCuenta: TipoCuenta;
  moneda: Moneda;
  numeroCuenta: string;
  cci: string;
  esPrincipal: boolean;
  creado: { fecha: string | null; nombre: string | null };
  actualizado: { fecha: string | null; nombre: string | null } | null;
}

/** Payload de POST/PATCH -- mismo contrato `.strict()` del Backend. */
export interface CuentaBancariaInput {
  banco: CodigoBanco;
  bancoOtro?: string;
  tipoCuenta: TipoCuenta;
  moneda: Moneda;
  numeroCuenta: string;
  cci: string;
  esPrincipal: boolean;
}

export function etiquetaBanco(cuenta: Pick<CuentaBancaria, 'banco' | 'bancoOtro'>): string {
  if (cuenta.banco === 'OTRO') {
    return cuenta.bancoOtro || 'Otro';
  }
  return BANCOS.find((b) => b.valor === cuenta.banco)?.etiqueta ?? cuenta.banco;
}

export function etiquetaTipoCuenta(tipo: TipoCuenta): string {
  return TIPOS_CUENTA.find((t) => t.valor === tipo)?.etiqueta ?? tipo;
}

export function etiquetaMoneda(moneda: Moneda): string {
  return moneda === 'PEN' ? 'Soles' : moneda === 'USD' ? 'Dólares' : moneda;
}
