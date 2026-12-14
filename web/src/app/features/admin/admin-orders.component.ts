import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/order.service';
import { Order, OrderStatus } from '../../core/models';
import { OrderDetailsDrawerComponent } from './order-details-drawer.component';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, OrderDetailsDrawerComponent],
  template: `
    <div class="flex min-h-[calc(100vh-10rem)] gap-6">
      <div class="flex-1 min-w-0 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-2">Ventas</p>
            <h2 class="text-2xl font-bold tracking-tight text-[#1C1F23]">Pedidos</h2>
            <p class="mt-1 text-sm text-[#6A6561]">Revisa y actualiza el estado de los pedidos.</p>
          </div>
          <div class="inline-flex items-center px-4 py-2 rounded-xl bg-white border border-[#E7E1DC] text-sm text-[#5F5A56]">
            <span class="font-semibold text-[#1C1F23] mr-1.5">{{ orders().length }}</span> pedidos
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-[#E7E1DC] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[720px]">
              <thead class="bg-[#FCFAF8] border-b border-[#E7E1DC]">
                <tr>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571]">Pedido</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571]">Fecha</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571]">Cliente</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571] text-center">Artículos</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571] text-right">Total</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571] text-center">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#EFEAE6]">
                @for (o of orders(); track o.id) {
                  <tr class="hover:bg-[#FAF8F6] transition-colors cursor-pointer" (click)="selectedOrder.set(o)">
                    <td class="px-6 py-4">
                      <span class="font-mono text-sm text-[#A06245]">#{{ o.id.substring(0, 8) }}</span>
                    </td>
                    <td class="px-6 py-4 text-[#5F5A56] text-sm">{{ o.date | date: 'mediumDate' }}</td>
                    <td class="px-6 py-4 text-[#5F5A56] text-sm max-w-[220px] truncate">{{ o.userId }}</td>
                    <td class="px-6 py-4 text-center text-[#5F5A56] text-sm">{{ o.items.length }}</td>
                    <td class="px-6 py-4 text-right font-medium text-[#1C1F23] text-sm">{{ o.total | currency }}</td>
                    <td class="px-6 py-4 text-center">
                      <span [class]="getStatusClass(o.status)" class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold">
                        {{ getStatusLabel(o.status) }}
                      </span>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="px-6 py-14 text-center text-sm text-[#7A7571]">No hay pedidos por ahora.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      @if (selectedOrder()) {
        <div class="w-[360px] shrink-0 border border-[#E7E1DC] bg-white rounded-2xl overflow-y-auto self-start sticky top-0">
          <app-order-details-drawer
            [order]="selectedOrder()"
            (close)="selectedOrder.set(null)"
            (statusChange)="updateStatus(selectedOrder()!.id, $event)"
          />
        </div>
      }
    </div>
  `,
})
export class AdminOrdersComponent {
  private orderService = inject(OrderService);
  orders = signal<Order[]>([]);
  selectedOrder = signal<Order | null>(null);

  constructor() {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe((os) => this.orders.set(os));
  }

  updateStatus(orderId: string, newStatus: OrderStatus) {
    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        this.orderService.getAllOrders().subscribe({
          next: orders => {
            this.orders.set(orders);
            const updatedOrder = orders.find(order => order.id === orderId);
            if (updatedOrder) this.selectedOrder.set(updatedOrder);
          },
          error: () => this.selectedOrder.set(null),
        });
      },
      error: () => {
        this.selectedOrder.set(null);
        window.alert('No se pudo actualizar el estado del pedido.');
      },
    });
  }

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return 'bg-[#FBF3E7] text-[#8A6532]';
      case 'PAID':
      case 'DELIVERED':
        return 'bg-[#EEF5EC] text-[#4F6A4A]';
      case 'CREATED':
        return 'bg-[#F3EFEB] text-[#5F5A56]';
      case 'SHIPPED':
        return 'bg-[#EEF3F8] text-[#4F647A]';
      case 'CANCELED':
      case 'CANCELLED':
        return 'bg-[#FBEFEE] text-[#A14A3A]';
      default:
        return 'bg-[#F3EFEB] text-[#5F5A56]';
    }
  }

  getStatusLabel(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'Pendiente';
      case 'PAID': return 'Pagado';
      case 'CREATED': return 'Creado';
      case 'SHIPPED': return 'Enviado';
      case 'DELIVERED': return 'Entregado';
      case 'CANCELED':
      case 'CANCELLED': return 'Cancelado';
      default: return status || 'Estado';
    }
  }
}
