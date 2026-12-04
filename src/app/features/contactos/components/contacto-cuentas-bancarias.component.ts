import { Component, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ButtonModule } from '@fundamental-ngx/core/button';
import { TableModule } from '@fundamental-ngx/core/table';
import { BusyIndicatorModule } from '@fundamental-ngx/core/busy-indicator';
import { IconModule } from '@fundamental-ngx/core/icon';
import { DialogService } from '@fundamental-ngx/core/dialog';

import { ContactosService } from '../../../core/services/contactos.service';
import {
  CuentaBancaria,
  etiquetaBanco,
  etiquetaMoneda,
  etiquetaTipoCuenta,
} from '../interfaces/cuenta-bancaria.interface';
import { CuentaBancariaModalComponent, CuentaBancariaModalData } from './cuenta-bancaria-modal.component';

/**
 * Fase Cuentas bancarias -- pestaña "Cuentas bancarias" de la Ficha
 * Contacto (NATURAL y JURIDICA por igual).
 *
 * Mismo patrón que `ContactoDireccionesComponent`: registros
 * independientes. El modal hace el POST/PATCH por su cuenta y cierra con
 * `true` solo tras un guardado exitoso; este componente únicamente RECARGA
 * la lista desde el Backend. No existe un botón "Guardar" conjunto (regla
 * 5.4 de CONTACTOS.md, confirmada por el dueño del proyecto).
 *
 * 🔐 El listado muestra número y CCI ENMASCARADOS tal como los devuelve el
 * Backend; los valores completos solo se consultan dentro del modal de
 * edición.
 */
@Component({
  selector: 'app-contacto-cuentas-bancarias',

  standalone: true,

  imports: [CommonModule, ButtonModule, TableModule, BusyIndicatorModule, IconModule],

  templateUrl: './contacto-cuentas-bancarias.component.html',

  styleUrls: ['./contacto-cuentas-bancarias.component.scss'],
})
export class ContactoCuentasBancariasComponent implements OnChanges {
  @Input() contactoId = '';

  cuentas: CuentaBancaria[] = [];
  loading = false;
  errorMessage = '';

  readonly etiquetaBanco = etiquetaBanco;
  readonly etiquetaMoneda = etiquetaMoneda;
  readonly etiquetaTipoCuenta = etiquetaTipoCuenta;

  constructor(
    private contactosService: ContactosService,
    private dialogService: DialogService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['contactoId'] && this.contactoId) {
      this.cargarCuentas();
    }
  }

  cargarCuentas(): void {
    // Se difiere un microtask el paso de `loading` a true (evita NG0100,
    // mismo criterio que ContactoDireccionesComponent). Solo se activa si
    // la petición sigue pendiente: si la respuesta ya llegó (por ejemplo,
    // de forma síncrona), el indicador no debe quedar encendido.
    let pendiente = true;

    queueMicrotask(() => {
      if (pendiente) {
        this.loading = true;
        this.cdr.markForCheck();
      }
    });

    this.contactosService.obtenerCuentasBancarias(this.contactoId).subscribe({
      next: (data) => {
        pendiente = false;
        this.cuentas = data;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        pendiente = false;
        console.error('Error cargando cuentas bancarias', { status: err?.status });
        this.loading = false;
        this.errorMessage = 'No fue posible cargar las cuentas bancarias.';
        this.cdr.detectChanges();
      },
    });
  }

  agregarCuenta(): void {
    this.abrirModal(null);
  }

  editarCuenta(cuenta: CuentaBancaria): void {
    this.abrirModal(cuenta.id);
  }

  private abrirModal(cuentaId: string | null): void {
    if (!this.contactoId) {
      return;
    }

    this.errorMessage = '';

    const data: CuentaBancariaModalData = { contactoId: this.contactoId, cuentaId };

    const dialogRef = this.dialogService.open(CuentaBancariaModalComponent, {
      responsivePadding: true,
      mobile: false,
      data,
    });

    dialogRef.afterClosed.subscribe((resultado) => {
      if (resultado) {
        this.cargarCuentas();
      }
    });
  }

  desactivarCuenta(cuenta: CuentaBancaria): void {
    const confirmado = window.confirm(
      `¿Eliminar la cuenta ${etiquetaBanco(cuenta)} ${etiquetaMoneda(cuenta.moneda)} terminada en ${cuenta.numeroCuenta.slice(-4)}?`,
    );

    if (!confirmado) {
      return;
    }

    this.errorMessage = '';

    this.contactosService.desactivarCuentaBancaria(this.contactoId, cuenta.id).subscribe({
      next: () => this.cargarCuentas(),

      error: (err) => {
        console.error('Error desactivando cuenta bancaria', { status: err?.status });

        this.errorMessage =
          err?.status === 401 || err?.status === 403
            ? 'No tienes autorización para realizar esta acción.'
            : 'No fue posible eliminar la cuenta bancaria. Inténtalo nuevamente.';

        this.cdr.detectChanges();
      },
    });
  }
}
