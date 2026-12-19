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
 * Objeto de transferencia de datos (DTO) para registrar una nueva muestra
 * geológica o anomalía biológica en el catálogo científico.
 */
@InputType('CreateSampleInput')
export class CreateSampleDto {
  /** Título breve y descriptivo de la muestra (entre 3 y 150 caracteres). */
  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  title: string;

  /** Descripción científica detallada del hallazgo (máximo 1000 caracteres). */
  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;

  /**
   * Estado inicial de la muestra. Si se omite, el servicio asignará
   * {@link SampleStatus.QUARANTINED} por defecto; rechaza explícitamente `null`.
   */
  @ValidateIf((_, value) => value !== undefined)
  @Field(() => SampleStatus, { nullable: true })
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Lista no vacía de propiedades únicas detectadas en la muestra. */
  @Field(() => [SampleProperty])
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /**
   * Fecha y hora de recolección en formato ISO 8601. Si se omite, el servicio
   * asignará la fecha actual; rechaza explícitamente `null`.
   */
  @ValidateIf((_, value) => value !== undefined)
  @Field(() => String, { nullable: true })
  @IsISO8601()
  collectedAt?: string;

  /** Sector o bioma planetario donde se recolectó la muestra. */
  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
