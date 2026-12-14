import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-6xl mx-auto space-y-8">
      <div class="flex items-end justify-between gap-4 border-b border-[#E7E1DC] pb-6">
        <div>
          <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-3">Tu selección</p>
          <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1F23]">Carrito</h1>
        </div>
        @if (cartService.items().length > 0) {
          <p class="text-sm text-[#7A7571]">{{ cartService.totalItems() }} {{ cartService.totalItems() === 1 ? 'producto' : 'productos' }}</p>
        }
      </div>

      @if (cartService.items().length > 0) {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-8 bg-white rounded-2xl border border-[#E7E1DC] overflow-hidden">
            <ul class="divide-y divide-[#EFEAE6]">
              @for (item of cartService.items(); track item.product.id) {
                <li class="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                  <a [routerLink]="['/product', item.product.id]" class="shrink-0">
                    <img [src]="item.product.imageUrl" [alt]="item.product.name" class="w-full sm:w-28 h-40 sm:h-28 object-cover rounded-xl bg-[#F3EFEB]" />
                  </a>

                  <div class="flex-grow min-w-0">
                    <div class="flex items-start justify-between gap-4">
                      <div>
                        <p class="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-1">{{ item.product.category }}</p>
                        <a [routerLink]="['/product', item.product.id]" class="text-lg font-semibold text-[#1C1F23] hover:text-[#A06245] transition-colors">
                          {{ item.product.name }}
                        </a>
                        <p class="mt-1 text-sm text-[#6A6561]">{{ item.product.price | currency }}</p>
                      </div>
                      <button (click)="removeItem(item.product.id)" class="p-2 text-[#8A8581] hover:text-[#A14A3A] hover:bg-[#FDF7F5] rounded-lg transition-colors" aria-label="Quitar producto">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6 7h12m-9 4v6m6-6v6M9 7l1-2h4l1 2M7 7l1 12h8l1-12" />
                        </svg>
                      </button>
                    </div>

                    <div class="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <div class="inline-flex items-center border border-[#E2DBD5] rounded-xl overflow-hidden bg-[#FCFAF8]">
                        <button (click)="updateQuantity(item.product.id, item.quantity - 1)" class="px-3 py-2 text-[#5F5A56] hover:bg-[#F3EFEB] transition-colors" aria-label="Disminuir cantidad">−</button>
                        <span class="px-4 py-2 text-sm font-medium text-[#1C1F23] min-w-[3rem] text-center border-x border-[#E2DBD5]">{{ item.quantity }}</span>
                        <button (click)="updateQuantity(item.product.id, item.quantity + 1)" [disabled]="item.quantity >= item.product.stock" class="px-3 py-2 text-[#5F5A56] hover:bg-[#F3EFEB] transition-colors disabled:opacity-40 disabled:cursor-not-allowed" aria-label="Aumentar cantidad">+</button>
                      </div>
                      <p class="text-base font-semibold text-[#1C1F23]">{{ item.product.price * item.quantity | currency }}</p>
                    </div>
                  </div>
                </li>
              }
            </ul>
            <div class="px-6 py-4 bg-[#FCFAF8] border-t border-[#EFEAE6] flex flex-wrap items-center justify-between gap-4">
              <a routerLink="/catalog" class="inline-flex items-center gap-2 text-sm font-medium text-[#5F5A56] hover:text-[#1C1F23] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Seguir comprando
              </a>
              <button (click)="clearCart()" class="text-sm text-[#8A8581] hover:text-[#A14A3A] transition-colors">Vaciar carrito</button>
            </div>
          </div>

          <div class="lg:col-span-4 bg-white rounded-2xl border border-[#E7E1DC] p-6 sm:p-7 sticky top-28">
            <h2 class="text-lg font-semibold text-[#1C1F23] mb-6">Resumen del pedido</h2>
            <div class="space-y-3 text-sm">
              <div class="flex justify-between text-[#5F5A56]">
                <span>Productos ({{ cartService.totalItems() }})</span>
                <span>{{ cartService.totalPrice() | currency }}</span>
              </div>
              <div class="flex justify-between text-[#5F5A56]">
                <span>Envío</span>
                <span class="text-[#6A7A5C] font-medium">Gratis</span>
              </div>
            </div>
            <div class="border-t border-[#EFEAE6] mt-5 pt-5 flex justify-between items-baseline gap-4">
              <span class="text-sm font-medium text-[#1C1F23]">Total</span>
              <span class="text-2xl font-bold text-[#1C1F23]">{{ cartService.totalPrice() | currency }}</span>
            </div>
            <a routerLink="/checkout" class="mt-7 flex w-full items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">
              Continuar con el envío
            </a>
            <p class="mt-4 text-xs text-[#8A8581] leading-relaxed text-center">Impuestos incluidos. Pago seguro al finalizar.</p>
          </div>
        </div>
      } @else {
        <div class="py-20 px-6 bg-white rounded-2xl border border-[#E7E1DC] text-center max-w-2xl mx-auto">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-[#F7F4F1] flex items-center justify-center text-[#A06245] mb-5">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold tracking-tight text-[#1C1F23]">Tu carrito está vacío</h2>
          <p class="mt-3 text-[#6A6561] max-w-sm mx-auto leading-relaxed">Cuando agregues un producto, lo verás aquí listo para comprar.</p>
          <a routerLink="/catalog" class="mt-8 inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">
            Explorar el catálogo
          </a>
        </div>
      }
    </div>
  `,
})
export class CartComponent {
  constructor(public cartService: CartService) {}

  updateQuantity(productId: string, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: string): void {
    this.cartService.removeFromCart(productId);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }
}
