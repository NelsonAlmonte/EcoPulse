import {
  Component,
  effect,
  inject,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { Router } from '@angular/router';
import { Network } from '@capacitor/network';
import { UiService } from '@core/services/ui.service';
import { NotificationService } from '@core/services/notification.service';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  uiService = inject(UiService);
  notificationService = inject(NotificationService);
  authService = inject(AuthService);
  private router = inject(Router);
  private networkChange = 0;

  constructor() {
    effect((onCleanup) => {
      const userId = this.authService.user()?.id;

      if (this.uiService.hasConnection() && userId) {
        this.notificationService.startListening(userId);
        onCleanup(() => this.notificationService.stopListening());
      }
    });
  }

  async ngOnInit() {
    await Network.addListener('networkStatusChange', async ({ connected }) => {
      const change = ++this.networkChange;

      if (!connected) {
        this.uiService.hasConnection.set(false);
        await this.uiService.showToast('No tienes conexión a internet.');
        return;
      }

      if (this.uiService.hasConnection()) return;

      const session = await this.authService.restoreSession();

      if (change !== this.networkChange) return;

      this.uiService.hasConnection.set(true);

      if (!session && !['/login', '/signup'].includes(this.router.url)) {
        await this.router.navigateByUrl('/login', { replaceUrl: true });
        await this.uiService.showToast(
          'Inicia sesión para enviar tus reportes guardados.'
        );
        return;
      }

      await this.uiService.showToast('Se restableció la conexión.');
    });
  }
}
