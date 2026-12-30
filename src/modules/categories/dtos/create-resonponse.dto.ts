import { ApiProperty } from '@nestjs/swagger';

export class CreateGategoryResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the category.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Category name.',
    example: 'Electronics',
  })
  name: string;

  @ApiProperty({
    description: 'Category description.',
    type: String,
    example: 'Phones, laptops, and accessories.',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'URL-friendly category slug.',
    type: String,
    example: 'electronics',
    nullable: true,
  })
  slug: string | null;

  @ApiProperty({
    description: 'URL for the category image.',
    type: String,
    example: 'https://example.com/images/electronics.png',
    nullable: true,
  })
  imageUrl: string | null;

  @ApiProperty({
    description: 'Whether the category is active.',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Number of products in this category.',
    example: 12,
  })
  productCount: number;

  @ApiProperty({
    description: 'When the category was created.',
    example: '2026-12-22T22:16:24.992Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the category was last updated.',
    example: '2026-12-22T22:16:25.299Z',
    format: 'date-time',
  })
  updatedAt: Date;
}
