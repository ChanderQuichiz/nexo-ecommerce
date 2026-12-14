import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Order, OrderStatus } from '../../core/models';

@Component({
  selector: 'app-order-details-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (order) {
      <div class="p-6 h-full flex flex-col">
        <div class="flex justify-between items-start gap-4 mb-6 pb-5 border-b border-[#EFEAE6]">
          <div>
            <p class="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#A06245] mb-2">Pedido</p>
            <h3 class="text-lg font-bold tracking-tight text-[#1C1F23]">Pedido #{{ order.id.substring(0, 8) }}</h3>
          </div>
          <button (click)="close.emit()" class="p-2 text-[#7A7571] hover:text-[#1C1F23] hover:bg-[#F7F4F1] rounded-lg transition-colors" aria-label="Cerrar">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="space-y-6 flex-1">
          <div class="bg-[#FCFAF8] p-4 rounded-2xl border border-[#EFEAE6]">
            <label class="block text-sm font-medium text-[#3D3A37] mb-2">Estado del pedido</label>
            <select
              [(ngModel)]="bufferedStatus"
              class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-white text-[#1C1F23] text-sm focus:outline-none focus:border-[#B86F52] transition-colors"
            >
              <option value="SHIPPED">Enviado</option>
              <option value="DELIVERED">Entregado</option>
              <option value="CANCELED">Cancelado</option>
            </select>

            @if (bufferedStatus !== order.status) {
              <div class="flex gap-2 mt-4">
                <button (click)="onConfirm()" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">Guardar</button>
                <button (click)="onCancel()" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-[#3D3A37] border border-[#DCD5CF] hover:border-[#B86F52] transition-colors">Cancelar</button>
              </div>
            }
          </div>

          <div>
            <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-3">Entrega</p>
            <div class="text-sm text-[#5F5A56] space-y-1.5">
              <p class="text-[#1C1F23] font-medium">{{ order.shippingAddress?.address }}</p>
              <p>{{ order.shippingAddress?.city }}</p>
              <p>{{ order.shippingAddress?.phone }}</p>
            </div>
          </div>

          <div>
            <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-3">Productos</p>
            <ul class="space-y-3">
              @for (item of order.items; track item.product.id) {
                <li class="flex justify-between gap-4 text-sm">
                  <span class="text-[#5F5A56]">{{ item.product.name }} <span class="text-[#8A8581]">× {{ item.quantity }}</span></span>
                  <span class="font-medium text-[#1C1F23]">{{ (item.product.price * item.quantity) | currency }}</span>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    }
  `
})
export class OrderDetailsDrawerComponent {
  @Input() order: Order | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() statusChange = new EventEmitter<OrderStatus>();

  bufferedStatus: OrderStatus | null = null;

  ngOnChanges() {
    this.bufferedStatus = this.order?.status || null;
  }

  onConfirm() {
    if (this.bufferedStatus) {
      this.statusChange.emit(this.bufferedStatus);
    }
  }

  onCancel() {
    this.bufferedStatus = this.order?.status || null;
  }
}
