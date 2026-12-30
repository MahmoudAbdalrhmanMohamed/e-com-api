import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dtos/create-category.dto.js';
import { CreateGategoryResponseDto } from './dtos/create-resonponse.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma, type Category } from '@prisma/client';
import { QueryCategoryDto } from './dtos/query-category.dto.js';
import { FindAllCategoriesResponseDto } from './dtos/find-all-categories-response.dto.js';
import { UpdateCategoryDto } from './dtos/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async createGategory(
    createCategoryDto: CreateCategoryDto,
  ): Promise<CreateGategoryResponseDto> {
    const { name, slug, ...rest } = createCategoryDto;

    const categorySlug =
      slug ??
      name
        .toLocaleLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '');

    const exitingCategory = await this.prisma.category.findUnique({
      where: {
        slug: categorySlug,
      },
    });

    if (exitingCategory) {
      throw new BadRequestException('product slug aleardy exit');
    }

    const category = await this.prisma.category.create({
      data: {
        name,
        slug: categorySlug,
        ...rest,
      },
    });

    return this.formatCategory(category, 0);
  }

  private formatCategory(category: Category, productCount: number) {
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      slug: category.slug,
      imageUrl: category.imageUrl,
      isActive: category.isActive,
      productCount,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  async findAll(
    query: QueryCategoryDto,
  ): Promise<FindAllCategoriesResponseDto> {
    const { isActive, search, page = 1, limit = 10 } = query;

    const where: Prisma.CategoryWhereInput = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const total = await this.prisma.category.count({ where });
    const categories = await this.prisma.category.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { products: true } } },
    });

    return {
      data: categories.map((category) =>
        this.formatCategory(category, category._count.products),
      ),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  async findOne(id: string): Promise<CreateGategoryResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      throw new NotFoundException();
    }

    return this.formatCategory(category, Number(category._count.products));
  }

  async findBySlug(slug: string): Promise<CreateGategoryResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      throw new NotFoundException();
    }

    return this.formatCategory(category, Number(category._count.products));
  }

  async updateCategory(
    id: string,
    body: UpdateCategoryDto,
  ): Promise<CreateGategoryResponseDto> {
    const exitingCategory = await this.findOne(id);

    if (body.slug && body.slug !== exitingCategory.slug) {
      const exitingSlug = await this.findBySlug(body.slug);

      if (exitingSlug) {
        throw new ConflictException(
          'there are aleady category with the same slug',
        );
      }
    }
    const category = await this.prisma.category.update({
      data: body,
      where: { id },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return this.formatCategory(category, category._count.products);
  }

  async deleteCategory(id: string): Promise<{ message: string }> {
    const category = await this.findOne(id);

    if (category.productCount > 0) {
      throw new BadRequestException(
        `can't delete category with ${category.productCount} products`,
      );
    }
    await this.prisma.category.delete({ where: { id } });

    return { message: 'successfully deleted the category' };
  }
}
