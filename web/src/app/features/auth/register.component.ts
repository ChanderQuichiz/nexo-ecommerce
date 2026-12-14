import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-[90vh] grid grid-cols-1 lg:grid-cols-12 bg-[#FAFAFA]">
      <div class="hidden lg:flex lg:col-span-5 bg-[#F7F4F1] p-12 xl:p-16 flex-col justify-between relative overflow-hidden border-r border-[#E8E3DE]">
        <div class="absolute -top-20 -left-16 w-64 h-64 rounded-full bg-[#EDE5DD] opacity-70"></div>
        <div class="absolute bottom-16 right-0 w-56 h-56 rounded-full bg-[#EFE8E2] opacity-80"></div>

        <div class="relative z-10">
          <a routerLink="/" class="inline-flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-[#121417] text-white flex items-center justify-center font-bold text-lg">
              N
            </div>
            <span class="text-xl font-bold tracking-tight text-[#121417]">NEXO Tech</span>
          </a>
        </div>

        <div class="relative z-10 my-auto py-10">
          <p class="text-[12px] font-semibold tracking-[0.2em] uppercase text-[#A06245] mb-5">Crea tu cuenta</p>
          <h1 class="text-4xl xl:text-[2.75rem] font-extrabold tracking-tight leading-[1.1] text-[#121417] max-w-md">
            Tecnología para tu hogar y tu día a día.
          </h1>
          <p class="mt-5 text-[15px] text-[#5F5A56] leading-relaxed max-w-md">
            Regístrate para comprar con facilidad, guardar tus favoritos y hacer seguimiento de tus entregas.
          </p>

          <div class="mt-10 max-w-md">
            <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto" role="img" aria-label="Ilustración de una familia recibiendo tecnología en casa">
              <ellipse cx="250" cy="214" rx="188" ry="124" fill="#EFE7E1"/>
              <rect x="70" y="128" width="160" height="150" rx="12" fill="#FBF8F5" stroke="#E2DAD3" stroke-width="2"/>
              <rect x="84" y="142" width="62" height="44" rx="6" fill="#F1ECE8"/>
              <rect x="154" y="142" width="62" height="44" rx="6" fill="#F1ECE8"/>
              <rect x="84" y="196" width="62" height="68" rx="6" fill="#F1ECE8"/>
              <rect x="154" y="196" width="62" height="68" rx="6" fill="#F1ECE8"/>
              <path d="M292 292h96l-10 54h-76l-10-54z" fill="#FFFFFF" stroke="#D8D1CB" stroke-width="2"/>
              <path d="M322 306v-12c0-10 8-18 18-18s18 8 18 18v12" stroke="#C87D55" stroke-width="2.5" stroke-linecap="round"/>
              <rect x="315" y="322" width="20" height="16" rx="4" fill="#C87D55" fill-opacity="0.16"/>
              <circle cx="325" cy="330" r="4" fill="#C87D55" fill-opacity="0.7"/>
              <circle cx="240" cy="178" r="20" fill="#F2D8CB"/>
              <path d="M222 176c2-14 12-22 24-20 10 2 16 12 14 24l-2 2c-2-6-6-10-12-12-6 6-14 8-24 6z" fill="#5A463D"/>
              <path d="M220 292l6-58c2-18 14-28 30-28s28 10 30 28l6 58h-72z" fill="#1C1F23"/>
              <path d="M244 206h24l-4 26h-16l-4-26z" fill="#C87D55"/>
              <rect x="272" y="230" width="40" height="28" rx="4" fill="#F8F3EF" stroke="#D8D1CB" stroke-width="1.5"/>
              <path d="M268 232l24-16 24 16" stroke="#D8D1CB" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="334" cy="186" r="16" fill="#EEDDD3"/>
              <path d="M320 186c1-11 9-18 18-17 9 1 14 9 13 19-4 1-10-1-14-5-5 4-11 5-17 3z" fill="#6B5A52"/>
              <path d="M320 292l4-44c2-14 12-22 24-22s22 8 24 22l4 44h-56z" fill="#7A8A8F"/>
              <circle cx="174" cy="202" r="12" fill="#F2D8CB"/>
              <path d="M164 202c1-8 7-13 14-12 6 1 10 7 9 14-4 0-8-1-11-4-4 3-8 4-12 2z" fill="#6B4E42"/>
              <path d="M162 292l3-34c1-10 8-16 17-16s16 6 17 16l3 34h-40z" fill="#C87D55" fill-opacity="0.85"/>
              <rect x="396" y="120" width="22" height="4" rx="2" fill="#D8D1CB"/>
              <rect x="405" y="111" width="4" height="22" rx="2" fill="#D8D1CB"/>
              <circle cx="96" cy="104" r="4" fill="#C87D55" fill-opacity="0.55"/>
              <path d="M430 240c10 0 18 8 18 18 0 14-18 28-18 28s-18-14-18-28c0-10 8-18 18-18z" fill="#F3E7E1" stroke="#D9CFC8" stroke-width="1.5"/>
              <path d="M424 258l4 4 8-9" stroke="#A06245" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>

        <div class="relative z-10 flex flex-wrap gap-x-6 gap-y-3 text-[12px] text-[#6A6561]">
          <span class="inline-flex items-center gap-2">
            <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6l4 2m5-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            Compra en minutos
          </span>
          <span class="inline-flex items-center gap-2">
            <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 7h11v8H3V7zm11 2h4l3 3v3h-7V9zM7.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm10 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
            </svg>
            Seguimiento de pedidos
          </span>
          <span class="inline-flex items-center gap-2">
            <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12a7.5 7.5 0 0112.9-5.2L19 8.5M19.5 12a7.5 7.5 0 01-12.9 5.2L5 15.5"/>
            </svg>
            Garantía y devoluciones
          </span>
        </div>
      </div>

      <div class="lg:col-span-7 flex items-center justify-center px-6 py-12 lg:px-16">
        <div class="max-w-md w-full space-y-8 bg-white p-10 sm:p-12 rounded-3xl shadow-xl border border-gray-200/60">
          <div class="space-y-3">
            <div class="lg:hidden w-12 h-12 rounded-2xl bg-[#121417] text-white flex items-center justify-center font-bold text-xl mx-auto shadow-md">
              N
            </div>
            <h2 class="text-3xl font-extrabold text-gray-900 tracking-tight text-center lg:text-left">Crear Cuenta</h2>
            <p class="text-sm text-gray-500 font-light text-center lg:text-left">
              ¿Ya tienes cuenta?
              <a routerLink="/login" class="font-semibold text-[#C87D55] hover:underline ml-1">
                Inicia sesión aquí
              </a>
            </p>
          </div>

          <form class="mt-8 space-y-6" (ngSubmit)="onSubmit()">
            @if (errorMessage) {
              <div class="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs font-medium flex items-center space-x-2">
                <svg class="h-4 w-4 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{{ errorMessage }}</span>
              </div>
            }

            <div class="space-y-4">
              <div>
                <label for="name" class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Nombre Completo</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  [(ngModel)]="name"
                  class="appearance-none block w-full px-4 py-3.5 border border-gray-200 rounded-2xl placeholder-gray-400 text-gray-900 bg-[#FAFAFA] focus:outline-none focus:border-[#C87D55] focus:bg-white text-sm transition-all"
                  placeholder="Tu Nombre"
                />
              </div>
              <div>
                <label for="email-address" class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Correo Electrónico</label>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autocomplete="email"
                  required
                  [(ngModel)]="email"
                  class="appearance-none block w-full px-4 py-3.5 border border-gray-200 rounded-2xl placeholder-gray-400 text-gray-900 bg-[#FAFAFA] focus:outline-none focus:border-[#C87D55] focus:bg-white text-sm transition-all"
                  placeholder="nombre&#64;ejemplo.com"
                />
              </div>
              <div>
                <label for="password" class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Contraseña (mín. 8 caracteres)</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minlength="8"
                  [(ngModel)]="password"
                  class="appearance-none block w-full px-4 py-3.5 border border-gray-200 rounded-2xl placeholder-gray-400 text-gray-900 bg-[#FAFAFA] focus:outline-none focus:border-[#C87D55] focus:bg-white text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label for="confirm-password" class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Confirmar Contraseña</label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  required
                  minlength="8"
                  [(ngModel)]="confirmPassword"
                  class="appearance-none block w-full px-4 py-3.5 border border-gray-200 rounded-2xl placeholder-gray-400 text-gray-900 bg-[#FAFAFA] focus:outline-none focus:border-[#C87D55] focus:bg-white text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            @if (password && confirmPassword && password !== confirmPassword) {
              <p class="text-xs text-red-500 font-medium">Las contraseñas no coinciden.</p>
            }

            <div>
              <button
                type="submit"
                [disabled]="loading || password !== confirmPassword"
                class="w-full flex items-center justify-center py-4 px-6 border border-transparent text-sm font-bold rounded-2xl text-white bg-[#121417] hover:bg-[#C87D55] focus:outline-none transition-all shadow-md disabled:opacity-50"
              >
                @if (loading) {
                  <span class="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                  Registrando...
                } @else {
                  Completar Registro
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  loading = false;
  errorMessage = '';

  private authService = inject(AuthService);
  private router = inject(Router);

  onSubmit(): void {
    if (this.loading) return;
    if (!this.name.trim() || !this.email.trim() || this.password.length < 8 || this.password !== this.confirmPassword) {
      this.errorMessage = 'Completa los campos y usa una contraseña de al menos 8 caracteres.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.register(this.name.trim(), this.email.trim(), this.password).pipe(
      timeout(8000),
      finalize(() => this.loading = false),
    ).subscribe({
      next: () => {
        this.router.navigate(['/catalog']);
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse && error.status === 400
          ? 'Revisa los datos. El correo podría estar registrado.'
          : 'No se pudo conectar con el servicio. Inténtalo de nuevo.';
      },
    });
  }
}
