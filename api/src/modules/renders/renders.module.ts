import { Module } from '@nestjs/common';
import { RenderEventsController } from './render-events.controller';
import { RenderEventsService } from './render-events.service';
import { RenderQueueService } from './render-queue.service';
import { RendersController } from './renders.controller';
import { RendersService } from './renders.service';

@Module({
  controllers: [RenderEventsController, RendersController],
  providers: [RenderQueueService, RenderEventsService, RendersService],
  exports: [RendersService, RenderEventsService],
})
export class RendersModule {}
