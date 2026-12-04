import { Component, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from '@fundamental-ngx/core/button';
import { TableModule } from '@fundamental-ngx/core/table';
import { BusyIndicatorModule } from '@fundamental-ngx/core/busy-indicator';
import { FormModule } from '@fundamental-ngx/core/form';
import { SelectModule } from '@fundamental-ngx/core/select';
import { BarModule } from '@fundamental-ngx/core/bar';
import { CheckboxModule } from '@fundamental-ngx/core/checkbox';

import { ContactosService } from '../../../core/services/contactos.service';
import {
  RangoIngresoMensual,
  TamanoEmpresa,
  RANGOS_INGRESO_MENSUAL,
  TAMANOS_EMPRESA,
  ContactoPatrimonialDatos,
} from '../interfaces/patrimonial.interface';

/**
 * Fase Patrimoniales -- pestaña "Patrimoniales" de la Ficha Contacto.
 *
 * Mismo criterio que `ContactoActividadComponent`:
 *  - componente hijo dedicado con su propio estado de carga/guardado;
 *  - solo recibe `contactoId`; `tipoContacto` se resuelve ÚNICAMENTE
 *    desde la respuesta real de `GET /api/contactos/{id}/patrimonial`
 *    (no se muestra ninguna rama hasta tener ese dato);
 *  - guardado explícito con un único botón "Guardar".
 *
 * NATURAL: ingresos mensuales netos (rango en soles) + Casa propia /
 * Automóvil / Otros inmuebles.
 * JURIDICA: tamaño de empresa por ventas anuales (Ley 30056, UIT) +
 * Inmuebles / Vehículos o maquinaria / Inversiones financieras.
 */
export interface CasillaPatrimonial {
  clave: string;
  etiqueta: string;
}

export const CASILLAS_NATURAL: CasillaPatrimonial[] = [
  { clave: 'casaPropia', etiqueta: 'Casa propia' },
  { clave: 'automovil', etiqueta: 'Automóvil' },
  { clave: 'otrosInmuebles', etiqueta: 'Otros inmuebles' },
];

export const CASILLAS_JURIDICA: CasillaPatrimonial[] = [
  { clave: 'inmuebles', etiqueta: 'Inmuebles propios (oficinas, locales, terrenos)' },
  { clave: 'vehiculosMaquinaria', etiqueta: 'Vehículos, maquinaria o equipos' },
  { clave: 'inversionesFinancieras', etiqueta: 'Inversiones financieras' },
];

@Component({
  selector: 'app-contacto-patrimonial',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    BusyIndicatorModule,
    FormModule,
    SelectModule,
    BarModule,
    CheckboxModule,
  ],

  templateUrl: './contacto-patrimonial.component.html',

  styleUrls: ['./contacto-patrimonial.component.scss'],
})
export class ContactoPatrimonialComponent implements OnChanges {
  @Input() contactoId = '';

  // `null` hasta resolverlo contra el Backend.
  tipoContacto: 'NATURAL' | 'JURIDICA' | null = null;

  cargando = false;
  guardando = false;
  mensaje: { tipo: 'exito' | 'error'; texto: string } | null = null;
  errorRango = '';

  readonly rangosIngreso = RANGOS_INGRESO_MENSUAL;
  readonly tamanosEmpresa = TAMANOS_EMPRESA;

  rangoIngresoMensual: RangoIngresoMensual | null = null;
  tamanoEmpresa: TamanoEmpresa | null = null;

  // Estado de las casillas de la rama activa (clave -> marcada).
  casillas: Record<string, boolean> = {};

  constructor(
    private contactosService: ContactosService,
    private cdr: ChangeDetectorRef,
  ) {}

  get casillasVisibles(): CasillaPatrimonial[] {
    return this.tipoContacto === 'JURIDICA' ? CASILLAS_JURIDICA : CASILLAS_NATURAL;
  }

  get etiquetaRango(): string {
    return this.tipoContacto === 'JURIDICA'
      ? 'Ventas anuales (tamaño de empresa)'
      : 'Ingresos mensuales netos';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['contactoId'] && this.contactoId) {
      this.cargarPatrimonial();
    }
  }

  private aplicarDatos(datos: ContactoPatrimonialDatos | null): void {
    this.rangoIngresoMensual = datos?.rangoIngresoMensual ?? null;
    this.tamanoEmpresa = datos?.tamanoEmpresa ?? null;

    this.casillas = {};

    for (const casilla of this.casillasVisibles) {
      this.casillas[casilla.clave] = Boolean((datos as any)?.[casilla.clave]);
    }
  }

  private cargarPatrimonial(): void {
    this.cargando = true;
    this.mensaje = null;
    this.errorRango = '';

    this.contactosService.obtenerPatrimonial(this.contactoId).subscribe({
      next: (data) => {
        this.tipoContacto = data.tipoContacto;
        this.aplicarDatos(data.patrimonial);
        this.cargando = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Error cargando datos patrimoniales', { status: err?.status });
        this.cargando = false;
        this.mensaje = {
          tipo: 'error',
          texto: 'No fue posible cargar la información patrimonial.',
        };
        this.cdr.detectChanges();
      },
    });
  }

  private validar(): boolean {
    this.errorRango = '';

    if (this.tipoContacto === 'NATURAL' && !this.rangoIngresoMensual) {
      this.errorRango = 'Selecciona el rango de ingresos mensuales netos.';
    }

    if (this.tipoContacto === 'JURIDICA' && !this.tamanoEmpresa) {
      this.errorRango = 'Selecciona el tamaño de empresa según sus ventas anuales.';
    }

    return !this.errorRango;
  }

  guardar(): void {
    if (this.guardando || !this.tipoContacto) {
      return;
    }

    this.mensaje = null;

    if (!this.validar()) {
      this.cdr.detectChanges();
      return;
    }

    this.guardando = true;

    const marcada = (clave: string) => Boolean(this.casillas[clave]);

    const request =
      this.tipoContacto === 'NATURAL'
        ? this.contactosService.guardarPatrimonialNatural(this.contactoId, {
            rangoIngresoMensual: this.rangoIngresoMensual!,
            casaPropia: marcada('casaPropia'),
            automovil: marcada('automovil'),
            otrosInmuebles: marcada('otrosInmuebles'),
          })
        : this.contactosService.guardarPatrimonialJuridica(this.contactoId, {
            tamanoEmpresa: this.tamanoEmpresa!,
            inmuebles: marcada('inmuebles'),
            vehiculosMaquinaria: marcada('vehiculosMaquinaria'),
            inversionesFinancieras: marcada('inversionesFinancieras'),
          });

    request.subscribe({
      next: () => {
        this.guardando = false;
        this.mensaje = { tipo: 'exito', texto: 'Datos patrimoniales guardados correctamente.' };
        this.cdr.detectChanges();
      },

      error: (err) => {
        this.guardando = false;

        console.error('Error guardando datos patrimoniales', { status: err?.status });

        if (err?.status === 401 || err?.status === 403) {
          this.mensaje = { tipo: 'error', texto: 'No tienes autorización para realizar esta acción.' };
        } else if (err?.status === 404) {
          this.mensaje = { tipo: 'error', texto: 'El contacto no fue encontrado.' };
        } else if (err?.status === 400) {
          this.mensaje = {
            tipo: 'error',
            texto: err?.error?.message || 'Datos patrimoniales inválidos.',
          };
        } else {
          this.mensaje = {
            tipo: 'error',
            texto: 'No fue posible guardar los datos patrimoniales. Inténtalo nuevamente.',
          };
        }

        this.cdr.detectChanges();
      },
    });
  }
}
