import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { UiService } from './ui.service';
import { Issue } from '@shared/models/issue.model';

@Injectable({
  providedIn: 'root',
})
export class OfflineService {
  private authService = inject(AuthService);
  private uiService = inject(UiService);
  private drafts = signal<Issue[]>([]);

  constructor() {
    try {
      this.drafts.set(this.readDrafts());
    } catch {
      void this.uiService.showToast(
        'No se pudieron leer los reportes guardados en este dispositivo.'
      );
    }
  }

  readonly issues = computed(() => {
    const id =
      this.authService.user()?.id ??
      (!this.uiService.hasConnection()
        ? this.authService.cachedProfile()?.id
        : undefined);

    return id ? this.drafts().filter((issue) => issue?.userId === id) : [];
  });

  private readDrafts(): Issue[] {
    const items = JSON.parse(localStorage.getItem('issues') ?? '[]');

    if (!Array.isArray(items))
      throw new Error('Formato de borradores inválido');
    return items;
  }

  saveOfflineIssue(issue: Issue): void {
    this.persist([...this.readDrafts(), issue]);
  }

  removeOfflineIssue(id: string): void {
    this.persist(this.readDrafts().filter((issue) => issue.id !== id));
  }

  private persist(issues: Issue[]): void {
    localStorage.setItem('issues', JSON.stringify(issues));
    this.drafts.set(issues);
  }
}
