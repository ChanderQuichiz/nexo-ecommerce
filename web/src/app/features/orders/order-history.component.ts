import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { loadStripe, Stripe, StripeElements, StripePaymentElement } from '@stripe/stripe-js';
import { OrderService } from '../../core/order.service';
import { Order } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-6xl mx-auto space-y-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E1DC] pb-6">
        <div>
          <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-3">Tu cuenta</p>
          <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1F23]">Mis pedidos</h1>
          <p class="mt-2 text-sm text-[#6A6561]">Revisa el estado de tus compras y completa pagos pendientes.</p>
        </div>
        <a routerLink="/catalog" class="inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">
          Seguir comprando
        </a>
      </div>

      @if (successMessage()) {
        <div class="rounded-2xl border border-[#DCE8D8] bg-[#F6FAF5] p-4 text-sm text-[#4F6A4A]">
          {{ successMessage() }}
        </div>
      }

      @if (errorMessage()) {
        <div class="rounded-2xl border border-[#F0D8D4] bg-[#FDF7F6] p-4 text-sm text-[#A14A3A]">
          {{ errorMessage() }}
        </div>
      }

      @if (orders().length > 0) {
        <div class="space-y-4">
          @for (order of orders(); track order.id) {
            <article class="bg-white rounded-2xl border border-[#E7E1DC] overflow-hidden">
              <div class="px-6 py-4 bg-[#FCFAF8] border-b border-[#EFEAE6] flex flex-wrap items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <div>
                    <p class="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A8581]">Pedido</p>
                    <p class="mt-0.5 font-mono text-sm text-[#1C1F23]">#{{ order.id.substring(0, 8) }}</p>
                  </div>
                  <div>
                    <p class="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A8581]">Fecha</p>
                    <p class="mt-0.5 text-sm text-[#4A4643]">{{ order.date | date: 'mediumDate' }}</p>
                  </div>
                </div>
                <span [class]="getStatusClass(order.status)" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold">
                  {{ getStatusLabel(order.status) }}
                </span>
              </div>

              <div class="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div class="md:col-span-7 space-y-4">
                  <div>
                    <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-1">Entrega</p>
                    <p class="text-sm text-[#3D3A37]">{{ order.shippingAddress?.address }}, {{ order.shippingAddress?.city }}</p>
                    <p class="text-sm text-[#7A7571] mt-0.5">{{ order.shippingAddress?.phone }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-2">Productos</p>
                    <div class="flex flex-wrap gap-2">
                      @for (item of order.items; track item.product.id) {
                        <span class="inline-flex items-center bg-[#F7F4F1] text-[#4A4643] text-xs px-2.5 py-1.5 rounded-lg">
                          {{ item.quantity }} × {{ item.product.name }}
                        </span>
                      }
                    </div>
                  </div>
                </div>

                <div class="md:col-span-5 md:border-l md:border-[#EFEAE6] md:pl-6 flex flex-col gap-4">
                  <div class="md:text-right">
                    <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581]">Total</p>
                    <p class="mt-1 text-2xl font-bold text-[#1C1F23]">{{ order.total | currency }}</p>
                  </div>
                  <div class="flex flex-wrap md:justify-end gap-2.5">
                    <button
                      (click)="viewDetails(order)"
                      class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-[#3D3A37] border border-[#DCD5CF] hover:border-[#B86F52] hover:text-[#1C1F23] transition-colors"
                    >
                      Ver detalles
                    </button>
                    @if (order.status === 'PENDING' || order.status === 'pending') {
                      <button
                        (click)="openPayment(order)"
                        class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors"
                      >
                        Pagar ahora
                      </button>
                    }
                  </div>
                </div>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="py-20 px-6 bg-white rounded-2xl border border-[#E7E1DC] text-center max-w-2xl mx-auto">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-[#F7F4F1] flex items-center justify-center text-[#A06245] mb-5">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold tracking-tight text-[#1C1F23]">Todavía no tienes pedidos</h2>
          <p class="mt-3 text-[#6A6561] max-w-sm mx-auto leading-relaxed">Cuando hagas una compra, podrás seguirla desde aquí.</p>
          <a routerLink="/catalog" class="mt-8 inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">
            Explorar el catálogo
          </a>
        </div>
      }

      @if (selectedOrder()) {
        <div class="fixed inset-0 bg-[#1C1F23]/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50" (click)="closeDetails()">
          <div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-[#E7E1DC] shadow-xl max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
            <div class="flex items-start justify-between gap-4 mb-6">
              <div>
                <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-2">Detalle del pedido</p>
                <h2 class="text-2xl font-bold tracking-tight text-[#1C1F23]">Pedido #{{ selectedOrder()?.id?.substring(0, 8) }}</h2>
              </div>
              <button (click)="closeDetails()" class="p-2 text-[#7A7571] hover:text-[#1C1F23] hover:bg-[#F7F4F1] rounded-lg transition-colors" aria-label="Cerrar">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-[#FCFAF8] border border-[#EFEAE6] text-sm">
              <div><p class="text-[#8A8581] mb-1">Estado</p><span [class]="getStatusClass(selectedOrder()?.status || '')" class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold">{{ getStatusLabel(selectedOrder()?.status || '') }}</span></div>
              <div><p class="text-[#8A8581] mb-1">Fecha</p><p class="text-[#1C1F23] font-medium">{{ selectedOrder()?.date | date: 'medium' }}</p></div>
              <div><p class="text-[#8A8581] mb-1">Dirección</p><p class="text-[#1C1F23] font-medium">{{ selectedOrder()?.shippingAddress?.address }}</p></div>
              <div><p class="text-[#8A8581] mb-1">Ciudad / Teléfono</p><p class="text-[#1C1F23] font-medium">{{ selectedOrder()?.shippingAddress?.city }} · {{ selectedOrder()?.shippingAddress?.phone }}</p></div>
            </div>

            <div class="mt-6">
              <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-3">Productos</p>
              <div class="space-y-3">
                @for (item of selectedOrder()?.items; track item.product.id) {
                  <div class="flex items-center gap-4 p-3 rounded-xl border border-[#EFEAE6]">
                    <img [src]="item.product.imageUrl" [alt]="item.product.name" class="w-14 h-14 object-cover rounded-lg bg-[#F3EFEB]" />
                    <div class="flex-grow min-w-0">
                      <p class="font-medium text-sm text-[#1C1F23] truncate">{{ item.product.name }}</p>
                      <p class="text-xs text-[#7A7571] mt-0.5">{{ item.quantity }} × {{ item.product.price | currency }}</p>
                    </div>
                    <span class="font-semibold text-sm text-[#1C1F23]">{{ item.product.price * item.quantity | currency }}</span>
                  </div>
                }
              </div>
            </div>

            <div class="mt-6 pt-5 border-t border-[#EFEAE6] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581]">Total</p>
                <p class="text-2xl font-bold text-[#1C1F23] mt-1">{{ selectedOrder()?.total | currency }}</p>
              </div>
              <div class="flex gap-3">
                @if (selectedOrder()?.status === 'PENDING' || selectedOrder()?.status === 'pending') {
                  <button (click)="openPayment(selectedOrder()!); closeDetails()" class="inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">
                    Pagar ahora
                  </button>
                }
                <button (click)="closeDetails()" class="inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-semibold text-[#3D3A37] border border-[#DCD5CF] hover:border-[#B86F52] transition-colors">
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class OrderHistoryComponent implements OnInit {
  orders = signal<Order[]>([]);
  selectedOrder = signal<Order | null>(null);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('payment') === 'success') {
      this.successMessage.set('Pago realizado con éxito. Tu pedido ya fue confirmado.');
    }
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getUserOrders().subscribe((orders) => {
      this.orders.set(orders);
    });
  }

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PAID':
      case 'PAGADO':
        return 'bg-[#EEF5EC] text-[#4F6A4A]';
      case 'PENDING':
        return 'bg-[#FBF3E7] text-[#8A6532]';
      case 'CANCELLED':
      case 'CANCELED':
      case 'CANCELADO':
        return 'bg-[#FBEFEE] text-[#A14A3A]';
      case 'SHIPPED':
      case 'ENVIADO':
        return 'bg-[#EEF3F8] text-[#4F647A]';
      case 'DELIVERED':
      case 'ENTREGADO':
        return 'bg-[#EEF5EC] text-[#4F6A4A]';
      default:
        return 'bg-[#F3EFEB] text-[#5F5A56]';
    }
  }

  getStatusLabel(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PAID':
      case 'PAGADO':
        return 'Pagado';
      case 'PENDING':
        return 'Pendiente de pago';
      case 'CANCELLED':
      case 'CANCELED':
      case 'CANCELADO':
        return 'Cancelado';
      case 'SHIPPED':
        return 'Enviado';
      case 'DELIVERED':
        return 'Entregado';
      case 'CREATED':
        return 'Creado';
      default:
        return status || 'Estado';
    }
  }

  viewDetails(order: Order): void {
    this.selectedOrder.set(order);
  }

  closeDetails(): void {
    this.selectedOrder.set(null);
  }

  openPayment(order: Order): void {
    void this.router.navigate(['/payment', order.id]);
  }
}
