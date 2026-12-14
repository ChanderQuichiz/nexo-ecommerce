import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../core/product.service';
import { CartService } from '../../core/cart.service';
import { Product } from '../../core/models';
import { Observable, switchMap } from 'rxjs';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-8">
      @if (product$ | async; as product) {
        <nav class="flex items-center gap-2 text-sm text-[#7A7571]">
          <a routerLink="/catalog" class="hover:text-[#1C1F23] transition-colors">Catálogo</a>
          <span aria-hidden="true" class="text-[#CFC8C2]">/</span>
          <span class="text-[#4A4643]">{{ product.name }}</span>
        </nav>

        <div class="bg-white rounded-3xl border border-[#E7E1DC] overflow-hidden">
          <div class="grid grid-cols-1 lg:grid-cols-2">
            <div class="bg-[#F3EFEB] min-h-[360px] lg:min-h-[560px]">
              <img
                [src]="product.imageUrl"
                [alt]="product.name"
                class="w-full h-full object-cover"
              />
            </div>

            <div class="p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
              <p class="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#A06245] mb-4">
                {{ product.category }}
              </p>
              <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1F23] leading-[1.1]">
                {{ product.name }}
              </h1>
              <p class="mt-5 text-[16px] text-[#5F5A56] leading-relaxed max-w-xl">
                {{ product.description }}
              </p>

              <div class="mt-8 flex flex-wrap items-center gap-4">
                <span class="text-3xl font-bold text-[#1C1F23]">{{ product.price | currency }}</span>
                @if (product.stock > 0) {
                  <span class="inline-flex items-center gap-2 text-sm text-[#5F6A5A]">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#7A8A6A]"></span>
                    {{ product.stock }} en stock
                  </span>
                } @else {
                  <span class="inline-flex items-center gap-2 text-sm text-[#A14A3A]">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#C96B5A]"></span>
                    Agotado por ahora
                  </span>
                }
              </div>

              <div class="mt-10 flex flex-col sm:flex-row gap-3">
                <button
                  (click)="addToCart(product)"
                  [disabled]="product.stock === 0"
                  class="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors disabled:bg-[#E7E1DC] disabled:text-[#8A8581] disabled:cursor-not-allowed"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
                  </svg>
                  Añadir al carrito
                </button>
                <a
                  routerLink="/catalog"
                  class="inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-sm font-semibold text-[#4A4643] border border-[#DCD5CF] hover:border-[#B86F52] hover:text-[#1C1F23] transition-colors"
                >
                  Seguir comprando
                </a>
              </div>

              <div class="mt-10 pt-6 border-t border-[#EFEAE6] flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#6A6561]">
                <span class="inline-flex items-center gap-2">
                  <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 7h11v8H3V7zm11 2h4l3 3v3h-7V9zM7.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm10 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/></svg>
                  Envío a domicilio
                </span>
                <span class="inline-flex items-center gap-2">
                  <svg class="w-4 h-4 text-[#A06245]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/></svg>
                  Compra protegida
                </span>
              </div>
            </div>
          </div>
        </div>
      } @else {
        <div class="flex flex-col items-center justify-center py-24 gap-4">
          <div class="h-10 w-10 rounded-full border-2 border-[#E7E1DC] border-t-[#B86F52] animate-spin"></div>
          <p class="text-sm text-[#7A7571]">Cargando producto</p>
        </div>
      }
    </div>
  `,
})
export class ProductDetailComponent implements OnInit {
  product$!: Observable<Product | undefined>;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
  ) {}

  ngOnInit(): void {
    this.product$ = this.route.paramMap.pipe(
      switchMap((params) => {
        const id = params.get('id');
        if (!id) {
          throw new Error('Product ID is required');
        }
        return this.productService.getProductById(id);
      }),
    );
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
  }
}
