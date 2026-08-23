import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [SidebarComponent, TopbarComponent, RouterOutlet],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
})
export class ShellComponent {
  // 🔑 Única fuente de verdad para el estado del drawer de navegación.
  // TopbarComponent lo abre/cierra con el botón ☰ (menuToggle) y
  // SidebarComponent lo refleja (isOpen) y lo cierra a sí mismo cuando
  // corresponde (closed): overlay, botón ✕, Escape o selección de módulo.
  isMenuOpen = false;

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }
}
