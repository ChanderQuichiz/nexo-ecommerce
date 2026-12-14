import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Order } from '../../core/models';
import { NotificationService } from '../../core/notification.service';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-3xl mx-auto px-4 py-10">
      <div class="bg-white rounded-3xl border border-[#E7E1DC] p-8 sm:p-10">
        <div class="max-w-xl">
          <div class="w-12 h-12 rounded-2xl bg-[#F3EAE6] text-[#A06245] flex items-center justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-3">Pedido confirmado</p>
          <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1F23]">Gracias por tu compra</h1>
          <p class="mt-3 text-[16px] text-[#5F5A56] leading-relaxed">Recibimos tu pedido. Puedes revisar el detalle y descargar tu comprobante cuando lo necesites.</p>
        </div>

        @if (order) {
          <div class="mt-10 border border-[#E7E1DC] rounded-2xl overflow-hidden">
            <div class="px-6 py-5 bg-[#FCFAF8] border-b border-[#EFEAE6] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-1">Número de pedido</p>
                <p class="font-mono text-sm text-[#1C1F23] break-all">{{ order.id }}</p>
              </div>
              <div class="sm:text-right">
                <p class="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A8581] mb-1">Fecha</p>
                <p class="text-sm text-[#3D3A37]">{{ order.date | date: 'medium' }}</p>
              </div>
            </div>

            <div class="px-6 py-5">
              <p class="text-sm font-semibold text-[#1C1F23] mb-4">Productos</p>
              <ul class="space-y-3">
                @for (item of order.items; track item.product.id) {
                  <li class="flex items-start justify-between gap-4 text-sm">
                    <span class="text-[#5F5A56]">{{ item.quantity }} × {{ item.product.name }}</span>
                    <span class="font-medium text-[#1C1F23]">{{ item.product.price * item.quantity | currency }}</span>
                  </li>
                }
              </ul>
            </div>

            <div class="px-6 py-5 bg-[#FCFAF8] border-t border-[#EFEAE6] flex items-center justify-between gap-4">
              <span class="text-sm font-medium text-[#3D3A37]">Total pagado</span>
              <span class="text-2xl font-bold text-[#1C1F23]">{{ order.total | currency }}</span>
            </div>
          </div>
        }

        <div class="mt-8 flex flex-col sm:flex-row gap-3">
          <button
            (click)="downloadPdf()"
            class="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#1C1F23] border border-[#DCD5CF] hover:border-[#B86F52] transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Descargar comprobante
          </button>
          <a
            routerLink="/catalog"
            class="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors"
          >
            Seguir comprando
          </a>
        </div>
      </div>
    </div>
  `,
})
export class OrderConfirmationComponent implements OnInit {
  order?: Order;

  constructor(
    private router: Router,
    private notificationService: NotificationService,
  ) {
    const navigation = this.router.getCurrentNavigation();
    this.order = navigation?.extras?.state?.['order'];
  }

  ngOnInit(): void {
    if (!this.order) {
    }
  }

  downloadPdf(): void {
    if (!this.order) return;
    this.notificationService.downloadReceipt(this.order.id).subscribe({
      next: (pdf) => {
        const url = URL.createObjectURL(pdf);
        const link = document.createElement('a');
        link.href = url;
        link.download = `receipt-${this.order!.id}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      },
    });
  }
}
