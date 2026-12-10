import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class UpdateDatasetDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Judul dataset minimal 2 karakter' })
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  rowCount?: number;
}