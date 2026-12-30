import {
  Controller,
  Post,
  UseGuards,
  Get,
  Query,
  Param,
  Patch,
  Body,
  Delete,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '@prisma/client';
import { CreateCategoryDto } from './dtos/create-category.dto.js';
import { CreateGategoryResponseDto } from './dtos/create-resonponse.dto.js';
import { QueryCategoryDto } from './dtos/query-category.dto.js';
import { FindAllCategoriesResponseDto } from './dtos/find-all-categories-response.dto.js';
import { UpdateCategoryDto } from './dtos/update-category.dto.js';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new category (admin only)' })
  @ApiBody({ type: CreateCategoryDto })
  @ApiCreatedResponse({
    description: 'Category created.',
    type: CreateGategoryResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Request validation failed or category slug already exists.',
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiForbiddenResponse({ description: 'Admin role is required.' })
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CreateGategoryResponseDto> {
    return await this.categoriesService.createGategory(createCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: 'List categories with pagination and filtering' })
  @ApiOkResponse({
    description: 'Paginated list of categories retrieved.',
    type: FindAllCategoriesResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Query parameter validation failed.',
  })
  async findAll(
    @Query() query: QueryCategoryDto,
  ): Promise<FindAllCategoriesResponseDto> {
    return await this.categoriesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a category by ID' })
  @ApiParam({
    name: 'id',
    description: 'Category UUID.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @ApiOkResponse({
    description: 'Category retrieved.',
    type: CreateGategoryResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Category not found.' })
  async findOne(@Param('id') id: string): Promise<CreateGategoryResponseDto> {
    return await this.categoriesService.findOne(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get a category by slug' })
  @ApiParam({
    name: 'slug',
    description: 'Unique category slug.',
    example: 'electronics',
  })
  @ApiOkResponse({
    description: 'Category retrieved.',
    type: CreateGategoryResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Category not found.' })
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<CreateGategoryResponseDto> {
    return await this.categoriesService.findBySlug(slug);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a category by ID (admin only)' })
  @ApiParam({
    name: 'id',
    description: 'Category UUID.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiOkResponse({
    description: 'Category updated.',
    type: CreateGategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Request validation failed.' })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiForbiddenResponse({ description: 'Admin role is required.' })
  @ApiNotFoundResponse({ description: 'Category not found.' })
  @ApiConflictResponse({
    description: 'A category with the requested slug already exists.',
  })
  async updateCategory(
    @Param('id') id: string,
    @Body() body: UpdateCategoryDto,
  ): Promise<CreateGategoryResponseDto> {
    return await this.categoriesService.updateCategory(id, body);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a category by ID (admin only)' })
  @ApiParam({
    name: 'id',
    description: 'Category UUID.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @ApiOkResponse({
    description: 'Category deleted.',
    schema: {
      type: 'object',
      required: ['message'],
      properties: {
        message: {
          type: 'string',
          example: 'successfully deleted the category',
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Cannot delete a category that still has products.',
  })
  @ApiUnauthorizedResponse({
    description: 'Access token is missing or invalid.',
  })
  @ApiForbiddenResponse({ description: 'Admin role is required.' })
  @ApiNotFoundResponse({ description: 'Category not found.' })
  async deleteCategory(@Param('id') id: string): Promise<{ message: string }> {
    return await this.categoriesService.deleteCategory(id);
  }
}
