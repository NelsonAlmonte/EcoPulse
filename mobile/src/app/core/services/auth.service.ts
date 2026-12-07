import { inject, Injectable, signal } from '@angular/core';
import { environment } from 'src/environments/environment';
import { UiService } from './ui.service';
import type { User as Profile } from '@shared/models/user.model';
import { Router } from '@angular/router';
import { from, of, switchMap, throwError } from 'rxjs';
import {
  createClient,
  Session,
  SupabaseClient,
  User,
} from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private router = inject(Router);
  private uiService = inject(UiService);
  private client?: SupabaseClient;
  private storageKey = `sb-${
    new URL(environment.supabaseUrl).hostname.split('.')[0]
  }-auth-token`;
  readonly cachedProfile = signal(this.readCachedProfile());
  accessToken = signal<string | null>(null);
  session = signal<Session | null>(null);
  user = signal<User | null>(null);

  private readCachedProfile(): Profile | null {
    try {
      const profile = JSON.parse(localStorage.getItem('user') ?? 'null');

      return typeof profile?.id === 'string' &&
        profile.id &&
        typeof profile.name === 'string' &&
        typeof profile.last === 'string'
        ? profile
        : null;
    } catch {
      return null;
    }
  }

  get supabase(): SupabaseClient {
    if (this.client) return this.client;

    this.client = createClient(
      environment.supabaseUrl,
      environment.supabasePublishableKey,
      { auth: { storageKey: this.storageKey } }
    );

    this.client.auth.onAuthStateChange((event, session) => {
      this.session.set(session);
      this.accessToken.set(session?.access_token ?? null);
      this.user.set(session?.user ?? null);
    });

    return this.client;
  }

  async restoreSession(): Promise<Session | null> {
    try {
      const { data, error } = await this.supabase.auth.getSession();
      return error ? null : data.session;
    } catch {
      return null;
    }
  }

  login(email: string, password: string) {
    if (!this.uiService.hasConnection())
      return throwError(() => new Error('Sin conexión'));

    return from(
      this.supabase.auth.signInWithPassword({
        email,
        password,
      })
    ).pipe(
      switchMap(({ data, error }) => {
        if (error) {
          return throwError(() => error);
        }

        return of(data);
      })
    );
  }

  signup(email: string, password: string) {
    if (!this.uiService.hasConnection())
      return throwError(() => new Error('Sin conexión'));

    return from(
      this.supabase.auth.signUp({
        email,
        password,
      })
    ).pipe(
      switchMap(({ data, error }) => {
        if (error) {
          return throwError(() => error);
        }

        return of(data);
      })
    );
  }

  async logout(): Promise<void> {
    if (this.uiService.hasConnection()) {
      await this.supabase.auth.signOut();
    } else {
      await this.client?.auth.stopAutoRefresh();
      localStorage.removeItem(this.storageKey);
    }

    localStorage.removeItem('user');
    this.cachedProfile.set(null);
    this.session.set(null);
    this.user.set(null);
    this.accessToken.set(null);
    await this.router.navigateByUrl('/login');
  }
}
