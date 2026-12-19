import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleDto, UpdateSampleDto } from '../dto/index.js';
import { Sample } from '../entities/sample.entity.js';
import { ExplorationSector, SampleStatus } from '../enums/index.js';
import { SamplesService } from '../samples.service.js';
import { SampleType } from './sample.type.js';

@Resolver(() => SampleType)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  @Query(() => [SampleType], { name: 'samples' })
  findAll(
    @Args('status', { type: () => SampleStatus, nullable: true })
    status?: SampleStatus,
    @Args('sector', { type: () => ExplorationSector, nullable: true })
    sector?: ExplorationSector,
  ): Sample[] {
    return this.samplesService.findAll({ status, sector });
  }

  @Query(() => SampleType, { name: 'sample' })
  findOne(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  @Mutation(() => SampleType)
  createSample(@Args('input') input: CreateSampleDto): Sample {
    return this.samplesService.create(input);
  }

  @Mutation(() => SampleType)
  updateSample(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  @Mutation(() => SampleType)
  removeSample(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
