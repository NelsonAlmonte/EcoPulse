import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { UiService } from '@core/services/ui.service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const uiService = inject(UiService);
  await uiService.initialNetworkStatus;

  if (uiService.hasConnection()) {
    if (await authService.restoreSession()) return true;
    if (uiService.hasConnection()) return router.parseUrl('/login');
  }

  if (!authService.cachedProfile()) return router.parseUrl('/login');
  const path = state.url.split(/[?#]/)[0];
  if (['/tabs/report', '/offline-issues', '/tabs/profile'].includes(path))
    return true;
  return router.parseUrl('/tabs/report');
};
