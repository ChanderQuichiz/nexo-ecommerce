import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/product.service';
import { CartService } from '../../core/cart.service';
import { Product } from '../../core/models';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-10">
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 border-b border-[#E7E1DC]">
        <div class="lg:col-span-7">
          <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-4">NEXO Tech</p>
          <h1 class="text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1F23] leading-[1.08] max-w-2xl">
            Tecnología que encaja en tu vida diaria.
          </h1>
          <p class="mt-5 text-[16px] text-[#5F5A56] leading-relaxed max-w-xl">
            Equipos y accesorios seleccionados para trabajar, crear y conectar desde casa.
          </p>
        </div>
        <div class="lg:col-span-5 lg:justify-self-end">
          <div class="flex flex-wrap gap-3 text-sm text-[#5F5A56]">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E7E1DC]">
              <span class="w-1.5 h-1.5 rounded-full bg-[#B86F52]"></span>
              Envío a domicilio
            </span>
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E7E1DC]">
              <span class="w-1.5 h-1.5 rounded-full bg-[#B86F52]"></span>
              Compra segura
            </span>
          </div>
        </div>
      </section>

      @if (products$ | async; as products) {
        @if (products.length > 0) {
          <div class="flex items-end justify-between gap-4">
            <div>
              <h2 class="text-2xl font-bold tracking-tight text-[#1C1F23]">Nuestros productos</h2>
              <p class="mt-1 text-sm text-[#7A7571]">{{ products.length }} productos disponibles</p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            @for (product of products; track product.id) {
              <article class="group bg-white rounded-2xl border border-[#E7E1DC] overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-lg hover:shadow-black/[0.03]">
                <a [routerLink]="['/product', product.id]" class="block aspect-[4/3] overflow-hidden bg-[#F3EFEB]">
                  <img
                    [src]="product.imageUrl"
                    [alt]="product.name"
                    loading="lazy"
                    class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </a>
                <div class="p-5 flex flex-col flex-grow">
                  <p class="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-2">{{ product.category }}</p>
                  <a [routerLink]="['/product', product.id]" class="block">
                    <h3 class="text-[17px] font-semibold text-[#1C1F23] leading-snug group-hover:text-[#A06245] transition-colors">
                      {{ product.name }}
                    </h3>
                  </a>
                  <p class="mt-2 text-sm text-[#6A6561] leading-relaxed line-clamp-2 flex-grow">{{ product.description }}</p>

                  <div class="mt-5 pt-4 border-t border-[#F0EBE7] flex items-center justify-between gap-4">
                    <div>
                      <span class="text-lg font-bold text-[#1C1F23]">{{ product.price | currency }}</span>
                      @if (product.stock === 0) {
                        <p class="text-xs text-[#B05A4A] mt-1">Agotado</p>
                      } @else {
                        <p class="text-xs text-[#7A7571] mt-1">{{ product.stock }} disponibles</p>
                      }
                    </div>
                    <button
                      (click)="addToCart(product)"
                      [disabled]="product.stock === 0"
                      class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                      [class.bg-[#1C1F23]]="product.stock > 0"
                      [class.text-white]="product.stock > 0"
                      [class.hover:bg-[#B86F52]]="product.stock > 0"
                      [class.bg-[#F3EFEB]]="product.stock === 0"
                      [class.text-[#8A8581]]="product.stock === 0"
                    >
                      {{ product.stock === 0 ? 'Sin stock' : 'Agregar' }}
                    </button>
                  </div>
                </div>
              </article>
            }
          </div>
        } @else {
          <div class="py-20 px-6 bg-white rounded-2xl border border-[#E7E1DC] text-center">
            <div class="w-14 h-14 mx-auto rounded-2xl bg-[#F7F4F1] flex items-center justify-center text-[#A06245] mb-5">
              <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8 4-8-4m16 0l-8-4-8 4m16 0v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h2 class="text-xl font-semibold text-[#1C1F23]">Aún no hay productos</h2>
            <p class="mt-2 text-[#6A6561] max-w-sm mx-auto">Estamos preparando el catálogo. Vuelve pronto para ver las novedades.</p>
          </div>
        }
      } @else {
        <div class="flex flex-col items-center justify-center py-24 gap-4">
          <div class="h-10 w-10 rounded-full border-2 border-[#E7E1DC] border-t-[#B86F52] animate-spin"></div>
          <p class="text-sm text-[#7A7571]">Cargando productos</p>
        </div>
      }
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  products$!: Observable<Product[]>;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
  ) {}

  ngOnInit(): void {
    this.products$ = this.productService.getAvailableProducts();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
  }
}
