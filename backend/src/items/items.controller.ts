import { Controller, Get, Query, Logger } from '@nestjs/common';
import { ItemsService } from './items.service';
import { GetItemsQueryDto } from './dto/get-items-query.dto';
import { ItemResponseDto } from './dto/item-response.dto';

@Controller('items')
export class ItemsController {
  private readonly logger = new Logger(ItemsController.name);

  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  async findAll(@Query() query: GetItemsQueryDto): Promise<ItemResponseDto[]> {
    const startTime = Date.now();
    try {
      const result = await this.itemsService.findAll(query);
      const duration = Date.now() - startTime;
      this.logger.log(
        `GET /items - limit: ${query.limit || 10}, offset: ${query.offset || 0}, duration: ${duration}ms, items: ${result.length}`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `GET /items - ERROR after ${duration}ms: ${error.message}`,
      );
      throw error;
    }
  }
}


