import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateSampleDto, UpdateSampleDto } from './dto/index.js';
import { Sample } from './entities/sample.entity.js';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/index.js';
import { SamplesController } from './samples.controller.js';
import { SamplesService } from './samples.service.js';

describe('SamplesController', () => {
  let controller: SamplesController;

  const mockSample = new Sample({
    id: '550e8400-e29b-41d4-a716-446655440001',
    title: 'Basalto vítreo con trazas de iridio',
    description: 'Fragmento basáltico con inclusiones cristalinas.',
    status: SampleStatus.CATALOGED,
    properties: [SampleProperty.CRYSTALLINE],
    collectedAt: '2026-12-09T14:20:00.000Z',
    sector: ExplorationSector.CRATER_NORTE,
  });

  const mockSamplesService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SamplesController],
      providers: [
        {
          provide: SamplesService,
          useValue: mockSamplesService,
        },
      ],
    }).compile();

    controller = module.get<SamplesController>(SamplesController);
  });

  it('debe delegar findAll al servicio con los filtros de consulta', () => {
    mockSamplesService.findAll.mockReturnValue([mockSample]);

    const result = controller.findAll(
      SampleStatus.CATALOGED,
      ExplorationSector.CRATER_NORTE,
    );

    expect(mockSamplesService.findAll).toHaveBeenCalledWith({
      status: SampleStatus.CATALOGED,
      sector: ExplorationSector.CRATER_NORTE,
    });
    expect(result).toEqual([mockSample]);
  });

  it('debe delegar findOne al servicio con el id recibido', () => {
    mockSamplesService.findOne.mockReturnValue(mockSample);

    const result = controller.findOne(mockSample.id);

    expect(mockSamplesService.findOne).toHaveBeenCalledWith(mockSample.id);
    expect(result).toEqual(mockSample);
  });

  it('debe delegar create al servicio con el DTO recibido', () => {
    const dto: CreateSampleDto = {
      title: mockSample.title,
      description: mockSample.description,
      properties: mockSample.properties,
      sector: mockSample.sector,
    };
    mockSamplesService.create.mockReturnValue(mockSample);

    const result = controller.create(dto);

    expect(mockSamplesService.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockSample);
  });

  it('debe delegar update al servicio con el id y el DTO parcial', () => {
    const dto: UpdateSampleDto = { status: SampleStatus.DECOMMISSIONED };
    const updated = new Sample({
      id: mockSample.id,
      title: mockSample.title,
      description: mockSample.description,
      status: SampleStatus.DECOMMISSIONED,
      properties: mockSample.properties,
      collectedAt: mockSample.collectedAt,
      sector: mockSample.sector,
    });
    mockSamplesService.update.mockReturnValue(updated);

    const result = controller.update(mockSample.id, dto);

    expect(mockSamplesService.update).toHaveBeenCalledWith(mockSample.id, dto);
    expect(result).toEqual(updated);
  });

  it('debe delegar remove al servicio con el id recibido', () => {
    mockSamplesService.remove.mockReturnValue(mockSample);

    const result = controller.remove(mockSample.id);

    expect(mockSamplesService.remove).toHaveBeenCalledWith(mockSample.id);
    expect(result).toEqual(mockSample);
  });

  describe('Validación de DTOs con ValidationPipe', () => {
    const validationPipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    it('debe aceptar un CreateSampleDto válido', async () => {
      const payload = {
        title: 'Muestra mineral de prueba',
        description: 'Descripción científica válida para la muestra.',
        properties: [SampleProperty.CRYSTALLINE, SampleProperty.ORGANIC],
        sector: ExplorationSector.SUBSUELO_ALPHA,
      };

      const validated = await validationPipe.transform(payload, {
        type: 'body',
        metatype: CreateSampleDto,
      });

      expect(validated).toMatchObject(payload);
      expect(validated.title).toBe(payload.title);
    });

    it('debe rechazar enums inválidos, arreglo de propiedades vacío o duplicado y null en CreateSampleDto', async () => {
      await expect(
        validationPipe.transform(
          {
            title: 'ab',
            description: '',
            status: 'InvalidStatus',
            properties: [],
            sector: 'Otro Sector',
          },
          { type: 'body', metatype: CreateSampleDto },
        ),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validationPipe.transform(
          {
            title: 'Muestra duplicada',
            description: 'Contiene propiedades repetidas.',
            properties: [SampleProperty.ORGANIC, SampleProperty.ORGANIC],
            sector: ExplorationSector.ZONA_ABISAL,
          },
          { type: 'body', metatype: CreateSampleDto },
        ),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validationPipe.transform(
          {
            title: 'Muestra con status nulo',
            description: 'El campo opcional no debe aceptar null.',
            status: null,
            properties: [SampleProperty.VOLATILE],
            sector: ExplorationSector.CRATER_NORTE,
          },
          { type: 'body', metatype: CreateSampleDto },
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe aceptar un UpdateSampleDto parcial válido y rechazar null o campos desconocidos', async () => {
      const validUpdate = await validationPipe.transform(
        { status: SampleStatus.CATALOGED },
        { type: 'body', metatype: UpdateSampleDto },
      );
      expect(validUpdate.status).toBe(SampleStatus.CATALOGED);

      await expect(
        validationPipe.transform(
          { title: null },
          { type: 'body', metatype: UpdateSampleDto },
        ),
      ).rejects.toThrow(BadRequestException);

      await expect(
        validationPipe.transform(
          { unknownField: 'valor' },
          { type: 'body', metatype: UpdateSampleDto },
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
