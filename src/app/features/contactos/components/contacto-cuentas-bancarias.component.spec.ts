/**
 * Fase Cuentas bancarias -- cobertura de `ContactoCuentasBancariasComponent`.
 * Mismo criterio que contacto-direcciones.component.spec.ts.
 */
import { of, throwError, Subject } from 'rxjs';

import { ContactoCuentasBancariasComponent } from './contacto-cuentas-bancarias.component';
import { ContactosService } from '../../../core/services/contactos.service';
import { CuentaBancaria } from '../interfaces/cuenta-bancaria.interface';

const cuenta: CuentaBancaria = {
  id: '7',
  contactoId: '10',
  banco: 'BBVA',
  bancoOtro: null,
  tipoCuenta: 'AHORROS',
  moneda: 'USD',
  numeroCuenta: '•••• 4567',
  cci: '•••• 0123',
  esPrincipal: true,
  creado: { fecha: null, nombre: null },
  actualizado: null,
};

async function flush() {
  await Promise.resolve();
}

function crear(opciones: { errorListar?: any; errorDesactivar?: any } = {}) {
  let cargas = 0;
  const desactivadas: any[] = [];
  const afterClosed = new Subject<unknown>();
  let datosModal: any = null;

  const servicio = {
    obtenerCuentasBancarias: () => {
      cargas++;
      return opciones.errorListar ? throwError(() => opciones.errorListar) : of([cuenta]);
    },
    desactivarCuentaBancaria: (contactoId: string, id: string) => {
      desactivadas.push({ contactoId, id });
      return opciones.errorDesactivar ? throwError(() => opciones.errorDesactivar) : of(undefined);
    },
  } as unknown as ContactosService;

  const dialogService = {
    open: (_c: unknown, config: any) => {
      datosModal = config.data;
      return { afterClosed: afterClosed.asObservable() };
    },
  } as any;

  const cdr = { detectChanges: () => {}, markForCheck: () => {} } as any;

  const component = new ContactoCuentasBancariasComponent(servicio, dialogService, cdr);
  component.contactoId = '10';
  component.ngOnChanges({ contactoId: { currentValue: '10' } as any });

  return {
    component,
    cargas: () => cargas,
    desactivadas,
    afterClosed,
    datosModal: () => datosModal,
  };
}

describe('ContactoCuentasBancariasComponent', () => {
  it('carga las cuentas al recibir el contactoId', async () => {
    const { component, cargas } = crear();
    await flush();
    expect(cargas()).toBe(1);
    expect(component.cuentas).toEqual([cuenta]);
    expect(component.loading).toBe(false);
  });

  it('muestra etiquetas legibles', () => {
    const { component } = crear();
    expect(component.etiquetaMoneda('USD')).toBe('Dólares');
    expect(component.etiquetaBanco({ banco: 'OTRO', bancoOtro: 'Caja Arequipa' })).toBe('Caja Arequipa');
    expect(component.etiquetaTipoCuenta('CORRIENTE')).toBe('Corriente');
  });

  it('"+" abre el modal en modo alta (cuentaId null)', () => {
    const { component, datosModal } = crear();
    component.agregarCuenta();
    expect(datosModal()).toEqual({ contactoId: '10', cuentaId: null });
  });

  it('editar abre el modal con el id de la cuenta', () => {
    const { component, datosModal } = crear();
    component.editarCuenta(cuenta);
    expect(datosModal()).toEqual({ contactoId: '10', cuentaId: '7' });
  });

  it('recarga solo si el modal cierra con true', () => {
    const { component, cargas, afterClosed } = crear();
    component.agregarCuenta();

    afterClosed.next(false);
    expect(cargas()).toBe(1);

    afterClosed.next(true);
    expect(cargas()).toBe(2);
  });

  it('eliminar pide confirmación; si se cancela no llama al Backend', () => {
    const original = window.confirm;
    window.confirm = () => false;
    const { component, desactivadas } = crear();

    component.desactivarCuenta(cuenta);

    expect(desactivadas).toHaveLength(0);
    window.confirm = original;
  });

  it('eliminar confirmado desactiva y recarga', () => {
    const original = window.confirm;
    window.confirm = () => true;
    const { component, desactivadas, cargas } = crear();

    component.desactivarCuenta(cuenta);

    expect(desactivadas).toEqual([{ contactoId: '10', id: '7' }]);
    expect(cargas()).toBe(2);
    window.confirm = original;
  });

  it('error al eliminar muestra un mensaje de autorización ante 403', () => {
    const original = window.confirm;
    window.confirm = () => true;
    const { component } = crear({ errorDesactivar: { status: 403 } });

    component.desactivarCuenta(cuenta);

    expect(component.errorMessage).toBe('No tienes autorización para realizar esta acción.');
    window.confirm = original;
  });

  it('error al cargar muestra un mensaje', async () => {
    const { component } = crear({ errorListar: { status: 500 } });
    await flush();
    expect(component.errorMessage).toBe('No fue posible cargar las cuentas bancarias.');
  });
});
