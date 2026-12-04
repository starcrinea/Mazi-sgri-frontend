/**
 * Fase Cuentas bancarias -- cobertura de `CuentaBancariaModalComponent`.
 * Instanciación con `new` (sin TestBed), stubs manuales, observables
 * síncronos -- mismo criterio que direccion-modal.component.spec.ts.
 */
import { of, throwError } from 'rxjs';

import { CuentaBancariaModalComponent } from './cuenta-bancaria-modal.component';
import { ContactosService } from '../../../core/services/contactos.service';
import { CuentaBancaria } from '../interfaces/cuenta-bancaria.interface';

const cuentaCompleta: CuentaBancaria = {
  id: '7',
  contactoId: '10',
  banco: 'BCP',
  bancoOtro: null,
  tipoCuenta: 'AHORROS',
  moneda: 'PEN',
  numeroCuenta: '191-12345678-0-12',
  cci: '00219100123456780123',
  esPrincipal: true,
  creado: { fecha: null, nombre: null },
  actualizado: null,
};

function crear(cuentaId: string | null, opciones: { errorGuardar?: any; errorObtener?: any } = {}) {
  const llamadas = { crear: [] as any[], actualizar: [] as any[], obtener: [] as any[] };
  let cerradoCon: unknown = 'sin-cerrar';

  const servicio = {
    obtenerCuentaBancaria: (contactoId: string, id: string) => {
      llamadas.obtener.push({ contactoId, id });
      return opciones.errorObtener ? throwError(() => opciones.errorObtener) : of(cuentaCompleta);
    },
    crearCuentaBancaria: (contactoId: string, data: any) => {
      llamadas.crear.push({ contactoId, data });
      return opciones.errorGuardar ? throwError(() => opciones.errorGuardar) : of(cuentaCompleta);
    },
    actualizarCuentaBancaria: (contactoId: string, id: string, data: any) => {
      llamadas.actualizar.push({ contactoId, id, data });
      return opciones.errorGuardar ? throwError(() => opciones.errorGuardar) : of(cuentaCompleta);
    },
  } as unknown as ContactosService;

  const dialogRef = {
    data: { contactoId: '10', cuentaId },
    close: (valor: unknown) => (cerradoCon = valor),
  } as any;

  const cdr = { detectChanges: () => {}, markForCheck: () => {} } as any;

  const component = new CuentaBancariaModalComponent(dialogRef, servicio, cdr);
  component.ngOnInit();

  return { component, llamadas, cerradoCon: () => cerradoCon };
}

function completar(component: CuentaBancariaModalComponent) {
  component.model = {
    banco: 'INTERBANK',
    bancoOtro: '',
    tipoCuenta: 'CORRIENTE',
    moneda: 'USD',
    numeroCuenta: ' 2003001234567 ',
    cci: '00320000300123456789',
    esPrincipal: false,
  };
}

describe('CuentaBancariaModalComponent', () => {
  it('alta: no consulta ninguna cuenta y empieza vacío', () => {
    const { component, llamadas } = crear(null);
    expect(component.esEdicion).toBe(false);
    expect(llamadas.obtener).toHaveLength(0);
    expect(component.model.banco).toBeNull();
  });

  it('edición: consulta la cuenta completa y precarga el formulario', () => {
    const { component, llamadas } = crear('7');
    expect(llamadas.obtener).toEqual([{ contactoId: '10', id: '7' }]);
    expect(component.model.cci).toBe('00219100123456780123');
    expect(component.model.esPrincipal).toBe(true);
  });

  it('valida campos obligatorios, el formato del número y el CCI de 20 dígitos', () => {
    const { component, llamadas } = crear(null);
    component.model.numeroCuenta = 'ABC';
    component.model.cci = '123';

    component.guardar();

    expect(llamadas.crear).toHaveLength(0);
    expect(component.errores.banco).toBeTruthy();
    expect(component.errores.moneda).toBeTruthy();
    expect(component.errores.tipoCuenta).toBeTruthy();
    expect(component.errores.numeroCuenta).toBeTruthy();
    expect(component.errores.cci).toBeTruthy();
  });

  it('banco OTRO exige el nombre del banco', () => {
    const { component, llamadas } = crear(null);
    completar(component);
    component.model.banco = 'OTRO';

    component.guardar();

    expect(llamadas.crear).toHaveLength(0);
    expect(component.errores.bancoOtro).toBeTruthy();
  });

  it('alta: envía el payload limpio (sin bancoOtro si no es OTRO) y cierra con true', () => {
    const { component, llamadas, cerradoCon } = crear(null);
    completar(component);

    component.guardar();

    expect(llamadas.crear).toEqual([
      {
        contactoId: '10',
        data: {
          banco: 'INTERBANK',
          tipoCuenta: 'CORRIENTE',
          moneda: 'USD',
          numeroCuenta: '2003001234567',
          cci: '00320000300123456789',
          esPrincipal: false,
        },
      },
    ]);
    expect(cerradoCon()).toBe(true);
  });

  it('edición: hace PATCH sobre la cuenta indicada', () => {
    const { component, llamadas, cerradoCon } = crear('7');

    component.guardar();

    expect(llamadas.actualizar[0].id).toBe('7');
    expect(cerradoCon()).toBe(true);
  });

  it('409 (CCI duplicado): el modal sigue abierto y marca el error en el CCI', () => {
    const { component, cerradoCon } = crear(null, {
      errorGuardar: { status: 409, error: { message: 'Ya existe una cuenta activa con ese CCI para este contacto.' } },
    });
    completar(component);

    component.guardar();

    expect(cerradoCon()).toBe('sin-cerrar');
    expect(component.errores.cci).toContain('CCI');
    expect(component.guardando).toBe(false);
  });

  it('400 con errores por campo los muestra junto a cada campo', () => {
    const { component } = crear(null, {
      errorGuardar: { status: 400, error: { errors: { fieldErrors: { cci: ['El CCI debe tener exactamente 20 dígitos'] } } } },
    });
    completar(component);

    component.guardar();

    expect(component.errores.cci).toBe('El CCI debe tener exactamente 20 dígitos');
    expect(component.errorMessage).toBe('');
  });

  it('Cancelar cierra con false sin llamar al Backend', () => {
    const { component, llamadas, cerradoCon } = crear(null);
    component.cancelar();
    expect(cerradoCon()).toBe(false);
    expect(llamadas.crear).toHaveLength(0);
  });

  it('edición: error al cargar la cuenta muestra un mensaje', () => {
    const { component } = crear('7', { errorObtener: { status: 404 } });
    expect(component.errorMessage).toBe('La cuenta bancaria no fue encontrada.');
  });
});
