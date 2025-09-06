import { Injectable, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { Product } from './entities/product.entity';
import { ProductsRepository } from './products.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductsDto } from './dto/search-products.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const existingProduct = await this.productsRepository.findBySku(createProductDto.sku);
    if (existingProduct) {
      throw new ConflictException(`El SKU ${createProductDto.sku} ya existe`);
    }

    return this.productsRepository.create(createProductDto);
  }

  async search(searchDto: SearchProductsDto): Promise<{ 
    data: Product[]; 
    currentPage: number; 
    totalPages: number; 
    totalItems: number;
  }> {
    // Establecer valores por defecto para evitar undefined
    const page = searchDto.page || 1;
    const limit = searchDto.limit || 10;
    
    const { data, total } = await this.productsRepository.findAll(searchDto);
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      currentPage: page,
      totalPages,
      totalItems: total,
    };
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }
    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const existingProduct = await this.productsRepository.findById(id);
    if (!existingProduct) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }

    if (updateProductDto.sku && updateProductDto.sku !== existingProduct.sku) {
      const productWithSameSku = await this.productsRepository.findBySku(updateProductDto.sku);
      if (productWithSameSku) {
        throw new ConflictException(`El SKU ${updateProductDto.sku} ya existe`);
      }
    }

    if (updateProductDto.stock !== undefined && updateProductDto.stock < 0) {
      throw new BadRequestException('El stock no puede ser negativo');
    }

    const updatedProduct = await this.productsRepository.update(id, updateProductDto);
    
    // Verificar que el producto fue actualizado correctamente
    if (!updatedProduct) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado después de actualizar`);
    }

    return updatedProduct;
  }

  async remove(id: number): Promise<void> {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }

    if (product.stock > 0) {
      throw new BadRequestException('No se puede eliminar un producto con stock mayor a cero');
    }

    await this.productsRepository.delete(id);
  }
}