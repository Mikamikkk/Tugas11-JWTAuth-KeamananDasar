import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard) // urutan penting: cek JWT dulu, baru cek Role
@Roles(Role.admin)
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  async getOverview() {
    const [users, datasets] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.dataset.findMany({
        include: {
          owner: {
            select: { id: true, email: true, name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      stats: {
        totalUsers: users.length,
        totalDatasets: datasets.length,
      },
      users,
      datasets,
    };
  }
}