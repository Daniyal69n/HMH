import { connectDB } from '@/lib/mongodb';
import SystemSettings from '@/models/SystemSettings';

const SETTINGS_KEY = 'payout_screenshots';

async function getScreenshots() {
  const setting = await SystemSettings.findOne({ key: SETTINGS_KEY }).lean();
  const value = setting?.value;
  return Array.isArray(value) ? value : [];
}

export async function GET() {
  try {
    await connectDB();
    const screenshots = await getScreenshots();
    return Response.json(screenshots, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0'
      }
    });
  } catch (error) {
    console.warn('Payout screenshots fetch failed:', error.message);
    return Response.json([]);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const imageUrl = String(body.imageUrl || '').trim();

    if (!imageUrl) {
      return Response.json({ message: 'imageUrl is required' }, { status: 400 });
    }

    const screenshots = await getScreenshots();
    const item = {
      id: `ps_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      imageUrl,
      createdAt: new Date().toISOString()
    };

    const next = [item, ...screenshots];
    await SystemSettings.findOneAndUpdate(
      { key: SETTINGS_KEY },
      {
        value: next,
        description: 'WhatsApp payout screenshots for public carousel'
      },
      { upsert: true, new: true }
    );

    return Response.json({ success: true, item, screenshots: next });
  } catch (error) {
    console.error('Payout screenshot create error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ message: 'id is required' }, { status: 400 });
    }

    const screenshots = await getScreenshots();
    const next = screenshots.filter((item) => item.id !== id);

    await SystemSettings.findOneAndUpdate(
      { key: SETTINGS_KEY },
      {
        value: next,
        description: 'WhatsApp payout screenshots for public carousel'
      },
      { upsert: true, new: true }
    );

    return Response.json({ success: true, screenshots: next });
  } catch (error) {
    console.error('Payout screenshot delete error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}
