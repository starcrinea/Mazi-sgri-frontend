/**
 * Fase Patrimoniales -- cobertura de `ContactoPatrimonialComponent`.
 *
 * Mismo criterio que contacto-actividad.component.spec.ts: instanciación
 * con `new` (sin TestBed), stubs manuales, observables síncronos.
 */
import { of, throwError } from 'rxjs';

import { ContactoPatrimonialComponent } from './contacto-patrimonial.component';
import { ContactosService } from '../../../core/services/contactos.service';
import { ContactoPatrimonialRespuesta } from '../interfaces/patrimonial.interface';

function crearComponente(respuesta: ContactoPatrimonialRespuesta | Error) {
  const llamadas: { natural: any[]; juridica: any[] } = { natural: [], juridica: [] };
  let errorGuardar: any = null;

  const contactosServiceStub = {
    obtenerPatrimonial: () =>
      respuesta instanceof Error ? throwError(() => ({ status: 500 })) : of(respuesta),
    guardarPatrimonialNatural: (contactoId: string, data: any) => {
      llamadas.natural.push({ contactoId, data });
      return errorGuardar ? throwError(() => errorGuardar) : of(respuesta);
    },
    guardarPatrimonialJuridica: (contactoId: string, data: any) => {
      llamadas.juridica.push({ contactoId, data });
      return errorGuardar ? throwError(() => errorGuardar) : of(respuesta);
    },
  } as unknown as ContactosService;

  const cdrStub = { detectChanges: () => {}, markForCheck: () => {} } as any;

  const component = new ContactoPatrimonialComponent(contactosServiceStub, cdrStub);

  const cargar = (contactoId: string) => {
    component.contactoId = contactoId;
    component.ngOnChanges({ contactoId: { currentValue: contactoId } as any });
  };

  return {
    component,
    cargar,
    llamadas,
    setErrorGuardar: (e: any) => (errorGuardar = e),
  };
}

const naturalVacio: ContactoPatrimonialRespuesta = { tipoContacto: 'NATURAL', patrimonial: null };
const juridicaVacio: ContactoPatrimonialRespuesta = { tipoContacto: 'JURIDICA', patrimonial: null };

describe('ContactoPatrimonialComponent', () => {
  it('no muestra ninguna rama hasta resolver el tipo contra el Backend', () => {
    const { component } = crearComponente(naturalVacio);
    expect(component.tipoContacto).toBeNull();
  });

  it('NATURAL: muestra las casillas de persona natural y la etiqueta de ingresos', () => {
    const { component, cargar } = crearComponente(naturalVacio);
    cargar('10');

    expect(component.tipoContacto).toBe('NATURAL');
    expect(component.etiquetaRango).toBe('Ingresos mensuales netos');
    expect(component.casillasVisibles.map((c) => c.clave)).toEqual(['casaPropia', 'automovil', 'otrosInmuebles']);
  });

  it('JURIDICA: muestra las casillas de empresa y la etiqueta de ventas anuales', () => {
    const { component, cargar } = crearComponente(juridicaVacio);
    cargar('20');

    expect(component.tipoContacto).toBe('JURIDICA');
    expect(component.etiquetaRango).toContain('Ventas anuales');
    expect(component.casillasVisibles.map((c) => c.clave)).toEqual([
      'inmuebles',
      'vehiculosMaquinaria',
      'inversionesFinancieras',
    ]);
  });

  it('precarga los datos guardados', () => {
    const { component, cargar } = crearComponente({
      tipoContacto: 'NATURAL',
      patrimonial: {
        contactoId: '10',
        rangoIngresoMensual: 'DE_5001_A_10000',
        casaPropia: true,
        automovil: false,
        otrosInmuebles: true,
        tamanoEmpresa: null,
        inmuebles: null,
        vehiculosMaquinaria: null,
        inversionesFinancieras: null,
        creado: { fecha: null, nombre: null, correo: null, id: null },
        actualizado: null,
      },
    });
    cargar('10');

    expect(component.rangoIngresoMensual).toBe('DE_5001_A_10000');
    expect(component.casillas).toEqual({ casaPropia: true, automovil: false, otrosInmuebles: true });
  });

  it('NATURAL: no guarda sin rango y muestra el error', () => {
    const { component, cargar, llamadas } = crearComponente(naturalVacio);
    cargar('10');

    component.guardar();

    expect(llamadas.natural).toHaveLength(0);
    expect(component.errorRango).not.toBe('');
  });

  it('NATURAL: envía solo los campos de persona natural, con booleanos explícitos', () => {
    const { component, cargar, llamadas } = crearComponente(naturalVacio);
    cargar('10');

    component.rangoIngresoMensual = 'HASTA_2500';
    component.casillas['automovil'] = true;
    component.guardar();

    expect(llamadas.natural).toEqual([
      {
        contactoId: '10',
        data: { rangoIngresoMensual: 'HASTA_2500', casaPropia: false, automovil: true, otrosInmuebles: false },
      },
    ]);
    expect(llamadas.juridica).toHaveLength(0);
    expect(component.mensaje?.tipo).toBe('exito');
  });

  it('JURIDICA: envía solo los campos de empresa', () => {
    const { component, cargar, llamadas } = crearComponente(juridicaVacio);
    cargar('20');

    component.tamanoEmpresa = 'MICRO';
    component.casillas['inversionesFinancieras'] = true;
    component.guardar();

    expect(llamadas.juridica).toEqual([
      {
        contactoId: '20',
        data: { tamanoEmpresa: 'MICRO', inmuebles: false, vehiculosMaquinaria: false, inversionesFinancieras: true },
      },
    ]);
    expect(llamadas.natural).toHaveLength(0);
  });

  it('muestra un mensaje de autorización ante 403', () => {
    const { component, cargar, setErrorGuardar } = crearComponente(naturalVacio);
    cargar('10');
    setErrorGuardar({ status: 403 });

    component.rangoIngresoMensual = 'HASTA_2500';
    component.guardar();

    expect(component.mensaje).toEqual({
      tipo: 'error',
      texto: 'No tienes autorización para realizar esta acción.',
    });
    expect(component.guardando).toBe(false);
  });

  it('muestra un error si falla la carga', () => {
    const { component, cargar } = crearComponente(new Error('falla'));
    cargar('10');

    expect(component.tipoContacto).toBeNull();
    expect(component.mensaje?.tipo).toBe('error');
  });
});
