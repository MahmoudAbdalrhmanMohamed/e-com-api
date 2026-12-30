import { ApiProperty } from '@nestjs/swagger';
import { CreateGategoryResponseDto } from './create-resonponse.dto.js';

export class CategoryPaginationMetaDto {
  @ApiProperty({
    description: 'Total number of matching categories.',
    example: 25,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number.',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Maximum number of categories per page.',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages.',
    example: 3,
  })
  totalPages: number;
}

export class FindAllCategoriesResponseDto {
  @ApiProperty({
    description: 'List of categories for the current page.',
    type: () => [CreateGategoryResponseDto],
  })
  data: CreateGategoryResponseDto[];

  @ApiProperty({
    description: 'Pagination metadata.',
    type: () => CategoryPaginationMetaDto,
  })
  meta: CategoryPaginationMetaDto;
}
