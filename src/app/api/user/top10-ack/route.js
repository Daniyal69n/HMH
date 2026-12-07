import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getUnseenTop10Entry, markTop10EntrySeen } from '@/lib/top10Helper';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (!phone) {
      return NextResponse.json({ top10Popup: null }, { status: 400 });
    }

    const top10Popup = await getUnseenTop10Entry(phone);
    return NextResponse.json({ top10Popup });
  } catch (error) {
    console.error('GET /api/user/top10-ack error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const { phone, cycleEndedAt } = await request.json();

    if (!phone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    const updated = await markTop10EntrySeen(phone, cycleEndedAt);
    return NextResponse.json({ success: true, updated });
  } catch (error) {
    console.error('POST /api/user/top10-ack error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
