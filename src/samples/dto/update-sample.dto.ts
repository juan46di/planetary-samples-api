import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Field, InputType } from '@nestjs/graphql';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/index.js';

/**
 * Objeto de transferencia de datos (DTO) para actualizar parcialmente una
 * muestra planetaria existente. Todos los campos son opcionales, pero rechazan
 * explícitamente el valor `null`.
 */
@InputType('UpdateSampleInput')
export class UpdateSampleDto {
  /** Nuevo título descriptivo de la muestra (entre 3 y 150 caracteres). */
  @Field(() => String, { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  title?: string;

  /** Nueva descripción científica detallada (máximo 1000 caracteres). */
  @Field(() => String, { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description?: string;

  /** Nuevo estado del ciclo de vida de la muestra. */
  @Field(() => SampleStatus, { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Nueva lista no vacía de propiedades únicas detectadas en la muestra. */
  @Field(() => [SampleProperty], { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties?: SampleProperty[];

  /** Nueva fecha y hora de recolección en formato ISO 8601. */
  @Field(() => String, { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsISO8601()
  collectedAt?: string;

  /** Nuevo sector o bioma planetario asociado a la muestra. */
  @Field(() => ExplorationSector, { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;
}
