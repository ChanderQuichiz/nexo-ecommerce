import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="fixed inset-0 flex bg-[#F7F4F1] text-[#1C1F23] z-50">
      <aside class="w-64 bg-[#1C1F23] text-[#D8D2CC] flex flex-col border-r border-[#2A2E33]">
        <div class="px-6 py-6 border-b border-[#2F343A]">
          <a routerLink="/admin/products" class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-[#F3EAE6] text-[#1C1F23] flex items-center justify-center font-bold text-base">N</div>
            <div>
              <p class="text-white font-bold tracking-tight leading-none">NEXO Tech</p>
              <p class="text-[11px] text-[#9A958F] mt-1">Administración</p>
            </div>
          </a>
        </div>

        <nav class="flex-1 px-3 py-5 space-y-1">
          <a
            routerLink="/admin/products"
            routerLinkActive="bg-[#2A2E33] text-white"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-[#2A2E33] hover:text-white transition-colors"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span>Productos</span>
          </a>
          <a
            routerLink="/admin/orders"
            routerLinkActive="bg-[#2A2E33] text-white"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-[#2A2E33] hover:text-white transition-colors"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <span>Pedidos</span>
          </a>
        </nav>

        <div class="p-5 border-t border-[#2F343A]">
          <a routerLink="/catalog" class="flex items-center gap-2 text-sm text-[#9A958F] hover:text-white transition-colors">
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Ver tienda
          </a>
        </div>
      </aside>

      <main class="flex-1 flex flex-col overflow-hidden min-w-0">
        <header class="h-[72px] bg-[#FAF8F6]/95 backdrop-blur border-b border-[#E7E1DC] flex items-center justify-between px-8 relative z-30">
          <div>
            <h2 class="text-lg font-semibold text-[#1C1F23] tracking-tight">Panel de administración</h2>
            <p class="text-xs text-[#7A7571] mt-0.5">Gestiona productos y pedidos</p>
          </div>

          <div class="relative">
            <button (click)="toggleDropdown()" class="flex items-center gap-3 pl-2 pr-3 py-2 rounded-xl hover:bg-[#F1ECE8] transition-colors">
              <div class="w-9 h-9 rounded-full bg-[#F3EAE6] text-[#A06245] flex items-center justify-center text-sm font-semibold">
                {{ currentUser()?.name?.charAt(0) }}
              </div>
              <div class="text-left hidden sm:block">
                <p class="text-sm font-medium text-[#1C1F23] leading-none">{{ currentUser()?.name }}</p>
                <p class="text-[11px] text-[#7A7571] mt-1">Administrador</p>
              </div>
              <svg class="h-4 w-4 text-[#8A8581]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            @if (isProfileOpen()) {
              <div class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg shadow-black/[0.04] border border-[#E7E1DC] py-2 z-50">
                <div class="px-4 py-3 border-b border-[#F0EBE7] mb-1">
                  <p class="text-sm font-medium text-[#1C1F23] truncate">{{ currentUser()?.name }}</p>
                  <p class="text-xs text-[#7A7571] truncate mt-0.5">{{ currentUser()?.email }}</p>
                </div>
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
        </header>

        <section class="flex-1 overflow-y-auto p-8 bg-[#F7F4F1]">
          <div class="max-w-7xl mx-auto">
            <router-outlet></router-outlet>
          </div>
        </section>
      </main>
    </div>
  `,
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  currentUser = this.authService.currentUser;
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
