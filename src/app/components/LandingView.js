'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import PayoutsCarousel from '@/components/PayoutsCarousel'
import MemberReviews from '@/components/MemberReviews'

const PLAN_DATA = [
  {
    name: 'Basic',
    icon: '🟢',
    usd: '$5',
    pkr: 'Rs 1,500',
    tagline: 'Perfect for Beginners',
    badge: null,
    isPopular: false,
    features: ['Daily Earning', 'Direct commission', 'Referral Rewards', 'Fast Withdrawal', '24/7 Support']
  },
  {
    name: 'Standard',
    icon: '🔵',
    usd: '$10',
    pkr: 'Rs 3,000',
    tagline: 'Best for Regular Earners',
    badge: 'Most popular',
    isPopular: true,
    features: ['Higher Daily Earning', 'More Daily Tasks', 'Better Referral Rewards', 'Fast Withdrawal', 'Priority Support', 'Direct commission', 'Indirect commission']
  },
  {
    name: 'Diamond',
    icon: '💎',
    usd: '$20',
    pkr: 'Rs 6,000',
    tagline: 'Grow Your Income Faster',
    badge: null,
    isPopular: false,
    features: ['Increased Daily Earning', 'Higher Referral Bonuses', 'Premium Features', 'Priority Withdrawal', 'Direct commission', 'Indirect commission', '24/7 Support']
  },
  {
    name: 'Pro',
    icon: '🟣',
    usd: '$30',
    pkr: 'Rs 9,000',
    tagline: 'For Serious Earners',
    badge: null,
    isPopular: false,
    features: ['High Daily Earnings', 'Bigger Referral Rewards', 'Advanced Features', 'Faster Withdrawals', 'Premium Support', 'Direct commission', 'Indirect commission']
  },
  {
    name: 'Premium',
    icon: '👑',
    usd: '$40',
    pkr: 'Rs 12,000',
    tagline: 'Maximum Value & Benefits',
    badge: null,
    isPopular: false,
    features: ['Excellent Daily Earnings', 'Exclusive Rewards', 'VIP Benefits', 'Priority Support', 'Fast Withdrawals', 'Direct commission', 'Indirect commission', 'Downline Commission']
  },
  {
    name: 'Legend',
    icon: '🌟',
    usd: '$50',
    pkr: 'Rs 15,000',
    tagline: 'Ultimate Membership Experience',
    badge: null,
    isPopular: false,
    features: ['Highest Daily Earnings', 'Maximum Referral Rewards', 'Exclusive VIP Features', 'Fastest Withdrawals', 'Dedicated Premium Support', 'Direct commission', 'Indirect commission', 'Downline Commission']
  }
]

