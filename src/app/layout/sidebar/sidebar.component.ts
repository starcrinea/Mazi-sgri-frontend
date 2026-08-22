import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { IconModule } from '@fundamental-ngx/core/icon';

import { SessionService } from '../../core/services/session.service';
import { AppModule } from '../../core/services/module.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, IconModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  modules: AppModule[] = [];

  constructor(
    private session: SessionService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.session.modules$.subscribe((modules) => {
      this.modules = modules;
    });
  }

  irAConfiguracion() {
    this.router.navigate(['/configuracion']);
  }
}
