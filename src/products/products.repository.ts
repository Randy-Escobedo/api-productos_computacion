import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, FindOptionsWhere } from 'typeorm';
import { Product } from './entities/product.entity';
import { SearchProductsDto } from './dto/search-products.dto';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly repository: Repository<Product>,
  ) {}

  async findAll(searchDto: SearchProductsDto): Promise<{ data: Product[]; total: number }> {
    // Establecer valores por defecto para evitar undefined
    const page = searchDto.page || 1;      // Valor por defecto: 1
    const limit = searchDto.limit || 10;   // Valor por defecto: 10
    const sortBy = searchDto.sortBy || 'id'; // Valor por defecto: 'id'
    const order = searchDto.order || 'ASC'; // Valor por defecto: 'ASC'
    const filters = searchDto.filters || {}; // Valor por defecto: objeto vacío
    
    const skip = (page - 1) * limit;
    
    const where: FindOptionsWhere<Product> = {};
    
    if (filters) {
      if (filters.nombre) where.nombre = Like(`%${filters.nombre}%`);
      if (filters.descripcion) where.descripcion = Like(`%${filters.descripcion}%`);
      if (filters.sku) where.sku = filters.sku;
      
      if (filters.precioMin !== undefined && filters.precioMax !== undefined) {
        where.precio = Between(filters.precioMin, filters.precioMax);
      } else if (filters.precioMin !== undefined) {
        where.precio = Between(filters.precioMin, Number.MAX_SAFE_INTEGER);
      } else if (filters.precioMax !== undefined) {
        where.precio = Between(0, filters.precioMax);
      }
      
      if (filters.stockMin !== undefined && filters.stockMax !== undefined) {
        where.stock = Between(filters.stockMin, filters.stockMax);
      } else if (filters.stockMin !== undefined) {
        where.stock = Between(filters.stockMin, Number.MAX_SAFE_INTEGER);
      } else if (filters.stockMax !== undefined) {
        where.stock = Between(0, filters.stockMax);
      }
    }
    
    const [data, total] = await this.repository.findAndCount({
      where,
      order: { [sortBy]: order },
      skip,
      take: limit,
    });
    
    return { data, total };
  }

  // ... el resto de métodos permanece igual
  async findById(id: number): Promise<Product | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findBySku(sku: string): Promise<Product | null> {
    return this.repository.findOne({ where: { sku } });
  }

  async create(productData: Partial<Product>): Promise<Product> {
    const product = this.repository.create(productData);
    return this.repository.save(product);
  }

  async update(id: number, productData: Partial<Product>): Promise<Product | null> {
    await this.repository.update(id, productData);
    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}