import { IsOptional, IsString, IsNumber, Min, IsIn, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class ProductFilters {
  @IsOptional()
  @IsString()
  nombre?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  precioMin?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  precioMax?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stockMin?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stockMax?: number;
}

export class SearchProductsDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string = 'id';

  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'ASC';

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ProductFilters)
  filters?: ProductFilters;
}