import Counter from '@/models/Counter';
import User from '@/models/User';

/**
 * Returns the highest numeric HMH shortId currently assigned (e.g. 3231), or 999 if none.
 */
async function getMaxExistingShortIdNumber() {
  const agg = await User.aggregate([
    { $match: { shortId: { $regex: /^HMH[0-9]+$/ } } },
    {
      $project: {
        n: {
          $convert: {
            input: { $substrBytes: ['$shortId', 3, 20] },
            to: 'int',
            onError: 0,
            onNull: 0
          }
        }
      }
    },
    { $group: { _id: null, maxN: { $max: '$n' } } }
  ]);
  return agg[0]?.maxN || 999;
}

/**
 * Keep the counter at least as high as the max existing user shortId
 * so new registrations never collide with already-assigned IDs.
 */
async function syncCounterWithUsers() {
  const maxExisting = await getMaxExistingShortIdNumber();
  const floor = Math.max(999, maxExisting);

  const existing = await Counter.findById('shortId').lean();
  if (!existing) {
    await Counter.create({ _id: 'shortId', seq: floor });
  } else if ((existing.seq || 0) < floor) {
    await Counter.updateOne({ _id: 'shortId' }, { $set: { seq: floor } });
  }

  return floor;
}

/**
 * Atomically reserves the next sequential HMH shortId (HMH1000, HMH1001, ...).
 * Syncs with existing users first and retries if a rare collision still occurs.
 *
 * @returns {Promise<string>} e.g. "HMH3240"
 */
export async function getNextShortId() {
  try {
    await syncCounterWithUsers();

    for (let attempt = 0; attempt < 20; attempt++) {
      const counter = await Counter.findOneAndUpdate(
        { _id: 'shortId' },
        { $inc: { seq: 1 } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      let nextSeq = Number(counter?.seq) || 0;
      if (nextSeq < 1000) {
        await Counter.updateOne({ _id: 'shortId' }, { $set: { seq: 1000 } });
        nextSeq = 1000;
      }

      const shortId = `HMH${nextSeq}`;
      const taken = await User.exists({ shortId });
      if (!taken) return shortId;

      // Collision: counter was behind — sync again and retry
      console.warn(`[shortId] Collision on ${shortId}, retrying...`);
      await syncCounterWithUsers();
    }

    throw new Error('Unable to allocate a unique shortId after multiple attempts');
  } catch (error) {
    console.error('[shortId] Generation error:', error);

    // Last-resort unique ID — still verify against DB (never return a random colliding value)
    const maxExisting = await getMaxExistingShortIdNumber().catch(() => 999);
    for (let i = 1; i <= 50; i++) {
      const candidateNum = maxExisting + i;
      const candidate = `HMH${candidateNum}`;
      const taken = await User.exists({ shortId: candidate }).catch(() => true);
      if (!taken) {
        await Counter.updateOne(
          { _id: 'shortId' },
          { $max: { seq: candidateNum } },
          { upsert: true }
        ).catch(() => {});
        return candidate;
      }
    }

    throw error;
  }
}
