import { AppDataSource } from '../../config/data-source';
import { Item } from '../../items/entities/item.entity';

async function seed() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    console.log('Database connection initialized');

    const itemRepository = AppDataSource.getRepository(Item);

    const count = await itemRepository.count();
    if (count >= 50000) {
      console.log(`Database already has ${count} items. Skipping seed.`);
      await AppDataSource.destroy();
      return;
    }

    console.log(`Current items count: ${count}`);
    console.log('Starting seed process...');

    const batchSize = 1000;
    const totalRecords = 50000;
    const batches = Math.ceil(totalRecords / batchSize);

    for (let i = 0; i < batches; i++) {
      const items: Partial<Item>[] = [];
      const startIndex = i * batchSize;
      const endIndex = Math.min(startIndex + batchSize, totalRecords);

      for (let j = startIndex; j < endIndex; j++) {
        items.push({
          name: `Item ${j + 1}`,
        });
      }

      await itemRepository.insert(items);
      console.log(`Inserted batch ${i + 1}/${batches} (${endIndex}/${totalRecords} records)`);
    }

    const finalCount = await itemRepository.count();
    console.log(`Seed completed! Total items: ${finalCount}`);

    await AppDataSource.destroy();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error during seed:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

seed();


