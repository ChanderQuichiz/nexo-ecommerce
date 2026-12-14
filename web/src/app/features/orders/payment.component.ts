import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { loadStripe, Stripe, StripeElements, StripePaymentElement } from '@stripe/stripe-js';
import { OrderService } from '../../core/order.service';
import { Order } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-6xl mx-auto px-4 py-2 sm:py-4">
      <a routerLink="/orders" class="inline-flex items-center gap-2 text-sm font-medium text-[#5F5A56] hover:text-[#1C1F23] transition-colors mb-8">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver a mis pedidos
      </a>

      @if (errorMessage()) {
        <div class="mb-6 rounded-2xl border border-[#F0D8D4] bg-[#FDF7F6] p-4 text-sm text-[#A14A3A]">
          {{ errorMessage() }}
        </div>
      }

      @if (order(); as currentOrder) {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section class="lg:col-span-5 bg-white rounded-2xl border border-[#E7E1DC] p-6 sm:p-8 lg:sticky lg:top-28">
            <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-3">Pago seguro</p>
            <h1 class="text-3xl font-bold tracking-tight text-[#1C1F23]">Finaliza tu compra</h1>
            <p class="mt-3 text-sm text-[#6A6561] leading-relaxed">Tu pago se procesa de forma segura con Stripe. Nosotros no guardamos los datos de tu tarjeta.</p>

            <div class="mt-8 pt-6 border-t border-[#EFEAE6]">
              <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-2">Pedido</p>
              <p class="font-mono text-sm text-[#3D3A37] break-all">{{ currentOrder.id }}</p>

              <div class="mt-6 space-y-3">
                @for (item of currentOrder.items; track item.product.id) {
                  <div class="flex justify-between gap-4 text-sm">
                    <span class="text-[#5F5A56]">{{ item.quantity }} × {{ item.product.name }}</span>
                    <span class="font-medium text-[#1C1F23]">{{ item.product.price * item.quantity | currency }}</span>
                  </div>
                }
              </div>
            </div>

            <div class="mt-6 pt-5 border-t border-[#EFEAE6] flex items-baseline justify-between gap-4">
              <span class="text-sm font-medium text-[#3D3A37]">Total</span>
              <span class="text-3xl font-bold text-[#1C1F23]">{{ currentOrder.total | currency }}</span>
            </div>
          </section>

          <section class="lg:col-span-7 bg-white rounded-2xl border border-[#E7E1DC] p-6 sm:p-8">
            <div class="mb-6">
              <h2 class="text-xl font-semibold text-[#1C1F23]">Método de pago</h2>
              <p class="mt-1 text-sm text-[#7A7571]">Completa los datos para confirmar tu pago.</p>
            </div>

            <div id="stripe-payment-element" class="min-h-24"></div>

            <button
              type="button"
              (click)="confirmPayment()"
              [disabled]="processing() || !paymentElementReady()"
              class="mt-8 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              @if (processing()) {
                <span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                Confirmando pago...
              } @else {
                Pagar {{ currentOrder.total | currency }}
              }
            </button>

            <p class="mt-4 text-center text-xs text-[#8A8581] leading-relaxed">
              Conexión cifrada. Los datos de tu tarjeta los gestiona Stripe.
            </p>
          </section>
        </div>
      } @else if (!errorMessage()) {
        <div class="flex flex-col items-center justify-center py-24 gap-4">
          <div class="h-10 w-10 rounded-full border-2 border-[#E7E1DC] border-t-[#B86F52] animate-spin"></div>
          <p class="text-sm text-[#7A7571]">Cargando pago</p>
        </div>
      }
    </div>
  `,
})
export class PaymentComponent implements OnInit {
  order = signal<Order | null>(null);
  processing = signal(false);
  paymentElementReady = signal(false);
  errorMessage = signal('');

  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private paymentElement: StripePaymentElement | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('orderId');
    if (!orderId) {
      this.errorMessage.set('No se encontró el pedido que deseas pagar.');
      return;
    }

    this.orderService.getOrderById(orderId).subscribe({
      next: (order) => {
        if (order.status !== 'PENDING' && order.status !== 'pending') {
          this.errorMessage.set('Este pedido ya no está pendiente de pago.');
          return;
        }
        this.order.set(order);
        void this.initializePaymentElement();
      },
      error: () => this.errorMessage.set('No se pudo cargar el pedido.'),
    });
  }

  async confirmPayment(): Promise<void> {
    if (!this.stripe || !this.elements) return;
    this.processing.set(true);
    this.errorMessage.set('');

    try {
      const result = await this.stripe.confirmPayment({
        elements: this.elements,
        redirect: 'if_required',
      });
      if (result.error) {
        this.errorMessage.set(result.error.message ?? 'No se pudo procesar el pago.');
        this.processing.set(false);
        return;
      }
      this.errorMessage.set('Pago confirmado. Verificando el estado del pedido...');

      if (result.paymentIntent?.id) {
        try {
          await firstValueFrom(this.orderService.notifyPaymentWebhook(result.paymentIntent.id));
        } catch {
        }
      }

      this.processing.set(false);
      this.waitForPaidOrder();
    } catch {
      this.errorMessage.set('Error al procesar el pago con Stripe.');
      this.processing.set(false);
    }
  }

  private waitForPaidOrder(): void {
    const orderId = this.order()?.id;
    if (!orderId) return;

    let attempts = 0;
    const checkStatus = () => {
      this.orderService.getOrderById(orderId).subscribe({
        next: (order) => {
          this.order.set(order);
          if (order.status === 'PAID') {
            void this.router.navigate(['/orders'], {
              queryParams: { payment: 'success' },
            });
            return;
          }
          if (attempts++ < 10) {
            setTimeout(checkStatus, 1000);
            return;
          }
          this.errorMessage.set(
            'El pago fue confirmado, pero la orden todavía está esperando el webhook de Stripe.'
          );
        },
        error: () => {
          if (attempts++ < 10) {
            setTimeout(checkStatus, 1000);
            return;
          }
          this.errorMessage.set('El pago fue confirmado, pero no se pudo actualizar la orden.');
        },
      });
    };

    checkStatus();
  }

  private async initializePaymentElement(): Promise<void> {
    try {
      this.stripe = await loadStripe(environment.stripePublicKey);
      const order = this.order();
      if (!this.stripe || !order) throw new Error('Stripe no está disponible');
      const intentRes = await firstValueFrom(this.orderService.createIntentPayment(order.id));
      if (!intentRes.clientSecret) throw new Error('No se recibió el client secret de Stripe');
      this.elements = this.stripe.elements({ clientSecret: intentRes.clientSecret });
      this.paymentElement = this.elements.create('payment');
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      this.paymentElement.mount('#stripe-payment-element');
      this.paymentElementReady.set(true);
    } catch {
      this.errorMessage.set('No se pudo inicializar el pago con Stripe.');
    }
  }
}
