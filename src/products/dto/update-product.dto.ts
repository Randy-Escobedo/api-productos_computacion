import { IsNumber, Min, IsOptional, ValidateIf, IsString, IsPositive } from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.nombre !== undefined)
  nombre?: string;

  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.descripcion !== undefined)
  descripcion?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @ValidateIf((o) => o.precio !== undefined)
  precio?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @ValidateIf((o) => o.stock !== undefined)
  stock?: number;

  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.sku !== undefined)
  sku?: string;
}