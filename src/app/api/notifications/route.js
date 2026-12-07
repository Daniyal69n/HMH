import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import SystemSettings from '@/models/SystemSettings';

export const dynamic = 'force-dynamic';

const SETTINGS_KEY = 'admin_notifications';
const MAX_NOTIFICATIONS = 50;
const CACHE_TTL_MS = 30 * 1000;

let cachedNotifications = null;
let lastCacheTime = 0;

function invalidateCache() {
  cachedNotifications = null;
  lastCacheTime = 0;
}

export async function GET() {
  try {
    const now = Date.now();
    if (cachedNotifications && now - lastCacheTime < CACHE_TTL_MS) {
      return NextResponse.json(
        { notifications: cachedNotifications },
        {
          headers: {
            'Cache-Control': 'public, max-age=30',
            'X-Cache': 'HIT',
          },
        }
      );
    }

    await connectDB();
    const list = await SystemSettings.getSetting(SETTINGS_KEY, []);
    const notifications = Array.isArray(list) ? list : [];

    cachedNotifications = notifications;
    lastCacheTime = Date.now();

    return NextResponse.json(
      { notifications },
      {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'X-Cache': 'MISS',
        },
      }
    );
  } catch (error) {
    console.error('GET /api/notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const title = String(body?.title || '').trim();
    const description = String(body?.description || '').trim();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    const existing = await SystemSettings.getSetting(SETTINGS_KEY, []);
    const list = Array.isArray(existing) ? existing : [];

    const newNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: title.slice(0, 150),
      description: description.slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    const updated = [newNotification, ...list].slice(0, MAX_NOTIFICATIONS);
    await SystemSettings.setSetting(
      SETTINGS_KEY,
      updated,
      'Global broadcast notifications sent from Admin Panel'
    );

    invalidateCache();

    return NextResponse.json({
      success: true,
      notification: newNotification,
      notifications: updated,
    });
  } catch (error) {
    console.error('POST /api/notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await request.json();
        id = body?.id;
      } catch {
        // Ignore empty body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Notification ID is required' }, { status: 400 });
    }

    const existing = await SystemSettings.getSetting(SETTINGS_KEY, []);
    const list = Array.isArray(existing) ? existing : [];
    const updated = list.filter((item) => item && item.id !== id);

    await SystemSettings.setSetting(
      SETTINGS_KEY,
      updated,
      'Global broadcast notifications sent from Admin Panel'
    );

    invalidateCache();

    return NextResponse.json({ success: true, notifications: updated });
  } catch (error) {
    console.error('DELETE /api/notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
