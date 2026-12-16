import SystemSettings from '@/models/SystemSettings';
import User from '@/models/User';

/**
 * Matches two phone numbers either exactly or by their trailing 10 digits.
 */
export function isPhoneMatch(phoneA, phoneB) {
  if (!phoneA || !phoneB) return false;
  if (String(phoneA) === String(phoneB)) return true;
  const cleanA = String(phoneA).replace(/[^0-9]/g, '');
  const cleanB = String(phoneB).replace(/[^0-9]/g, '');
  return cleanA.length >= 10 && cleanB.length >= 10 && cleanA.slice(-10) === cleanB.slice(-10);
}

function isHttpProfilePicture(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value) && value.length < 2000;
}

/**
 * Returns unseen Top 10 popup info for the given user phone for the latest ended cycle, or null.
 */
export async function getUnseenTop10Entry(phone) {
  if (!phone) return null;
  const cycleState = await SystemSettings.findOne({ key: 'mystery_box_cycle' })
    .select('value.cycleEndedAt value.top10Winners')
    .lean();

  const cycleEndedAt = cycleState?.value?.cycleEndedAt;
  const top10Winners = cycleState?.value?.top10Winners;
  if (!cycleEndedAt || !Array.isArray(top10Winners) || top10Winners.length === 0) {
    return null;
  }

  const entry = top10Winners.find(w => isPhoneMatch(w.phone, phone));
  if (!entry || entry.seen) {
    return null;
  }

  let name = entry.name || '';
  let profilePicture = isHttpProfilePicture(entry.profilePicture) ? entry.profilePicture : '';

  // Enrich from live user profile when stored winner data is incomplete
  if (!name || !profilePicture) {
    try {
      const clean = String(phone).replace(/[^0-9]/g, '').slice(-10);
      const matched = await User.findOne({
        $or: [
          { phone },
          { phone: entry.phone },
          ...(clean.length >= 10 ? [{ phone: { $regex: `${clean}$` } }] : [])
        ]
      })
        .select('name profilePicture')
        .lean();

      if (matched) {
        if (!name) name = matched.name || '';
        if (!profilePicture && isHttpProfilePicture(matched.profilePicture)) {
          profilePicture = matched.profilePicture;
        }
      }
    } catch (err) {
      console.warn('Failed to enrich top10 popup profile:', err.message);
    }
  }

  return {
    cycleEndedAt,
    rank: entry.rank || null,
    name,
    profilePicture
  };
}

/**
 * Marks the given user's Top 10 cycle-end popup as seen in SystemSettings.
 */
export async function markTop10EntrySeen(phone, cycleEndedAt) {
  if (!phone) return false;
  const cycleState = await SystemSettings.findOne({ key: 'mystery_box_cycle' });
  if (!cycleState?.value || !Array.isArray(cycleState.value.top10Winners)) {
    return false;
  }

  if (
    cycleEndedAt &&
    cycleState.value.cycleEndedAt &&
    new Date(cycleEndedAt).getTime() !== new Date(cycleState.value.cycleEndedAt).getTime()
  ) {
    return false;
  }

  const idx = cycleState.value.top10Winners.findIndex(w => isPhoneMatch(w.phone, phone));
  if (idx === -1) return false;

  if (!cycleState.value.top10Winners[idx].seen) {
    cycleState.value.top10Winners[idx].seen = true;
    cycleState.markModified('value.top10Winners');
    await cycleState.save();
  }
  return true;
}
