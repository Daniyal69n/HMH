import { connectDB } from '@/lib/mongodb';
import Review from '@/models/Review';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';

    const query = all ? {} : { isVisible: true };
    const reviews = await Review.find(query).sort({ createdAt: -1 }).lean().limit(all ? 500 : 100);

    return Response.json(reviews, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0'
      }
    });
  } catch (error) {
    console.warn('Reviews fetch failed:', error.message);
    return Response.json([]);
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const userPhone = String(body.userPhone || '').trim();
    const userId = String(body.userId || '').trim();

    if (!userPhone && !userId) {
      return Response.json({ message: 'Login required to submit a review' }, { status: 401 });
    }

    let user = null;
    if (userId && userId.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findById(userId).select('name phone profilePicture').lean();
    }
    if (!user && userPhone) {
      user = await User.findOne({ phone: userPhone }).select('name phone profilePicture').lean();
    }
    if (!user) {
      return Response.json({ message: 'Login required to submit a review' }, { status: 401 });
    }

    const name = String(body.name || user.name || '').trim();
    const text = String(body.text || '').trim();
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const profilePicture = String(body.profilePicture || user.profilePicture || '').trim();

    if (!name) {
      return Response.json({ message: 'Name is required' }, { status: 400 });
    }
    if (!text || text.length < 5) {
      return Response.json({ message: 'Please write a longer review' }, { status: 400 });
    }
    if (text.length > 1000) {
      return Response.json({ message: 'Review is too long (max 1000 characters)' }, { status: 400 });
    }

    const review = await Review.create({
      name,
      text,
      rating,
      profilePicture,
      userPhone: user.phone || userPhone,
      userId: String(user._id || userId),
      isVerified: true,
      isVisible: true
    });

    return Response.json({ success: true, review }, { status: 201 });
  } catch (error) {
    console.error('Review create error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return Response.json({ message: 'Review id is required' }, { status: 400 });
    }

    const allowed = {};
    if (updates.name != null) allowed.name = String(updates.name).trim();
    if (updates.text != null) allowed.text = String(updates.text).trim();
    if (updates.rating != null) {
      allowed.rating = Math.min(5, Math.max(1, Number(updates.rating) || 5));
    }
    if (updates.profilePicture != null) allowed.profilePicture = String(updates.profilePicture).trim();
    if (updates.isVerified != null) allowed.isVerified = Boolean(updates.isVerified);
    if (updates.isVisible != null) allowed.isVisible = Boolean(updates.isVisible);

    if (allowed.name === '') {
      return Response.json({ message: 'Name cannot be empty' }, { status: 400 });
    }
    if (allowed.text !== undefined && (!allowed.text || allowed.text.length < 5)) {
      return Response.json({ message: 'Please write a longer review' }, { status: 400 });
    }

    const review = await Review.findByIdAndUpdate(id, allowed, { new: true });
    if (!review) {
      return Response.json({ message: 'Review not found' }, { status: 404 });
    }

    return Response.json({ success: true, review });
  } catch (error) {
    console.error('Review update error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ message: 'Review id is required' }, { status: 400 });
    }

    const review = await Review.findByIdAndDelete(id);
    if (!review) {
      return Response.json({ message: 'Review not found' }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Review delete error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}
