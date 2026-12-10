import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDatasetDto } from './dto/create-dataset.dto.js';
import { UpdateDatasetDto } from './dto/update-dataset.dto.js';

@Injectable()
export class DatasetsService {
  constructor(private readonly prisma: PrismaService) {}

  findAllByOwner(ownerId: number) {
    return this.prisma.dataset.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneForOwner(id: number, requesterId: number) {
    const dataset = await this.prisma.dataset.findUnique({ where: { id } });

    if (!dataset) {
      throw new NotFoundException('Dataset tidak ditemukan');
    }

    // Cek kepemilikan (Anti-IDOR)
    if (dataset.ownerId !== requesterId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke dataset ini');
    }

    return dataset;
  }

  create(ownerId: number, dto: CreateDatasetDto) {
    return this.prisma.dataset.create({
      data: {
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        category: dto.category?.trim() || 'general',
        rowCount: dto.rowCount ?? 0,
        ownerId, // selalu diambil dari JWT user yang login, bukan dari body
      },
    });
  }

  async update(id: number, requesterId: number, dto: UpdateDatasetDto) {
    await this.findOneForOwner(id, requesterId);

    return this.prisma.dataset.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.description !== undefined && {
          description: dto.description.trim() || null,
        }),
        ...(dto.category !== undefined && {
          category: dto.category.trim() || 'general',
        }),
        ...(dto.rowCount !== undefined && { rowCount: dto.rowCount }),
      },
    });
  }

  async remove(id: number, requesterId: number) {
    await this.findOneForOwner(id, requesterId);
    await this.prisma.dataset.delete({ where: { id } });
    return { message: 'Dataset berhasil dihapus' };
  }
}