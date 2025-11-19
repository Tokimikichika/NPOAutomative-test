import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Repository } from 'typeorm';
import { Item } from './entities/item.entity';
import { GetItemsQueryDto } from './dto/get-items-query.dto';
import { ItemResponseDto } from './dto/item-response.dto';

@Injectable()
export class ItemsService {
  private readonly logger = new Logger(ItemsService.name);

  constructor(
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async findAll(query: GetItemsQueryDto): Promise<ItemResponseDto[]> {
    const { limit = 10, offset = 0, cursor } = query;
    const dbStartTime = Date.now();

    const cacheKey = cursor 
      ? `items:${limit}:cursor:${cursor}` 
      : `items:${limit}:offset:${offset}`;

    const cachedData = await this.cacheManager.get<ItemResponseDto[]>(cacheKey);
    if (cachedData) {
      this.logger.debug(`Cache HIT for key: ${cacheKey}`);
      return cachedData;
    }

    this.logger.debug(`Cache MISS for key: ${cacheKey}`);

    let items: Item[];

    if (cursor) {
      items = await this.itemsRepository
        .createQueryBuilder('item')
        .select(['item.id', 'item.name', 'item.created_at'])
        .where('item.created_at < :cursor', { cursor: new Date(cursor) })
        .orderBy('item.created_at', 'DESC')
        .limit(limit)
        .getMany();
    } else {
      items = await this.itemsRepository
        .createQueryBuilder('item')
        .select(['item.id', 'item.name', 'item.created_at'])
        .orderBy('item.created_at', 'DESC')
        .limit(limit)
        .offset(offset)
        .getMany();
    }

    const dbDuration = Date.now() - dbStartTime;
    this.logger.debug(`Database query took ${dbDuration}ms`);

    const result = items.map((item) => ({
      id: item.id,
      name: item.name,
      created_at: item.created_at,
    }));

    await this.cacheManager.set(cacheKey, result, 60000);

    return result;
  }
}

