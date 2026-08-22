/**
 * Tipado mínimo del contacto tal como lo devuelve el backend
 * (auditoría #9 - MEDIO: reemplaza el `any` que usaban los componentes).
 *
 * Deliberadamente no exhaustivo: los bloques que todavía pertenecen a
 * módulos futuros (financiera, actividad, patrimonial) se mantienen como
 * `unknown | null` en vez de definir su forma exacta, que aún no existe
 * (Etapa 8: no implementar esos módulos todavía).
 */
export interface Contacto {
  id: string;
  pid: number;

  demografia: {
    tipoDocumento: string;
    dni: string;
    nombres: string;
    apellidos: string;
    fechaNacimiento: string;
    sexo: string;
    estadoCivil: string;
    nacionalidad: string;
    paisResidencia: string;
    esPep?: boolean;
  };

  estado: string;

  ubicacion: {
    celular: string;
    correo: string;
    telefonoFijo: string;
    direcciones: unknown[];
  };

  financiera: unknown | null;
  actividad: unknown | null;
  patrimonial: unknown | null;

  creado: {
    fecha: string;
    nombre: string;
    correo: string;
    id: string;
  };

  actualizado: {
    fecha: string;
    nombre: string;
    correo: string;
    id: string;
  } | null;

  productos: unknown[];
  notas: unknown[];
}
