import { Controller, Get } from '@nestjs/common';
import { Public } from './shared/auth-guards/public.decorator';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check() {
    return { status: 'ok', service: 'talentia-api', ts: new Date().toISOString() };
  }
}
