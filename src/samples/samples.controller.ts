import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateSampleDto, UpdateSampleDto } from './dto/index.js';
import { Sample } from './entities/sample.entity.js';
import { ExplorationSector, SampleStatus } from './enums/index.js';
import { SamplesService } from './samples.service.js';

/**
 * Controlador REST encargado de exponer las operaciones CRUD para el catálogo
 * de muestras geológicas y anomalías biológicas en la ruta `/samples`.
 */
@Controller('samples')
export class SamplesController {
  /**
   * Inicializa el controlador inyectando el servicio de dominio de muestras.
   *
   * @param samplesService Servicio de gestión del catálogo de muestras.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Lista todas las muestras catalogadas, con soporte opcional para filtrar
   * por estado o sector de exploración mediante parámetros de consulta.
   *
   * @param status Estado opcional para filtrar resultados.
   * @param sector Sector o bioma opcional para filtrar resultados.
   * @returns Arreglo de muestras que cumplen los criterios indicados.
   */
  @Get()
  findAll(
    @Query('status') status?: SampleStatus,
    @Query('sector') sector?: ExplorationSector,
  ): Sample[] {
    return this.samplesService.findAll({ status, sector });
  }

  /**
   * Consulta el detalle de una muestra específica por su identificador único.
   *
   * @param id Identificador único (UUID) de la muestra.
   * @returns La muestra solicitada si existe en el catálogo.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Registra una nueva muestra geológica o anomalía biológica en el catálogo.
   *
   * @param createSampleDto Datos validados de la nueva muestra.
   * @returns La muestra creada junto con su identificador generado.
   */
  @Post()
  create(@Body() createSampleDto: CreateSampleDto): Sample {
    return this.samplesService.create(createSampleDto);
  }

  /**
   * Actualiza parcialmente una muestra existente identificada por su UUID.
   *
   * @param id Identificador único (UUID) de la muestra a modificar.
   * @param updateSampleDto Conjunto de campos a actualizar.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, updateSampleDto);
  }

  /**
   * Elimina una muestra existente del catálogo activo.
   *
   * @param id Identificador único (UUID) de la muestra a eliminar.
   * @returns La muestra que fue eliminada del catálogo.
   */
  @Delete(':id')
  remove(@Param('id') id: string): Sample {
    return this.samplesService.remove(id);
  }
}
