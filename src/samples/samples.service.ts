import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSampleDto, UpdateSampleDto } from './dto/index.js';
import { Sample } from './entities/sample.entity.js';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/index.js';

/**
 * Filtros opcionales admitidos al consultar el listado de muestras.
 */
export interface SampleFilterOptions {
  /** Filtra muestras por su estado actual. */
  status?: SampleStatus;

  /** Filtra muestras por su sector o bioma de exploración. */
  sector?: ExplorationSector;
}

/**
 * Servicio encargado de gestionar la lógica de negocio y el catálogo en memoria
 * de las muestras geológicas y anomalías biológicas recolectadas.
 */
@Injectable()
export class SamplesService {
  /** Almacén en memoria inicializado con muestras científicas de referencia. */
  private readonly samples: Sample[] = [
    new Sample({
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Basalto vítreo con trazas de iridio',
      description:
        'Fragmento basáltico recuperado del borde interior tras el impacto meteórico reciente; presenta inclusiones cristalinas luminiscentes.',
      status: SampleStatus.CATALOGED,
      properties: [SampleProperty.CRYSTALLINE, SampleProperty.RADIOACTIVE],
      collectedAt: '2026-12-09T14:20:00.000Z',
      sector: ExplorationSector.CRATER_NORTE,
    }),
    new Sample({
      id: '550e8400-e29b-41d4-a716-446655440002',
      title: 'Biopelícula extremófila anaeróbica',
      description:
        'Colonia microbiana adherida a vetas de sulfuro en cavernas profundas con emisión gaseosa inestable al contacto atmosférico.',
      status: SampleStatus.QUARANTINED,
      properties: [SampleProperty.ORGANIC, SampleProperty.VOLATILE],
      collectedAt: '2026-12-11T09:45:00.000Z',
      sector: ExplorationSector.SUBSUELO_ALPHA,
    }),
    new Sample({
      id: '550e8400-e29b-41d4-a716-446655440003',
      title: 'Nódulo polimetálico abisal',
      description:
        'Concreción mineral formada junto a respiraderos hidrotermales de alta presión; muestra actividad isotópica moderada.',
      status: SampleStatus.SCANNING,
      properties: [SampleProperty.CRYSTALLINE, SampleProperty.RADIOACTIVE],
      collectedAt: '2026-12-14T18:10:00.000Z',
      sector: ExplorationSector.ZONA_ABISAL,
    }),
  ];

  /**
   * Obtiene todas las muestras registradas, aplicando filtros opcionales por
   * estado y sector de exploración.
   *
   * @param filters Opciones de filtrado por `status` y/o `sector`.
   * @returns Arreglo de copias seguras de las muestras que coinciden con los filtros.
   */
  findAll(filters?: SampleFilterOptions): Sample[] {
    const filtered = this.samples.filter((sample) => {
      if (filters?.status !== undefined && sample.status !== filters.status) {
        return false;
      }
      if (filters?.sector !== undefined && sample.sector !== filters.sector) {
        return false;
      }
      return true;
    });

    return filtered.map((sample) => new Sample(sample));
  }

  /**
   * Busca una muestra específica por su identificador único.
   *
   * @param id Identificador único (UUID) de la muestra.
   * @returns Copia segura de la muestra encontrada.
   * @throws {NotFoundException} Si no existe ninguna muestra con el `id` indicado.
   */
  findOne(id: string): Sample {
    const sample = this.samples.find((item) => item.id === id);
    if (!sample) {
      throw new NotFoundException(
        `No se encontró ninguna muestra con el identificador "${id}".`,
      );
    }

    return new Sample(sample);
  }

  /**
   * Registra una nueva muestra en el catálogo generando su identificador único y
   * aplicando los valores por defecto cuando los campos opcionales se omiten.
   *
   * @param createSampleDto Datos validados para crear la nueva muestra.
   * @returns Copia segura de la muestra recién creada.
   */
  create(createSampleDto: CreateSampleDto): Sample {
    const newSample = new Sample({
      id: randomUUID(),
      title: createSampleDto.title,
      description: createSampleDto.description,
      status: createSampleDto.status ?? SampleStatus.QUARANTINED,
      properties: [...createSampleDto.properties],
      collectedAt: createSampleDto.collectedAt ?? new Date().toISOString(),
      sector: createSampleDto.sector,
    });

    this.samples.push(newSample);
    return new Sample(newSample);
  }

  /**
   * Actualiza parcialmente los atributos de una muestra existente.
   *
   * @param id Identificador único (UUID) de la muestra a actualizar.
   * @param updateSampleDto Campos a modificar en la muestra.
   * @returns Copia segura de la muestra actualizada.
   * @throws {NotFoundException} Si no existe ninguna muestra con el `id` indicado.
   */
  update(id: string, updateSampleDto: UpdateSampleDto): Sample {
    const index = this.samples.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(
        `No se encontró ninguna muestra con el identificador "${id}".`,
      );
    }

    const current = this.samples[index];
    const updated = new Sample({
      id: current.id,
      title: updateSampleDto.title ?? current.title,
      description: updateSampleDto.description ?? current.description,
      status: updateSampleDto.status ?? current.status,
      properties: updateSampleDto.properties
        ? [...updateSampleDto.properties]
        : [...current.properties],
      collectedAt: updateSampleDto.collectedAt ?? current.collectedAt,
      sector: updateSampleDto.sector ?? current.sector,
    });

    this.samples[index] = updated;
    return new Sample(updated);
  }

  /**
   * Elimina permanentemente una muestra del catálogo activo.
   *
   * @param id Identificador único (UUID) de la muestra a eliminar.
   * @returns Copia segura de la muestra eliminada.
   * @throws {NotFoundException} Si no existe ninguna muestra con el `id` indicado.
   */
  remove(id: string): Sample {
    const index = this.samples.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(
        `No se encontró ninguna muestra con el identificador "${id}".`,
      );
    }

    const [removed] = this.samples.splice(index, 1);
    return new Sample(removed);
  }
}
