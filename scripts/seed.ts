import { db } from '../src/db/index';
import { games, stores } from '../src/db/schema';
import { mockGames } from '../lib/mockData';
import { randomUUID } from 'crypto';

async function seed() {
  console.log('Starting seeding...');
  
  // Insert stores
  const storesToCreate = [
    { id: randomUUID(), name: 'Steam', slug: 'steam' },
    { id: randomUUID(), name: 'Epic Games', slug: 'epic' },
    { id: randomUUID(), name: 'GOG', slug: 'gog' },
    { id: randomUUID(), name: 'Nuuvem', slug: 'nuuvem' },
  ];
  
  const storeMap = new Map();
  for (const st of storesToCreate) {
    try {
      const [newStore] = await db.insert(stores).values(st).returning({ id: stores.id });
      storeMap.set(st.name, newStore.id);
    } catch (e) {
      // Ignore if exists
    }
  }
  
  for (const mock of mockGames) {
    try {
      // Create game
      await db.insert(games).values({
        id: randomUUID(),
        slug: mock.slug,
        title: mock.title,
        description: mock.description,
        coverImageUrl: mock.coverUrl,
        releaseDate: mock.releaseDate,
        developer: mock.developer,
        publisher: mock.publisher,
        rating: mock.rating || null,
      });

    } catch (e) {
      console.error('Error inserting game', mock.slug, e);
    }
  }

  console.log('Seeding finished!');
  process.exit(0);
}

seed().catch(console.error);
