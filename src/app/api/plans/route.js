import { connectDB } from '@/lib/mongodb';
import InvestmentPlan from '@/models/InvestmentPlan';

const DEFAULT_PLANS = [
  {
    name: 'Basic',
    image: 'basic.png',
    investAmount: 'Rs1,500',
    pricePKR: 1500,
    dailyIncome: 'Rs50',
    validity: 'Lifetime',
    color: 'from-green-400 to-green-600',
    description: 'Perfect for Beginners',
    features: [
      'Daily Earning',
      'Direct commission',
      'Referral Rewards',
      'Fast Withdrawal',
      '24/7 Support'
    ],
    isActive: true,
    order: 1
  },
  {
    name: 'Standard',
    image: 'standard.png',
    investAmount: 'Rs3,000',
    pricePKR: 3000,
    dailyIncome: 'Rs100',
    validity: 'Lifetime',
    color: 'from-blue-400 to-blue-600',
    description: 'Best for Regular Earners',
    features: [
      'Higher Daily Earning',
      'More Daily Tasks',
      'Better Referral Rewards',
      'Fast Withdrawal',
      'Priority Support',
      'Direct commission',
      'Indirect commission'
    ],
    isActive: true,
    order: 2
  },
  {
    name: 'Diamond',
    image: 'diamond.png',
    investAmount: 'Rs6,000',
    pricePKR: 6000,
    dailyIncome: 'Rs200',
    validity: 'Lifetime',
    color: 'from-purple-400 to-purple-600',
    description: 'Grow Your Income Faster',
    features: [
      'Increased Daily Earning',
      'Higher Referral Bonuses',
      'Premium Features',
      'Priority Withdrawal',
      'Direct commission',
      'Indirect commission',
      '24/7 Support'
    ],
    isActive: true,
    order: 3
  },
  {
    name: 'Pro',
    image: 'pro.png',
    investAmount: 'Rs9,000',
    pricePKR: 9000,
    dailyIncome: 'Rs300',
    validity: 'Lifetime',
    color: 'from-indigo-400 to-indigo-600',
    description: 'For Serious Earners',
    features: [
      'High Daily Earnings',
      'Bigger Referral Rewards',
      'Advanced Features',
      'Faster Withdrawals',
      'Premium Support',
      'Direct commission',
      'Indirect commission'
    ],
    isActive: true,
    order: 4
  },
  {
    name: 'Premium',
    image: 'premium.png',
    investAmount: 'Rs12,000',
    pricePKR: 12000,
    dailyIncome: 'Rs400',
    validity: 'Lifetime',
    color: 'from-red-400 to-red-600',
    description: 'Maximum Value & Benefits',
    features: [
      'Excellent Daily Earnings',
      'Exclusive Rewards',
      'VIP Benefits',
      'Priority Support',
      'Fast Withdrawals',
      'Direct commission',
      'Indirect commission',
      'Downline Commission'
    ],
    isActive: true,
    order: 5
  },
  {
    name: 'Legend',
    image: 'legend.png',
    investAmount: 'Rs15,000',
    pricePKR: 15000,
    dailyIncome: 'Rs500',
    validity: 'Lifetime',
    color: 'from-yellow-400 to-yellow-600',
    description: 'Ultimate Membership Experience',
    features: [
      'Highest Daily Earnings',
      'Maximum Referral Rewards',
      'Exclusive VIP Features',
      'Fastest Withdrawals',
      'Dedicated Premium Support',
      'Direct commission',
      'Indirect commission',
      'Downline Commission'
    ],
    isActive: true,
    order: 6
  }
];