export default function LandingView() {
  const router = useRouter()
  const [currency, setCurrency] = useState('PKR')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleGetStarted = (planName) => {
    router.push(`/register?plan=${encodeURIComponent(planName)}`)
  }

  return (
    <div className="meridian" style={{ minHeight: '100vh', background: 'radial-gradient(1100px 600px at 10% -5%, rgba(59, 130, 246, 0.14), transparent 55%), radial-gradient(900px 500px at 90% 10%, rgba(212, 160, 36, 0.08), transparent 55%), linear-gradient(180deg, #f4f9ff 0%, #e7f0fb 100%)' }}>

      {/* ── Top Nav ── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: scrolled ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(18px)',
        borderBottom: '1px solid var(--border-soft)',
        padding: '0 5%',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '68px', transition: 'all 0.3s ease'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/logo.jpg" alt="HMHPro" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #d4a024' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#0f2342', lineHeight: 1.1 }}>HMHPro</div>
            <div style={{ fontSize: '11px', color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Earning Platform</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            onClick={() => setCurrency(c => c === 'PKR' ? 'USD' : 'PKR')}
            style={{
              background: '#e0edff', border: '1px solid #bfdbfe',
              color: '#1e40af', borderRadius: '8px', padding: '6px 14px',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
              fontFamily: 'inherit'
            }}
          >
            {currency === 'PKR' ? '🇵🇰 PKR' : '💵 USD'}
          </button>
          <Link href="/login" style={{
            padding: '9px 24px', borderRadius: '8px',
            background: 'linear-gradient(135deg, #f7d560, #e5a91a)',
            color: '#181205', fontSize: '14px', fontWeight: 700, textDecoration: 'none',
            boxShadow: '0 4px 16px rgba(212,160,36,0.28)'
          }}>
            Sign In
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ textAlign: 'center', padding: '70px 5% 40px', maxWidth: '980px', margin: '0 auto' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: '#fef7db', border: '1px solid #e5be53',
          borderRadius: '100px', padding: '6px 18px', marginBottom: '24px',
          fontSize: '13.5px', color: '#92400e', fontWeight: 600
        }}>
          🏆 Number #1 Earning Platform in Pakistan
        </div>

        <h1 style={{
          fontSize: 'clamp(32px, 5.5vw, 58px)', fontWeight: 800, lineHeight: 1.15,
          color: '#0f2342', margin: '0 0 18px', fontFamily: 'var(--font-fraunces, serif)'
        }}>
          Choose the plan that&apos;s right for you.
        </h1>

        <p style={{ color: 'var(--text-dim)', fontSize: 'clamp(14.5px, 2vw, 17px)', lineHeight: 1.6, maxWidth: '780px', margin: '0 auto 16px' }}>
          Number #1 earning platform in Pakistan for the last 3 years — gain the trust of millions of clients. Select the plan and earn according to your membership.
        </p>
      </section>

      {/* ── Plans Grid ── */}
      <section id="plans" style={{ padding: '20px 5% 80px', maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {PLAN_DATA.map((plan) => {
            const priceDisplay = currency === 'USD' ? plan.usd : plan.pkr
            return (
              <div
                key={plan.name}
                style={{
                  background: 'var(--surface)',
                  border: plan.isPopular ? '1.5px solid #e5be53' : '1px solid var(--border)',
                  borderRadius: '18px', padding: '30px 24px', position: 'relative',
                  display: 'flex', flexDirection: 'column',
                  boxShadow: plan.isPopular ? '0 10px 30px rgba(212,160,36,0.16)' : '0 6px 20px rgba(15,38,72,0.06)',
                  transition: 'all 0.25s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = '#2563eb' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = plan.isPopular ? '#e5be53' : 'var(--border)' }}
              >
                {plan.badge && (
                  <div style={{
                    position: 'absolute', top: '-13px', left: '50%', transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #f7d560, #e5a91a)', color: '#181205',
                    padding: '4px 16px', borderRadius: '100px', fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap',
                    boxShadow: '0 4px 12px rgba(212,160,36,0.3)'
                  }}>
                    {plan.badge}
                  </div>
                )}

                {/* Icon + Name */}
                <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                  <div style={{ fontSize: '36px', marginBottom: '6px' }}>{plan.icon}</div>
                  <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text)' }}>{plan.name}</h3>
                </div>

                {/* Price */}
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '36px', fontWeight: 800, color: plan.isPopular ? 'var(--gold-bright)' : 'var(--gold)', fontFamily: 'monospace' }}>
                    {priceDisplay}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-faint)', marginLeft: '6px' }}>one-time</span>
                </div>

                {/* Tagline */}
                <div style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '13px', marginBottom: '22px' }}>{plan.tagline}</div>

                {/* Divider */}
                <div style={{ height: '1px', background: 'var(--border-soft)', marginBottom: '20px' }} />

                {/* Features */}
                <div style={{ flex: 1, marginBottom: '26px' }}>
                  {plan.features.map((feat, fi) => (
                    <div key={fi} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 0', fontSize: '13.5px', color: 'var(--text-dim)' }}>
                      <div style={{
                        width: '18px', height: '18px', borderRadius: '4px',
                        background: 'rgba(79, 174, 130, 0.15)', border: '1px solid rgba(79, 174, 130, 0.4)',
                        color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '11px', flexShrink: 0, fontWeight: 'bold'
                      }}>✓</div>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <button
                  onClick={() => handleGetStarted(plan.name)}
                  style={{
                    width: '100%', padding: '14px', borderRadius: '10px',
                    border: plan.isPopular ? 'none' : '1px solid #bfdbfe',
                    background: plan.isPopular ? 'linear-gradient(135deg, #f7d560, #e5a91a)' : '#eff6ff',
                    color: plan.isPopular ? '#181205' : '#1e40af',
                    fontWeight: 700, fontSize: '15px', cursor: 'pointer', transition: 'all 0.2s ease',
                    boxShadow: plan.isPopular ? '0 4px 18px rgba(212,160,36,0.28)' : 'none',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #f7d560, #e5a91a)'; e.currentTarget.style.color = '#181205'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(212,160,36,0.32)' }}
                  onMouseLeave={e => { if (!plan.isPopular) { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.color = '#1e40af'; e.currentTarget.style.boxShadow = 'none' } }}
                >
                  Get Started
                </button>
              </div>
            )
          })}
        </div>
      </section>

      <PayoutsCarousel />
      <MemberReviews />

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid var(--border-soft)', padding: '30px 5%', textAlign: 'center', color: 'var(--text-faint)', fontSize: '13.5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <img src="/logo.jpg" alt="HMHPro" style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #d4a024' }} />
          <span style={{ fontWeight: 700, color: '#0f2342' }}>HMHPro</span>
        </div>
        <div>© {new Date().getFullYear()} HMHPro. All rights reserved. Pakistan&apos;s #1 Earning Platform.</div>
      </footer>
    </div>
  )
}
