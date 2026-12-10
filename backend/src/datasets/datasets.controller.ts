import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { DatasetsService } from './datasets.service.js';
import { CreateDatasetDto } from './dto/create-dataset.dto.js';
import { UpdateDatasetDto } from './dto/update-dataset.dto.js';

@Controller('datasets')
@UseGuards(JwtAuthGuard) // seluruh endpoint /datasets wajib login
export class DatasetsController {
  constructor(private readonly datasetsService: DatasetsService) {}

  private getUserId(req: Request): number {
    return (req as Request & { user: { userId: number } }).user.userId;
  }

  @Get()
  findAll(@Req() req: Request) {
    return this.datasetsService.findAllByOwner(this.getUserId(req));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    return this.datasetsService.findOneForOwner(id, this.getUserId(req));
  }

  @Post()
  create(@Req() req: Request, @Body() dto: CreateDatasetDto) {
    return this.datasetsService.create(this.getUserId(req), dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Body() dto: UpdateDatasetDto,
  ) {
    return this.datasetsService.update(id, this.getUserId(req), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    return this.datasetsService.remove(id, this.getUserId(req));
  }
}