function parsePricePKR(investAmount, pricePKR) {
  if (typeof pricePKR === 'number' && pricePKR > 0) return pricePKR;
  const n = parseFloat(String(investAmount || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function formatInvestAmount(pricePKR) {
  return `Rs${Number(pricePKR || 0).toLocaleString('en-US')}`;
}

async function ensurePlansSeeded() {
  // Self-healing: if wrong Neo Earner plans exist, wipe them out so they get recreated correctly
  const wrongPlans = await InvestmentPlan.countDocuments({ name: { $regex: 'Neo Earner' } });
  if (wrongPlans > 0) {
    await InvestmentPlan.deleteMany({});
  }

  const existingPlans = await InvestmentPlan.countDocuments();
  if (existingPlans === 0) {
    await InvestmentPlan.insertMany(DEFAULT_PLANS);
    console.log('Default investment plans created automatically');
    return;
  }

  // Backfill pricePKR / features for older plan docs
  const plans = await InvestmentPlan.find({}).lean();
  for (const plan of plans) {
    const defaults = DEFAULT_PLANS.find(
      (d) => d.name.toLowerCase() === String(plan.name || '').toLowerCase()
    );
    const updates = {};
    const pricePKR = parsePricePKR(plan.investAmount, plan.pricePKR);
    if (!plan.pricePKR || plan.pricePKR !== pricePKR) {
      updates.pricePKR = pricePKR || defaults?.pricePKR || 0;
    }
    if (!plan.investAmount && updates.pricePKR) {
      updates.investAmount = formatInvestAmount(updates.pricePKR);
    }
    if ((!plan.features || plan.features.length === 0) && defaults?.features) {
      updates.features = defaults.features;
    }
    if (Object.keys(updates).length > 0) {
      await InvestmentPlan.updateOne({ _id: plan._id }, { $set: updates });
    }
  }
}

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');

    let query = {};

    if (active === 'true') {
      query.isActive = true;
    }

    await ensurePlansSeeded();

    const plans = await InvestmentPlan.find(query).sort({ order: 1, name: 1 }).lean();

    return Response.json(plans, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.warn('Plans fetch connection failed (offline mode):', error.message);
    return Response.json(DEFAULT_PLANS.map((p, i) => ({ ...p, _id: `fallback_${i + 1}` })));
  }
}

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      name,
      image,
      investAmount,
      dailyIncome,
      validity,
      color,
      description,
      features,
      pricePKR,
      order
    } = body;

    if (!name || (!investAmount && !pricePKR) || !dailyIncome || !validity) {
      return Response.json(
        { message: 'Name, investment amount, daily income, and validity are required' },
        { status: 400 }
      );
    }

    const resolvedPrice = parsePricePKR(investAmount, Number(pricePKR));
    const plan = await InvestmentPlan.create({
      name,
      image: image || 'car1.jpeg',
      investAmount: investAmount || formatInvestAmount(resolvedPrice),
      pricePKR: resolvedPrice,
      dailyIncome,
      validity,
      color: color || 'from-purple-500 to-purple-700',
      description: description || '',
      features: Array.isArray(features) ? features : [],
      isActive: true,
      order: typeof order === 'number' ? order : 0
    });

    return Response.json({ plan });
  } catch (error) {
    console.error('Plan creation error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();

    const { id, ...updateData } = await request.json();

    if (!id) {
      return Response.json({ message: 'Plan ID is required' }, { status: 400 });
    }

    if (updateData.pricePKR != null || updateData.investAmount != null) {
      const resolvedPrice = parsePricePKR(updateData.investAmount, Number(updateData.pricePKR));
      updateData.pricePKR = resolvedPrice;
      updateData.investAmount = formatInvestAmount(resolvedPrice);
    }

    if (updateData.features != null && !Array.isArray(updateData.features)) {
      updateData.features = String(updateData.features)
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean);
    }

    const plan = await InvestmentPlan.findByIdAndUpdate(id, updateData, { new: true });

    if (!plan) {
      return Response.json({ message: 'Plan not found' }, { status: 404 });
    }

    return Response.json({ plan });
  } catch (error) {
    console.error('Plan update error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const planId = searchParams.get('id');

    if (!planId) {
      return Response.json({ message: 'Plan ID is required' }, { status: 400 });
    }

    const plan = await InvestmentPlan.findByIdAndDelete(planId);

    if (!plan) {
      return Response.json({ message: 'Plan not found' }, { status: 404 });
    }

    return Response.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    console.error('Plan deletion error:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}
