import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { AuthUserDto, MediaAssetDto } from '@videoai/shared';
import { MEDIA_LIMITS } from '@videoai/shared';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MEDIA_FILE_FIELD } from './constants/media-file-field.constant';
import { MediaService } from './media.service';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  public constructor(private readonly mediaService: MediaService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor(MEDIA_FILE_FIELD, {
      limits: {
        fileSize: MEDIA_LIMITS.MAX_VIDEO_SIZE_BYTES,
      },
    }),
  )
  public async upload(
    @CurrentUser() user: AuthUserDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<MediaAssetDto> {
    return this.mediaService.upload(user.id, file);
  }

  @Get()
  public async list(@CurrentUser() user: AuthUserDto): Promise<MediaAssetDto[]> {
    return this.mediaService.listByUser(user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async delete(@CurrentUser() user: AuthUserDto, @Param('id') id: string): Promise<void> {
    await this.mediaService.delete(user.id, id);
  }
}
