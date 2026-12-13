import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth(): { status: string; ref: string } {
    return { status: 'ok', ref: 'mangue-42' };
  }
}
