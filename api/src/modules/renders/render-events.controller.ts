import { Controller, MessageEvent, Query, Sse, UseGuards } from '@nestjs/common';
import type { AuthUserDto } from '@videoai/shared';
import type { Observable } from 'rxjs';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SseJwtAuthGuard } from '../auth/guards/sse-jwt-auth.guard';
import { RenderEventsService } from './render-events.service';

@Controller('renders/events')
@UseGuards(SseJwtAuthGuard)
export class RenderEventsController {
  public constructor(private readonly renderEventsService: RenderEventsService) {}

  @Sse()
  public streamEvents(
    @CurrentUser() user: AuthUserDto,
    @Query('jobId') jobId?: string,
  ): Observable<MessageEvent> {
    return this.renderEventsService.streamForUser(user.id, jobId);
  }
}
