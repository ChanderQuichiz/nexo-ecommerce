import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/product.service';
import { Product } from '../../core/models';
import { ProductDetailsDrawerComponent } from './product-details-drawer.component';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductDetailsDrawerComponent],
  template: `
    <div class="flex min-h-[calc(100vh-10rem)] gap-6">
      <div class="flex-1 min-w-0 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p class="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#A06245] mb-2">Catálogo</p>
            <h2 class="text-2xl font-bold tracking-tight text-[#1C1F23]">Productos</h2>
            <p class="mt-1 text-sm text-[#6A6561]">Administra los productos visibles en la tienda.</p>
          </div>
          <button
            (click)="showAddForm.set(!showAddForm())"
            class="inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors"
          >
            {{ showAddForm() ? 'Cerrar' : 'Nuevo producto' }}
          </button>
        </div>

        @if (showAddForm()) {
          <div class="bg-white p-6 sm:p-7 rounded-2xl border border-[#E7E1DC]">
            <div class="mb-6">
              <h3 class="text-lg font-semibold text-[#1C1F23]">Añadir producto</h3>
              <p class="mt-1 text-sm text-[#7A7571]">Completa la información y publica el producto.</p>
            </div>
            @if (errorMessage()) {
              <p class="mb-4 rounded-xl border border-[#F0D8D4] bg-[#FDF7F6] px-4 py-3 text-sm text-[#A14A3A]">{{ errorMessage() }}</p>
            }
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-[#3D3A37] mb-2">Nombre</label>
                  <input [(ngModel)]="newProduct.name" placeholder="Nombre del producto" class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-[#FCFAF8] text-[#1C1F23] placeholder-[#A8A29D] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-[#3D3A37] mb-2">Precio</label>
                    <input [(ngModel)]="newProduct.price" type="number" placeholder="0.00" class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-[#FCFAF8] text-[#1C1F23] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-[#3D3A37] mb-2">Stock</label>
                    <input [(ngModel)]="newProduct.stock" type="number" placeholder="0" class="w-full px-4 py-3 border border-[#DCD5CF] rounded-xl bg-[#FCFAF8] text-[#1C1F23] focus:outline-none focus:border-[#B86F52] focus:bg-white transition-colors" />
                  </div>
                </div>
              </div>

              <div class="space-y-2">
                <label class="block text-sm font-medium text-[#3D3A37]">Imagen del producto</label>
                <label class="flex flex-col items-center justify-center w-full h-36 border border-dashed border-[#D6CEC7] rounded-xl cursor-pointer bg-[#FCFAF8] hover:bg-[#F7F4F1] transition-colors">
                  <div class="flex flex-col items-center justify-center py-5 text-center px-4">
                    <svg class="w-6 h-6 text-[#A06245] mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
                    </svg>
                    <p class="text-sm text-[#5F5A56]"><span class="font-medium text-[#1C1F23]">Sube una imagen</span> desde tu equipo</p>
                    <p class="text-xs text-[#8A8581] mt-1">PNG, JPG o WEBP (máx. 5 MB)</p>
                  </div>
                  <input type="file" (change)="onFileSelected($event)" class="hidden" accept="image/*" />
                </label>
              </div>

              <div class="flex items-center justify-center bg-[#FCFAF8] rounded-xl border border-[#E7E1DC] p-4 min-h-[9rem]">
                @if (imagePreview()) {
                  <img [src]="imagePreview()" class="h-28 w-28 object-cover rounded-xl border border-[#E7E1DC]" alt="Vista previa del producto" />
                } @else {
                  <div class="text-center">
                    <div class="w-14 h-14 mx-auto rounded-xl bg-[#F3EFEB] flex items-center justify-center text-[#A8A29D] mb-2">
                      <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    </div>
                    <p class="text-xs text-[#8A8581]">Sin vista previa</p>
                  </div>
                }
              </div>

              <div class="md:col-span-2 lg:col-span-3 pt-2">
                <button
                  (click)="addProduct()"
                  [disabled]="!newProduct.name || newProduct.price <= 0 || !selectedFile || loading()"
                  class="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1C1F23] hover:bg-[#B86F52] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {{ loading() ? 'Guardando...' : 'Guardar producto' }}
                </button>
              </div>
            </div>
          </div>
        }

        <div class="bg-white rounded-2xl border border-[#E7E1DC] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[640px]">
              <thead class="bg-[#FCFAF8] border-b border-[#E7E1DC]">
                <tr>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571]">Producto</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571]">Categoría</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571] text-right">Precio</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571] text-right">Stock</th>
                  <th class="px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase text-[#7A7571] text-center">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#EFEAE6]">
                @for (p of products(); track p.id) {
                  <tr class="hover:bg-[#FAF8F6] transition-colors cursor-pointer" (click)="selectedProduct.set(p)">
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-3">
                        <img [src]="p.imageUrl" [alt]="p.name" class="w-11 h-11 rounded-xl object-cover border border-[#E7E1DC] bg-[#F3EFEB]" />
                        <span class="font-medium text-[#1C1F23]">{{ p.name }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-[#5F5A56] text-sm">{{ p.category }}</td>
                    <td class="px-6 py-4 text-right text-sm text-[#1C1F23]">{{ p.price | currency }}</td>
                    <td class="px-6 py-4 text-right text-sm text-[#5F5A56]">{{ p.stock }}</td>
                    <td class="px-6 py-4 text-center">
                      <span [class]="p.active ? 'bg-[#EEF5EC] text-[#4F6A4A]' : 'bg-[#F7F1EF] text-[#8A6A64]'" class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold">
                        {{ p.active ? 'Activo' : 'Inactivo' }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      @if (selectedProduct()) {
        <div class="w-[360px] shrink-0 border border-[#E7E1DC] bg-white rounded-2xl overflow-y-auto self-start sticky top-0">
          <app-product-details-drawer
            [product]="selectedProduct()"
            (close)="selectedProduct.set(null)"
            (save)="handleSave($event)"
          />
        </div>
      }
    </div>
  `,
})
export class AdminProductsComponent {
  private productService = inject(ProductService);
  products = signal<Product[]>([]);
  showAddForm = signal(false);
  selectedProduct = signal<Product | null>(null);

  loading = signal(false);
  errorMessage = signal('');
  imagePreview = signal<string | null>(null);
  selectedFile: File | null = null;

  newProduct = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    imageUrl: '',
    category: 'General',
    active: true,
  };

  constructor() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getProducts().subscribe((prods) => this.products.set(prods));
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
        this.errorMessage.set('Selecciona una imagen válida de máximo 5 MB.');
        this.selectedFile = null;
        this.imagePreview.set(null);
        return;
      }
      this.selectedFile = file;
      this.errorMessage.set('');
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  addProduct() {
    if (!this.newProduct.name || this.newProduct.price <= 0 || !this.selectedFile) {
      this.errorMessage.set('El nombre, el precio y una imagen son obligatorios.');
      return;
    }

    this.loading.set(true);
    this.productService
      .addProduct(this.newProduct, this.selectedFile || undefined)
      .subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
          this.loading.set(false);
          this.showAddForm.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('No se pudo crear el producto.');
        },
      });
  }

  private resetForm() {
    this.newProduct = {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      imageUrl: '',
      category: 'General',
      active: true,
    };
    this.selectedFile = null;
    this.imagePreview.set(null);
    this.errorMessage.set('');
  }

  handleSave(product: Product) {
    this.productService.updateProduct(product).subscribe(() => {
      this.loadProducts();
      this.selectedProduct.set(null);
    });
  }
}
