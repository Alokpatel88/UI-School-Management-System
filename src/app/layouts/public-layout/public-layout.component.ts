import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AppConfigService } from '@core/services/app-config.service';
import { ThemeService } from '@core/services/theme.service';

/**
 * Shell for public marketing pages (Landing, Pricing, Demo).
 * Displays a dismissible Promo Ad Strip, sticky glassmorphism navbar,
 * Light/Dark toggle, and a live maintenance banner if backend reports maintenanceMode=true.
 */
@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './public-layout.component.html',
  styleUrl: './public-layout.component.scss',
})
export class PublicLayoutComponent implements OnInit {
  readonly themeService = inject(ThemeService);
  readonly appConfig = inject(AppConfigService);
  readonly showPromo = signal(true);

  ngOnInit(): void {
    this.appConfig.loadPublicConfig();
  }
}
