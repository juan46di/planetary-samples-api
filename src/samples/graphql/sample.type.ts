import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/index.js';

registerEnumType(ExplorationSector, { name: 'ExplorationSector' });
registerEnumType(SampleProperty, { name: 'SampleProperty' });
registerEnumType(SampleStatus, { name: 'SampleStatus' });

@ObjectType()
export class SampleType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => String)
  description: string;

  @Field(() => SampleStatus)
  status: SampleStatus;

  @Field(() => [SampleProperty])
  properties: SampleProperty[];

  @Field(() => String)
  collectedAt: string;

  @Field(() => ExplorationSector)
  sector: ExplorationSector;
}
