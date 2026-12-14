import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CartService } from '../../core/cart.service';
import { OrderService } from '../../core/order.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-6xl mx-auto space-y-8">
      <div class="flex items-end justify-between gap-4 border-b border-[#E7E1DC] pb-6">
        <div>
          <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-3">Último paso</p>
          <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1F23]">Datos de envío</h1>
          <p class="mt-2 text-sm text-[#6A6561]">Confirma a dónde llevamos tu pedido.</p>
        </div>
        <a routerLink="/cart" class="hidden sm:inline-flex text-sm font-medium text-[#5F5A56] hover:text-[#1C1F23] transition-colors">Volver al carrito</a>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-7">
          @if (errorMessage()) {
            <div class="mb-6 rounded-2xl border border-[#F0D8D4] bg-[#FDF7F6] p-4 text-sm text-[#A14A3A]">
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="checkoutForm" class="bg-white rounded-2xl border border-[#E7E1DC] p-6 sm:p-8">
            <div formGroupName="shipping" class="space-y-6">
              <div>
                <h2 class="text-lg font-semibold text-[#1C1F23]">Información de entrega</h2>
                <p class="mt-1 text-sm text-[#7A7571]">Usaremos estos datos para coordinar la entrega.</p>
              </div>

              <div>
                <label for="address" class="block text-sm font-medium text-[#3D3A37] mb-2">Dirección</label>
                <input
                  id="address"
                  type="text"
                  formControlName="address"
                  class="w-full px-4 py-3.5 border border-[#DCD5CF] rounded-xl text-[#1C1F23] bg-[#FCFAF8] placeholder-[#A8A29D] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors"
                  placeholder="Calle, número, departamento"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label for="city" class="block text-sm font-medium text-[#3D3A37] mb-2">Ciudad</label>
                  <input
                    id="city"
                    type="text"
                    formControlName="city"
                    class="w-full px-4 py-3.5 border border-[#DCD5CF] rounded-xl text-[#1C1F23] bg-[#FCFAF8] placeholder-[#A8A29D] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors"
                    placeholder="Lima"
                  />
                </div>
                <div>
                  <label for="phone" class="block text-sm font-medium text-[#3D3A37] mb-2">Teléfono</label>
                  <input
                    id="phone"
                    type="tel"
                    formControlName="phone"
                    class="w-full px-4 py-3.5 border border-[#DCD5CF] rounded-xl text-[#1C1F23] bg-[#FCFAF8] placeholder-[#A8A29D] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors"
                    placeholder="+51 999 888 777"
                  />
                </div>
              </div>

              <div class="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  (click)="createOrder()"
                  [disabled]="!checkoutForm.get('shipping')?.valid || loading()"
                  class="inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  @if (loading()) {
                    <span class="inline-block mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Creando pedido...
                  } @else {
                    Confirmar pedido
                  }
                </button>
                <a routerLink="/cart" class="sm:hidden inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-sm font-semibold text-[#4A4643] border border-[#DCD5CF]">
                  Volver al carrito
                </a>
              </div>
            </div>
          </form>
        </div>

        <div class="lg:col-span-5 bg-white rounded-2xl border border-[#E7E1DC] p-6 sm:p-7 sticky top-28">
          <h2 class="text-lg font-semibold text-[#1C1F23] mb-5">Resumen del pedido</h2>
          <div class="space-y-4 mb-6">
            @for (item of cartItems(); track item.product.id) {
              <div class="flex items-start justify-between gap-4 text-sm">
                <div class="min-w-0">
                  <p class="text-[#1C1F23] font-medium truncate">{{ item.product.name }}</p>
                  <p class="text-[#7A7571] mt-0.5">Cantidad: {{ item.quantity }}</p>
                </div>
                <span class="text-[#3D3A37] font-medium shrink-0">{{ item.product.price * item.quantity | currency }}</span>
              </div>
            }
          </div>
          <div class="border-t border-[#EFEAE6] pt-5 space-y-3 text-sm">
            <div class="flex justify-between text-[#5F5A56]">
              <span>Subtotal</span>
              <span>{{ subtotal() | currency }}</span>
            </div>
            <div class="flex justify-between text-[#5F5A56]">
              <span>Envío</span>
              <span class="text-[#6A7A5C] font-medium">{{ shippingCost === 0 ? 'Gratis' : (shippingCost | currency) }}</span>
            </div>
            <div class="flex justify-between items-baseline pt-3 border-t border-[#EFEAE6]">
              <span class="font-medium text-[#1C1F23]">Total</span>
              <span class="text-2xl font-bold text-[#1C1F23]">{{ total() | currency }}</span>
            </div>
          </div>
          <p class="mt-6 text-xs text-[#8A8581] leading-relaxed">Al confirmar, crearemos tu pedido y podrás pagarlo desde “Mis pedidos”.</p>
        </div>
      </div>
    </div>
  `,
})
export class CheckoutComponent implements OnInit {
  loading = signal(false);
  errorMessage = signal('');
  shippingCost = environment.shippingFee;

  cartItems: any;
  subtotal: any;
  total = signal(0);

  checkoutForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {
    this.cartItems = this.cartService.items;
    this.subtotal = this.cartService.totalPrice;

    this.checkoutForm = this.fb.group({
      shipping: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        phone: ['', [Validators.required, Validators.pattern('^\\+?[0-9]{10,15}$')]],
      }),
    });
  }

  ngOnInit(): void {
    if (this.cartItems().length === 0) {
      this.router.navigate(['/catalog']);
      return;
    }
    this.total.set(this.subtotal() + this.shippingCost);
  }

  async createOrder(): Promise<void> {
    if (!this.checkoutForm.get('shipping')?.valid) return;

    this.loading.set(true);
    this.errorMessage.set('');

    try {
      const shippingInfo = this.checkoutForm.get('shipping')?.value;
      await firstValueFrom(
        this.orderService.createOrder(this.cartItems(), this.total(), shippingInfo)
      );

      this.cartService.clearCart();
      this.loading.set(false);
      this.router.navigate(['/orders']);
    } catch (err: any) {
      this.errorMessage.set(err.message || 'Error al crear el pedido.');
      this.loading.set(false);
    }
  }
}
