import { Module } from '@nestjs/common';
import { ProcessesController } from './processes.controller';
import { ProcessesService } from './processes.service';
import { ProcessesRepository } from './processes.repository';
import { STAGE_PROPOSER } from './stage-proposer';
import { HeuristicStageProposer } from './heuristic-stage-proposer';

@Module({
  controllers: [ProcessesController],
  providers: [
    ProcessesService,
    ProcessesRepository,
    // Puerto del constructor de flujos (ADR 0004): hoy heurística local, mañana talentia-ai.
    { provide: STAGE_PROPOSER, useClass: HeuristicStageProposer },
  ],
  exports: [ProcessesService],
})
export class ProcessesModule {}
