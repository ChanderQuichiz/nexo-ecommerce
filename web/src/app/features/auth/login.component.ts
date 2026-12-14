import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-[90vh] grid grid-cols-1 lg:grid-cols-12 bg-[#FAFAFA]">
      <div class="hidden lg:flex lg:col-span-5 bg-[#F7F4F1] p-12 xl:p-16 flex-col justify-between relative overflow-hidden border-r border-[#E8E3DE]">
        <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#EDE5DD] opacity-70"></div>
        <div class="absolute bottom-24 -left-16 w-56 h-56 rounded-full bg-[#EFE8E2] opacity-80"></div>

        <div class="relative z-10">
          <a routerLink="/" class="inline-flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-[#121417] text-white flex items-center justify-center font-bold text-lg">
              N
            </div>
            <span class="text-xl font-bold tracking-tight text-[#121417]">NEXO Tech</span>
          </a>
        </div>

        <div class="relative z-10 my-auto py-10">
          <p class="text-[12px] font-semibold tracking-[0.2em] uppercase text-[#A06245] mb-5">Tu tienda de tecnología</p>
          <h1 class="text-4xl xl:text-[2.75rem] font-extrabold tracking-tight leading-[1.1] text-[#121417] max-w-md">
            Todo lo que te conecta, en un solo lugar.
          </h1>
          <p class="mt-5 text-[15px] text-[#5F5A56] leading-relaxed max-w-md">
            Compra dispositivos para tu día a día, sigue tus pedidos y recibe soporte cuando lo necesites.
          </p>

          <div class="mt-10 max-w-md">
            <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto" role="img" aria-label="Ilustración de dispositivos tecnológicos y una bolsa de compra">
              <ellipse cx="245" cy="210" rx="185" ry="125" fill="#EFE7E1"/>
              <ellipse cx="350" cy="120" rx="58" ry="58" fill="#F6EDEA"/>
              <rect x="118" y="128" width="210" height="132" rx="10" fill="#1C1F23"/>
              <rect x="126" y="136" width="194" height="110" rx="6" fill="#FBFAF8"/>
              <rect x="142" y="156" width="78" height="8" rx="4" fill="#E7E2DD"/>
              <rect x="142" y="172" width="116" height="6" rx="3" fill="#ECE7E3"/>
              <rect x="142" y="184" width="96" height="6" rx="3" fill="#ECE7E3"/>
              <rect x="142" y="206" width="54" height="28" rx="7" fill="#C87D55"/>
              <rect x="151" y="216" width="36" height="7" rx="3.5" fill="#FFFFFF" fill-opacity="0.92"/>
              <rect x="236" y="164" width="68" height="68" rx="10" fill="#F1ECE8"/>
              <circle cx="270" cy="192" r="18" fill="#E6DAD2"/>
              <path d="M261 201l7-9 5 6 4-4 8 9h-24z" fill="#C87D55" fill-opacity="0.75"/>
              <path d="M96 260h254l-12 18H108l-12-18z" fill="#D9D4CF"/>
              <rect x="198" y="260" width="58" height="5" rx="2.5" fill="#BDB7B1"/>
              <rect x="344" y="148" width="72" height="128" rx="13" fill="#121417"/>
              <rect x="349" y="160" width="62" height="98" rx="7" fill="#FBFAF8"/>
              <rect x="370" y="266" width="20" height="4" rx="2" fill="#5A5A5A"/>
              <rect x="356" y="172" width="28" height="5" rx="2.5" fill="#E7E2DD"/>
              <rect x="356" y="184" width="48" height="32" rx="6" fill="#F4ECE7"/>
              <circle cx="368" cy="200" r="7" fill="#C87D55" fill-opacity="0.2"/>
              <path d="M365 200l2.5 2.5 4.5-5.5" stroke="#C87D55" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="356" y="224" width="48" height="6" rx="3" fill="#ECE7E3"/>
              <rect x="356" y="236" width="34" height="6" rx="3" fill="#ECE7E3"/>
              <path d="M68 238c0-40 20-68 56-76" stroke="#1C1F23" stroke-width="8" stroke-linecap="round"/>
              <path d="M68 238v26" stroke="#1C1F23" stroke-width="8" stroke-linecap="round"/>
              <rect x="54" y="260" width="28" height="38" rx="10" fill="#1C1F23"/>
              <rect x="58" y="266" width="20" height="26" rx="7" fill="#C87D55"/>
              <path d="M318 286h84l-8 78h-68l-8-78z" fill="#F8F3EF" stroke="#D8D1CB" stroke-width="2"/>
              <path d="M342 304v-14c0-12 8-22 18-22s18 10 18 22v14" stroke="#C87D55" stroke-width="2.5" stroke-linecap="round"/>
              <rect x="340" y="316" width="18" height="18" rx="5" fill="#C87D55" fill-opacity="0.16"/>
              <path d="M346 325h6m-3-3v6" stroke="#C87D55" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M418 98l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10z" fill="#C87D55"/>
              <path d="M92 102l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" fill="#D8D1CB"/>
              <circle cx="442" cy="236" r="4" fill="#C87D55" fill-opacity="0.55"/>
            </svg>
          </div>
        </div>

        <div class="relative z-10 flex flex-wrap gap-x-6 gap-y-3 text-[12px] text-[#6A6561]">
          <span class="inline-flex items-center gap-2">
            <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V6a4 4 0 118 0v1m-9 4h10l-1 9H8L7 11z"/>
            </svg>
            Compra segura
          </span>
          <span class="inline-flex items-center gap-2">
            <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 7h11v8H3V7zm11 2h4l3 3v3h-7V9zM7.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm10 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
            </svg>
            Envío a domicilio
          </span>
          <span class="inline-flex items-center gap-2">
            <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>
            </svg>
            Soporte confiable
          </span>
        </div>
      </div>

      <div class="lg:col-span-7 flex items-center justify-center px-6 py-12 lg:px-16">
        <div class="max-w-md w-full space-y-8 bg-white p-10 sm:p-12 rounded-3xl shadow-xl border border-gray-200/60">
          <div class="space-y-3">
            <div class="lg:hidden w-12 h-12 rounded-2xl bg-[#121417] text-white flex items-center justify-center font-bold text-xl mx-auto shadow-md">
              N
            </div>
            <h2 class="text-3xl font-extrabold text-gray-900 tracking-tight text-center lg:text-left">Iniciar Sesión</h2>
            <p class="text-sm text-gray-500 font-light text-center lg:text-left">
              ¿Aún sin cuenta?
              <a routerLink="/register" class="font-semibold text-[#C87D55] hover:underline ml-1">
                Regístrate aquí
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
                <label for="password" class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Contraseña</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autocomplete="current-password"
                  required
                  [(ngModel)]="password"
                  class="appearance-none block w-full px-4 py-3.5 border border-gray-200 rounded-2xl placeholder-gray-400 text-gray-900 bg-[#FAFAFA] focus:outline-none focus:border-[#C87D55] focus:bg-white text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                [disabled]="loading"
                class="w-full flex items-center justify-center py-4 px-6 border border-transparent text-sm font-bold rounded-2xl text-white bg-[#121417] hover:bg-[#C87D55] focus:outline-none transition-all shadow-md disabled:opacity-50"
              >
                @if (loading) {
                  <span class="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                  Verificando...
                } @else {
                  Acceder a la Cuenta
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  errorMessage = '';

  private authService = inject(AuthService);
  private router = inject(Router);

  onSubmit(): void {
    if (this.loading) return;
    if (!this.email || !this.password) return;

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.email.trim(), this.password).pipe(
      timeout(8000),
      finalize(() => this.loading = false),
    ).subscribe({
      next: () => {
        if (this.authService.isAdmin()) {
          this.router.navigate(['/admin/products']);
        } else {
          this.router.navigate(['/catalog']);
        }
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse && error.status === 401
          ? 'Credenciales inválidas. Inténtalo de nuevo.'
          : 'No se pudo conectar con el servicio. Inténtalo de nuevo.';
      },
    });
  }
}
