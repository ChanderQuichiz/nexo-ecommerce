import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../../core/models';

@Component({
  selector: 'app-product-details-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (product) {
      <div class="p-6 h-full flex flex-col">
        <div class="flex justify-between items-start gap-4 mb-6 pb-5 border-b border-[#EFEAE6]">
          <div>
            <p class="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#A06245] mb-2">Producto</p>
            <h3 class="text-lg font-bold tracking-tight text-[#1C1F23]">Editar producto</h3>
          </div>
          <button (click)="close.emit()" class="p-2 text-[#7A7571] hover:text-[#1C1F23] hover:bg-[#F7F4F1] rounded-lg transition-colors" aria-label="Cerrar">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="space-y-5 flex-1">
          <div>
            <label class="block text-sm font-medium text-[#3D3A37] mb-2">Nombre</label>
            <input [(ngModel)]="bufferedProduct.name" class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-[#FCFAF8] text-[#1C1F23] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors" />
          </div>

          <div>
            <label class="block text-sm font-medium text-[#3D3A37] mb-2">Precio</label>
            <input type="number" [(ngModel)]="bufferedProduct.price" class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-[#FCFAF8] text-[#1C1F23] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors" />
          </div>

          <div>
            <label class="block text-sm font-medium text-[#3D3A37] mb-2">Stock</label>
            <input type="number" [(ngModel)]="bufferedProduct.stock" class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-[#FCFAF8] text-[#1C1F23] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors" />
          </div>

          @if (isDirty()) {
            <div class="flex gap-3 pt-4">
              <button (click)="onConfirm()" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors">Guardar cambios</button>
              <button (click)="onCancel()" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-[#3D3A37] border border-[#DCD5CF] hover:border-[#B86F52] transition-colors">Cancelar</button>
            </div>
          }
        </div>
      </div>
    }
  `
})
export class ProductDetailsDrawerComponent implements OnChanges {
  @Input() product: Product | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<Product>();

  bufferedProduct: Product = {} as Product;

  ngOnChanges() {
    if (this.product) {
      this.bufferedProduct = { ...this.product };
    }
  }

  isDirty(): boolean {
    return JSON.stringify(this.product) !== JSON.stringify(this.bufferedProduct);
  }

  onConfirm() {
    this.save.emit(this.bufferedProduct);
  }

  onCancel() {
    if (this.product) {
      this.bufferedProduct = { ...this.product };
    }
  }
}
