import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { AuthUserDto, RenderJobDto } from '@videoai/shared';
import { ZodValidationPipe } from '../../core/pipes/zod-validation.pipe';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { CreateRenderDto } from './dto/create-render.dto';
import { RendersService } from './renders.service';
import { createRenderSchema } from './schemas';

@Controller('renders')
@UseGuards(JwtAuthGuard)
export class RendersController {
  public constructor(private readonly rendersService: RendersService) {}

  @Post()
  public async create(
    @CurrentUser() user: AuthUserDto,
    @Body(new ZodValidationPipe(createRenderSchema)) dto: CreateRenderDto,
  ): Promise<RenderJobDto> {
    return this.rendersService.create(user.id, dto);
  }

  @Get()
  public async list(@CurrentUser() user: AuthUserDto): Promise<RenderJobDto[]> {
    return this.rendersService.listByUser(user.id);
  }

  @Delete('history')
  @HttpCode(HttpStatus.OK)
  public async clearHistory(@CurrentUser() user: AuthUserDto): Promise<{ deletedCount: number }> {
    return this.rendersService.clearHistory(user.id);
  }

  @Get(':id')
  public async getById(
    @CurrentUser() user: AuthUserDto,
    @Param('id') id: string,
  ): Promise<RenderJobDto> {
    return this.rendersService.getById(user.id, id);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  public async cancel(
    @CurrentUser() user: AuthUserDto,
    @Param('id') id: string,
  ): Promise<RenderJobDto> {
    return this.rendersService.cancel(user.id, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async remove(@CurrentUser() user: AuthUserDto, @Param('id') id: string): Promise<void> {
    await this.rendersService.remove(user.id, id);
  }
}
