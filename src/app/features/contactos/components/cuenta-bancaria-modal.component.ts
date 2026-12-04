import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DialogRef, DialogModule } from '@fundamental-ngx/core/dialog';
import { FormModule } from '@fundamental-ngx/core/form';
import { ButtonModule } from '@fundamental-ngx/core/button';
import { BusyIndicatorModule } from '@fundamental-ngx/core/busy-indicator';
import { SelectModule } from '@fundamental-ngx/core/select';
import { CheckboxModule } from '@fundamental-ngx/core/checkbox';

import { ContactosService } from '../../../core/services/contactos.service';
import {
  BANCOS,
  TIPOS_CUENTA,
  MONEDAS,
  CodigoBanco,
  TipoCuenta,
  Moneda,
  CuentaBancariaInput,
} from '../interfaces/cuenta-bancaria.interface';

/**
 * Fase Cuentas bancarias -- modal "Cuenta bancaria" (alta y edición).
 *
 * Mismo patrón que `DireccionModalComponent`:
 *  - Aceptar: valida, hace POST/PATCH y SOLO cierra con `true` tras una
 *    respuesta exitosa; si la API devuelve error, el modal permanece
 *    abierto con los datos escritos.
 *  - Cancelar: cierra con `false`, sin llamar al Backend.
 *
 * En edición recibe únicamente el `cuentaId` y consulta la cuenta COMPLETA
 * al Backend (el listado solo tiene los números enmascarados).
 */
export interface CuentaBancariaModalData {
  contactoId: string;
  cuentaId: string | null;
}

interface CuentaFormModel {
  banco: CodigoBanco | null;
  bancoOtro: string;
  tipoCuenta: TipoCuenta | null;
  moneda: Moneda | null;
  numeroCuenta: string;
  cci: string;
  esPrincipal: boolean;
}

interface ErroresCuenta {
  banco?: string;
  bancoOtro?: string;
  tipoCuenta?: string;
  moneda?: string;
  numeroCuenta?: string;
  cci?: string;
}

function modeloVacio(): CuentaFormModel {
  return {
    banco: null,
    bancoOtro: '',
    tipoCuenta: null,
    moneda: null,
    numeroCuenta: '',
    cci: '',
    esPrincipal: false,
  };
}

@Component({
  selector: 'app-cuenta-bancaria-modal',

  standalone: true,

  imports: [CommonModule, FormsModule, DialogModule, FormModule, ButtonModule, BusyIndicatorModule, SelectModule, CheckboxModule],

  templateUrl: './cuenta-bancaria-modal.component.html',

  styleUrls: ['./cuenta-bancaria-modal.component.scss'],
})
export class CuentaBancariaModalComponent implements OnInit {
  readonly bancos = BANCOS;
  readonly tiposCuenta = TIPOS_CUENTA;
  readonly monedas = MONEDAS;

  model: CuentaFormModel = modeloVacio();

  cargando = false;
  guardando = false;
  errorMessage = '';
  errores: ErroresCuenta = {};

  get esEdicion(): boolean {
    return !!this.dialogRef.data?.cuentaId;
  }

  constructor(
    public dialogRef: DialogRef<CuentaBancariaModalData>,
    private contactosService: ContactosService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    if (!this.esEdicion) {
      return;
    }

    this.cargando = true;

    this.contactosService
      .obtenerCuentaBancaria(this.dialogRef.data.contactoId, this.dialogRef.data.cuentaId!)
      .subscribe({
        next: (cuenta) => {
          this.model = {
            banco: cuenta.banco,
            bancoOtro: cuenta.bancoOtro ?? '',
            tipoCuenta: cuenta.tipoCuenta,
            moneda: cuenta.moneda,
            numeroCuenta: cuenta.numeroCuenta,
            cci: cuenta.cci,
            esPrincipal: cuenta.esPrincipal,
          };
          this.cargando = false;
          this.cdr.detectChanges();
        },

        error: (err) => {
          console.error('Error cargando cuenta bancaria', { status: err?.status });
          this.cargando = false;
          this.errorMessage =
            err?.status === 404
              ? 'La cuenta bancaria no fue encontrada.'
              : 'No fue posible cargar la cuenta bancaria.';
          this.cdr.detectChanges();
        },
      });
  }

  private validar(): boolean {
    this.errores = {};
    const m = this.model;

    if (!m.banco) this.errores.banco = 'Selecciona un banco.';
    if (m.banco === 'OTRO' && !m.bancoOtro.trim()) this.errores.bancoOtro = 'Indica el nombre del banco.';
    if (!m.tipoCuenta) this.errores.tipoCuenta = 'Selecciona el tipo de cuenta.';
    if (!m.moneda) this.errores.moneda = 'Selecciona la moneda.';

    if (!/^[0-9-]{8,20}$/.test(m.numeroCuenta.trim())) {
      this.errores.numeroCuenta = 'De 8 a 20 caracteres, solo dígitos y guiones.';
    }

    if (!/^\d{20}$/.test(m.cci.trim())) {
      this.errores.cci = 'El CCI debe tener exactamente 20 dígitos.';
    }

    return !Object.values(this.errores).some(Boolean);
  }

  guardar(): void {
    if (this.guardando || this.cargando) {
      return;
    }

    this.errorMessage = '';

    if (!this.validar()) {
      this.cdr.detectChanges();
      return;
    }

    const m = this.model;

    const payload: CuentaBancariaInput = {
      banco: m.banco!,
      tipoCuenta: m.tipoCuenta!,
      moneda: m.moneda!,
      numeroCuenta: m.numeroCuenta.trim(),
      cci: m.cci.trim(),
      esPrincipal: m.esPrincipal,
    };

    if (m.banco === 'OTRO') {
      payload.bancoOtro = m.bancoOtro.trim();
    }

    const { contactoId, cuentaId } = this.dialogRef.data;

    this.guardando = true;

    const request = cuentaId
      ? this.contactosService.actualizarCuentaBancaria(contactoId, cuentaId, payload)
      : this.contactosService.crearCuentaBancaria(contactoId, payload);

    request.subscribe({
      next: () => {
        this.guardando = false;
        this.dialogRef.close(true);
      },

      error: (err) => {
        this.guardando = false;

        // 🔐 Nunca se registran número de cuenta ni CCI en consola.
        console.error('Error guardando cuenta bancaria', { status: err?.status });

        if (err?.status === 401 || err?.status === 403) {
          this.errorMessage = 'No tienes autorización para realizar esta acción.';
        } else if (err?.status === 404) {
          this.errorMessage = cuentaId ? 'La cuenta bancaria no fue encontrada.' : 'El contacto no fue encontrado.';
        } else if (err?.status === 409) {
          this.errores.cci = err?.error?.message || 'Ya existe una cuenta activa con ese CCI.';
        } else if (err?.status === 400 && err?.error?.errors?.fieldErrors) {
          const fe = err.error.errors.fieldErrors as Record<string, string[]>;

          this.errores = {
            banco: fe['banco']?.[0],
            bancoOtro: fe['bancoOtro']?.[0],
            tipoCuenta: fe['tipoCuenta']?.[0],
            moneda: fe['moneda']?.[0],
            numeroCuenta: fe['numeroCuenta']?.[0],
            cci: fe['cci']?.[0],
          };

          if (!Object.values(this.errores).some(Boolean)) {
            this.errorMessage = err?.error?.message || 'Datos de cuenta bancaria inválidos.';
          }
        } else {
          this.errorMessage = 'No fue posible guardar la cuenta bancaria. Inténtalo nuevamente.';
        }

        this.cdr.detectChanges();
      },
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
