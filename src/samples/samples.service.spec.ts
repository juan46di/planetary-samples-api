import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/index.js';
import { SamplesService } from './samples.service.js';

describe('SamplesService', () => {
  let service: SamplesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SamplesService],
    }).compile();

    service = module.get<SamplesService>(SamplesService);
  });

  it('debe inicializar el catálogo con 3 muestras semilla cubriendo los 3 sectores', () => {
    const samples = service.findAll();

    expect(samples).toHaveLength(3);
    const sectors = samples.map((sample) => sample.sector);
    expect(sectors).toContain(ExplorationSector.CRATER_NORTE);
    expect(sectors).toContain(ExplorationSector.SUBSUELO_ALPHA);
    expect(sectors).toContain(ExplorationSector.ZONA_ABISAL);
  });

  it('debe filtrar muestras por estado y sector', () => {
    const byStatus = service.findAll({ status: SampleStatus.QUARANTINED });
    expect(byStatus).toHaveLength(1);
    expect(byStatus[0].sector).toBe(ExplorationSector.SUBSUELO_ALPHA);

    const bySector = service.findAll({ sector: ExplorationSector.ZONA_ABISAL });
    expect(bySector).toHaveLength(1);
    expect(bySector[0].status).toBe(SampleStatus.SCANNING);

    const empty = service.findAll({
      status: SampleStatus.DECOMMISSIONED,
      sector: ExplorationSector.CRATER_NORTE,
    });
    expect(empty).toHaveLength(0);
  });

  it('debe encontrar una muestra por su identificador y lanzar NotFoundException si no existe', () => {
    const first = service.findAll()[0];
    const found = service.findOne(first.id);

    expect(found).toEqual(first);
    expect(() => service.findOne('id-inexistente')).toThrow(NotFoundException);
  });

  it('debe crear una muestra con todos sus campos y asignar valores por defecto cuando se omiten', () => {
    const createdWithDefaults = service.create({
      title: 'Cristal térmico del Cráter Norte',
      description: 'Muestra mineral con emisión calórica constante.',
      properties: [SampleProperty.CRYSTALLINE, SampleProperty.VOLATILE],
      sector: ExplorationSector.CRATER_NORTE,
    });

    expect(createdWithDefaults.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(createdWithDefaults.status).toBe(SampleStatus.QUARANTINED);
    expect(Number.isNaN(Date.parse(createdWithDefaults.collectedAt))).toBe(
      false,
    );

    const customDate = '2026-12-15T12:00:00.000Z';
    const createdWithValues = service.create({
      title: 'Espora bioluminiscente abisal',
      description: 'Anomalía orgánica recolectada en fosa profunda.',
      status: SampleStatus.SCANNING,
      properties: [SampleProperty.ORGANIC],
      collectedAt: customDate,
      sector: ExplorationSector.ZONA_ABISAL,
    });

    expect(createdWithValues.status).toBe(SampleStatus.SCANNING);
    expect(createdWithValues.collectedAt).toBe(customDate);
    expect(service.findAll()).toHaveLength(5);
  });

  it('debe actualizar parcialmente una muestra y lanzar NotFoundException si no existe', () => {
    const target = service.findAll()[0];
    const updated = service.update(target.id, {
      status: SampleStatus.DECOMMISSIONED,
      title: 'Basalto vítreo reevaluado',
    });

    expect(updated.id).toBe(target.id);
    expect(updated.status).toBe(SampleStatus.DECOMMISSIONED);
    expect(updated.title).toBe('Basalto vítreo reevaluado');
    expect(updated.description).toBe(target.description);

    expect(() =>
      service.update('id-inexistente', { status: SampleStatus.CATALOGED }),
    ).toThrow(NotFoundException);
  });

  it('debe eliminar una muestra existente y lanzar NotFoundException si no existe', () => {
    const target = service.findAll()[1];
    const removed = service.remove(target.id);

    expect(removed).toEqual(target);
    expect(service.findAll()).toHaveLength(2);
    expect(() => service.findOne(target.id)).toThrow(NotFoundException);
    expect(() => service.remove('id-inexistente')).toThrow(NotFoundException);
  });
});
