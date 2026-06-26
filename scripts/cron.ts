/**
 * Cloudflare Cron Triggers Simulation
 * 
 * In production, these will be invoked by Cloudflare Workers Scheduled events.
 * For example:
 * 
 * export default {
 *   async scheduled(event, env, ctx) {
 *     switch (event.cron) {
 *       case "0 * * * *":
 *         await syncPromotions(env);
 *         break;
 *       case "30 * * * *":
 *         await syncFreeGames(env);
 *         break;
 *     }
 *   }
 * }
 */

import { db } from '../src/db/index';
import { syncLogs, collectionErrors, games, deals as dealsTable, stores as storesTable } from '../src/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

const CHEAPSHARK_API = 'https://www.cheapshark.com/api/1.0';

export async function syncPromotions(env?: any) {
  const logId = randomUUID();
  console.log(`[CRON] Starting syncPromotions - ${logId}`);
  
  await db.insert(syncLogs).values({
    id: logId,
    type: 'deals',
    status: 'running',
    startedAt: new Date(),
  });

  try {
    console.log(`[CRON] Fetching stores...`);
    const storesRes = await fetch(`${CHEAPSHARK_API}/stores`, {
      headers: {
        'User-Agent': 'GarimpoGamer/1.0 (Integration Test)'
      }
    });
    const storesData = await storesRes.json();
    
    // Sync stores
    for (const store of storesData) {
      if (store.isActive === 1) {
        try {
          await db.insert(storesTable).values({
            id: store.storeID,
            name: store.storeName,
            slug: store.storeName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            logoUrl: `https://www.cheapshark.com${store.images.logo}`,
            isActive: true,
          }).onConflictDoNothing();
        } catch (e) {
          // Ignore unique constraint violations
        }
      }
    }

    console.log(`[CRON] Fetching deals...`);
    const dealsRes = await fetch(`${CHEAPSHARK_API}/deals?onSale=1&pageSize=50&sortBy=Deal%20Rating`, {
      headers: {
        'User-Agent': 'GarimpoGamer/1.0 (Integration Test)'
      }
    });
    const dealsData = await dealsRes.json();

    if (!Array.isArray(dealsData)) {
      console.error('[CRON] Deals API response is not an array:', dealsData);
      throw new Error('Invalid deals API response');
    }

    let processed = 0;
    for (const deal of dealsData) {
      // Upsert game
      try {
        await db.insert(games).values({
          id: deal.gameID,
          slug: deal.title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + deal.gameID,
          title: deal.title,
          coverImageUrl: deal.thumb,
          rating: deal.steamRatingPercent ? parseFloat(deal.steamRatingPercent) / 10 : null,
          releaseDate: deal.releaseDate ? new Date(deal.releaseDate * 1000).toISOString() : null,
          isActive: true
        }).onConflictDoNothing();

        // Check if store exists
        const storeExists = storesData.find((s: any) => s.storeID === deal.storeID);
        if (!storeExists) continue;

        // Upsert deal
        await db.insert(dealsTable).values({
          id: deal.dealID,
          gameId: deal.gameID,
          storeId: deal.storeID,
          originalPrice: parseFloat(deal.normalPrice),
          currentPrice: parseFloat(deal.salePrice),
          discountPercent: Math.round(parseFloat(deal.savings)),
          currency: 'USD',
          storeUrl: `https://www.cheapshark.com/redirect?dealID=${deal.dealID}`,
          createdAt: new Date(),
        }).onConflictDoNothing();

        processed++;
      } catch (e: any) {
        console.error(`Error processing deal ${deal.title}`, e);
      }
    }
    
    console.log(`[CRON] Syncing promotions completed! Processed: ${processed}`);
    
    await db.update(syncLogs).set({
      status: 'success',
      finishedAt: new Date(),
      itemsProcessed: processed,
    }).where(eq(syncLogs.id, logId));

  } catch (error: any) {
    console.error(`[CRON] Error in syncPromotions`, error);
    
    await db.update(syncLogs).set({
      status: 'failed',
      finishedAt: new Date(),
      errorMessage: error.message,
    }).where(eq(syncLogs.id, logId));

    await db.insert(collectionErrors).values({
      id: randomUUID(),
      syncLogId: logId,
      errorMessage: error.message,
      createdAt: new Date(),
    });
  }
}

export async function syncFreeGames(env?: any) {
  // Similar logic to fetch 100% off deals
  console.log(`[CRON] Starting syncFreeGames`);
  try {
    const dealsRes = await fetch(`${CHEAPSHARK_API}/deals?upperPrice=0&pageSize=20`, {
      headers: {
        'User-Agent': 'GarimpoGamer/1.0 (Integration Test)'
      }
    });
    const dealsData = await dealsRes.json();

    if (!Array.isArray(dealsData)) {
      console.error('[CRON] Deals API response is not an array (Free):', dealsData);
      throw new Error('Invalid free deals API response');
    }

    for (const deal of dealsData) {
      await db.insert(games).values({
        id: deal.gameID,
        slug: deal.title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + deal.gameID,
        title: deal.title,
        coverImageUrl: deal.thumb,
        rating: deal.steamRatingPercent ? parseFloat(deal.steamRatingPercent) / 10 : null,
        releaseDate: deal.releaseDate ? new Date(deal.releaseDate * 1000).toISOString() : null,
        isActive: true
      }).onConflictDoNothing();

      await db.insert(dealsTable).values({
        id: deal.dealID,
        gameId: deal.gameID,
        storeId: deal.storeID,
        originalPrice: parseFloat(deal.normalPrice),
        currentPrice: 0,
        discountPercent: 100,
        currency: 'USD',
        storeUrl: `https://www.cheapshark.com/redirect?dealID=${deal.dealID}`,
        createdAt: new Date(),
      }).onConflictDoNothing();
    }
    console.log(`[CRON] syncFreeGames completed`);
  } catch (error) {
    console.error(`[CRON] Error in syncFreeGames`, error);
  }
}

export async function syncDemos(env?: any) {
  // Free games can serve as placeholder for demos in this mock API
}

// Quick entry point to run all jobs locally
async function runAll() {
  await syncPromotions();
  await syncFreeGames();
  console.log('Done!');
}

if (typeof require !== 'undefined' && require.main === module) {
  runAll();
}
