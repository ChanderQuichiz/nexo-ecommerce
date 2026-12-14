import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';

@Component({
  selector: 'app-store-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  template: `
    <div class="min-h-screen bg-[#FAF8F6] text-[#1C1F23]">
      <nav class="sticky top-0 z-40 bg-[#FAF8F6]/92 backdrop-blur border-b border-[#E7E1DC]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-[72px]">
            <div class="flex items-center gap-10">
              <a routerLink="/" class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-[#1C1F23] text-white flex items-center justify-center font-bold text-base">N</div>
                <span class="text-lg font-bold tracking-tight text-[#1C1F23]">NEXO Tech</span>
              </a>
              <div class="hidden sm:flex items-center gap-7">
                <a routerLink="/catalog" class="text-sm text-[#5F5A56] hover:text-[#1C1F23] transition-colors">Catálogo</a>
                @if (currentUser()) {
                  <a routerLink="/orders" class="text-sm text-[#5F5A56] hover:text-[#1C1F23] transition-colors">Mis pedidos</a>
                }
              </div>
            </div>

            <div class="flex items-center gap-2">
              <a routerLink="/cart" class="relative p-2.5 text-[#5F5A56] hover:text-[#1C1F23] transition-colors rounded-xl hover:bg-[#F1ECE8]" aria-label="Ver carrito">
                <svg class="h-[22px] w-[22px]" fill="none" viewBox="0 0 24 24" stroke-width="1.6" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
                @if (cartItemCount() > 0) {
                  <span class="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B86F52] text-white text-[10px] font-bold flex items-center justify-center">
                    {{ cartItemCount() }}
                  </span>
                }
              </a>

              <div class="hidden sm:block w-px h-6 bg-[#E7E1DC] mx-2"></div>

              @if (currentUser(); as user) {
                <div class="relative">
                  <button (click)="toggleDropdown()" class="flex items-center gap-2.5 pl-1 pr-2 py-1.5 rounded-xl hover:bg-[#F1ECE8] transition-colors">
                    <div class="w-8 h-8 rounded-full bg-[#F3EAE6] text-[#A06245] flex items-center justify-center text-sm font-semibold">
                      {{ user.name.charAt(0) }}
                    </div>
                    <span class="hidden md:inline text-sm font-medium text-[#3D3A37] max-w-[140px] truncate">{{ user.name }}</span>
                    <svg class="h-4 w-4 text-[#8A8581]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  @if (isProfileOpen()) {
                    <div class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg shadow-black/[0.04] border border-[#E7E1DC] py-2 z-50">
                      <div class="px-4 py-3 border-b border-[#F0EBE7] mb-1">
                        <p class="text-sm font-medium text-[#1C1F23] truncate">{{ user.name }}</p>
                        <p class="text-xs text-[#7A7571] truncate mt-0.5">{{ user.email }}</p>
                      </div>
                      <a routerLink="/orders" (click)="closeDropdown()" class="flex items-center gap-3 px-4 py-2.5 text-sm text-[#4A4643] hover:bg-[#FAF8F6] transition-colors">
                        <svg class="h-4 w-4 text-[#8A8581]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        Mis pedidos
                      </a>
                      <button (click)="logout()" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#A14A3A] hover:bg-[#FDF7F5] transition-colors">
                        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Cerrar sesión
                      </button>
                    </div>
                    <div (click)="closeDropdown()" class="fixed inset-0 z-40"></div>
                  }
                </div>
              } @else {
                <div class="flex items-center gap-2 sm:gap-3">
                  <a routerLink="/login" class="px-3 py-2 text-sm font-medium text-[#4A4643] hover:text-[#1C1F23] transition-colors">Iniciar sesión</a>
                  <a routerLink="/register" class="inline-flex items-center px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">
                    Crear cuenta
                  </a>
                </div>
              }
            </div>
          </div>
        </div>
      </nav>

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <router-outlet />
      </main>

      <footer class="border-t border-[#E7E1DC] mt-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#7A7571]">
          <p>© 2026 NEXO Tech. Tecnología para tu día a día.</p>
          <div class="flex items-center gap-6">
            <a routerLink="/catalog" class="hover:text-[#1C1F23] transition-colors">Catálogo</a>
            <a routerLink="/cart" class="hover:text-[#1C1F23] transition-colors">Carrito</a>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class StoreLayoutComponent {
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;
  cartItemCount = this.cartService.totalItems;
  isProfileOpen = signal(false);

  toggleDropdown() {
    this.isProfileOpen.update((v) => !v);
  }

  closeDropdown() {
    this.isProfileOpen.set(false);
  }

  logout() {
    this.closeDropdown();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
