'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import LandingPage from './components/LandingView'
import Loader from '@/components/Loader'
import Cropper from 'react-easy-crop'
import PayoutsCarousel from '@/components/PayoutsCarousel'
import MemberReviews from '@/components/MemberReviews'

const getCroppedImg = (imageSrc, pixelCrop) => {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.src = imageSrc
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = pixelCrop.width
      canvas.height = pixelCrop.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      )
      resolve(canvas.toDataURL('image/jpeg', 0.6))
    }
    image.onerror = (e) => reject(e)
  })
}

const EMPTY_PROFILE = {
  name: '',
  email: '',
  username: '',
  city: '',
  address: ''
}

function loadStoredProfile() {
  if (typeof window === 'undefined') return { ...EMPTY_PROFILE }

  let merged = { ...EMPTY_PROFILE }

  try {
    const userData = localStorage.getItem('user')
    if (userData) {
      const user = JSON.parse(userData)
      merged = {
        ...merged,
        name: user.name || '',
        email: user.email || '',
        username: user.phone || '',
        phone: user.phone || '',
        _id: user._id || ''
      }
    }
  } catch { }

  try {
    const savedProfile = localStorage.getItem('hmh-profile')
    if (savedProfile) {
      const saved = JSON.parse(savedProfile)
      merged = {
        ...merged,
        ...saved
      }
    }
  } catch { }

  return merged
}

export default function Page() {
  const router = useRouter()
  const [isAppLoading, setIsAppLoading] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIsAppLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])
  const [page, setPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [seenNotificationIds, setSeenNotificationIds] = useState([])
  const [highlightNotifIds, setHighlightNotifIds] = useState([])
  const bellWrapRef = useRef(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const spinTimer = useRef(null)

  const [cropImageSrc, setCropImageSrc] = useState(null)
  const [showCropModal, setShowCropModal] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const handleCropSave = async () => {
    try {
      const croppedImage = await getCroppedImg(cropImageSrc, croppedAreaPixels)
      setProfileDraft(prev => ({ ...prev, profilePicture: croppedImage }))
      setShowCropModal(false)
      setCropImageSrc(null)
    } catch (e) {
      console.error(e)
      showToast('Failed to crop image')
    }
  }

  const [currency, setCurrency] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hmh-currency') || 'USD'
    }
    return 'USD'
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('hmh-currency', currency)
    }
  }, [currency])

  const [withdrawHistory, setWithdrawHistory] = useState([])
  const [wdAmount, setWdAmount] = useState('')
  const [wdMethod, setWdMethod] = useState('')
  const [wdName, setWdName] = useState('')
  const [wdAccount, setWdAccount] = useState('')
  const [wdSubmitting, setWdSubmitting] = useState(false)

  const [profile, setProfile] = useState(() => loadStoredProfile())
  const [profileDraft, setProfileDraft] = useState(() => loadStoredProfile())
  const [profileSaved, setProfileSaved] = useState(false)
  const profileReady = useRef(false)

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryImages, setGalleryImages] = useState([])
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [checkoutProduct, setCheckoutProduct] = useState(null)
  const [coName, setCoName] = useState('')
  const [coPhone, setCoPhone] = useState('')
  const [coAddress, setCoAddress] = useState('')
  const [coPaymentMethod, setCoPaymentMethod] = useState('balance')
  const [coReceiptFile, setCoReceiptFile] = useState(null)
  const [ecommerceBankDetails, setEcommerceBankDetails] = useState({ bankName: '', accountName: '', accountNumber: '' })
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false)

  // Purchase progress and reward states
  const [purchaseProgress, setPurchaseProgress] = useState({
    totalApprovedPurchases: 0,
    progressPercentage: 0,
    targetAmount: 15000,
    hasClaimedReward: false
  })
  const [purchaseProgressLoading, setPurchaseProgressLoading] = useState(false)
  const [claimRewardSubmitting, setClaimRewardSubmitting] = useState(false)

  const [spinAngle, setSpinAngle] = useState(0)
  const [spinRunning, setSpinRunning] = useState(false)
  const [spinResult, setSpinResult] = useState('Locked')
  const spinAngleRef = useRef(0)
  const [winModalOpen, setWinModalOpen] = useState(false)
  const [wonAmount, setWonAmount] = useState('')

  // Watch ads states
  const [adWatchData, setAdWatchData] = useState({
    watchedToday: 0,
    activeAds: [],
    hasActivePlan: false,
    planName: 'No Plan',
    dailyIncome: '$0.00',
    claimedToday: false
  })
  const [watchAdModalOpen, setWatchAdModalOpen] = useState(false)
  const [collectSubmitting, setCollectSubmitting] = useState(false)
  const [showCollectAnimModal, setShowCollectAnimModal] = useState(false)
  const [collectRewardAmount, setCollectRewardAmount] = useState({ usd: 0, pkr: 0, title: '', desc: '' })

  // Course states
  const [userCourses, setUserCourses] = useState([])
  const [activeVideoUrl, setActiveVideoUrl] = useState(null)
  const [currentWatchingAd, setCurrentWatchingAd] = useState(null)
  const [watchCountdown, setWatchCountdown] = useState(15)
  const [watchSubmitting, setWatchSubmitting] = useState(false)
  const [adClicked, setAdClicked] = useState(false)

  const [teamData, setTeamData] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('hmh-team-data')
      if (stored) {
        try {
          return JSON.parse(stored)
        } catch { }
      }
    }
    return {
      totalMembers: 0,
      totalTeamEarnings: 0,
      levelA: { count: 0, members: [] }
    }
  })

  const [activePlanName, setActivePlanName] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hmh-active-plan') || 'Free'
    }
    return 'Free'
  })

  // Check if user has a pending registration plan request
  const hasPendingPlan = useMemo(() => {
    return profile?.status === 'pending' || (profile?.investmentPlans || []).some(p => p.status === 'pending')
  }, [profile?.status, profile?.investmentPlans])

  // If user has active plan or is in pending approval state, all menus are unlocked.
  // If rejected or free with no pending plan, only dashboard, plans, and profile settings are accessible.
  const isUserLocked = useMemo(() => {
    if (activePlanName && activePlanName !== 'Free') return false
    if (hasPendingPlan) return false
    return true
  }, [activePlanName, hasPendingPlan])

  // PKR conversion: $1 = PKR 300
  const PKR_RATE = 300

  const formatVal = (pkrAmount) => {
    if (currency === 'USD') {
      return `$${((pkrAmount || 0) / PKR_RATE).toFixed(2)}`
    }
    return `Rs ${(pkrAmount || 0).toLocaleString()}`
  }

  // Plan purchase modal state
  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [selectedPlanData, setSelectedPlanData] = useState(null)
  const [planPaymentMethod, setPlanPaymentMethod] = useState('jazzcash')
  const [planScreenshot, setPlanScreenshot] = useState(null)
  const [planScreenshotName, setPlanScreenshotName] = useState('')
  const [planTrxId, setPlanTrxId] = useState('')
  const [trxIdError, setTrxIdError] = useState('')
  const [showRegistrationSuccessModal, setShowRegistrationSuccessModal] = useState(false)
  const [showApprovalNoticeModal, setShowApprovalNoticeModal] = useState(false)
  const [showTop10ChampionModal, setShowTop10ChampionModal] = useState(false)
  const [top10ChampionInfo, setTop10ChampionInfo] = useState(null)
  const [planSubmitting, setPlanSubmitting] = useState(false)

  const handleCloseTop10Modal = () => {
    setShowTop10ChampionModal(false)
    if (profile?.phone && top10ChampionInfo?.cycleEndedAt) {
      const seenKey = `hmh-top10-seen-${profile.phone}-${top10ChampionInfo.cycleEndedAt}`
      localStorage.setItem(seenKey, 'true')
      fetch('/api/user/top10-ack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: profile.phone,
          cycleEndedAt: top10ChampionInfo.cycleEndedAt
        })
      }).catch(() => {})
    }
  }
  const trxCheckTimerRef = useRef(null)

  const handleCheckTrxId = (val, immediate = false) => {
    const trimmed = (val || '').trim()
    if (!trimmed) {
      if (trxCheckTimerRef.current) clearTimeout(trxCheckTimerRef.current)
      setTrxIdError('')
      return
    }

    if (trimmed.length < 8 || trimmed.length > 30) {
      if (trxCheckTimerRef.current) clearTimeout(trxCheckTimerRef.current)
      setTrxIdError('⚠️ TRX ID must be between 8 and 30 characters')
      return
    }

    if (trxCheckTimerRef.current) clearTimeout(trxCheckTimerRef.current)

    const executeCheck = async () => {
      try {
        const res = await fetch(`/api/user/check-trxid?trxId=${encodeURIComponent(trimmed)}`)
        if (res.ok) {
          const data = await res.json()
          if (data.exists) {
            setTrxIdError('⚠️ This TRX ID has already been used. Please enter a valid unique TRX ID.')
          } else if (!data.validLength) {
            setTrxIdError('⚠️ TRX ID must be between 8 and 30 characters')
          } else {
            setTrxIdError('')
          }
        }
      } catch (err) {
        console.error('Error checking TRX ID:', err)
      }
    }

    if (immediate) {
      executeCheck()
    } else {
      trxCheckTimerRef.current = setTimeout(executeCheck, 400)
    }
  }
  const [planPaymentDetails, setPlanPaymentDetails] = useState({
    jazzcash: { number: '03715918754', accountName: 'Aqsa Shahid' },
    easypaisa: { number: '03715918754', accountName: 'Aqsa Shahid' },
    binance: { number: '940791290', accountName: 'Binance Pay ID' }
  })

  // Spin reset countdown and cycle state
  const [spinCountdown, setSpinCountdown] = useState('24h 00m 00s')
  const [currentCycleInvites, setCurrentCycleInvites] = useState(0)
  const [hasSpunThisCycle, setHasSpunThisCycle] = useState(false)

  // Social task state
  const [stPlatform, setStPlatform] = useState('')
  const [stLink, setStLink] = useState('')
  const [stScreenshot, setStScreenshot] = useState(null)
  const [stNotes, setStNotes] = useState('')
  const [stSubmitting, setStSubmitting] = useState(false)

  // Transaction history state
  const [txHistory, setTxHistory] = useState([])
  const [txLoading, setTxLoading] = useState(false)
  const [txTab, setTxTab] = useState('All')
  const [activeWdPopup, setActiveWdPopup] = useState(null)

  const NAV = useMemo(
    () => [
      { id: 'dashboard', label: 'Dashboard', icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
      { id: 'withdraw', label: 'Withdraw funds', icon: 'M3 7h18v10H3zM3 10h18' },
      { id: 'history', label: 'Transaction History', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
      { id: 'watch-ads', label: 'Watch Ads & Earn', icon: 'M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7.5v-3l5 1.5-5 1.5z' },
      { id: 'network', label: 'My network', icon: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M13 20c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4' },
      { id: 'plans', label: 'My plan', icon: 'M12 3v18M5 8l7-5 7 5' },
      { id: 'levels', label: 'Rewards & levels', icon: 'M8 21h8M12 17v4M6 3h12l-1 8a5 5 0 0 1-10 0z' },
      { id: 'social-task', label: 'Social Task', icon: 'M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z' },
      { id: 'spin', label: 'Lucky spin', icon: 'M12 2v20M2 12h20' },
      { id: 'store', label: 'E-commerce', icon: 'M4 8h16l-1.5 11h-13zM8 8V6a4 4 0 0 1 8 0v2' },
      { id: 'courses', label: 'Courses', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
      { id: 'membership', label: 'Membership card', icon: 'M3 6h18v12H3zM3 10h18' },
      { id: 'profile', label: 'Profile settings', icon: 'M12 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5' },
      { id: 'admin', label: 'Admin panel', icon: 'M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z' }
    ],
    []
  )

  const [leaders, setLeaders] = useState([])

  const DEFAULT_PLANS = useMemo(
    () => [
      {
        icon: '🟢',
        name: 'Basic',
        price: 5,
        desc: 'Perfect for Beginners',
        buttonLabel: 'Get Started',
        features: [
          'Daily Earning',
          'Direct commission',
          'Referral Rewards',
          'Fast Withdrawal',
          '24/7 Support'
        ]
      },
      {
        icon: '🔵',
        name: 'Standard',
        price: 10,
        desc: 'Best for Regular Earners',
        featured: true,
        buttonLabel: 'Get Started',
        features: [
          'Higher Daily Earning',
          'More Daily Tasks',
          'Better Referral Rewards',
          'Fast Withdrawal',
          'Priority Support',
          'Direct commission',
          'Indirect commission'
        ]
      },
      {
        icon: '💎',
        name: 'Diamond',
        price: 20,
        desc: 'Grow Your Income Faster',
        buttonLabel: 'Get Started',
        features: [
          'Increased Daily Earning',
          'Higher Referral Bonuses',
          'Premium Features',
          'Priority Withdrawal',
          'Direct commission',
          'Indirect commission',
          '24/7 Support'
        ]
      },
      {
        icon: '🟣',
        name: 'Pro',
        price: 30,
        desc: 'For Serious Earners',
        buttonLabel: 'Get Started',
        features: [
          'High Daily Earnings',
          'Bigger Referral Rewards',
          'Advanced Features',
          'Faster Withdrawals',
          'Premium Support',
          'Direct commission',
          'Indirect commission'
        ]
      },
      {
        icon: '👑',
        name: 'Premium',
        price: 40,
        desc: 'Maximum Value & Benefits',
        buttonLabel: 'Get Started',
        features: [
          'Excellent Daily Earnings',
          'Exclusive Rewards',
          'VIP Benefits',
          'Priority Support',
          'Fast Withdrawals',
          'Direct commission',
          'Indirect commission',
          'Downline Commission'
        ]
      },
      {
        icon: '🌟',
        name: 'Legend',
        price: 50,
        desc: 'Ultimate Membership Experience',
        buttonLabel: 'Join Legend',
        features: [
          'Highest Daily Earnings',
          'Maximum Referral Rewards',
          'Exclusive VIP Features',
          'Fastest Withdrawals',
          'Dedicated Premium Support',
          'Direct commission',
          'Indirect commission',
          'Downline Commission'
        ]
      }
    ],
    []
  )

  const [plans, setPlans] = useState(DEFAULT_PLANS)

  useEffect(() => {
    let cancelled = false
    const loadPlans = async () => {
      try {
        const res = await fetch(`/api/plans?active=true&_t=${Date.now()}`)
        if (!res.ok) return
        const data = await res.json()
        if (!Array.isArray(data) || data.length === 0 || cancelled) return

        const mapped = data.map((plan) => {
          const fallback = DEFAULT_PLANS.find(
            (p) => p.name.toLowerCase() === String(plan.name || '').toLowerCase()
          )
          const pricePKR =
            typeof plan.pricePKR === 'number' && plan.pricePKR > 0
              ? plan.pricePKR
              : parseFloat(String(plan.investAmount || '').replace(/[^0-9.]/g, '')) ||
                (fallback ? fallback.price * PKR_RATE : 0)

          return {
            icon: fallback?.icon || '⭐',
            name: plan.name,
            price: Number((pricePKR / PKR_RATE).toFixed(2)),
            desc: plan.description || fallback?.desc || '',
            featured: fallback?.featured || false,
            buttonLabel: fallback?.buttonLabel || 'Get Started',
            features:
              Array.isArray(plan.features) && plan.features.length > 0
                ? plan.features
                : fallback?.features || []
          }
        })

        setPlans(mapped)
      } catch (err) {
        console.warn('Failed to load plans from API, using defaults:', err.message)
      }
    }

    loadPlans()
    return () => {
      cancelled = true
    }
  }, [DEFAULT_PLANS, PKR_RATE])

  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [mysteryBoxes, setMysteryBoxes] = useState([])
  const [mysteryBoxesEnabled, setMysteryBoxesEnabled] = useState(true)

  const [mysteryCycleEnd, setMysteryCycleEnd] = useState(null)
  const [mysteryWinners, setMysteryWinners] = useState([])
  const [mysteryClaimDeadline, setMysteryClaimDeadline] = useState(null)
  const [mysteryClaiming, setMysteryClaiming] = useState(false)

  useEffect(() => {
    const ts = Date.now()
    fetch(`/api/user/products?_t=${ts}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setProducts(data)
        }
        setProductsLoading(false)
      })
      .catch(err => {
        console.error(err)
        setProductsLoading(false)
      })

    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        if (data && data.leaderboard) {
          setLeaders(data.leaderboard)
          setMysteryCycleEnd(data.cycleEndDate)
          setMysteryWinners(data.winners || [])
          setMysteryClaimDeadline(data.claimDeadline || null)

          if (data.cycleEndedAt && profile?.phone) {
            const endedAgeMs = Date.now() - new Date(data.cycleEndedAt).getTime()
            const seenKey = `hmh-top10-seen-${profile.phone}-${data.cycleEndedAt}`
            if (endedAgeMs >= 0 && endedAgeMs < 5 * 60 * 1000 && !localStorage.getItem(seenKey)) {
              fetch(`/api/user/top10-ack?phone=${encodeURIComponent(profile.phone)}`)
                .then(r => r.json())
                .then(ackData => {
                  if (ackData?.top10Popup?.cycleEndedAt && !localStorage.getItem(`hmh-top10-seen-${profile.phone}-${ackData.top10Popup.cycleEndedAt}`)) {
                    setTop10ChampionInfo(ackData.top10Popup)
                    setShowTop10ChampionModal(true)
                  }
                })
                .catch(() => {})
            }
          }
        } else if (Array.isArray(data)) {
          setLeaders(data)
        }
      })
      .catch(console.error)

    if (profile?.phone) {
      // Fetch purchase progress
      setPurchaseProgressLoading(true)
      fetch(`/api/user/purchase-progress?phone=${encodeURIComponent(profile.phone)}&_t=${ts}`)
        .then(res => res.json())
        .then(data => {
          if (data && !data.error) {
            setPurchaseProgress({
              totalApprovedPurchases: data.totalApprovedPurchases || 0,
              progressPercentage: data.progressPercentage || 0,
              targetAmount: data.targetAmount || 15000,
              hasClaimedReward: data.hasClaimedReward || false
            })
          }
        })
        .catch(err => {
          console.error('Error fetching purchase progress:', err)
        })
        .finally(() => {
          setPurchaseProgressLoading(false)
        })
        .catch(console.error)
    }

    fetch('/api/notifications')
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data.notifications)) {
          setNotifications(data.notifications)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    try {
      const storageKey = `hmh-seen-notifs-${profile?.phone || 'guest'}`
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setSeenNotificationIds(parsed)
      } else {
        setSeenNotificationIds([])
      }
    } catch {
      setSeenNotificationIds([])
    }
  }, [profile?.phone])

  useEffect(() => {
    if (!bellOpen) return
    const handleClickOutside = (e) => {
      if (bellWrapRef.current && !bellWrapRef.current.contains(e.target)) {
        setBellOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [bellOpen])

  const unreadNotifCount = useMemo(() => {
    if (!notifications.length) return 0
    const seenSet = new Set(seenNotificationIds)
    return notifications.filter(n => n && n.id && !seenSet.has(n.id)).length
  }, [notifications, seenNotificationIds])

  const handleToggleBell = () => {
    if (!bellOpen) {
      const seenSet = new Set(seenNotificationIds)
      const newlyRead = notifications.filter(n => n && n.id && !seenSet.has(n.id)).map(n => n.id)
      setHighlightNotifIds(newlyRead)

      const allIds = notifications.map(n => n && n.id).filter(Boolean)
      if (allIds.length > 0) {
        const merged = Array.from(new Set([...seenNotificationIds, ...allIds])).slice(-100)
        setSeenNotificationIds(merged)
        try {
          localStorage.setItem(`hmh-seen-notifs-${profile?.phone || 'guest'}`, JSON.stringify(merged))
        } catch { }
      }
      setBellOpen(true)
    } else {
      setBellOpen(false)
    }
  }

  const spinPrizes = useMemo(
    () => [
      { label: '1$', icon: '💵', color: '#caa84d' },
      { label: '2$', icon: '💵', color: '#d08a28' },
      { label: '3$', icon: '💵', color: '#c54d3f' },
      { label: 'Smart watch', icon: '⌚', color: '#6b63e6' },
      { label: '4$', icon: '💵', color: '#5aa17a' },
      { label: '5$', icon: '💵', color: '#58a0c7' },
      { label: 'Airpods', icon: '🎧', color: '#7b56e8' },
      { label: 'Laptop', icon: '💻', color: '#d34588' },
      { label: 'Android mobile', icon: '📱', color: '#3ecf8e' },
      { label: '1$', icon: '💵', color: '#caa84d' },
      { label: '2$', icon: '💵', color: '#d08a28' },
      { label: '3$', icon: '💵', color: '#c54d3f' }
    ],
    []
  )

  const spinGradient = useMemo(
    () => `conic-gradient(${spinPrizes.map((prize, index) => `${prize.color} ${index * 30}deg ${(index + 1) * 30}deg`).join(', ')})`,
    [spinPrizes]
  )

  const levels = useMemo(() => {
    const planPools = {
      basic: [], standard: [], diamond: [], pro: [], premium: [], legend: [], other: []
    }

    if (teamData.levelA?.members) {
      for (const m of teamData.levelA.members) {
        const plan = (m.plan || '').toLowerCase().trim()
        if (planPools[plan] !== undefined) {
          planPools[plan].push(m)
        } else {
          planPools.other.push(m)
        }
      }
    }

    const consumeAny = (count) => {
      let consumed = 0
      const order = ['other', 'basic', 'standard', 'diamond', 'pro', 'premium', 'legend']
      for (const p of order) {
        while (planPools[p] && planPools[p].length > 0 && consumed < count) {
          planPools[p].pop()
          consumed++
        }
      }
      return consumed
    }

    const consumeSpecific = (plan, count) => {
      let consumed = 0
      while (planPools[plan] && planPools[plan].length > 0 && consumed < count) {
        planPools[plan].pop()
        consumed++
      }
      return consumed
    }

    let hasMetUncompleted = false

    return Array.from({ length: 50 }, (_, index) => {
      const lv = index + 1
      let reqText = ''
      let isCompleted = false
      let progressPercent = 0
      let progressText = ''
      let rewardUSD = 0
      let membersRequired = 0

      if (lv === 1) {
        rewardUSD = 1
        membersRequired = 5
        reqText = '5 members of any plan'
        if (hasMetUncompleted) {
          progressPercent = 0
          progressText = `0 / ${membersRequired}`
          isCompleted = false
        } else {
          const count = consumeAny(5)
          progressPercent = Math.min(100, Math.round((count / 5) * 100))
          isCompleted = count >= 5
          progressText = `${count} / ${membersRequired}`
          if (!isCompleted) hasMetUncompleted = true
        }
      } else if (lv === 2) {
        rewardUSD = 2
        membersRequired = 10
        reqText = '10 members of any plan'
        if (hasMetUncompleted) {
          progressPercent = 0
          progressText = `0 / ${membersRequired}`
          isCompleted = false
        } else {
          const count = consumeAny(10)
          progressPercent = Math.min(100, Math.round((count / 10) * 100))
          isCompleted = count >= 10
          progressText = `${count} / ${membersRequired}`
          if (!isCompleted) hasMetUncompleted = true
        }
      } else {
        const reqEach = lv >= 6 ? 5 : (lv - 1)
        rewardUSD = lv === 3 ? 10 : lv === 4 ? 15 : lv === 5 ? 20 : (25 + (lv - 6) * 5)

        membersRequired = reqEach * 6
        reqText = `${reqEach} Basic · ${reqEach} Standard · ${reqEach} Diamond · ${reqEach} Pro · ${reqEach} Premium · ${reqEach} Legend`

        if (hasMetUncompleted) {
          progressPercent = 0
          progressText = `0 / ${membersRequired}`
          isCompleted = false
        } else {
          const basicProgress = consumeSpecific('basic', reqEach)
          const standardProgress = consumeSpecific('standard', reqEach)
          const diamondProgress = consumeSpecific('diamond', reqEach)
          const proProgress = consumeSpecific('pro', reqEach)
          const premiumProgress = consumeSpecific('premium', reqEach)
          const legendProgress = consumeSpecific('legend', reqEach)

          const totalProgress = basicProgress + standardProgress + diamondProgress + proProgress + premiumProgress + legendProgress
          progressPercent = Math.min(100, Math.round((totalProgress / membersRequired) * 100))
          progressText = `${totalProgress} / ${membersRequired}`

          isCompleted = (
            basicProgress >= reqEach &&
            standardProgress >= reqEach &&
            diamondProgress >= reqEach &&
            proProgress >= reqEach &&
            premiumProgress >= reqEach &&
            legendProgress >= reqEach
          )
          if (!isCompleted) hasMetUncompleted = true
        }
      }

      const isMilestone = lv % 10 === 0

      return {
        level: lv,
        reqText,
        rewardUSD,
        progressPercent,
        progressText,
        isCompleted,
        membersRequired,
        isMilestone,
        rewardLabel: isMilestone ? `$${lv * 10} + Salary` : null,
        salaryLabel: isMilestone ? `$${lv * 10} monthly salary` : null
      }
    })
  }, [teamData.levelA?.members])

  const currentLevel = useMemo(() => {
    let lvl = 0
    for (let i = 0; i < levels.length; i++) {
      if (levels[i].isCompleted) {
        lvl = levels[i].level
      } else {
        break
      }
    }
    return Math.min(lvl + 1, 50)
  }, [levels])

  useEffect(() => {
    if (profile?.phone && currentLevel > (profile.level || 0)) {
      fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: profile.phone,
          updates: { level: currentLevel }
        })
      }).catch(console.error)
    }
  }, [profile?.phone, profile?.level, currentLevel])

  const levelBadgeClass = (level) => {
    const palette = ['level-blue', 'level-green', 'level-red', 'level-amber', 'level-gold']
    return palette[(level - 1) % palette.length]
  }

  const showToast = (msg) => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  useLayoutEffect(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user')
      if (!user) {
        setIsLoggedIn(false)
        setIsAppLoading(false)
        return
      } else {
        setIsLoggedIn(true)
      }
    }

    const storedProfile = loadStoredProfile()
    setProfile(storedProfile)
    setProfileDraft(storedProfile)
    if (storedProfile.name) setCoName(storedProfile.name)
    profileReady.current = true
  }, [router])

  useEffect(() => {
    if ((page === 'dashboard' || page === 'team' || page === 'network' || page === 'levels') && profile && profile.phone) {
      const loadTeamData = async () => {
        try {
          const response = await fetch(`/api/user/team?userId=${profile.phone}`)
          if (response.ok) {
            const data = await response.json()
            setTeamData(data)
            localStorage.setItem('hmh-team-data', JSON.stringify(data))
          }
        } catch (error) {
          console.warn('Error loading team data:', error)
        }
      }
      loadTeamData()
    }
  }, [profile?.phone, page])

  // Fetch ads progress
  useEffect(() => {
    if (page === 'watch-ads' && profile && profile.phone) {
      const fetchAdWatchProgress = async () => {
        try {
          const res = await fetch(`/api/user/watch-ads?phone=${encodeURIComponent(profile.phone)}&_t=${Date.now()}`)
          if (res.ok) {
            const data = await res.json()
            setAdWatchData(data)
          }
        } catch (err) {
          console.error('Error fetching ad progress:', err)
        }
      }
      fetchAdWatchProgress()
    }
  }, [page, profile?.phone])

  // Fetch courses list
  useEffect(() => {
    if (page === 'courses') {
      const fetchCourses = async () => {
        try {
          const res = await fetch(`/api/settings?key=admin_courses&_t=${Date.now()}`)
          if (res.ok) {
            const data = await res.json()
            if (data && data.value) {
              setUserCourses(data.value.filter(c => c.active !== false))
              return
            }
          }
        } catch (err) {
          console.error(err)
        }

        const seededCourses = [
          {
            id: 'course_1',
            title: 'CAPCUT MOBILE VIDEO EDITING',
            videoUrl: 'https://www.youtube.com/watch?v=F28Z8Gz4fks',
            imageUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500',
            description: 'Learn professional video editing on your phone with CapCut.',
            active: true
          },
          {
            id: 'course_2',
            title: 'YOUTUBE COURSE (From Beginner to Pro)',
            videoUrl: 'https://www.youtube.com/watch?v=HlyLQQG1fCc',
            imageUrl: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=500',
            description: 'Learn how to start, grow and monetize your own YouTube channel.',
            active: true
          }
        ]
        setUserCourses(seededCourses)
      }
      fetchCourses()
    }
  }, [page])

  // Fetch user's profile and active plan from DB
  useEffect(() => {
    if (!profile || !profile.phone) return
    const fetchActivePlan = async () => {
      try {
        const res = await fetch(`/api/user/profile?phone=${encodeURIComponent(profile.phone)}&_t=${Date.now()}`)
        if (res.ok) {
          const data = await res.json()
          // Update profile state with live database values
          setProfile(data)
          localStorage.setItem('hmh-profile', JSON.stringify(data))
          const activePlan = [...(data.investmentPlans || [])].reverse().find(p => p.status === 'active')
          const planName = activePlan ? activePlan.planName : 'Free'
          setActivePlanName(planName)
          localStorage.setItem('hmh-active-plan', planName)

          if (activePlan && activePlan.planName !== 'Free') {
            const approvalKey = `hmh-approved-plan-notified-${data.phone}-${activePlan._id || activePlan.planName}`
            if (!localStorage.getItem(approvalKey)) {
              setShowApprovalNoticeModal(true)
              localStorage.setItem(approvalKey, 'true')
            }
          }

          if (data.top10Popup && data.top10Popup.cycleEndedAt) {
            const seenKey = `hmh-top10-seen-${data.phone}-${data.top10Popup.cycleEndedAt}`
            if (!localStorage.getItem(seenKey)) {
              setTop10ChampionInfo(data.top10Popup)
              setShowTop10ChampionModal(true)
            }
          }
        }
      } catch { }
    }
    fetchActivePlan()
  }, [profile.phone])

  useEffect(() => {
    if (!profile) return
    const updateCountdown = () => {
      const now = new Date()

      // Calculate today at 12:00 AM (midnight)
      const todayStart = new Date(now)
      todayStart.setHours(0, 0, 0, 0)
      const currentCycleStart = todayStart.getTime()

      // Calculate tomorrow at 12:00 AM (midnight)
      const tomorrowStart = new Date(todayStart)
      tomorrowStart.setDate(todayStart.getDate() + 1)
      const currentCycleEnd = tomorrowStart.getTime()

      const msRemaining = Math.max(0, currentCycleEnd - now.getTime())

      // Format remaining time as hh:mm:ss
      const hours = Math.floor(msRemaining / (3600 * 1000))
      const minutes = Math.floor((msRemaining % (3600 * 1000)) / (60 * 1000))
      const seconds = Math.floor((msRemaining % (60 * 1000)) / 1000)

      const formatNum = (num) => String(num).padStart(2, '0')
      setSpinCountdown(`${formatNum(hours)}h ${formatNum(minutes)}m ${formatNum(seconds)}s`)

      // Check how many referrals joined in this calendar day (12am to 12am)
      const cycleInvites = (teamData.levelA?.members || []).filter(member => {
        const joinDate = new Date(member.joinDate).getTime()
        return joinDate >= currentCycleStart && joinDate < currentCycleEnd
      }).length
      setCurrentCycleInvites(cycleInvites)

      // Cycle index is represented as local day index since epoch
      const localTime = todayStart.getTime() - todayStart.getTimezoneOffset() * 60000
      const currentCycleIndex = Math.floor(localTime / (24 * 60 * 60 * 1000))

      // Check number of spins used in this 24-hour cycle
      const savedCycle = localStorage.getItem(`hmh-last-spin-cycle-${profile.phone}`)
      let spinsUsed = 0
      if (savedCycle === String(currentCycleIndex)) {
        spinsUsed = parseInt(localStorage.getItem(`hmh-spins-used-${profile.phone}`) || '0', 10)
      } else {
        localStorage.setItem(`hmh-last-spin-cycle-${profile.phone}`, String(currentCycleIndex))
        localStorage.setItem(`hmh-spins-used-${profile.phone}`, '0')
      }

      const totalEligibleSpins = cycleInvites >= 3 ? 1 : 0
      const remainingSpins = Math.max(0, totalEligibleSpins - spinsUsed)
      setHasSpunThisCycle(remainingSpins <= 0)
    }

    updateCountdown()
    const timer = setInterval(updateCountdown, 1000)
    return () => clearInterval(timer)
  }, [profile, teamData])

  // Fetch transaction history
  useEffect(() => {
    if (page === 'history' && profile?.phone) {
      setTxLoading(true)
      fetch(`/api/transactions?userId=${encodeURIComponent(profile.phone)}&limit=1000`)
        .then(res => res.json())
        .then(data => {
          setTxHistory(Array.isArray(data) ? data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [])
          setTxLoading(false)
        })
        .catch(err => {
          console.error('Error fetching transactions:', err)
          setTxLoading(false)
        })
    }
  }, [page, profile?.phone])

  useEffect(() => {
    const savedSpinAngle = localStorage.getItem('hmh-spin-angle')
    const savedSpinResult = localStorage.getItem('hmh-spin-result')
    if (savedSpinAngle) {
      const parsedAngle = Number(savedSpinAngle) || 0
      spinAngleRef.current = parsedAngle
      setSpinAngle(parsedAngle)
    }
    if (savedSpinResult) setSpinResult(savedSpinResult)

    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
      if (spinTimer.current) clearInterval(spinTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!profileSaved) return
    const timer = setTimeout(() => setProfileSaved(false), 2200)
    return () => clearTimeout(timer)
  }, [profileSaved])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPage = localStorage.getItem('hmh-active-page')
      if (isUserLocked && savedPage && savedPage !== 'dashboard' && savedPage !== 'plans' && savedPage !== 'profile') {
        setPage('dashboard')
      } else if (savedPage) {
        setPage(savedPage)
      }
    }
  }, [isUserLocked])

  useEffect(() => {
    if (typeof window === 'undefined' || !profileReady.current) return
    window.localStorage.setItem('hmh-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('hmh-spin-angle', String(spinAngle))
    window.localStorage.setItem('hmh-spin-result', spinResult)
  }, [spinAngle, spinResult])

  const goTo = (id) => {
    if (id === 'admin') {
      router.push('/admin')
      setSidebarOpen(false)
      setBellOpen(false)
      return
    }
    if (isUserLocked && id !== 'dashboard' && id !== 'plans' && id !== 'profile') {
      showToast('Please purchase a plan to unlock this feature.')
      return
    }
    setPage(id)
    if (typeof window !== 'undefined') {
      localStorage.setItem('hmh-active-page', id)
    }
    setSidebarOpen(false)
    setBellOpen(false)
    try {
      window.scrollTo(0, 0)
    } catch { }
  }

  const topbarTitle = NAV.find((n) => n.id === page)?.label ?? 'HMHPro'

  const closeNotificationWdPopup = () => {
    try {
      const storedSeen = JSON.parse(localStorage.getItem('hmh-seen-wd-popups') || '[]');
      let updated = false;

      // Mark all current withdraw history items as seen so no other old transaction pops up
      if (Array.isArray(withdrawHistory)) {
        withdrawHistory.forEach(tx => {
          if (tx._id && !storedSeen.includes(String(tx._id))) {
            storedSeen.push(String(tx._id));
            updated = true;
          }
          if (tx.transactionId && !storedSeen.includes(String(tx.transactionId))) {
            storedSeen.push(String(tx.transactionId));
            updated = true;
          }
        });
      }

      if (activeWdPopup) {
        [activeWdPopup.id, activeWdPopup.transactionId, activeWdPopup._id].filter(Boolean).forEach(id => {
          const strId = String(id);
          if (!storedSeen.includes(strId)) {
            storedSeen.push(strId);
            updated = true;
          }
        });
      }

      if (updated) {
        localStorage.setItem('hmh-seen-wd-popups', JSON.stringify(storedSeen));
      }
    } catch (e) { }
    setActiveWdPopup(null);
  }

  // Load real withdrawal history from transactions API
  useEffect(() => {
    const userPhone = profile?.phone || profile?.username
    if (profile?.withdrawHistory && Array.isArray(profile.withdrawHistory) && profile.withdrawHistory.length > 0) {
      setWithdrawHistory(profile.withdrawHistory)
    }
    if (!userPhone || page !== 'withdraw') return
    const loadWithdrawHistory = async () => {
      try {
        const res = await fetch(`/api/transactions?userId=${encodeURIComponent(userPhone)}&type=withdraw`)
        if (res.ok) {
          const data = await res.json()
          const txns = Array.isArray(data) ? data : (data.transactions || [])
          setWithdrawHistory(txns)
        }
      } catch (err) {
        console.warn('Failed to load withdraw history:', err)
      }
    }
    loadWithdrawHistory()
  }, [profile?.phone, profile?.username, page])

  const submitWithdrawal = async () => {
    if (!wdAmount || !wdMethod || !wdName || !wdAccount) {
      showToast('Please fill in every field')
      return
    }
    const cleanAccount = wdAccount.trim()
    if (!/^\d{11}$/.test(cleanAccount)) {
      showToast('Account number / Wallet ID must be exactly 11 digits')
      return
    }
    const amtInPKR = currency === 'USD' ? Number(wdAmount) * PKR_RATE : Number(wdAmount)
    if (isNaN(amtInPKR) || amtInPKR <= 0) {
      showToast('Please enter a valid amount')
      return
    }
    if (amtInPKR < 300) {
      showToast('Minimum withdrawal amount is Rs 300')
      return
    }
    const currentBalance = profile.balance || 0
    if (amtInPKR > currentBalance) {
      showToast(`Insufficient balance. Your current balance is ${formatVal(currentBalance)}.`)
      return
    }
    const phone = profile.phone
    if (!phone) {
      showToast('Please log in to withdraw')
      return
    }
    setWdSubmitting(true)
    try {
      const res = await fetch('/api/user/balance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: phone,
          operation: 'withdraw',
          amount: amtInPKR,
          withdrawalMethod: wdMethod,
          withdrawalAccountName: wdName,
          withdrawalNumber: wdAccount
        })
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'Withdrawal failed')
        return
      }
      // Immediately deduct from local profile state so balance reflects instantly
      setProfile(prev => {
        const next = { ...prev, balance: data.newBalance ?? (currentBalance - amtInPKR) }
        localStorage.setItem('hmh-profile', JSON.stringify(next))
        return next
      })
      // Clear form
      setWdAmount('')
      setWdMethod('')
      setWdName('')
      setWdAccount('')
      setActiveWdPopup({ type: 'pending' })
      showToast('✅ Withdrawal request submitted. Pending admin approval.')
      // Reload withdrawal history & transaction history
      try {
        const txRes = await fetch(`/api/transactions?userId=${encodeURIComponent(phone)}&type=withdraw`)
        if (txRes.ok) {
          const txData = await txRes.json()
          const txns = Array.isArray(txData) ? txData : (txData.transactions || [])
          setWithdrawHistory(txns)
        }
        const fullTxRes = await fetch(`/api/transactions?userId=${encodeURIComponent(phone)}&limit=1000`)
        if (fullTxRes.ok) {
          const fullTxData = await fullTxRes.json()
          setTxHistory(Array.isArray(fullTxData) ? fullTxData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [])
        }
      } catch { }
    } catch (err) {
      console.error(err)
      showToast('Withdrawal request failed. Please try again.')
    } finally {
      setWdSubmitting(false)
    }
  }

  const copyRefLink = async () => {
    const shortId = profile.shortId || (profile._id ? profile._id.toString().slice(-8) : profile.phone)
    const link = typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${shortId}` : ''
    try {
      await navigator.clipboard.writeText(link)
    } catch { }
    showToast('Referral link copied')
  }

  const openCheckout = (p) => {
    setCheckoutProduct(p)
    setCheckoutOpen(true)
    fetch(`/api/admin/ecommerce-settings?_t=${Date.now()}`)
      .then(res => res.json())
      .then(data => {
        if (data) setEcommerceBankDetails(data)
      })
      .catch(console.error)
  }

  const openGallery = (p) => {
    let imgs = []
    if (p.images && p.images.length > 0) imgs = p.images
    else if (p.image) imgs = [p.image]

    if (imgs.length > 0) {
      setGalleryImages(imgs)
      setGalleryIndex(0)
      setGalleryOpen(true)
    } else {
      showToast('No images available for this product.')
    }
  }

  const handleShareImage = async () => {
    const currentImg = galleryImages[galleryIndex]
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Product Image',
          text: 'Check out this product image!',
          url: currentImg,
        })
      } catch (e) { }
    } else {
      showToast('Share not supported on this browser.')
    }
  }

  const openPlanModal = async (plan) => {
    const hasAnyPending = (profile.investmentPlans || []).some(planReq => planReq.status === 'pending')
    if (hasAnyPending) {
      showToast('You already have a plan upgrade request pending approval.')
      return
    }
    setSelectedPlanData(plan)
    setPlanPaymentMethod('jazzcash')
    setPlanScreenshot(null)
    setPlanScreenshotName('')
    setPlanModalOpen(true)
    // Load payment details from DB
    try {
      const res = await fetch('/api/settings?key=paymentDetails')
      if (res.ok) {
        const data = await res.json()
        if (data && data.value) {
          setPlanPaymentDetails(data.value)
        }
      }
    } catch { }
  }

  const submitPlanRequest = async () => {
    if (!selectedPlanData) return
    const trimmedTrx = (planTrxId || '').trim()
    if (!trimmedTrx) {
      setTrxIdError('⚠️ TRX ID / Reference ID is required')
      return
    }
    if (trimmedTrx.length < 8 || trimmedTrx.length > 30) {
      setTrxIdError('⚠️ TRX ID must be between 8 and 30 characters')
      return
    }
    if (trxIdError) {
      return
    }
    if (!planScreenshot) {
      showToast('Please upload a payment screenshot')
      return
    }
    setPlanSubmitting(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      // Calculate upgrade difference
      const currentPlanPrice = plans.find(p => p.name.toLowerCase() === activePlanName.toLowerCase())?.price || 0
      const newPlanPKR = selectedPlanData.price * PKR_RATE
      const currentPlanPKR = currentPlanPrice * PKR_RATE
      const amountToPay = activePlanName === 'Free' ? newPlanPKR : Math.max(0, newPlanPKR - currentPlanPKR)

      const reader = new FileReader()
      reader.readAsDataURL(planScreenshot)
      reader.onload = async () => {
        try {
          const imageBase64 = reader.result

          const uploadRes = await fetch('/api/user/plan-screenshot-upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64 })
          })

          if (!uploadRes.ok) throw new Error('Failed to upload screenshot')

          const uploadData = await uploadRes.json()
          const screenshotUrl = uploadData.screenshotUrl

          const res = await fetch('/api/user/plan-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user._id || user.phone || '',
              userPhone: user.phone || '',
              planName: selectedPlanData.name,
              previousPlan: activePlanName,
              amount: amountToPay,
              fullPlanPKR: newPlanPKR,
              paymentMethod: planPaymentMethod === 'jazzcash' ? 'JazzCash' : (planPaymentMethod === 'easypaisa' ? 'EasyPaisa' : 'Binance'),
              screenshotUrl: screenshotUrl,
              trxId: trimmedTrx
            })
          })

          const data = await res.json()

          if (res.ok) {
            setPlanModalOpen(false)
            setPlanTrxId('')
            setTrxIdError('')
            setPlanScreenshot(null)
            setPlanScreenshotName('')
            setShowRegistrationSuccessModal(true)
            try {
              const profileRes = await fetch(`/api/user/profile?phone=${encodeURIComponent(profile.phone || user.phone)}&_t=${Date.now()}`)
              if (profileRes.ok) {
                const profileData = await profileRes.json()
                setProfile(prev => ({ ...prev, ...profileData }))
                localStorage.setItem('user', JSON.stringify({ ...user, ...profileData }))
              }
            } catch (err) {
              console.error('Error fetching fresh profile:', err)
            }
          } else {
            if (data.message && data.message.includes('TRX ID')) {
              setTrxIdError(`⚠️ ${data.message}`)
            } else {
              showToast(data.message || 'Failed to submit plan request')
            }
          }
        } catch (err) {
          console.error(err)
          showToast(err.message || 'Error submitting request')
        } finally {
          setPlanSubmitting(false)
        }
      }
      reader.onerror = () => {
        setPlanSubmitting(false)
        showToast('Failed to read screenshot file')
      }
    } catch (error) {
      console.error(error)
      showToast('Error preparing request')
      setPlanSubmitting(false)
    }
  }

  const submitSocialTask = async () => {
    const stData = profile?.socialTasks || {}
    const now = new Date();
    const pktTime = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const todayStr = pktTime.toISOString().split('T')[0];

    const isToday = stData.date === todayStr;
    const tkDone = isToday && stData.tiktok;
    const igDone = isToday && stData.instagram;
    const fbDone = isToday && stData.facebook;
    const ytDone = isToday && stData.youtube;

    let completedCount = 0;
    if (tkDone) completedCount++;
    if (igDone) completedCount++;
    if (fbDone) completedCount++;
    if (ytDone) completedCount++;

    if (completedCount === 4) {
      setStSubmitting(true)
      try {
        const res = await fetch('/api/user/social-task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: profile.phone, action: 'claim_reward' })
        })
        const data = await res.json()
        if (res.ok) {
          setCollectRewardAmount({ usd: data.rewardUSD || 2, pkr: data.rewardPKR || 600 })
          setShowCollectAnimModal(true)
          setProfile(prev => {
            const next = {
              ...prev,
              balance: data.balance,
              earnBalance: data.earnBalance,
              totalCommissionEarned: data.totalCommissionEarned,
              socialTasks: data.socialTasks
            }
            localStorage.setItem('hmh-profile', JSON.stringify(next))
            return next
          })
        } else {
          showToast(data.message || 'Error claiming reward')
        }
      } catch (err) {
        console.error(err)
        showToast('Error submitting request')
      } finally {
        setStSubmitting(false)
      }
      return
    }

    const currentRequiredPlatform = !tkDone ? 'TikTok' : (!igDone ? 'Instagram' : (!fbDone ? 'Facebook' : (!ytDone ? 'YouTube' : '')));

    if (!stScreenshot || !stLink) {
      showToast('Please enter your link and upload a screenshot')
      return
    }

    // Client-side link validation
    const linkLower = stLink.toLowerCase()
    const platformLower = currentRequiredPlatform.toLowerCase()
    if (platformLower === 'youtube' && !linkLower.includes('youtube.com') && !linkLower.includes('youtu.be')) {
      showToast('Please provide a valid YouTube link.')
      return
    }
    if (platformLower === 'instagram' && !linkLower.includes('instagram.com')) {
      showToast('Please provide a valid Instagram link.')
      return
    }
    if (platformLower === 'tiktok' && !linkLower.includes('tiktok.com') && !linkLower.includes('vm.tiktok.com') && !linkLower.includes('vt.tiktok.com')) {
      showToast('Please provide a valid TikTok link.')
      return
    }
    if (platformLower === 'facebook' && !linkLower.includes('facebook.com') && !linkLower.includes('fb.watch') && !linkLower.includes('fb.com')) {
      showToast('Please provide a valid Facebook link.')
      return
    }

    setStSubmitting(true)
    try {
      const screenshotBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width;
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width *= MAX_HEIGHT / height;
                height = MAX_HEIGHT;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
          };
          img.onerror = () => reject(new Error('Failed to load image'));
          img.src = e.target.result;
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(stScreenshot);
      });

      let uploadedScreenshotUrl = '';
      try {
        const uploadRes = await fetch('/api/user/plan-screenshot-upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: screenshotBase64 })
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.screenshotUrl) {
          throw new Error(uploadData.message || 'Screenshot upload failed');
        }
        uploadedScreenshotUrl = uploadData.screenshotUrl;
      } catch (err) {
        console.error('Screenshot upload failed for social task:', err);
        showToast(err.message || 'Failed to upload screenshot. Please try again.');
        return;
      }

      const res = await fetch('/api/user/social-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: profile.phone,
          action: 'submit_link',
          link: stLink,
          platform: currentRequiredPlatform,
          screenshotUrl: uploadedScreenshotUrl,
          screenshotBase64: '',
          notes: stNotes
        })
      })

      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await res.json();
      } else {
        const textResponse = await res.text();
        console.error("Non-JSON response from server:", textResponse);
        showToast(`Server Error ${res.status}: Request may be too large or timed out.`);
        setStSubmitting(false);
        return;
      }

      if (res.ok) {
        showToast(data.message || 'Task submitted successfully!')
        setStLink('')
        setStScreenshot(null)
        setStNotes('')

        setProfile(prev => {
          const next = { ...prev, socialTasks: data.socialTasks }
          localStorage.setItem('hmh-profile', JSON.stringify(next))
          return next
        })
      } else {
        showToast(data.message || 'Task submission failed')
      }
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Error submitting task')
    } finally {
      setStSubmitting(false)
    }
  }

  const confirmOrder = async () => {
    if (!coPhone || !coAddress) {
      showToast('Please add your phone and address')
      return
    }

    if (coPaymentMethod === 'online_transfer' && !coReceiptFile) {
      showToast('Please upload a screenshot of your payment receipt')
      return
    }

    setCheckoutSubmitting(true)
    try {
      let finalReceiptUrl = ''
      if (coReceiptFile) {
        const receiptBase64 = await new Promise((resolve) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result)
          reader.readAsDataURL(coReceiptFile)
        })
        const uploadRes = await fetch('/api/user/receipt-image-upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: receiptBase64 })
        })
        const uploadData = await uploadRes.json()
        if (!uploadRes.ok) {
          showToast(uploadData.message || 'Failed to upload receipt')
          setCheckoutSubmitting(false)
          return
        }
        finalReceiptUrl = uploadData.receiptUrl
      }

      const res = await fetch('/api/user/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: profile.phone,
          productId: checkoutProduct._id,
          deliveryAddress: coAddress,
          phoneNumber: coPhone,
          paymentMethod: coPaymentMethod,
          receiptImage: finalReceiptUrl
        })
      })
      const data = await res.json()
      if (res.ok) {
        showToast(data.message || 'Order placed successfully!')
        setCheckoutOpen(false)
        setCheckoutProduct(null)
        setCoPaymentMethod('balance')
        setCoReceiptFile(null)
      } else {
        showToast(data.message || 'Error placing order')
      }
    } catch (err) {
      showToast('Network error')
    }
    setCheckoutSubmitting(false)
  }

  const startSpin = async () => {
    if (spinRunning) return
    setSpinRunning(true)
    setSpinResult('Spinning...')

    let chosenIndex;
    let customIndex = -1;

    if (profile && profile.customSpinReward && profile.customSpinReward !== 'nil') {
      customIndex = spinPrizes.findIndex(p => p.label === profile.customSpinReward);
    }

    if (customIndex !== -1) {
      chosenIndex = customIndex;
    } else {
      // Choose winning prize index: 60% chance for 1$ (index 0 or 9), 40% chance for 2$ (index 1 or 10)
      const rand = Math.random()
      if (rand < 0.6) {
        chosenIndex = Math.random() < 0.5 ? 0 : 9
      } else {
        chosenIndex = Math.random() < 0.5 ? 1 : 10
      }
    }
    const prize = spinPrizes[chosenIndex]

    // Rotate wheel at least 10 times (3600 deg) + offset to align pointer to winning sector
    const currentAngle = spinAngleRef.current
    const targetSectorAngle = (360 - (chosenIndex * 30 + 15) + 360) % 360
    const finalAngle = currentAngle - (currentAngle % 360) + 3600 + targetSectorAngle
    spinAngleRef.current = finalAngle
    setSpinAngle(finalAngle)

    // Stop automatically after 4 seconds (4000ms)
    setTimeout(async () => {
      setSpinRunning(false)
      setSpinResult(prize.label)

      // Save last spun cycle to localStorage to lock it until reset
      if (profile) {
        const todayStart = new Date()
        todayStart.setHours(0, 0, 0, 0)
        const localTime = todayStart.getTime() - todayStart.getTimezoneOffset() * 60000
        const currentCycleIndex = Math.floor(localTime / (24 * 60 * 60 * 1000))

        const savedCycle = localStorage.getItem(`hmh-last-spin-cycle-${profile.phone}`)
        let spinsUsed = 0
        if (savedCycle === String(currentCycleIndex)) {
          spinsUsed = parseInt(localStorage.getItem(`hmh-spins-used-${profile.phone}`) || '0', 10)
        }
        spinsUsed += 1

        localStorage.setItem(`hmh-last-spin-cycle-${profile.phone}`, String(currentCycleIndex))
        localStorage.setItem(`hmh-spins-used-${profile.phone}`, String(spinsUsed))

        const totalEligibleSpins = currentCycleInvites >= 3 ? 1 : 0
        const remainingSpins = Math.max(0, totalEligibleSpins - spinsUsed)
        setHasSpunThisCycle(remainingSpins <= 0)

        // Award user balance on the database
        try {
          let rewardAmount = 0;
          if (prize.label.endsWith('$')) {
            rewardAmount = parseInt(prize.label.replace('$', ''), 10) || 0;
          }
          const res = await fetch('/api/user/balance', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: profile.phone,
              operation: 'spin_reward',
              amount: rewardAmount
            })
          })
          if (res.ok) {
            const data = await res.json()
            // Update local profile state
            setProfile(prev => {
              const next = {
                ...prev,
                balance: data.newBalance,
                earnBalance: data.newEarnBalance,
                totalCommissionEarned: data.newTotalCommissionEarned
              }
              localStorage.setItem('hmh-profile', JSON.stringify(next))
              return next
            })
            // Show Lucky Spin in Transaction History immediately
            if (data.transaction) {
              setTxHistory(prev => [data.transaction, ...(Array.isArray(prev) ? prev : [])])
            }
          }
        } catch (err) {
          console.error('Failed to credit spin reward:', err)
        }
      }

      // Show big modal
      setWonAmount(prize.label)
      setWinModalOpen(true)
    }, 4000)
  }

  const resetSpin = () => {
    setSpinRunning(false)
    setSpinAngle(0)
    spinAngleRef.current = 0
    setSpinResult('Locked')
    showToast('Spin reset')
  }

  const handleWatchAd = (ad) => {
    const maxAds = adWatchData.activeAds?.length || 5
    if (adWatchData.watchedToday >= maxAds) {
      showToast(`You have already watched the limit of ${maxAds} ads for today.`)
      return
    }
    setCurrentWatchingAd(ad)
    setWatchCountdown(15)
    setAdClicked(false)
    setWatchAdModalOpen(true)
  }

  // Timer countdown for watching ad
  useEffect(() => {
    let interval = null
    if (watchAdModalOpen && watchCountdown > 0) {
      const isExternalLink = currentWatchingAd && !currentWatchingAd.url.includes('youtube.com') && !currentWatchingAd.url.includes('youtu.be') && !currentWatchingAd.url.match(/\.(mp4|webm|ogg)$/i)
      if (!isExternalLink || adClicked) {
        interval = setInterval(() => {
          setWatchCountdown(prev => prev - 1)
        }, 1000)
      }
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [watchAdModalOpen, watchCountdown, currentWatchingAd, adClicked])

  const claimAdReward = async () => {
    if (watchSubmitting || !profile || !profile.phone || !currentWatchingAd || adWatchData.limitReached) return
    setWatchSubmitting(true)
    try {
      const res = await fetch('/api/user/watch-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: profile.phone,
          adId: currentWatchingAd.id
        })
      })
      const data = await res.json()
      if (res.ok) {
        showToast(data.message)
        setWatchAdModalOpen(false)
        setCurrentWatchingAd(null)

        // Refresh local React profile state with updated balances
        setProfile(prev => {
          const next = {
            ...prev,
            balance: data.balance,
            earnBalance: data.earnBalance
          }
          localStorage.setItem('hmh-profile', JSON.stringify(next))
          return next
        })

        // Refetch ad watch progress
        const updatedRes = await fetch(`/api/user/watch-ads?phone=${encodeURIComponent(profile.phone)}&_t=${Date.now()}`)
        if (updatedRes.ok) {
          const updatedData = await updatedRes.json()
          setAdWatchData(updatedData)
        }
      } else {
        showToast(data.message || 'Error claiming ad reward')
      }
    } catch (err) {
      showToast('Network error')
    } finally {
      setWatchSubmitting(false)
    }
  }

  const handleCollectAdReward = async () => {
    if (adWatchData.limitReached || adWatchData.watchedToday < adWatchData.activeAds.length || adWatchData.claimedToday || collectSubmitting || !profile || !profile.phone) return
    setCollectSubmitting(true)
    try {
      const res = await fetch('/api/user/collect-reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: profile.phone })
      })
      const data = await res.json()
      if (res.ok) {
        setCollectRewardAmount({ usd: data.rewardUSD, pkr: data.rewardPKR })
        setShowCollectAnimModal(true)

        // Refresh local React profile state with updated balances
        setProfile(prev => {
          const next = {
            ...prev,
            balance: data.balance,
            earnBalance: data.earnBalance,
            totalCommissionEarned: data.totalCommissionEarned
          }
          localStorage.setItem('hmh-profile', JSON.stringify(next))
          return next
        })

        // Refetch ad watch progress
        const updatedRes = await fetch(`/api/user/watch-ads?phone=${encodeURIComponent(profile.phone)}&_t=${Date.now()}`)
        if (updatedRes.ok) {
          const updatedData = await updatedRes.json()
          setAdWatchData(updatedData)
        }
      } else {
        showToast(data.message || 'Error collecting daily reward')
      }
    } catch (err) {
      showToast('Network error')
    } finally {
      setCollectSubmitting(false)
    }
  }

  const streakClaimingRef = useRef(false)
  const [streakClaiming, setStreakClaiming] = useState(false)

  const claimStreakReward = async () => {
    if (streakClaimingRef.current || !profile || !profile.phone || streakDays < 10) return
    streakClaimingRef.current = true
    setStreakClaiming(true)
    try {
      const res = await fetch('/api/user/claim-streak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: profile.phone })
      })
      const data = await res.json()
      if (res.ok) {
        setCollectRewardAmount({
          usd: 10,
          pkr: 3000,
          title: 'Reward Collected!',
          desc: 'Congratulations! You have completed your 10-day streak and earned:'
        })
        setShowCollectAnimModal(true)

        // Update local profile state
        setProfile(prev => {
          const next = {
            ...prev,
            lastStreakClaimedAt: new Date().toISOString(),
            totalCommissionEarned: data.totalCommissionEarned,
            earnBalance: data.earnBalance
          }
          localStorage.setItem('hmh-profile', JSON.stringify(next))
          return next
        })
      } else {
        showToast(data.message || 'Error claiming streak reward')
      }
    } catch (err) {
      showToast('Network error')
    }
    streakClaimingRef.current = false
    setStreakClaiming(false)
  }

  const levelClaimingRef = useRef({})
  const [levelClaiming, setLevelClaiming] = useState({})

  const claimLevelReward = async (level) => {
    if (levelClaimingRef.current[level] || !profile || !profile.phone) return
    levelClaimingRef.current[level] = true
    setLevelClaiming(prev => ({ ...prev, [level]: true }))
    try {
      const res = await fetch('/api/user/claim-level', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: profile.phone, level })
      })
      const data = await res.json()
      if (res.ok) {
        const usdVal = Number(data.rewardUSD) || 1
        const pkrVal = Number(data.rewardPKR) || (usdVal * PKR_RATE)
        setCollectRewardAmount({
          usd: usdVal,
          pkr: pkrVal,
          title: 'Reward Collected!',
          desc: `Congratulations! You have unlocked Level ${level} reward and earned:`
        })
        setShowCollectAnimModal(true)
        // Refresh local React profile state with updated values
        setProfile(prev => {
          const next = {
            ...prev,
            balance: data.balance,
            earnBalance: data.earnBalance,
            totalCommissionEarned: data.totalCommissionEarned,
            claimedLevels: data.claimedLevels
          }
          localStorage.setItem('hmh-profile', JSON.stringify(next))
          return next
        })
      } else {
        showToast(data.message || 'Claim failed')
      }
    } catch (err) {
      console.error(err)
      showToast('Error claiming reward')
    } finally {
      levelClaimingRef.current[level] = false
      setLevelClaiming(prev => ({ ...prev, [level]: false }))
    }
  }

  const handleClaimMysteryBox = async () => {
    if (!profile?.phone || mysteryClaiming) return

    setMysteryClaiming(true)
    try {
      const res = await fetch('/api/user/claim-mystery-box', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: profile.phone })
      })

      const data = await res.json()

      if (res.ok) {
        const usdVal = Number(data.usdRewardAmount) || 0
        setCollectRewardAmount({
          usd: usdVal,
          pkr: usdVal * PKR_RATE,
          title: 'Reward Collected!',
          desc: 'Congratulations! You have successfully claimed your mystery box prize and earned:'
        })
        setShowCollectAnimModal(true)

        // Mark as claimed locally
        setMysteryWinners(prev => prev.map(w => w.phone === profile.phone ? { ...w, claimed: true } : w))

        // Refresh profile to update balance
        const ts = Date.now()
        fetch(`/api/user/profile?phone=${encodeURIComponent(profile.phone)}&_t=${ts}`)
          .then(res => res.json())
          .then(data => {
            if (data && !data.error) {
              setProfile(prev => {
                const next = { ...prev, ...data }
                localStorage.setItem('hmh-profile', JSON.stringify(next))
                return next
              })
            }
          })
      } else {
        showToast(data.message || 'Failed to claim mystery box')
      }
    } catch (err) {
      console.error(err)
      showToast('Error claiming mystery box')
    } finally {
      setMysteryClaiming(false)
    }
  }


  const handleClaimPurchaseReward = async () => {
    if (!profile?.phone || claimRewardSubmitting) return

    setClaimRewardSubmitting(true)
    try {
      const res = await fetch('/api/user/claim-purchase-reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: profile.phone })
      })

      const data = await res.json()

      if (res.ok) {
        setCollectRewardAmount({ usd: data.rewardAmount, pkr: data.rewardAmount * 300 })
        setShowCollectAnimModal(true)

        // Refresh profile to update balance
        const ts = Date.now()
        fetch(`/api/user/profile?phone=${encodeURIComponent(profile.phone)}&_t=${ts}`)
          .then(res => res.json())
          .then(data => {
            if (data && !data.error) {
              setProfile(prev => {
                const next = { ...prev, ...data }
                localStorage.setItem('hmh-profile', JSON.stringify(next))
                return next
              })
            }
          })

        // Refresh purchase progress so the bar resets
        fetch(`/api/user/purchase-progress?phone=${encodeURIComponent(profile.phone)}&_t=${ts}`)
          .then(res => res.json())
          .then(data => {
            if (data && data.progressPercentage !== undefined) {
              setPurchaseProgress(data)
            }
          })
      } else {
        showToast(data.message || 'Failed to claim reward')
      }
    } catch (err) {
      console.error(err)
      showToast('Error claiming reward')
    } finally {
      setClaimRewardSubmitting(false)
    }
  }

  const handleProfilePicUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setCropImageSrc(reader.result)
        setShowCropModal(true)
      }
      reader.readAsDataURL(file)
    }
    // reset input
    e.target.value = ''
  }

  const saveProfile = async () => {
    const nextProfile = { ...profileDraft }
    setProfile(nextProfile)
    setProfileDraft(nextProfile)
    setCoName(nextProfile.name || '')
    setProfileSaved(true)
    showToast('Profile saved')

    try {
      localStorage.setItem('hmh-profile', JSON.stringify(nextProfile))
      const userData = localStorage.getItem('user')
      if (userData) {
        const user = JSON.parse(userData)
        localStorage.setItem('user', JSON.stringify({ ...user, name: nextProfile.name, email: nextProfile.email, profilePicture: nextProfile.profilePicture }))
      }

      // Persist to database (base64 DP is uploaded to Cloudinary on the server)
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: nextProfile.phone,
          updates: {
            name: nextProfile.name,
            username: nextProfile.username,
            city: nextProfile.city,
            address: nextProfile.address,
            profilePicture: nextProfile.profilePicture
          }
        })
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        console.error('Failed to save profile to database:', errData)
        showToast('Profile saved locally, but database update failed.')
      } else {
        const saved = await res.json().catch(() => ({}))
        if (saved?.profilePicture && saved.profilePicture !== nextProfile.profilePicture) {
          const synced = { ...nextProfile, profilePicture: saved.profilePicture }
          setProfile(synced)
          setProfileDraft(synced)
          localStorage.setItem('hmh-profile', JSON.stringify(synced))
          const userData = localStorage.getItem('user')
          if (userData) {
            const user = JSON.parse(userData)
            localStorage.setItem('user', JSON.stringify({ ...user, profilePicture: saved.profilePicture }))
          }
        }
      }
    } catch (e) {
      console.error('Error saving profile:', e)
      showToast('Error saving profile')
    }
  }

  useEffect(() => {
    if (page === 'profile') setProfileDraft(profile)
  }, [page, profile])

  const avatarInitial = (profile.name || 'A').trim().charAt(0).toUpperCase()
  const membershipName = profile.name || 'Alex Rivera'
  const membershipUsername = profile.username || 'alex_rivera'
  const membershipEmail = profile.email || 'alex.rivera@example.com'

  const streakDots = useMemo(() => Array.from({ length: 10 }), [])

  const mySalaryUSD = useMemo(() => {
    let total = 0
    const claimed = profile.claimedLevels || []
    for (const lv of claimed) {
      if (lv >= 1 && lv <= 10) total += 10
      else if (lv >= 11 && lv <= 20) total += 20
      else if (lv >= 21 && lv <= 30) total += 30
      else if (lv >= 31 && lv <= 40) total += 40
      else if (lv >= 41 && lv <= 50) total += 50
    }
    return total
  }, [profile.claimedLevels])

  const streakDays = useMemo(() => {
    if (!profile || !teamData.levelA?.members || teamData.levelA.members.length === 0) {
      return 0
    }

    const getLocalDayIndex = (dateVal) => {
      const d = new Date(dateVal);
      const localTime = d.getTime() - d.getTimezoneOffset() * 60000;
      return Math.floor(localTime / (24 * 60 * 60 * 1000));
    }

    // Group referrals by their local calendar day index (only referrals since last claimed streak)
    const lastClaimedTime = profile.lastStreakClaimedAt ? new Date(profile.lastStreakClaimedAt).getTime() : 0
    const activeDays = new Set()
    for (const m of teamData.levelA.members) {
      const memberJoinTime = new Date(m.joinDate).getTime()
      if (memberJoinTime > lastClaimedTime) {
        const mDay = getLocalDayIndex(m.joinDate)
        activeDays.add(mDay)
      }
    }

    const todayDay = getLocalDayIndex(Date.now())

    // Determine start of consecutive check
    let checkDay = todayDay
    if (!activeDays.has(todayDay)) {
      checkDay = todayDay - 1
    }

    let streak = 0
    while (activeDays.has(checkDay)) {
      streak++
      checkDay--
    }

    return Math.min(10, streak)
  }, [profile, teamData.levelA?.members])

  const tickerText = useMemo(() => {
    const rawAmounts = [25, 30, 50, 15, 80, 10, 100, 45, 35, 60]
    return rawAmounts.map((amtUSD) => {
      const amtText = currency === 'USD' ? `$${amtUSD.toFixed(2)} USDT.` : `Rs ${(amtUSD * 300).toLocaleString()} PKR.`
      return `User ****** Withdraw ${amtText}`
    }).join('       •       ')
  }, [currency])

  if (isAppLoading) return <Loader />;

  if (!isLoggedIn) {
    return <LandingPage />
  }

  return (
    <div className="meridian">
      <div className="app">
        <div className={`overlay ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)} />

        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="brand">
            <img
              src="/logo.jpg"
              alt="HMHPro Logo"
              style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--gold)' }}
            />
            <div>
              <div className="brand-name">HMHPro</div>
              <div className="brand-sub">Learn · Earn · Grow</div>
            </div>
            <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
              ×
            </button>
          </div>

          <nav className="nav">
            {NAV.map((item) => {
              const isLocked = isUserLocked && item.id !== 'dashboard' && item.id !== 'plans' && item.id !== 'profile' && item.id !== 'admin'
              return (
                <a
                  key={item.id}
                  href="#"
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  style={isLocked ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    if (isLocked) {
                      showToast('Please purchase a plan to unlock this feature.')
                    } else {
                      goTo(item.id)
                    }
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={item.icon} />
                  </svg>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {item.label}
                    {isLocked && <span style={{ fontSize: '11px', filter: 'grayscale(100%)' }}>🔒</span>}
                  </span>
                </a>
              )
            })}

            <div className="nav-divider" />

            <a
              href="#"
              className="nav-item"
              style={{ color: 'var(--red)' }}
              onClick={(e) => {
                e.preventDefault()
                localStorage.removeItem('user')
                localStorage.removeItem('hmh-profile')
                localStorage.removeItem('hmh-active-page')
                localStorage.removeItem('hmh-active-plan')
                router.replace('/login')
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              <span>Logout</span>
            </a>
          </nav>
        </aside>

        <div className="main">
          <div className="topbar">
            <button className="hamburger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            </button>

            <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img
                src="/logo.jpg"
                alt="HMHPro Logo"
                style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #d4a024' }}
              />
              <span style={{ color: '#0f2342', fontWeight: 700, fontSize: '17px' }}>Welcome to HMHPro</span>
            </div>

            <button
              className="currency-toggle"
              onClick={() => setCurrency(c => c === 'USD' ? 'PKR' : 'USD')}
              style={{
                marginRight: '12px',
                background: 'linear-gradient(180deg, #eff6ff, #dbeafe)',
                border: '1px solid #bfdbfe',
                color: '#0f2342',
                padding: '6px 12px',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.1)',
                fontFamily: 'inherit'
              }}
            >
              <span>{currency === 'USD' ? '💵 USD' : '🇵🇰 PKR'}</span>
            </button>

            <div className="bell-wrap" ref={bellWrapRef}>
              <button className="bell" onClick={handleToggleBell} aria-label="Notifications">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10 21a2 2 0 0 0 4 0" />
                </svg>
                {unreadNotifCount > 0 && (
                  <span className="bell-count">
                    {unreadNotifCount > 99 ? '99+' : unreadNotifCount}
                  </span>
                )}
              </button>

              <div className={`bell-panel ${bellOpen ? 'show' : ''}`}>
                <div style={{ padding: '6px 10px 8px', borderBottom: '1px solid var(--border-soft)', marginBottom: '4px', fontSize: '12px', fontWeight: '700', color: 'var(--gold)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Notifications
                </div>
                {notifications.length === 0 ? (
                  <div className="bell-item" style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isNew = highlightNotifIds.includes(n.id)
                    return (
                      <div
                        key={n.id}
                        className="bell-item"
                        style={isNew ? { background: 'rgba(201, 160, 74, 0.08)', borderLeft: '2px solid var(--gold)' } : undefined}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '2px' }}>
                          <b>{n.title}</b>
                          {isNew && (
                            <span style={{ fontSize: '9.5px', fontWeight: '700', color: '#181205', background: 'var(--gold)', padding: '1px 5px', borderRadius: '4px' }}>
                              NEW
                            </span>
                          )}
                        </div>
                        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.45' }}>{n.description}</div>
                        {n.createdAt && (
                          <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', opacity: 0.7, marginTop: '4px' }}>
                            {new Date(n.createdAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>

          {/* DASHBOARD */}
          <section className={`page ${page === 'dashboard' ? 'active' : ''}`}>
            <div className="card profile-card">
              {profile.profilePicture ? (
                <img src={profile.profilePicture} alt="Avatar" style={{ width: '66px', height: '66px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-dim)', flex: 'none' }} />
              ) : (
                <div className="avatar-ring">{avatarInitial}</div>
              )}
              <div className="profile-meta">
                <div className="eyebrow">Welcome to HMHPro</div>
                <h2>{profile.name || 'Member'}</h2>
                <div className="uid">ID: {profile.shortId || (profile._id ? profile._id.substring(profile._id.length - 8) : (profile.phone ? profile.phone.substring(Math.max(0, profile.phone.length - 8)) : '7f19c3e2'))}</div>
                <div className="badge-row">
                  <span className="badge gold" style={{ background: activePlanName === 'Free' ? '#f1f6fd' : 'linear-gradient(135deg, #fbe17d, #eab308)', color: activePlanName === 'Free' ? 'var(--text-dim)' : '#1f1606', border: activePlanName === 'Free' ? '1px solid #cfe0f5' : '1px solid #e5a91a' }}>
                    {activePlanName === 'Free' ? '🆓 Free' : `⭐ ${activePlanName} Plan`}
                  </span>
                  <span className="badge gold">Level {currentLevel}</span>
                </div>
              </div>
            </div>

            {/* Withdrawal Ticker */}
            <div className="card ticker-card">
              <span style={{ fontSize: '18px', flexShrink: 0 }}>📢</span>
              <div className="ticker-wrap">
                <div className="ticker-content">
                  {tickerText}
                </div>
              </div>
            </div>

            <div className="stat-grid">
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: '#e6f6ec' }}>💵</div>
                <div>
                  <div className="stat-label">Current balance</div>
                  <div className="stat-value">{formatVal(profile.balance)}</div>
                </div>
              </div>
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: '#fef5e1' }}>💼</div>
                <div>
                  <div className="stat-label">Total earnings</div>
                  <div className="stat-value">
                    {formatVal(profile.customTotalEarnings !== undefined && profile.customTotalEarnings !== null
                      ? profile.customTotalEarnings
                      : ((profile.earnBalance || 0) + (profile.totalCommissionEarned || 0)))}
                  </div>
                </div>
              </div>
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: '#f2ecfe' }}>🎁</div>
                <div>
                  <div className="stat-label">My rewards</div>
                  <div className="stat-value">{formatVal(profile.totalCommissionEarned)}</div>
                </div>
              </div>
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: '#feecec' }}>📤</div>
                <div>
                  <div className="stat-label">Total withdrawals</div>
                  <div className="stat-value">
                    {formatVal((profile.customTotalWithdrawals !== undefined && profile.customTotalWithdrawals !== null && Number(profile.customTotalWithdrawals) > 0)
                      ? profile.customTotalWithdrawals
                      : (withdrawHistory || [])
                        .filter(w => w.status === 'approved' || w.status === 'pending')
                        .reduce((sum, w) => sum + Number(w.amount || 0), 0))}
                  </div>
                </div>
              </div>
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: '#e6f0fe' }}>📈</div>
                <div>
                  <div className="stat-label">My salary</div>
                  <div className="stat-value">
                    {profile.customMySalary !== undefined && profile.customMySalary !== null
                      ? (currency === 'USD' ? `$${(profile.customMySalary / PKR_RATE).toFixed(2)}` : `Rs ${profile.customMySalary.toLocaleString()}`)
                      : (currency === 'USD' ? `$${mySalaryUSD.toFixed(2)}` : `Rs ${(mySalaryUSD * PKR_RATE).toLocaleString()}`)}
                  </div>
                </div>
              </div>
            </div>

            <div className="card streak-card">
              <div className="streak-top">
                <h3>🔥 Referral streak</h3>
                <span className="streak-pill">Day {streakDays} / 10</span>
              </div>
              <div className="dots-row">
                {streakDots.map((_, i) => (
                  <div key={i} className={`streak-dot ${i < streakDays ? 'filled' : ''}`} />
                ))}
              </div>
              <div className="streak-note">
                {streakDays > 0
                  ? `Your streak is active! You have a ${streakDays}-day referral streak.`
                  : 'Start your streak — invite 1 member today.'
                }
              </div>
              <div className="streak-note">Complete a 10-day streak to earn a $5 bonus reward.</div>

              <div style={{ marginTop: '16px' }}>
                <button
                  className={`btn ${streakDays === 10 ? 'btn-gold' : 'btn-outline'}`}
                  disabled={streakDays < 10 || streakClaiming}
                  onClick={claimStreakReward}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '13.5px',
                    fontWeight: '700',
                    borderRadius: '8px',
                    cursor: (streakDays < 10 || streakClaiming) ? 'not-allowed' : 'pointer',
                    opacity: (streakDays < 10) ? 0.5 : 1
                  }}
                >
                  {streakDays === 10
                    ? '🎁 Claim $5 Reward'
                    : '🔒 Claim $5 Reward (Reach Day 10)'
                  }
                </button>
              </div>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>🏆 Top 10 leaderboard</span>
                {mysteryCycleEnd && (
                  <span style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 'normal', paddingLeft: '10px' }}>
                    {Math.max(0, Math.ceil((new Date(mysteryCycleEnd) - new Date()) / (1000 * 60 * 60 * 24)))} Days Left
                  </span>
                )}
              </h3>
              <p style={{ margin: '0 0 16px', color: 'var(--text-dim)', fontSize: 13 }}>
                Ranked by current 15 days earnings.
              </p>
              <div style={{ display: 'flex', padding: '0 10px 8px', fontSize: '10px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold' }}>
                <div style={{ flex: 1 }}></div>
                <div className="leader-header-amounts" style={{ display: 'flex', gap: '8px', textAlign: 'right' }}>
                  <div className="leader-col-header" style={{ width: '68px' }}>15 Days</div>
                  <div className="leader-col-header" style={{ width: '68px' }}>All Time</div>
                </div>
              </div>
              <div>
                {leaders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-dim)', fontSize: 13.5 }}>
                    No active leaders yet.
                  </div>
                ) : (
                  leaders.map((u, i) => (
                    <div key={u.name} className={`leader-row ${i < 3 ? `rank${i + 1}` : ''}`}>
                      <div className="leader-rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
                      <div className="leader-avatar">
                        {u.profilePicture ? (
                          <img src={u.profilePicture} alt={u.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          u.name[0]
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="leader-name" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                        <div className="leader-level">Level {u.level}</div>
                      </div>
                      <div className="leader-amounts-wrap" style={{ display: 'flex', gap: '8px', alignItems: 'center', textAlign: 'right', flexShrink: 0 }}>
                        <div className="leader-amt-15" style={{ width: '68px', color: 'var(--gold-bright)', fontFamily: 'monospace', fontWeight: 'bold', fontSize: '13px' }}>
                          {currency === 'USD' ? `$${(u.fifteenDayAmt || 0).toFixed(2)}` : `Rs ${Math.round((u.fifteenDayAmt || 0) * PKR_RATE).toLocaleString()}`}
                        </div>
                        <div className="leader-amt-all" style={{ width: '68px', fontFamily: 'monospace', fontWeight: '600', fontSize: '11.5px', opacity: 0.75 }}>
                          {currency === 'USD' ? `$${u.amt.toFixed(2)}` : `Rs ${Math.round(u.amt * PKR_RATE).toLocaleString()}`}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <PayoutsCarousel compact />
            <MemberReviews compact allowWrite />
          </section>

          {/* WITHDRAW */}
          <section className={`page ${page === 'withdraw' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Withdraw funds</h1>
              <p>Move your earnings to your preferred payout method.</p>
            </div>

            {/* Balance banner */}
            <div className="card balance-strip">
              <span style={{ color: 'var(--text-dim)', fontSize: 14 }}>Available balance</span>
              <span className="amt">{formatVal(profile.balance)}</span>
            </div>

            {/* Withdrawal form */}
            <div className="card" style={{ marginBottom: 18 }}>
              <h3 style={{ margin: '0 0 4px' }}>New withdrawal</h3>
              <p style={{ margin: '0 0 16px', color: 'var(--text-faint)', fontSize: 12.5 }}>
                Min: {currency === 'USD' ? '$1' : 'Rs 300'} &nbsp;·&nbsp; Max: {formatVal(profile.balance)}
              </p>

              <label>Amount ({currency === 'USD' ? '$' : 'PKR'})</label>
              <input
                type="number"
                value={wdAmount}
                onChange={(e) => setWdAmount(e.target.value)}
                placeholder={currency === 'USD' ? 'e.g. 5' : 'e.g. 1500'}
                min="0"
                disabled={wdSubmitting}
              />

              <label>Payment method</label>
              <select value={wdMethod} onChange={(e) => setWdMethod(e.target.value)} disabled={wdSubmitting}>
                <option value="">Select payment method</option>
                <option value="Easy Paisa">Easy Paisa</option>
                <option value="Jazzcash">Jazzcash</option>
                <option value="SadaPay">SadaPay</option>
                <option value="Binance">Binance</option>
              </select>

              <label>Account holder name</label>
              <input
                value={wdName}
                onChange={(e) => setWdName(e.target.value)}
                placeholder="Account holder name"
                disabled={wdSubmitting}
              />

              <label>Account number / Wallet ID</label>
              <input
                value={wdAccount}
                onChange={(e) => setWdAccount(e.target.value)}
                placeholder="Enter account number or wallet ID"
                disabled={wdSubmitting}
              />

              <div style={{ marginTop: 18 }}>
                <button
                  className="btn btn-gold"
                  onClick={submitWithdrawal}
                  disabled={wdSubmitting}
                  style={{ opacity: wdSubmitting ? 0.7 : 1, cursor: wdSubmitting ? 'not-allowed' : 'pointer' }}
                >
                  {wdSubmitting ? '⏳ Submitting…' : 'Submit withdrawal'}
                </button>
              </div>

              <p style={{ marginTop: 12, fontSize: 11.5, color: 'var(--text-faint)', lineHeight: 1.5 }}>
                ⚠️ The requested amount will be deducted from your current balance immediately. Admin will review and approve your withdrawal request.
              </p>
            </div>

            {/* Withdrawal history */}
            <div className="card">
              <h3 style={{ margin: '0 0 14px' }}>Withdrawal history</h3>
              {withdrawHistory.length === 0 ? (
                <div className="empty-state">No withdrawals yet. Once you request one, it'll show up here.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {withdrawHistory.map((h, i) => {
                    const statusColor = h.status === 'approved'
                      ? '#22c55e'
                      : h.status === 'rejected'
                        ? '#ef4444'
                        : '#f59e0b'
                    const statusLabel = h.status === 'approved'
                      ? '✅ Approved'
                      : h.status === 'rejected'
                        ? '❌ Rejected'
                        : '⏳ Pending'
                    return (
                      <div key={h._id || h.transactionId || i} style={{ padding: '12px 14px', borderRadius: 10, background: '#f4f8fe', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
                            {formatVal(h.amount)}
                          </span>
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: statusColor, background: `${statusColor}18`, border: `1px solid ${statusColor}40`, padding: '2px 9px', borderRadius: 20 }}>
                            {statusLabel}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          {(h.createdAt || h.date) && (
                            <span>🕐 {new Date(h.createdAt || h.date).toLocaleDateString()}</span>
                          )}
                        </div>
                        {(() => {
                          const rawDesc = h.description || (h.paymentMethod ? `Withdrawal request via ${h.paymentMethod}` : 'Withdrawal request via JazzCash')
                          const cleanDesc = (rawDesc || '').includes('Manual withdrawal')
                            ? 'Withdrawal request via JazzCash'
                            : rawDesc
                          return (
                            <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-dim)' }}>
                              📝 {cleanDesc}
                            </div>
                          )
                        })()}
                        {h.withdrawalFee > 0 && (
                          <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--text-faint)' }}>
                            Fee: {formatVal(h.withdrawalFee)} &nbsp;·&nbsp; Net payout: {formatVal(h.amountAfterFee)}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          {/* TRANSACTION HISTORY */}
          <section className={`page ${page === 'history' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Transaction History</h1>
              <p>Track all your earnings, withdrawals, and rewards</p>
            </div>

            <div className="tabs" style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '6px', borderRadius: '16px', display: 'flex', gap: '8px', marginBottom: '20px' }}>
              {['All', 'Earnings', 'Withdrawals', 'Rewards'].map(tab => (
                <button
                  key={tab}
                  className={`tab-btn ${txTab === tab ? 'active' : ''}`}
                  onClick={() => setTxTab(tab)}
                  style={{ flex: 1, padding: '10px 0', border: 'none', background: txTab === tab ? '#2563eb' : 'transparent', color: txTab === tab ? '#fff' : 'var(--text-dim)', borderRadius: '12px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="card" style={{ padding: '20px' }}>
              {txLoading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-dim)' }}>
                  Loading transactions...
                </div>
              ) : (() => {
                const formatTxTitle = (t) => {
                  const type = (t.type || '').toLowerCase();
                  const desc = (t.description || '').toLowerCase();
                  const level = t.referralLevel;

                  // Ads Earning ("earning from add")
                  if (type === 'ad_reward' || type === 'ad_earning' || type === 'daily_income' || desc.includes('watch ad') || desc.includes('ad income') || desc.includes('daily income')) {
                    return 'Ads Earning';
                  }

                  // Referral Income (Direct / Indirect / Downline)
                  if (type === 'referral_income' || type === 'referral_commission' || type === 'referral') {
                    if (level === 'C' || desc.includes('downline') || desc.includes('level 3') || desc.includes('level c')) {
                      return 'Downline Referral';
                    }
                    if (level === 'B' || desc.includes('indirect') || desc.includes('level 2') || desc.includes('level b')) {
                      return 'Indirect Referral';
                    }
                    if (level === 'A' || desc.includes('direct') || desc.includes('level 1') || desc.includes('level a')) {
                      return 'Direct Referral';
                    }
                    return 'Direct Referral';
                  }

                  // Lucky Spin (e.g. "Lucky Spin $2")
                  if (type === 'spin_reward' || type === 'spin_income' || type === 'spin_earning' || desc.includes('spin')) {
                    const won = desc.match(/\$(\d+(\.\d+)?)/);
                    return won ? `Lucky Spin ${won[0]}` : 'Lucky Spin';
                  }

                  // Social Task Earning ("social task income")
                  if (type === 'social_task' || type === 'social_task_reward' || type === 'social_task_earning' || desc.includes('social task')) {
                    return 'Social Task Earning';
                  }

                  // Level Reward
                  if (type === 'level_reward' || desc.includes('level reward')) {
                    return 'Level Reward';
                  }

                  // Streak Reward
                  if (type === 'streak_reward' || desc.includes('streak reward')) {
                    return 'Streak Reward';
                  }

                  // Mystery Box Reward
                  if (type === 'mystery_box_reward' || type === 'mystery_box' || desc.includes('mystery box')) {
                    return 'Mystery Box Reward';
                  }

                  // Coupon Reward
                  if (type === 'coupon_reward' || type === 'coupon' || desc.includes('coupon')) {
                    return 'Coupon Reward';
                  }

                  // Daily Salary
                  if (type === 'daily_salary' || type === 'salary') {
                    return 'Daily Salary';
                  }

                  // Withdrawal
                  if (type === 'withdraw' || type === 'withdrawal') {
                    return 'Withdrawal';
                  }

                  // Recharge
                  if (type === 'recharge' || type === 'deposit') {
                    return 'Recharge';
                  }

                  // Plan Purchase
                  if (type === 'plan_purchase' || type === 'membership_purchase') {
                    return 'Plan Purchase';
                  }

                  // Fallback: Title Case without underscores
                  return (t.type || 'Transaction')
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, l => l.toUpperCase());
                };

                const filtered = txHistory.filter(t => {
                  if (txTab === 'All') return true;
                  if (txTab === 'Earnings') return t.type === 'ad_reward' || t.type === 'ad_earning' || t.type === 'daily_income' || t.type === 'referral_income' || t.type === 'referral_commission' || t.type === 'level_reward' || t.type === 'spin_reward' || t.type === 'spin_income' || t.type === 'social_task' || t.type === 'social_task_reward' || t.type === 'daily_salary' || t.type === 'coupon_reward' || t.type === 'streak_reward' || t.type === 'mystery_box_reward' || t.type === 'bonus';
                  if (txTab === 'Withdrawals') return t.type === 'withdraw' || t.type === 'withdrawal';
                  if (txTab === 'Rewards') return t.type === 'level_reward' || t.type === 'spin_reward' || t.type === 'spin_income' || t.type === 'social_task' || t.type === 'social_task_reward' || t.type === 'streak_reward' || t.type === 'mystery_box_reward' || t.type === 'coupon_reward' || t.type === 'bonus';
                  return true;
                });

                if (filtered.length === 0) {
                  return (
                    <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-dim)', background: '#f4f8fe', borderRadius: '12px', border: '1px solid var(--border-soft)' }}>
                      No transactions found
                    </div>
                  );
                }

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {filtered.map(t => {
                      const isSpinTx = t.type === 'spin_reward' || t.type === 'spin_income' || t.type === 'spin_earning' || (t.description || '').toLowerCase().includes('spin');
                      // Extract won USD amount from description e.g. "Lucky Spin Reward ($1)" -> "$1"
                      const spinWonMatch = isSpinTx && t.description ? t.description.match(/\$(\d+(\.\d+)?)/) : null;
                      const spinWonLabel = spinWonMatch ? spinWonMatch[0] : null;
                      return (
                        <div key={t._id || t.transactionId || Math.random()} style={{ padding: '16px', background: '#f4f8fe', border: '1px solid var(--border-soft)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '4px' }}>
                              {formatTxTitle(t)}
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-faint)' }}>
                              {new Date(t.createdAt).toLocaleString()}
                            </div>
                            {isSpinTx && spinWonLabel && (
                              <div style={{ fontSize: '12px', color: '#4caf50', marginTop: '3px', fontWeight: 600 }}>
                                🎰 Won {spinWonLabel}
                              </div>
                            )}
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '15px', color: (t.type === 'withdraw' || t.type === 'plan_purchase' || t.type === 'ecommerce_purchase') ? '#f44336' : '#4caf50' }}>
                              {(t.type === 'withdraw' || t.type === 'plan_purchase' || t.type === 'ecommerce_purchase') ? '-' : '+'}
                              {formatVal(t.amount || t.amountAfterFee)}
                            </div>
                            <div style={{ fontSize: '12px', color: t.status === 'completed' || t.status === 'approved' ? '#4caf50' : t.status === 'pending' ? '#ff9800' : '#f44336' }}>
                              {(t.status || '').toUpperCase()}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </section>

          {/* WATCH ADS & EARN */}
          <section className={`page ${page === 'watch-ads' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Watch Ads & Earn</h1>
              <p>Watch video ads and collect rewards</p>
            </div>

            <div className="card" style={{ marginBottom: '20px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  🎁 Daily Task Progress
                </h3>
                <span className="streak-pill" style={{ fontSize: '12px', background: 'rgba(201,160,74,0.15)', borderColor: 'rgba(201,160,74,0.3)', color: 'var(--gold-bright)', padding: '3px 10px', borderRadius: '12px' }}>
                  {adWatchData.planName} Plan
                </span>
              </div>

              {adWatchData.isLevelLocked ? (
                <div style={{ padding: '16px', background: 'rgba(201, 160, 74, 0.08)', color: 'var(--gold-bright)', border: '1px solid rgba(201, 160, 74, 0.3)', borderRadius: '10px', marginBottom: '14px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🔒</div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold', marginBottom: '4px' }}>
                    Watch Ads Locked
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-dim)', marginBottom: '10px' }}>
                    Please complete <strong>Level 1 (Invite 5 active members)</strong> to unlock Watch Ads & Earn. Your ad days countdown will start as soon as you complete Level 1!
                  </div>
                  <button className="btn btn-gold" onClick={() => setPage('network')} style={{ padding: '6px 14px', fontSize: '12px', fontWeight: 'bold' }}>
                    Go to Team to Invite (Level 1)
                  </button>
                </div>
              ) : adWatchData.limitReached && (
                <div style={{ padding: '12px', background: 'rgba(255, 50, 50, 0.1)', color: '#ff4d4d', borderRadius: '8px', marginBottom: '14px', fontSize: '14px', fontWeight: 'bold', textAlign: 'center' }}>
                  🚫 Ad Limit Reached. Invite a member to unlock more days!
                  <div style={{ marginTop: '8px' }}>
                    <button className="btn btn-gold" onClick={() => setPage('network')} style={{ padding: '6px 12px', fontSize: '12px' }}>Go to Team to Invite</button>
                  </div>
                </div>
              )}

              {(() => {
                const activeAdsLength = adWatchData.activeAds?.length || 5;
                const progressPercent = Math.min(100, (adWatchData.watchedToday / activeAdsLength) * 100);
                return (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '13.5px', color: 'var(--text-dim)' }}>
                      <span>{adWatchData.watchedToday} / {activeAdsLength} ads watched</span>
                      <span style={{ fontWeight: '700', color: 'var(--gold-bright)' }}>
                        {progressPercent.toFixed(0)}%
                      </span>
                    </div>

                    <div className="spin-progress-bar" style={{ height: '8px', background: '#dbeafe', borderRadius: '4px', overflow: 'hidden', marginBottom: '14px' }}>
                      <div
                        className="spin-progress-fill"
                        style={{
                          height: '100%',
                          background: 'var(--gold)',
                          borderRadius: '4px',
                          transition: 'width 0.3s ease',
                          width: `${progressPercent}%`
                        }}
                      />
                    </div>
                  </>
                );
              })()}

              {(() => {
                const parsedIncome = parseFloat(adWatchData.dailyIncome.replace(/[$,₹Rs]/g, '').replace(/,/g, '')) || 0;
                const parsedIncomePKR = adWatchData.dailyIncome.includes('$') ? (parsedIncome * 300) : parsedIncome;
                const fullDailyText = currency === 'USD' ? `$${parsedIncome.toFixed(2)}` : `Rs ${parsedIncomePKR.toLocaleString()}`;
              })()}
            </div>

            <div style={{ marginBottom: '14px', fontSize: '14.5px', fontWeight: '700', color: 'var(--text)' }}>
              Active Video Ads
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {adWatchData.activeAds.length === 0 ? (
                <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-faint)' }}>
                  🎥 No active ads available. Check back later.
                </div>
              ) : (
                adWatchData.activeAds.map((ad, idx) => {
                  const activeAdsLength = adWatchData.activeAds.length;
                  const isLimitReached = adWatchData.watchedToday >= activeAdsLength || adWatchData.limitReached || adWatchData.isLevelLocked;
                  const isWatched = idx < adWatchData.watchedToday;

                  return (
                    <div
                      key={ad.id || idx}
                      className="card"
                      style={{
                        padding: '14px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: '#f8fbff',
                        border: '1px solid var(--border)',
                        borderRadius: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '10px',
                          background: 'rgba(201, 160, 74, 0.1)',
                          color: 'var(--gold)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px'
                        }}>
                          ▶
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)' }}>
                            {ad.title}
                          </div>
                        </div>
                      </div>

                      <button
                        className="btn btn-gold"
                        onClick={() => handleWatchAd(ad)}
                        disabled={isLimitReached || isWatched}
                        style={{
                          width: 'auto',
                          padding: '8px 18px',
                          fontSize: '13px',
                          fontWeight: '700',
                          borderRadius: '8px',
                          opacity: (isLimitReached || isWatched) ? 0.5 : 1,
                          cursor: (isLimitReached || isWatched) ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {isWatched ? '✅ Watched' : (adWatchData.isLevelLocked ? '🔒 Level 1 Required' : (isLimitReached ? '🔒 Locked' : '▶ Watch'))}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {adWatchData.activeAds.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <button
                  className="btn btn-gold"
                  onClick={handleCollectAdReward}
                  disabled={adWatchData.limitReached || adWatchData.watchedToday < adWatchData.activeAds.length || adWatchData.claimedToday || collectSubmitting}
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontSize: '15px',
                    fontWeight: '800',
                    borderRadius: '10px',
                    opacity: (adWatchData.limitReached || adWatchData.watchedToday < adWatchData.activeAds.length || adWatchData.claimedToday || collectSubmitting) ? 0.6 : 1,
                    cursor: (adWatchData.limitReached || adWatchData.watchedToday < adWatchData.activeAds.length || adWatchData.claimedToday || collectSubmitting) ? 'not-allowed' : 'pointer'
                  }}
                >
                  {adWatchData.limitReached ? (
                    '🚫 Ad Limit Reached'
                  ) : adWatchData.claimedToday ? (
                    '✅ Reward Already Collected Today'
                  ) : adWatchData.watchedToday < adWatchData.activeAds.length ? (
                    `🔒 Locked (Watch all ${adWatchData.activeAds.length} ads to collect)`
                  ) : collectSubmitting ? (
                    'Claiming reward...'
                  ) : (
                    '🎁 Collect Reward'
                  )}
                </button>
              </div>
            )}

            {/* WATCH AD MODAL */}
            {watchAdModalOpen && currentWatchingAd && (
              <div style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 35, 66, 0.55)',
                backdropFilter: 'blur(6px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                animation: 'fadeIn 0.3s ease-out'
              }}>
                <div style={{
                  background: '#ffffff',
                  border: '1px solid #cfe0f5',
                  borderRadius: '20px',
                  padding: '30px 24px',
                  maxWidth: '480px',
                  width: '92%',
                  boxShadow: '0 24px 48px rgba(15, 38, 72, 0.18)',
                  animation: 'scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                    <h3 style={{ color: '#0f2342', margin: 0, fontSize: '17px', fontWeight: '800' }}>
                      📺 Watching: {currentWatchingAd.title}
                    </h3>
                    <span style={{
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      color: '#1e40af',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 600
                    }}>
                      {watchCountdown > 0 ? `⌛ ${watchCountdown}s` : '✅ Ready'}
                    </span>
                  </div>

                  {/* Real Video Player */}
                  <div style={{
                    aspectRatio: '16/9',
                    background: '#000000',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                    marginBottom: '22px'
                  }}>
                    {currentWatchingAd.url ? (
                      (currentWatchingAd.url.includes('youtube.com') || currentWatchingAd.url.includes('youtu.be')) ? (
                        <iframe
                          width="100%"
                          height="100%"
                          src={`https://www.youtube.com/embed/${currentWatchingAd.url.includes('v=')
                            ? currentWatchingAd.url.split('v=')[1]?.split('&')[0]
                            : currentWatchingAd.url.split('youtu.be/')[1]?.split('?')[0]
                            }?autoplay=1&mute=1&controls=0&modestbranding=1`}
                          title="YouTube video player"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}
                        ></iframe>
                      ) : currentWatchingAd.url.match(/\.(mp4|webm|ogg)$/i) ? (
                        <video
                          src={currentWatchingAd.url}
                          autoPlay
                          muted
                          playsInline
                          style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0, zIndex: 1 }}
                        />
                      ) : (
                        <div style={{
                          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1,
                          backgroundColor: '#18181b', display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', gap: '15px'
                        }}>
                          <div style={{ color: 'var(--gold)', fontSize: '40px' }}>🔗</div>
                          <p style={{ color: '#fff', fontSize: '14px', textAlign: 'center', margin: '0 20px' }}>
                            This ad from our partner requires opening in a new tab.
                          </p>
                          <a
                            href={currentWatchingAd.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setAdClicked(true)}
                            style={{
                              background: 'var(--gold)',
                              color: '#000',
                              padding: '10px 20px',
                              borderRadius: '8px',
                              fontWeight: 'bold',
                              textDecoration: 'none',
                              fontSize: '14px'
                            }}
                          >
                            Open Ad in New Tab
                          </a>
                        </div>
                      )
                    ) : (
                      <>
                        {/* Simulated Loading/Wave Animation Fallback */}
                        <div style={{ display: 'flex', gap: '5px', alignItems: 'center', justifyContent: 'center', height: '40px', marginBottom: '14px', zIndex: 1 }}>
                          {[1, 2, 3, 4, 5].map((bar) => {
                            const heights = [20, 35, 15, 30, 25];
                            return (
                              <div
                                key={bar}
                                style={{
                                  width: '4px',
                                  background: 'var(--gold)',
                                  borderRadius: '2px',
                                  height: `${heights[bar - 1]}px`,
                                  animation: watchCountdown > 0 ? `bounce 1s ease-in-out infinite alternate ${bar * 0.1}s` : 'none',
                                  opacity: watchCountdown > 0 ? 0.8 : 0.2
                                }}
                              />
                            );
                          })}
                        </div>
                        <div style={{ color: 'var(--text-dim)', fontSize: '13.5px', fontWeight: '600', zIndex: 1 }}>
                          {watchCountdown > 0 ? 'Video Ad playing...' : 'Ad complete! You can claim your reward.'}
                        </div>
                      </>
                    )}

                    {/* Progress Bar inside Player */}
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      height: '4px',
                      background: 'var(--gold)',
                      width: `${((15 - watchCountdown) / 15) * 100}%`,
                      transition: 'width 1s linear',
                      zIndex: 10
                    }} />
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        setWatchAdModalOpen(false);
                        setCurrentWatchingAd(null);
                      }}
                      disabled={watchSubmitting}
                      style={{ flex: 1, padding: '12px', borderRadius: '10px' }}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-gold"
                      onClick={claimAdReward}
                      disabled={watchCountdown > 0 || watchSubmitting}
                      style={{
                        flex: 1,
                        padding: '12px',
                        borderRadius: '10px',
                        fontWeight: '800',
                        opacity: (watchCountdown > 0 || watchSubmitting) ? 0.6 : 1,
                        cursor: (watchCountdown > 0 || watchSubmitting) ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {watchSubmitting ? 'Submitting...' : 'Claim Reward'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* NETWORK (direct + indirect only) */}
          <section className={`page ${page === 'network' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>My network</h1>
              <p>Grow your team to unlock higher tiers and bonuses.</p>
            </div>

            {profile.uplineName && (
              <div className="card" style={{ marginBottom: 18, background: '#ffffff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="stat-icon" style={{ background: '#e0edff', width: '40px', height: '40px', fontSize: '18px', padding: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>👤</div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginBottom: '4px' }}>Referred By</div>
                    <div style={{ fontWeight: '600', color: 'var(--text)' }}>{profile.uplineName} <span style={{ color: 'var(--text-dim)', fontSize: '12px', fontWeight: 'normal', marginLeft: '4px' }}>({profile.uplineId})</span></div>
                  </div>
                </div>
              </div>
            )}

            <div className="stat-pair">
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: 'rgba(201,160,74,.12)' }}>👤</div>
                <div>
                  <div className="stat-label">Direct referrals</div>
                  <div className="stat-value">{teamData.levelA.count}</div>
                </div>
              </div>
              <div className="card stat-card">
                <div className="stat-icon" style={{ background: 'rgba(91,127,214,.12)' }}>🔗</div>
                <div>
                  <div className="stat-label">Indirect referrals</div>
                  <div className="stat-value">{teamData.levelB?.count || 0}</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <label style={{ marginTop: 0 }}>Your referral link</label>
              <div className="link-row">
                <input type="text" value={(() => { const shortId = profile.shortId || (profile._id ? profile._id.toString().slice(-8) : (profile.phone || '')); return typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${shortId}` : '' })()} readOnly />
                <button onClick={copyRefLink}>Copy</button>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <h3 style={{ margin: '0 0 14px' }}>👤 Direct referrals ({teamData.levelA?.count || 0})</h3>
              {teamData.levelA?.members?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {teamData.levelA.members.map((member, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: '#f4f8fe', border: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Referred by: {member.referredByName || profile.name || 'You'}</div>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)', alignSelf: 'center', textAlign: 'right' }}>
                        <div>Joined: {new Date(member.joinDate).toLocaleDateString()}</div>
                        <div style={{ fontSize: 12, color: 'var(--gold-bright)', marginTop: 4, fontWeight: 600 }}>
                          Plan: {member.plan || 'Free'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No direct referrals yet. Share your link to start building your team.</div>
              )}
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <h3 style={{ margin: '0 0 14px' }}>🔗 Indirect referrals ({teamData.levelB?.count || 0})</h3>
              {teamData.levelB?.members?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {teamData.levelB.members.map((member, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: '#f4f8fe', border: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Referred by: {member.referredByName || 'Direct Referral'}</div>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)', alignSelf: 'center', textAlign: 'right' }}>
                        <div>Joined: {new Date(member.joinDate).toLocaleDateString()}</div>
                        <div style={{ fontSize: 12, color: 'var(--gold-bright)', marginTop: 4, fontWeight: 600 }}>
                          Plan: {member.plan || 'Free'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No indirect referrals yet — these appear once your direct referrals invite others.</div>
              )}
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <h3 style={{ margin: '0 0 14px' }}>👥 Downline referrals ({teamData.levelC?.count || 0})</h3>
              {teamData.levelC?.members?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {teamData.levelC.members.map((member, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: '#f4f8fe', border: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Referred by: {member.referredByName || 'Indirect Referral'}</div>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)', alignSelf: 'center', textAlign: 'right' }}>
                        <div>Joined: {new Date(member.joinDate).toLocaleDateString()}</div>
                        <div style={{ fontSize: 12, color: 'var(--gold-bright)', marginTop: 4, fontWeight: 600 }}>
                          Plan: {member.plan || 'Free'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No downline referrals yet — these appear once your indirect referrals invite others.</div>
              )}
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 14px', color: 'var(--text-dim)' }}>⏳ Pending members ({teamData.pending?.count || 0})</h3>
              {teamData.pending?.members?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {teamData.pending.members.map((member, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, background: '#f4f8fe', border: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Referred by: {member.referredByName || profile.name || 'You'}</div>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)', alignSelf: 'center', textAlign: 'right' }}>
                        <div>Joined: {new Date(member.joinDate).toLocaleDateString()}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 4, fontWeight: 600 }}>
                          Plan: {member.plan || 'Free'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No pending members at the moment. All your direct referrals have active plans!</div>
              )}
            </div>
          </section>

          {/* PLANS */}
          <section className={`page ${page === 'plans' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Upgrade plan</h1>
              <p>Choose a plan to start earning daily.</p>
              {activePlanName !== 'Free' && (
                <div style={{
                  marginTop: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'rgba(34,197,94,0.12)',
                  border: '1px solid rgba(34,197,94,0.3)',
                  borderRadius: 20,
                  padding: '6px 16px',
                  fontSize: 13,
                  color: '#22c55e',
                  fontWeight: 600
                }}>
                  ✅ Your active plan: <strong>{activePlanName}</strong>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))', gap: 16 }}>
              {plans.map((p) => {
                const isActive = activePlanName !== 'Free' && activePlanName.toLowerCase() === p.name.toLowerCase()
                const hasAnyPlan = activePlanName !== 'Free'
                const isPending = (profile.investmentPlans || []).some(
                  planReq => planReq.planName.toLowerCase() === p.name.toLowerCase() && planReq.status === 'pending'
                )
                const hasAnyPending = (profile.investmentPlans || []).some(
                  planReq => planReq.status === 'pending'
                )
                return (
                  <div
                    key={p.name}
                    className="card"
                    style={{
                      textAlign: 'center',
                      position: 'relative',
                      borderColor: isActive
                        ? 'rgba(34,197,94,0.5)'
                        : p.featured ? 'rgba(201,160,74,.4)' : undefined,
                      boxShadow: isActive
                        ? '0 0 0 2px rgba(34,197,94,0.2) inset, 0 0 24px rgba(34,197,94,0.08)'
                        : p.featured ? '0 0 0 1px rgba(201,160,74,.15) inset' : undefined,
                      opacity: (hasAnyPlan && !isActive) || (hasAnyPending && !isPending && !isActive) ? 0.75 : 1
                    }}
                  >
                    {/* Active badge */}
                    {isActive ? (
                      <div style={{
                        position: 'absolute',
                        top: -11,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: '#22c55e',
                        color: '#fff',
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '3px 12px',
                        borderRadius: 20,
                        letterSpacing: '.05em',
                        whiteSpace: 'nowrap'
                      }}>
                        ✅ Active Plan
                      </div>
                    ) : p.featured ? (
                      <div style={{
                        position: 'absolute',
                        top: -11,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: 'var(--gold)',
                        color: '#181205',
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '3px 10px',
                        borderRadius: 20,
                        letterSpacing: '.05em'
                      }}>
                        Most popular
                      </div>
                    ) : null}

                    <div style={{ fontSize: 30, marginBottom: 8 }}>{p.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{p.name}</div>
                    <div
                      style={{
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                        fontSize: 26,
                        color: isActive ? '#22c55e' : 'var(--gold-bright)',
                        fontWeight: 700,
                        margin: '8px 0 2px'
                      }}
                    >
                      {currency === 'USD' ? `$${p.price}` : `Rs ${(p.price * PKR_RATE).toLocaleString()}`} <span style={{ fontSize: 12, color: 'var(--text-faint)', fontWeight: 500 }}>one-time</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)', margin: '4px 0 10px' }}>{p.desc}</div>
                    <ul style={{ textAlign: 'left', fontSize: 12.8, color: 'var(--text-dim)', margin: '14px 0', padding: 0, listStyle: 'none' }}>
                      {p.features.map((feat, idx) => (
                        <li key={idx} style={{ padding: '6px 0', borderBottom: idx === p.features.length - 1 ? 'none' : '1px solid var(--border-soft)' }}>
                          ✅ {feat}
                        </li>
                      ))}
                    </ul>

                    {isActive ? (
                      <button
                        className="btn"
                        disabled
                        style={{
                          width: '100%',
                          background: 'rgba(34,197,94,0.15)',
                          border: '1px solid rgba(34,197,94,0.4)',
                          color: '#22c55e',
                          cursor: 'default',
                          fontWeight: 700
                        }}
                      >
                        ✅ Active Plan
                      </button>
                    ) : isPending ? (
                      <button
                        className="btn"
                        disabled
                        style={{
                          width: '100%',
                          background: 'rgba(201,160,74,0.15)',
                          border: '1px solid rgba(201,160,74,0.4)',
                          color: 'var(--gold-bright)',
                          cursor: 'default',
                          fontWeight: 700
                        }}
                      >
                        ⏳ Pending Approval
                      </button>
                    ) : (
                      <button
                        className={`btn ${p.featured ? 'btn-gold' : 'btn-ghost'}`}
                        onClick={() => openPlanModal(p)}
                        disabled={hasAnyPending}
                        style={{
                          width: '100%',
                          opacity: hasAnyPending ? 0.5 : 1,
                          cursor: hasAnyPending ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {hasAnyPlan ? 'Upgrade Plan' : p.buttonLabel}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </section>


          {/* STORE (E-commerce) */}
          <section className={`page ${page === 'store' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>E-commerce</h1>
              <p>Browse and purchase products with your HMHPro balance or direct transfer.</p>
            </div>

            {/* Purchase Progress Bar */}
            <div className="card" style={{ marginBottom: 20, padding: 20 }}>
              <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 14, color: 'var(--gold-bright)' }}>
                Earn reward by selling product
              </div>

              {purchaseProgressLoading ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-dim)' }}>
                  Loading progress...
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-dim)' }}>
                    <span>Progress: {Math.round(purchaseProgress.progressPercentage)}/100</span>
                    <span>{purchaseProgress.progressPercentage.toFixed(1)}%</span>
                  </div>

                  <div style={{
                    width: '100%',
                    height: 12,
                    background: 'rgba(201, 160, 74, 0.2)',
                    borderRadius: 6,
                    overflow: 'hidden',
                    marginBottom: 16
                  }}>
                    <div style={{
                      width: `${purchaseProgress.progressPercentage}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #c9a04a, #e2b968)',
                      borderRadius: 6,
                      transition: 'width 0.5s ease-in-out'
                    }} />
                  </div>

                  <button
                    onClick={handleClaimPurchaseReward}
                    disabled={purchaseProgress.progressPercentage < 100 || purchaseProgress.hasClaimedReward || claimRewardSubmitting}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: 8,
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: purchaseProgress.progressPercentage >= 100 && !purchaseProgress.hasClaimedReward ? 'pointer' : 'not-allowed',
                      background: purchaseProgress.progressPercentage >= 100 && !purchaseProgress.hasClaimedReward
                        ? 'var(--gold)'
                        : 'rgba(201, 160, 74, 0.3)',
                      color: purchaseProgress.progressPercentage >= 100 && !purchaseProgress.hasClaimedReward
                        ? '#181205'
                        : 'var(--text-dim)',
                      border: 'none',
                      transition: 'all 0.3s',
                      opacity: claimRewardSubmitting ? 0.7 : 1
                    }}
                  >
                    {claimRewardSubmitting ? (
                      'Processing...'
                    ) : purchaseProgress.hasClaimedReward ? (
                      'Reward Claimed ✓'
                    ) : purchaseProgress.progressPercentage >= 100 ? (
                      'Collect 5$'
                    ) : (
                      '🔒 Locked(Collect 5$ Reward)'
                    )}
                  </button>
                </>
              )}
            </div>

            {productsLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-dim)' }}>
                <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(201,160,74,0.3)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '16px' }}></div>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <div>Loading products...</div>
              </div>
            ) : products.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 20 }}>
                {products.map(p => (
                  <div key={p._id || p.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ height: 150, background: 'linear-gradient(135deg,#eff6ff,#fef9e7)', display: 'flex', alignItems: 'center', justifyItems: 'center', position: 'relative' }}>
                      {p.images && p.images.length > 0 ? (
                        <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#fff' }} />
                      ) : p.image ? (
                        <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#fff' }} />
                      ) : (
                        <div style={{ fontSize: 38 }}>🛒</div>
                      )}
                    </div>
                    <div style={{ padding: 16 }}>
                      <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 3 }}>{p.name}</div>
                      <div style={{ color: 'var(--text-faint)', fontSize: 12, marginBottom: 12 }}>{p.description || p.desc}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace', fontWeight: 700, color: 'var(--gold-bright)' }}>
                          {p.currency || 'Rs'} {p.price.toLocaleString()}
                        </span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            style={{ background: 'var(--panel-3)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 14px', fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}
                            onClick={() => openGallery(p)}
                          >
                            View Products
                          </button>
                          <button
                            style={{ background: 'var(--gold)', color: '#181205', border: 'none', borderRadius: 8, padding: '8px 14px', fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}
                            onClick={() => openCheckout(p)}
                          >
                            Buy now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">No products available at the moment. Please check back later.</div>
            )}
          </section>

          {/* SOCIAL TASK */}
          <section className={`page ${page === 'social-task' ? 'active' : ''}`}>
            {(() => {
              const _stData = profile?.socialTasks || {};
              const _now = new Date();
              const _pktTime = new Date(_now.getTime() + 5 * 60 * 60 * 1000);
              const _todayStr = _pktTime.toISOString().split('T')[0];

              const _isToday = _stData.date === _todayStr;
              const _tkDone = _isToday && _stData.tiktok;
              const _igDone = _isToday && _stData.instagram;
              const _fbDone = _isToday && _stData.facebook;
              const _ytDone = _isToday && _stData.youtube;
              const _rewardClaimed = _isToday && _stData.rewardClaimed;

              let _completedCount = 0;
              if (_tkDone) _completedCount++;
              if (_igDone) _completedCount++;
              if (_fbDone) _completedCount++;
              if (_ytDone) _completedCount++;

              const _currentPlatform = !_tkDone ? 'TikTok' : (!_igDone ? 'Instagram' : (!_fbDone ? 'Facebook' : (!_ytDone ? 'YouTube' : '')));

              return (
                <>
                  <div className="page-head">
                    <h1>Social Task</h1>
                    <p>Complete Social Media Tasks &amp; Earn Rewards!</p>
                  </div>

                  <div className="card" style={{ marginBottom: 18 }}>
                    <h3 style={{ margin: '0 0 12px', color: 'var(--gold-bright)' }}>💰 Social Task Earning Rates by Plan</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '10px' }}>
                      <div style={{ background: '#f4f8fe', border: '1px solid var(--border)', padding: '10px 8px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Basic</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--gold-bright)', marginTop: '2px' }}>$1.00</div>
                      </div>
                      <div style={{ background: '#f4f8fe', border: '1px solid var(--border)', padding: '10px 8px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Standard</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--gold-bright)', marginTop: '2px' }}>$1.50</div>
                      </div>
                      <div style={{ background: '#f4f8fe', border: '1px solid var(--border)', padding: '10px 8px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Diamond</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--gold-bright)', marginTop: '2px' }}>$2.00</div>
                      </div>
                      <div style={{ background: '#f4f8fe', border: '1px solid var(--border)', padding: '10px 8px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Pro</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--gold-bright)', marginTop: '2px' }}>$2.50</div>
                      </div>
                      <div style={{ background: '#f4f8fe', border: '1px solid var(--border)', padding: '10px 8px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Premium</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--gold-bright)', marginTop: '2px' }}>$3.00</div>
                      </div>
                      <div style={{ background: '#f4f8fe', border: '1px solid var(--border)', padding: '10px 8px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Legend</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--gold-bright)', marginTop: '2px' }}>$3.50</div>
                      </div>
                    </div>
                  </div>

                  <div className="card" style={{ marginBottom: 18 }}>
                    <h3 style={{ margin: '0 0 4px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>📋 Task Details</span>
                      <span style={{ fontSize: 14, color: 'var(--gold)' }}>{_completedCount}/4 Completed</span>
                    </h3>
                    <p style={{ margin: '0 0 16px', color: 'var(--text-dim)', fontSize: 13 }}>
                      Task Name: Upload a Promotional Video
                    </p>
                    <ul style={{ paddingLeft: 20, color: 'var(--text-dim)', fontSize: 14, marginBottom: 20, listStyle: 'none', marginLeft: -20 }}>
                      <li style={{ paddingBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {_tkDone ? '✅' : '⏳'} <span>Upload video on <strong>TikTok</strong></span>
                      </li>
                      <li style={{ paddingBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {_igDone ? '✅' : '⏳'} <span>Upload video on <strong>Instagram</strong></span>
                      </li>
                      <li style={{ paddingBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {_fbDone ? '✅' : '⏳'} <span>Upload video on <strong>Facebook</strong></span>
                      </li>
                      <li style={{ paddingBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {_ytDone ? '✅' : '⏳'} <span>Upload video on <strong>YouTube</strong></span>
                      </li>
                    </ul>

                    {_rewardClaimed ? (
                      <div style={{ padding: 16, background: 'rgba(0, 166, 81, 0.1)', borderRadius: 8, border: '1px solid rgba(0, 166, 81, 0.3)', textAlign: 'center' }}>
                        <span style={{ fontSize: 30, display: 'block', marginBottom: 8 }}>🎉</span>
                        <h4 style={{ margin: 0, color: '#00a651' }}>All Tasks Completed Today!</h4>
                        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-dim)' }}>Come back tomorrow to earn more rewards.</p>
                      </div>
                    ) : (
                      <>
                        {_completedCount === 4 ? (
                          <div style={{ marginTop: 18 }}>
                            <button
                              className="btn btn-gold"
                              onClick={submitSocialTask}
                              disabled={stSubmitting}
                              style={{ opacity: stSubmitting ? 0.7 : 1, cursor: stSubmitting ? 'not-allowed' : 'pointer', width: '100%', padding: 14, fontSize: 16, fontWeight: 'bold' }}
                            >
                              {stSubmitting ? '⏳ Claiming...' : '🎁 Collect Reward'}
                            </button>
                          </div>
                        ) : (
                          <>
                            <label>Current Platform</label>
                            <input
                              type="text"
                              value={_currentPlatform}
                              disabled
                              style={{
                                background: '#f1f6fd', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', width: '100%', color: 'var(--gold)', marginTop: '4px', fontWeight: 'bold'
                              }}
                            />

                            <label style={{ marginTop: 12 }}>Link to Post</label>
                            <input
                              type="url"
                              value={stLink}
                              onChange={(e) => setStLink(e.target.value)}
                              disabled={stSubmitting}
                              placeholder={`https://www.${_currentPlatform.toLowerCase()}.com/...`}
                              style={{
                                background: '#f1f6fd', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', width: '100%', color: 'var(--text)', marginTop: '4px'
                              }}
                            />

                            <label style={{ marginTop: 12 }}>Upload Screenshot</label>
                            <input type="file" accept="image/*" onChange={(e) => setStScreenshot(e.target.files[0])} disabled={stSubmitting} style={{
                              background: '#f1f6fd', border: '1px solid var(--border)', borderRadius: '8px', padding: '8px', width: '100%', color: 'var(--text)'
                            }} />

                            <label style={{ marginTop: 12 }}>Additional Notes (Optional)</label>
                            <textarea value={stNotes} onChange={(e) => setStNotes(e.target.value)} disabled={stSubmitting} placeholder="Any notes..." style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#f1f6fd', border: '1px solid var(--border)', color: 'var(--text)', minHeight: 80, fontFamily: 'inherit' }} />

                            <div style={{ marginTop: 18 }}>
                              <button
                                className="btn btn-gold"
                                onClick={submitSocialTask}
                                disabled={stSubmitting}
                                style={{ opacity: stSubmitting ? 0.7 : 1, cursor: stSubmitting ? 'not-allowed' : 'pointer' }}
                              >
                                {stSubmitting ? '⏳ Submitting…' : `Submit ${_currentPlatform} Link`}
                              </button>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>

                  <div className="card" style={{ marginBottom: 18 }}>
                    <h3 style={{ margin: '0 0 10px', color: 'var(--red)' }}>📢 Important Rules</h3>
                    <ul style={{ paddingLeft: 20, color: 'var(--text-faint)', fontSize: 13 }}>
                      <li style={{ paddingBottom: 6 }}>Only original uploads are accepted.</li>
                      <li style={{ paddingBottom: 6 }}>Screenshot must be clear.</li>
                      <li style={{ paddingBottom: 6 }}>Post must remain public.</li>
                      <li style={{ paddingBottom: 6 }}>Fake submissions will be rejected.</li>
                    </ul>
                  </div>

                  {profile?.socialTaskSubmissions && profile.socialTaskSubmissions.length > 0 && (
                    <div className="card">
                      <h3 style={{ margin: '0 0 10px' }}>🕒 Submission History</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {[...profile.socialTaskSubmissions].reverse().map((sub, idx) => (
                          <div key={idx} style={{ background: '#f4f8fe', border: '1px solid var(--border-soft)', padding: '12px', borderRadius: '8px', fontSize: '13px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <strong style={{ color: 'var(--gold)' }}>{sub.platform}</strong>
                              <span style={{
                                padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold',
                                background: sub.status === 'reviewed' ? 'rgba(79, 174, 130, 0.2)' : 'rgba(201, 160, 74, 0.2)',
                                color: sub.status === 'reviewed' ? '#4fae82' : '#c9a04a'
                              }}>
                                {sub.status ? sub.status.toUpperCase() : 'PENDING'}
                              </span>
                            </div>
                            <div style={{ color: 'var(--text-dim)', marginBottom: '4px' }}>{new Date(sub.submittedAt).toLocaleString()}</div>
                            {sub.adminRemarks && (
                              <div style={{ background: 'rgba(255,0,0,0.1)', padding: '8px', borderRadius: '4px', marginTop: '6px', borderLeft: '3px solid var(--red)' }}>
                                <strong style={{ color: 'var(--red)' }}>Admin Remarks:</strong> <span style={{ color: 'var(--text)' }}>{sub.adminRemarks}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </section>

          {/* LEVELS */}
          <section className={`page ${page === 'levels' ? 'active' : ''}`}>
            <div className="levels-page">
              <div className="levels-hero page-head">
                <h1>Rewards &amp; levels</h1>
                <p>Track your progress and unlock rewards from level 1 to 50.</p>
              </div>

              <div className="levels-summary">
                <div className="levels-summary-head">
                  <h3 className="levels-summary-title">
                    <span className="levels-summary-icon">🏆</span>
                    <span>Current level</span>
                  </h3>
                  <span className="streak-pill">Level {currentLevel} / 50</span>
                </div>
                <div className="levels-summary-grid">
                  <div>
                    <div className="levels-summary-number">{currentLevel}</div>
                    <div className="levels-summary-sub">{teamData.levelA?.members?.length || teamData.levelA?.count || 0} direct referral{(teamData.levelA?.members?.length || 0) === 1 ? '' : 's'} made</div>
                  </div>
                  <div>
                    <div className="level-bar">
                      <div
                        className="level-bar-fill"
                        style={{ width: `${Math.min(100, Math.round((currentLevel / 50) * 100))}%` }}
                      />
                    </div>
                    <div className="levels-summary-footer">
                      <span className="levels-summary-meta">
                        <span>Overall progress</span>
                      </span>
                      <span>{Math.min(100, Math.round((currentLevel / 50) * 100))}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card levels-rewards-card">
                <h3 style={{ margin: '0 0 4px' }}>Big rewards await</h3>
                <p style={{ margin: '0 0 16px', color: 'var(--text-dim)', fontSize: 13 }}>
                  Major prizes unlock at every 10th milestone.
                </p>
                <div className="levels-reward-wall">
                  {[
                    { icon: '🎧', title: 'AirPods', level: 4 },
                    { icon: '🗺️', title: 'National Tour', level: 10 },
                    { icon: '💻', title: 'Laptop', level: 20 },
                    { icon: '📱', title: 'iPhone', level: 30 },
                    { icon: '💍', title: 'Ring', level: 40 },
                    { icon: '🚗', title: 'Car', level: 50 },
                    { icon: '✈️', title: 'Tour', level: 50 }
                  ].map((reward) => {
                    const levelData = levels.find(l => l.level === reward.level)
                    const isCompleted = levelData ? levelData.isCompleted : false
                    const isClaimed = (profile.claimedLevels || []).includes(reward.level)
                    return (
                      <div key={reward.title} className="reward-tile" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '165px', padding: '16px 8px' }}>
                        <div>
                          <div className="reward-icon">{reward.icon}</div>
                          <div className="reward-name">{reward.title}</div>
                          <div className="reward-level">Lv.{reward.level}</div>
                        </div>
                        <div style={{ width: '100%', marginTop: 'auto' }}>
                          {isClaimed ? (
                            <button
                              disabled
                              style={{ width: '100%', background: '#e2ecfa', color: 'var(--text-faint)', border: '1px solid #cfe0f5', borderRadius: '8px', padding: '6px 0', fontSize: '11px', fontWeight: 700, cursor: 'not-allowed' }}
                            >
                              ✅ Claimed
                            </button>
                          ) : isCompleted ? (
                            <button
                              disabled={!!levelClaiming[reward.level]}
                              style={{ width: '100%', background: 'var(--gold)', color: '#181205', border: 'none', borderRadius: '8px', padding: '6px 0', fontSize: '11px', fontWeight: 800, cursor: levelClaiming[reward.level] ? 'not-allowed' : 'pointer', opacity: levelClaiming[reward.level] ? 0.6 : 1, boxShadow: '0 0 10px rgba(201,160,74,0.3)' }}
                              onClick={() => claimLevelReward(reward.level)}
                            >
                              {levelClaiming[reward.level] ? '...' : '🎁 Collect'}
                            </button>
                          ) : (
                            <button
                              disabled
                              style={{ width: '100%', background: '#f1f6fd', color: 'var(--text-faint)', border: '1px solid #dce8f8', borderRadius: '8px', padding: '6px 0', fontSize: '11px', fontWeight: 600, cursor: 'not-allowed' }}
                            >
                              🔒 Locked
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="level-list">
                {levels.map((level) => (
                  <div key={level.level} className={`level-row ${level.isMilestone ? 'milestone' : ''}`}>
                    <div className={`level-badge ${level.isMilestone ? 'level-gold' : levelBadgeClass(level.level)}`}>
                      <span>LEVEL</span>
                      <b>{level.level}</b>
                    </div>
                    <div className="level-body">
                      {level.isMilestone ? <div className="milestone-tag">⭐ Milestone level</div> : null}
                      <div className="level-req">{level.reqText}</div>
                      <div className="level-bar">
                        <div
                          className="level-bar-fill"
                          style={{ width: `${level.progressPercent}%` }}
                        />
                      </div>
                      <div className="level-progress">
                        <span>Condition progress ({level.progressText})</span>
                        <span>{level.progressPercent}%</span>
                      </div>

                      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span className="reward-chip" style={{ fontSize: 12.5, fontWeight: 700, background: 'rgba(201,160,74,0.12)', color: 'var(--gold-bright)', border: '1px solid rgba(201,160,74,0.3)', padding: '4px 10px', borderRadius: 20 }}>
                            💰 Reward: {currency === 'USD' ? `$${level.rewardUSD}` : `Rs ${(level.rewardUSD * PKR_RATE).toLocaleString()}`}
                          </span>
                          {level.isMilestone && (
                            <span className="reward-chip" style={{ fontSize: 12.5, fontWeight: 700, background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', padding: '4px 10px', borderRadius: 20 }}>
                              🎁 {level.rewardLabel}
                            </span>
                          )}
                          {[5, 10, 20, 30, 40, 50].includes(level.level) && (
                            <span className="reward-chip" style={{ fontSize: 12.5, fontWeight: 700, background: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', padding: '4px 10px', borderRadius: 20 }}>
                              🔓 Unlocks Social Task Reward ${level.level === 5 ? 50 : level.level === 10 ? 100 : level.level === 20 ? 200 : level.level === 30 ? 300 : level.level === 40 ? 400 : 500}
                            </span>
                          )}
                        </div>

                        {/* Claim button */}
                        {(() => {
                          const isClaimed = (profile.claimedLevels || []).includes(level.level);
                          if (isClaimed) {
                            return (
                              <button
                                disabled
                                style={{ background: '#e2ecfa', color: 'var(--text-faint)', border: '1px solid #cfe0f5', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'not-allowed' }}
                              >
                                ✅ Claimed
                              </button>
                            );
                          } else if (level.isCompleted) {
                            return (
                              <button
                                disabled={!!levelClaiming[level.level]}
                                style={{ background: 'var(--gold)', color: '#181205', border: 'none', borderRadius: 8, padding: '6px 16px', fontSize: 12, fontWeight: 800, cursor: levelClaiming[level.level] ? 'not-allowed' : 'pointer', opacity: levelClaiming[level.level] ? 0.6 : 1, boxShadow: '0 0 12px rgba(201,160,74,0.3)' }}
                                onClick={() => claimLevelReward(level.level)}
                              >
                                {levelClaiming[level.level] ? '...' : '🎁 Collect'}
                              </button>
                            );
                          } else {
                            return (
                              <button
                                disabled
                                style={{ background: '#f1f6fd', color: 'var(--text-faint)', border: '1px solid #dce8f8', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 600, cursor: 'not-allowed' }}
                              >
                                🔒 Locked
                              </button>
                            );
                          }
                        })()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SPIN */}
          <section className={`page ${page === 'spin' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Lucky spin</h1>
              <p>Invite 3 members within 24 hours to unlock your spin.</p>
            </div>

            <div className="card spin-page-card">
              <div className="spin-progress-card">
                <div className="spin-progress-copy">
                  {currentCycleInvites >= 3
                    ? (hasSpunThisCycle ? 'Already spun this cycle. Wait for the next reset.' : 'Goal achieved! Spin wheel unlocked.')
                    : `Invite ${3 - currentCycleInvites} more member${3 - currentCycleInvites === 1 ? '' : 's'} within 24 hours`
                  }
                </div>
                <div className="spin-progress-bar">
                  <div
                    className="spin-progress-fill"
                    style={{ width: `${Math.min(100, (currentCycleInvites / 3) * 100)}%` }}
                  />
                </div>
                <div className="spin-progress-meta">
                  <span>{Math.min(3, currentCycleInvites)}/3 invited</span>
                  <span>Resets in {spinCountdown}</span>
                </div>
              </div>

              <div className="spin-wheel-holder">
                <div className="spin-wheel-pointer" />
                <div className="spin-wheel" style={{
                  background: spinGradient,
                  transform: `rotate(${spinAngle}deg)`,
                  transition: spinRunning ? 'transform 4s cubic-bezier(0.15, 0.85, 0.35, 1)' : 'none'
                }}>
                  {spinPrizes.map((prize, index) => {
                    const angle = index * 30 + 15
                    return (
                      <div
                        key={prize.label + index}
                        className="spin-wheel-label"
                        style={{ transform: `rotate(${angle}deg) translateY(-118px) rotate(${-angle}deg)` }}
                      >
                        <span className="spin-wheel-icon">{prize.icon}</span>
                        <span className="spin-wheel-text">{prize.label}</span>
                      </div>
                    )
                  })}
                </div>
                <div className="spin-wheel-hub">🎰</div>
              </div>

              <div className="spin-actions" style={{ justifyContent: 'center' }}>
                <button
                  className="btn btn-gold spin-lock-btn"
                  onClick={startSpin}
                  disabled={currentCycleInvites < 3 || hasSpunThisCycle || spinRunning}
                  style={{
                    opacity: (currentCycleInvites < 3 || hasSpunThisCycle) ? 0.65 : 1,
                    cursor: (currentCycleInvites < 3 || hasSpunThisCycle) ? 'not-allowed' : 'pointer',
                    width: '100%',
                    maxWidth: '240px'
                  }}
                >
                  {currentCycleInvites < 3
                    ? '🔒 Locked (Invite 3 members)'
                    : (hasSpunThisCycle ? '✅ Spun (Wait for Reset)' : (spinRunning ? 'Spinning...' : 'Start spin'))}
                </button>
                <button className="btn btn-ghost spin-tertiary-btn" onClick={resetSpin} disabled={spinRunning}>
                  Reset
                </button>
              </div>

              <p className="spin-note">Click Start spin to spin the wheel. It will automatically stop after 4 seconds and award your prize.</p>

              {winModalOpen && (
                <div style={{
                  position: 'fixed',
                  inset: 0,
                  backgroundColor: 'rgba(15, 35, 66, 0.5)',
                  backdropFilter: 'blur(6px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 9999,
                  animation: 'fadeIn 0.3s ease-out'
                }}>
                  <div style={{
                    background: '#ffffff',
                    border: '2px solid #eab308',
                    borderRadius: '20px',
                    padding: '40px 30px',
                    textAlign: 'center',
                    maxWidth: '360px',
                    width: '90%',
                    boxShadow: '0 24px 48px rgba(15, 38, 72, 0.18)',
                    animation: 'scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
                  }}>
                    <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎉</div>
                    <h2 style={{ color: '#0f2342', fontSize: '24px', fontWeight: 800, margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Big congratulations!
                    </h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '15px', margin: '0 0 24px' }}>
                      You have won this amount:
                    </p>
                    <div style={{
                      fontSize: '42px',
                      fontWeight: 900,
                      color: '#0f2342',
                      background: '#fef9e7',
                      border: '1px dashed #e5be53',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      margin: '0 auto 30px',
                      width: 'fit-content',
                      boxShadow: '0 4px 14px rgba(212, 160, 36, 0.12)'
                    }}>
                      {(() => {
                        if (wonAmount && wonAmount.endsWith('$')) {
                          const val = parseInt(wonAmount.replace('$', ''), 10) || 0;
                          const pkr = val * PKR_RATE;
                          return `Rs ${pkr.toLocaleString()} ($${val})`;
                        }
                        return wonAmount;
                      })()}
                    </div>
                    <button
                      className="btn btn-gold"
                      onClick={() => setWinModalOpen(false)}
                      style={{ width: '100%', padding: '12px', fontWeight: 800, fontSize: '15px' }}
                    >
                      Awesome!
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* COURSES */}
          <section className={`page ${page === 'courses' ? 'active' : ''}`}>
            <div className="page-head" style={{ marginBottom: '24px' }}>
              <h1>🎓 HMHPro Academy</h1>
              <p>Upgrade your skills with our professional course library.</p>
            </div>

            {userCourses.length === 0 ? (
              <div className="card text-center" style={{ padding: '40px 20px' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>📚</div>
                <h3>No courses available right now</h3>
                <p style={{ color: 'var(--text-dim)' }}>Check back later or contact support.</p>
              </div>
            ) : (
              <div className="courses-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '20px',
                marginBottom: '40px'
              }}>
                {userCourses.map((c) => {
                  const storageKey = `course-started-${c.id}`;
                  const isStarted = typeof window !== 'undefined' ? localStorage.getItem(storageKey) === 'true' : false;

                  return (
                    <div
                      key={c.id}
                      className="card course-card"
                      style={{
                        padding: '0',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: '16px',
                        background: '#ffffff',
                        border: '1px solid var(--border)'
                      }}
                    >
                      <div style={{ position: 'relative', width: '100%', height: '160px' }}>
                        <img
                          src={c.imageUrl}
                          alt={c.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          background: 'rgba(0,0,0,0.65)',
                          backdropFilter: 'blur(4px)',
                          padding: '4px 10px',
                          borderRadius: '20px',
                          fontSize: '11px',
                          fontWeight: '700',
                          color: '#4ade80',
                          border: '1px solid rgba(74,222,128,0.2)'
                        }}>
                          LITE / PREMIUM
                        </div>
                      </div>

                      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <h3 style={{
                          fontSize: '15px',
                          fontWeight: '800',
                          lineHeight: '1.4',
                          margin: '0 0 10px',
                          color: 'var(--text)',
                          textTransform: 'uppercase'
                        }}>
                          {c.title}
                        </h3>

                        <p style={{
                          fontSize: '12.5px',
                          color: 'var(--text-dim)',
                          margin: '0 0 16px',
                          lineHeight: '1.5',
                          flex: 1
                        }}>
                          {c.description}
                        </p>

                        <div style={{ marginBottom: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '700', marginBottom: '6px', color: 'var(--text-dim)' }}>
                            <span>Status</span>
                            <span>{isStarted ? '100% Completed' : '0%'}</span>
                          </div>
                          <div style={{ width: '100%', height: '8px', background: '#dbeafe', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                              width: isStarted ? '100%' : '0%',
                              height: '100%',
                              background: 'linear-gradient(90deg, #d9a94e 0%, #f3d082 100%)',
                              borderRadius: '4px',
                              transition: 'width 0.4s ease'
                            }} />
                          </div>
                        </div>

                        <button
                          className="btn btn-gold"
                          onClick={() => {
                            if (typeof window !== 'undefined') {
                              localStorage.setItem(storageKey, 'true');
                            }
                            setActiveVideoUrl(c.videoUrl);
                          }}
                          style={{
                            width: '100%',
                            padding: '10px 16px',
                            fontSize: '13px',
                            fontWeight: '700',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          {isStarted ? (
                            <>
                              Retake Course <span style={{ fontSize: '14px' }}>→</span>
                            </>
                          ) : (
                            <>
                              Start Course <span style={{ fontSize: '14px' }}>→</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* COURSE VIDEO POPUP MODAL */}
          {activeVideoUrl && (() => {
            let videoId = 'F28Z8Gz4fks';
            const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
            const match = activeVideoUrl.match(regExp);
            if (match && match[2].length === 11) {
              videoId = match[2];
            }

            return (
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(5, 7, 12, 0.85)',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 99999,
                  padding: '16px'
                }}
                onClick={() => setActiveVideoUrl(null)}
              >
                <div
                  style={{
                    width: 'min(100%, 800px)',
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #cfe0f5',
                    overflow: 'hidden',
                    position: 'relative',
                    boxShadow: '0 24px 60px rgba(15, 38, 72, 0.25)'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid #e2ecfa',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontWeight: '800', fontSize: '15px', color: '#0f2342', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      🎓 Video Lesson
                    </span>
                    <button
                      onClick={() => setActiveVideoUrl(null)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-dim)',
                        fontSize: '22px',
                        cursor: 'pointer',
                        lineHeight: '1',
                        padding: '4px'
                      }}
                    >
                      ×
                    </button>
                  </div>

                  <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        border: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          {/* MEMBERSHIP */}
          <section className={`page ${page === 'membership' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Membership card</h1>
              <p>Your digital identity across the HMHPro network.</p>
            </div>

            <div className="membership-shell">
              {(() => {
                const theme = (() => {
                  switch (activePlanName.toLowerCase()) {
                    case 'basic':
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(34,197,94,.2), transparent 55%), linear-gradient(135deg, #052e16 0%, #022c22 58%, #0b0f19 100%)',
                        border: '1px solid rgba(34,197,94,.35)',
                        boxShadow: '0 18px 50px rgba(0,0,0,.38), 0 0 0 1px rgba(34,197,94,.08) inset',
                        brandColor: '#4ade80',
                        chipBg: 'linear-gradient(135deg, #4ade80 0%, #15803d 100%)'
                      }
                    case 'standard':
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(59,130,246,.25), transparent 55%), linear-gradient(135deg, #1e3a8a 0%, #0f172a 58%, #0f172a 100%)',
                        border: '1px solid rgba(59,130,246,.4)',
                        boxShadow: '0 18px 50px rgba(0,0,0,.45), 0 0 0 1px rgba(59,130,246,.12) inset',
                        brandColor: '#60a5fa',
                        chipBg: 'linear-gradient(135deg, #60a5fa 0%, #1d4ed8 100%)'
                      }
                    case 'diamond':
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(6,182,212,.3), transparent 55%), linear-gradient(135deg, #0e7490 0%, #0891b2 58%, #0b132b 100%)',
                        border: '1px solid rgba(6,182,212,.5)',
                        boxShadow: '0 18px 50px rgba(6,182,212,.18), 0 0 0 1px rgba(6,182,212,.15) inset',
                        brandColor: '#22d3ee',
                        chipBg: 'linear-gradient(135deg, #22d3ee 0%, #0891b2 100%)'
                      }
                    case 'pro':
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(139,92,246,.3), transparent 55%), linear-gradient(135deg, #4c1d95 0%, #2e1065 58%, #0c0a0f 100%)',
                        border: '1px solid rgba(139,92,246,.45)',
                        boxShadow: '0 18px 50px rgba(139,92,246,.15), 0 0 0 1px rgba(139,92,246,.1) inset',
                        brandColor: '#a78bfa',
                        chipBg: 'linear-gradient(135deg, #a78bfa 0%, #6d28d9 100%)'
                      }
                    case 'premium':
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(245,158,11,.3), transparent 55%), linear-gradient(135deg, #78350f 0%, #451a03 58%, #0c0a09 100%)',
                        border: '1px solid rgba(245,158,11,.45)',
                        boxShadow: '0 18px 50px rgba(245,158,11,.15), 0 0 0 1px rgba(245,158,11,.1) inset',
                        brandColor: '#fbbf24',
                        chipBg: 'linear-gradient(135deg, #fbbf24 0%, #b45309 100%)'
                      }
                    case 'legend':
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(201,160,74,.35), transparent 55%), linear-gradient(135deg, #1c1917 0%, #0c0a09 58%, #000000 100%)',
                        border: '1px solid rgba(201,160,74,.6)',
                        boxShadow: '0 24px 60px rgba(201,160,74,.25), 0 0 0 2px rgba(201,160,74,.2) inset',
                        brandColor: '#f59e0b',
                        chipBg: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)'
                      }
                    default: // Free / Unranked
                      return {
                        background: 'radial-gradient(380px 180px at 100% 0%, rgba(201,160,74,.16), transparent 55%), linear-gradient(135deg, #17120c 0%, #0d1016 58%, #10151d 100%)',
                        border: '1px solid rgba(201,160,74,.24)',
                        boxShadow: '0 18px 50px rgba(0,0,0,.38), 0 0 0 1px rgba(201,160,74,.04) inset',
                        brandColor: 'var(--gold-bright)',
                        chipBg: 'linear-gradient(135deg, #d9ba63 0%, #a47f2e 100%)'
                      }
                  }
                })()

                const rawId = profile.shortId || profile.referralCode || (profile._id ? profile._id.substring(profile._id.length - 8).toUpperCase() : '');
                let formattedId = 'HMH1000';
                if (rawId) {
                  const upper = String(rawId).toUpperCase();
                  formattedId = upper.startsWith('HMH') ? upper : `HMH${upper}`;
                }

                let formattedJoinDate = '05 Aug 2026';
                if (profile.createdAt) {
                  try {
                    const d = new Date(profile.createdAt);
                    if (!isNaN(d.getTime())) {
                      formattedJoinDate = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                    }
                  } catch (e) { }
                }

                return (
                  <div className="mem-card" style={{ background: theme.background, borderColor: theme.border, boxShadow: theme.boxShadow }}>
                    <div className="mem-top">
                      <div className="mem-brand" style={{ color: theme.brandColor }}>HMHPro</div>
                      <div className="mem-chip" style={{ background: theme.chipBg }} aria-hidden="true" />
                    </div>

                    <div className="mem-name">{profile.name || 'Member'}</div>
                    <div className="mem-id">{formattedId}</div>

                    <div className="mem-bottom">
                      <div className="mem-col">
                        <div className="mem-label">Tier</div>
                        <div className="mem-val" style={{ color: theme.brandColor, fontWeight: 700 }}>{activePlanName === 'Free' ? 'Unranked' : activePlanName}</div>
                      </div>
                      <div className="mem-col">
                        <div className="mem-label">Level</div>
                        <div className="mem-val">{currentLevel}</div>
                      </div>
                      <div className="mem-col">
                        <div className="mem-label">Member since</div>
                        <div className="mem-val">{formattedJoinDate}</div>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          </section>

          {/* PROFILE */}
          <section className={`page ${page === 'profile' ? 'active' : ''}`}>
            <div className="page-head">
              <h1>Profile settings</h1>
              <p>Update your personal information.</p>
            </div>

            <div className="profile-shell">
              <div className="card profile-edit-card">
                <div className="profile-avatar-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  {profileDraft.profilePicture ? (
                    <img
                      src={profileDraft.profilePicture}
                      alt="Profile Avatar"
                      style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold)' }}
                    />
                  ) : (
                    <div className="avatar-ring profile-avatar-large">{avatarInitial}</div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    id="profile-pic-upload"
                    style={{ display: 'none' }}
                    onChange={handleProfilePicUpload}
                  />
                  <label
                    htmlFor="profile-pic-upload"
                    style={{ fontSize: '12px', color: 'var(--gold)', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Change Picture
                  </label>
                </div>

                <label>Full name</label>
                <input type="text" value={profileDraft.name} onChange={(e) => setProfileDraft((prev) => ({ ...prev, name: e.target.value }))} />

                <label>Email</label>
                <input type="text" value={profileDraft.email || ''} readOnly disabled style={{ opacity: 0.7, cursor: 'not-allowed' }} />

                <label>Username</label>
                <input type="text" value={profileDraft.username} onChange={(e) => setProfileDraft((prev) => ({ ...prev, username: e.target.value }))} placeholder="Choose a unique username" />

                <label>City</label>
                <input type="text" value={profileDraft.city} onChange={(e) => setProfileDraft((prev) => ({ ...prev, city: e.target.value }))} placeholder="Enter your city" />

                <label>Address</label>
                <textarea value={profileDraft.address} onChange={(e) => setProfileDraft((prev) => ({ ...prev, address: e.target.value }))} placeholder="Enter your address" />

                <button type="button" className="btn btn-gold profile-save-btn" onClick={saveProfile}>
                  {profileSaved ? 'Saved' : 'Save changes'}
                </button>
              </div>
            </div>
          </section>

          {/* Placeholders (so sidebar works) */}
          {['admin'].map((id) => (
            <section key={id} className={`page ${page === id ? 'active' : ''}`}>
              <div className="page-head">
                <h1>{NAV.find((n) => n.id === id)?.label}</h1>
                <p>Preview build — we’ll wire real data next.</p>
              </div>
              <div className="card empty-state">This section is in progress.</div>
            </section>
          ))}
        </div>
      </div>

      {/* Image Gallery Modal */}
      <div className={`modal-bg ${galleryOpen ? 'show' : ''}`} onClick={() => setGalleryOpen(false)} style={{ zIndex: 99999 }}>
        <div className={`modal-container ${galleryOpen ? 'show' : ''}`} onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', width: '95%', padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
          <button className="modal-close" onClick={() => setGalleryOpen(false)} aria-label="Close">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
          </button>
          <div className="modal-header">
            <h2>Product Pictures</h2>
            <p>Image {galleryIndex + 1} of {galleryImages.length}</p>
          </div>

          <div style={{ position: 'relative', width: '100%', height: '60vh', minHeight: '300px', background: 'var(--panel-2)', borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '10px' }}>
            {galleryImages.length > 0 && (
              <img src={galleryImages[galleryIndex]} alt="Gallery" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            )}

            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={() => setGalleryIndex(i => (i === 0 ? galleryImages.length - 1 : i - 1))}
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  ❮
                </button>
                <button
                  onClick={() => setGalleryIndex(i => (i === galleryImages.length - 1 ? 0 : i + 1))}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  ❯
                </button>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <a
              href={galleryImages[galleryIndex]}
              download="product-image"
              target="_blank"
              style={{ flex: 1, background: 'var(--panel-3)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', fontWeight: 700, fontSize: 14, cursor: 'pointer', textAlign: 'center', textDecoration: 'none' }}
            >
              Save Image
            </a>
          </div>
        </div>
      </div>

      <div className={`modal-bg ${checkoutOpen ? 'show' : ''}`} onClick={() => setCheckoutOpen(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-head">
            <h3 style={{ margin: 0 }}>Checkout — delivery details</h3>
            <button className="modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Close">
              ×
            </button>
          </div>

          <div className="modal-product">
            <div className="modal-product-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {checkoutProduct?.image ? (
                <img src={checkoutProduct.image} alt={checkoutProduct.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : '🛒'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>{checkoutProduct?.name ?? 'Product'}</div>
              <div style={{ color: 'var(--gold-bright)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace', fontSize: 13 }}>
                {checkoutProduct?.currency || 'Rs'} {checkoutProduct?.price ? checkoutProduct.price.toLocaleString() : '0'}
              </div>
            </div>
          </div>

          <label style={{ marginTop: 0 }}>Full name</label>
          <input value={coName} onChange={(e) => setCoName(e.target.value)} />
          <label>Phone number</label>
          <input value={coPhone} onChange={(e) => setCoPhone(e.target.value)} placeholder="03XXXXXXXXX" />
          <label>Delivery address</label>
          <textarea value={coAddress} onChange={(e) => setCoAddress(e.target.value)} placeholder="Full delivery address (house, street, area, city)" />

          <label style={{ marginTop: 12 }}>Payment Method</label>
          <div style={{ display: 'flex', gap: 12, marginTop: 4, marginBottom: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 13 }}>
              <input type="radio" name="paymentMethod" value="balance" checked={coPaymentMethod === 'balance'} onChange={() => setCoPaymentMethod('balance')} />
              HMHPro Earn (Balance: Rs {profile?.balance ? profile.balance.toLocaleString() : '0'})
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 13 }}>
              <input type="radio" name="paymentMethod" value="online_transfer" checked={coPaymentMethod === 'online_transfer'} onChange={() => setCoPaymentMethod('online_transfer')} />
              Direct Online Transfer
            </label>
          </div>

          {coPaymentMethod === 'online_transfer' && (
            <div style={{ background: '#f1f6fd', border: '1px solid var(--border)', padding: '12px', borderRadius: '8px', marginBottom: '12px' }}>
              <div style={{ fontSize: 13, marginBottom: 8 }}>
                <strong>Bank:</strong> {ecommerceBankDetails.bankName || 'N/A'}<br />
                <strong>Title:</strong> {ecommerceBankDetails.accountName || 'N/A'}<br />
                <strong>Account / IBAN:</strong> {ecommerceBankDetails.accountNumber || 'N/A'}
              </div>
              <label style={{ marginTop: 0, fontSize: 12 }}>Upload Receipt Screenshot</label>
              <input type="file" accept="image/*" onChange={(e) => setCoReceiptFile(e.target.files[0])} style={{ padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', width: '100%', color: 'var(--text)' }} />
            </div>
          )}

          <div className="row-2" style={{ marginTop: 18 }}>
            <button className="btn btn-outline" onClick={() => setCheckoutOpen(false)} disabled={checkoutSubmitting}>
              Cancel
            </button>
            <button className="btn btn-gold" onClick={confirmOrder} disabled={checkoutSubmitting} style={{ opacity: checkoutSubmitting ? 0.7 : 1 }}>
              {checkoutSubmitting ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>

      {/* Plan Purchase Modal */}
      {planModalOpen && selectedPlanData && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 35, 66, 0.5)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, padding: '16px'
          }}
          onClick={() => setPlanModalOpen(false)}
        >
          <div
            style={{
              background: '#ffffff', border: '1px solid #cfe0f5', borderRadius: 16, padding: '24px',
              width: '100%', maxWidth: 420, maxHeight: '90vh', overflowY: 'auto',
              boxShadow: '0 20px 50px rgba(15, 38, 72, 0.2)', position: 'relative', color: '#0f2342'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: '#0f2342', fontSize: 18, fontWeight: 700 }}>
                💰 Upgrade to {selectedPlanData.name}
              </h3>
              <button
                onClick={() => setPlanModalOpen(false)}
                style={{ background: '#f1f6fd', border: '1px solid #cfe0f5', borderRadius: '50%', width: 30, height: 30, color: '#0f2342', fontSize: 18, cursor: 'pointer', lineHeight: 1 }}
              >×</button>
            </div>

            {/* Amount to Pay */}
            {(() => {
              const currentPlanPrice = plans.find(p => p.name.toLowerCase() === activePlanName.toLowerCase())?.price || 0
              const newPlanPKR = selectedPlanData.price * PKR_RATE
              const currentPlanPKR = currentPlanPrice * PKR_RATE
              const isUpgrade = activePlanName !== 'Free'
              const amountToPay = isUpgrade ? Math.max(0, newPlanPKR - currentPlanPKR) : newPlanPKR
              return (
                <div style={{ background: '#f1f6fd', border: '1px solid #cfe0f5', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
                  <div style={{ color: '#4c6484', fontSize: 12, marginBottom: 6 }}>
                    {isUpgrade ? `Upgrading from ${activePlanName} → ${selectedPlanData.name}` : 'Amount to Pay'}
                  </div>
                  <div style={{ color: '#b87e10', fontSize: 28, fontWeight: 800, marginBottom: isUpgrade ? 10 : 0 }}>
                    PKR {amountToPay.toLocaleString()}
                  </div>
                  {isUpgrade && (
                    <div style={{ borderTop: '1px solid #d0e0f4', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#4c6484' }}>
                        <span>New plan total</span>
                        <span>PKR {newPlanPKR.toLocaleString()}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#16a34a', fontWeight: 600 }}>
                        <span>Already paid ({activePlanName})</span>
                        <span>- PKR {currentPlanPKR.toLocaleString()}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#b87e10', fontWeight: 700, marginTop: 4, borderTop: '1px solid #d0e0f4', paddingTop: 6 }}>
                        <span>Remaining to pay</span>
                        <span>PKR {amountToPay.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}

            {/* Send Payment To */}
            <div style={{ background: '#f1f6fd', border: '1px solid #cfe0f5', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
              <div style={{ color: '#0f2342', fontWeight: 700, marginBottom: 12 }}>💳 Send Payment To:</div>
              {/* Method tabs */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <button
                  onClick={() => setPlanPaymentMethod('jazzcash')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 14px', borderRadius: 20, border: planPaymentMethod === 'jazzcash' ? '1px solid #e5a91a' : '1px solid #cfe0f5',
                    background: planPaymentMethod === 'jazzcash' ? 'linear-gradient(135deg, #f7d560, #e5a91a)' : '#ffffff',
                    color: planPaymentMethod === 'jazzcash' ? '#181205' : '#0f2342',
                    fontWeight: 700, fontSize: 13, cursor: 'pointer'
                  }}
                >
                  <span style={{ background: '#d63a0a', borderRadius: '50%', width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#fff', fontWeight: 800 }}>JC</span>
                  JazzCash
                </button>
                <button
                  onClick={() => setPlanPaymentMethod('easypaisa')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 14px', borderRadius: 20, border: planPaymentMethod === 'easypaisa' ? '1px solid #e5a91a' : '1px solid #cfe0f5',
                    background: planPaymentMethod === 'easypaisa' ? 'linear-gradient(135deg, #f7d560, #e5a91a)' : '#ffffff',
                    color: planPaymentMethod === 'easypaisa' ? '#181205' : '#0f2342',
                    fontWeight: 700, fontSize: 13, cursor: 'pointer'
                  }}
                >
                  <span style={{ background: '#00a651', borderRadius: '50%', width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#fff', fontWeight: 800 }}>EP</span>
                  EasyPaisa
                </button>
                <button
                  onClick={() => setPlanPaymentMethod('binance')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 14px', borderRadius: 20, border: planPaymentMethod === 'binance' ? '1px solid #e5a91a' : '1px solid #cfe0f5',
                    background: planPaymentMethod === 'binance' ? 'linear-gradient(135deg, #f7d560, #e5a91a)' : '#ffffff',
                    color: planPaymentMethod === 'binance' ? '#181205' : '#0f2342',
                    fontWeight: 700, fontSize: 13, cursor: 'pointer'
                  }}
                >
                  <span style={{ background: '#f3ba2f', borderRadius: '50%', width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#181205', fontWeight: 800 }}>B</span>
                  Binance
                </button>
              </div>
              {/* Account Name */}
              <div style={{ background: '#ffffff', border: '1px solid #d5e4f7', borderRadius: 10, padding: '10px 14px', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: '#7b92b0', fontSize: 10, letterSpacing: '0.08em', marginBottom: 2 }}>ACCOUNT NAME</div>
                  <div style={{ color: '#0f2342', fontWeight: 600, fontSize: 15 }}>
                    {planPaymentDetails[planPaymentMethod]?.accountName || 'Muhammad Haseeb'}
                  </div>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(planPaymentDetails[planPaymentMethod]?.accountName || 'Muhammad Haseeb')
                    showToast('Account name copied!')
                  }}
                  style={{ background: '#dbeafe', border: '1px solid #93c5fd', color: '#1e40af', borderRadius: 8, padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
                >📋 Copy</button>
              </div>
              {/* Phone Number */}
              <div style={{ background: '#ffffff', border: '1px solid #d5e4f7', borderRadius: 10, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: '#7b92b0', fontSize: 10, letterSpacing: '0.08em', marginBottom: 2 }}>PHONE NUMBER</div>
                  <div style={{ color: '#0f2342', fontWeight: 600, fontSize: 15 }}>
                    {planPaymentDetails[planPaymentMethod]?.number || '03705318754'}
                  </div>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(planPaymentDetails[planPaymentMethod]?.number || '03705318754')
                    showToast('Phone number copied!')
                  }}
                  style={{ background: '#dbeafe', border: '1px solid #93c5fd', color: '#1e40af', borderRadius: 8, padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
                >📋 Copy</button>
              </div>
            </div>

            {/* Payment Method Used dropdown */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', color: '#4c6484', fontSize: 13, marginBottom: 6 }}>Payment Method Used</label>
              <select
                value={planPaymentMethod}
                onChange={(e) => setPlanPaymentMethod(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  background: '#f1f6fd', border: '1px solid #cfe0f5',
                  color: '#0f2342', fontSize: 14, outline: 'none'
                }}
              >
                <option value="jazzcash">JazzCash</option>
                <option value="easypaisa">EasyPaisa</option>
                <option value="binance">Binance</option>
              </select>
            </div>

            {/* TRX ID Input */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', color: '#4c6484', fontSize: 13, marginBottom: 6 }}>
                TRX ID / Reference ID <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="text"
                autoComplete="off"
                placeholder="Enter unique TRX ID (e.g. TRX12345678)"
                value={planTrxId}
                onChange={(e) => {
                  const val = e.target.value;
                  setPlanTrxId(val);
                  handleCheckTrxId(val);
                }}
                onBlur={(e) => handleCheckTrxId(e.target.value, true)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  background: '#f1f6fd',
                  border: trxIdError ? '1px solid #dc2626' : '1px solid #cfe0f5',
                  color: '#0f2342', fontSize: 14, outline: 'none',
                  fontFamily: 'monospace'
                }}
              />
              {trxIdError && (
                <div style={{ color: '#dc2626', fontSize: 12.5, marginTop: 6, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  {trxIdError}
                </div>
              )}
            </div>

            {/* Upload Screenshot */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', color: '#4c6484', fontSize: 13, marginBottom: 6 }}>Upload Payment Screenshot</label>
              <label style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 10,
                background: '#f1f6fd', border: '1px solid #cfe0f5',
                color: '#4c6484', fontSize: 13, cursor: 'pointer'
              }}>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file) {
                      setPlanScreenshot(file)
                      setPlanScreenshotName(file.name)
                    }
                  }}
                />
                <span>Choose file</span>
                <span style={{ color: planScreenshotName ? '#b87e10' : '#7b92b0', fontWeight: 600 }}>
                  {planScreenshotName || 'No file chosen'}
                </span>
              </label>
            </div>

            {/* Submit */}
            <button
              onClick={submitPlanRequest}
              disabled={planSubmitting}
              style={{
                width: '100%', padding: '14px', borderRadius: 10, border: 'none',
                background: planSubmitting ? '#e5d4a6' : 'linear-gradient(135deg, #f7d560, #e5a91a)',
                color: '#181205', fontWeight: 800, fontSize: 15, cursor: planSubmitting ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}
            >
              {planSubmitting ? 'Submitting...' : '⬆ Submit Request'}
            </button>
          </div>
        </div>
      )}

      {/* REGISTRATION SUBMISSION SUCCESS VERIFICATION MODAL */}
      {showRegistrationSuccessModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 35, 66, 0.5)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            border: '1px solid #cfe0f5',
            borderRadius: '16px',
            maxWidth: '480px',
            width: '100%',
            padding: '28px 24px 24px',
            color: '#0f2342',
            position: 'relative',
            boxShadow: '0 20px 44px rgba(15, 38, 72, 0.16)'
          }}>
            {/* Close Cross Button */}
            <button
              onClick={() => setShowRegistrationSuccessModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#f1f6fd',
                border: '1px solid #cfe0f5',
                color: '#0f2342',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '16px',
                lineHeight: '1'
              }}
            >
              ✕
            </button>

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '42px', marginBottom: '8px' }}>✅</div>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f2342', margin: 0 }}>
                Registration Submitted Successfully!
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13.5px', color: '#4c6484', lineHeight: '1.5' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#f1f6fd', padding: '10px 12px', borderRadius: '8px' }}>
                <span>👋</span>
                <span>Thank you for joining <strong>HMHProo</strong>.</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#f1f6fd', padding: '10px 12px', borderRadius: '8px' }}>
                <span>🔍</span>
                <span>Your registration and payment are currently under verification.</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#f1f6fd', padding: '10px 12px', borderRadius: '8px' }}>
                <span>📝</span>
                <span>Our team will review your TRX ID and payment details.</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#f1f6fd', padding: '10px 12px', borderRadius: '8px' }}>
                <span>🔔</span>
                <span>Please wait for approval. You will be notified as soon as your account is activated.</span>
              </div>

              <div style={{ background: '#fef9e7', border: '1px solid #e5be53', padding: '10px 12px', borderRadius: '8px', color: '#92400e', fontWeight: '600', textAlign: 'center', marginTop: '4px' }}>
                ⏱️ Estimated verification time: 5 minutes to 2 hours.
              </div>
            </div>

            <button
              onClick={() => setShowRegistrationSuccessModal(false)}
              style={{
                marginTop: '22px',
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #f7d560, #e5a91a)',
                color: '#181205',
                fontWeight: 'bold',
                fontSize: '14.5px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ACCOUNT APPROVED & ACTIVATED NOTICE MODAL */}
      {showApprovalNoticeModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 35, 66, 0.5)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            border: '1px solid #86efac',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '28px 24px 24px',
            color: '#0f2342',
            position: 'relative',
            textAlign: 'center',
            boxShadow: '0 20px 44px rgba(15, 38, 72, 0.16)'
          }}>
            {/* Close Cross Button */}
            <button
              onClick={() => setShowApprovalNoticeModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#f1f6fd',
                border: '1px solid #cfe0f5',
                color: '#0f2342',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '16px',
                lineHeight: '1'
              }}
            >
              ✕
            </button>

            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a', marginBottom: '14px' }}>
              Account Activated!
            </h2>
            <p style={{ fontSize: '15px', color: '#4c6484', lineHeight: '1.6', marginBottom: '22px' }}>
              🎉 Congratulations! Your account has been approved and activated successfully. Welcome to <strong>HMHProo</strong>!
            </p>

            <button
              onClick={() => setShowApprovalNoticeModal(false)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '15px',
                cursor: 'pointer'
              }}
            >
              Start Earning Now 🚀
            </button>
          </div>
        </div>
      )}

      {/* TOP 10 LEADERBOARD CHAMPION RECOGNITION MODAL */}
      {showTop10ChampionModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 35, 66, 0.5)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100000,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            border: '2px solid #e5be53',
            borderRadius: '18px',
            maxWidth: '460px',
            width: '100%',
            padding: '30px 24px 24px',
            color: '#0f2342',
            position: 'relative',
            textAlign: 'center',
            boxShadow: '0 24px 48px rgba(15, 38, 72, 0.18)'
          }}>
            <button
              onClick={handleCloseTop10Modal}
              aria-label="Close"
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                background: '#f1f6fd',
                border: '1px solid #cfe0f5',
                color: '#0f2342',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '16px',
                lineHeight: '1'
              }}
            >
              ✕
            </button>

            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f2342', marginBottom: '16px', letterSpacing: '0.02em' }}>
              👑 CONGRATULATIONS CHAMPION! 👑
            </h2>

            <p style={{ fontSize: '15px', color: '#0f2342', lineHeight: '1.6', marginBottom: '16px' }}>
              <strong style={{ color: '#b87e10' }}>
                HMHProo Top {top10ChampionInfo?.rank || 10} Official Leaders! 🏆
              </strong>
            </p>

            {(() => {
              const champName = top10ChampionInfo?.name || profile?.name || ''
              const champPic = top10ChampionInfo?.profilePicture || profile?.profilePicture || ''
              const showPic = typeof champPic === 'string' && (champPic.startsWith('http') || champPic.startsWith('data:image'))
              const initial = (champName || 'U').trim().charAt(0).toUpperCase()
              return (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '18px'
                }}>
                  <div style={{
                    width: '78px',
                    height: '78px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '3px solid #e5a91a',
                    background: '#dbeafe',
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 8px 20px rgba(184, 126, 16, 0.25)'
                  }}>
                    {showPic ? (
                      <img
                        src={champPic}
                        alt={champName || 'Leader'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span style={{ fontSize: '28px', fontWeight: 800, color: '#1e40af' }}>{initial}</span>
                    )}
                  </div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#0f2342',
                    textAlign: 'center',
                    lineHeight: 1.3
                  }}>
                    {champName || 'Official Leader'}
                  </div>
                </div>
              )
            })()}

            <p style={{ fontSize: '14px', color: '#4c6484', lineHeight: '1.6', marginBottom: '16px' }}>
              Your dedication consistency and outstanding performance make you a valued part of our community.
            </p>

            <div style={{ fontSize: '13px', color: '#1e40af', fontWeight: '600', marginBottom: '20px', letterSpacing: '0.03em' }}>
              HMHProo | Official Leader Recognition 💎
            </div>

            <button
              onClick={handleCloseTop10Modal}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #f7d560, #e5a91a)',
                color: '#181205',
                fontWeight: 'bold',
                fontSize: '15px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* COLLECT AD REWARD SUCCESS MODAL */}
      {showCollectAnimModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 35, 66, 0.55)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          animation: 'fadeIn 0.4s ease-out'
        }}>
          <style dangerouslySetInnerHTML={{
            __html: `
                  @keyframes bounceReward {
                    0%, 100% { transform: translateY(0) scale(1); }
                    50% { transform: translateY(-12px) scale(1.05); }
                  }
                  @keyframes pulseGlow {
                    0%, 100% { transform: scale(1); opacity: 0.8; }
                    50% { transform: scale(1.1); opacity: 1; }
                  }
                ` }} />
          <div style={{
            position: 'absolute',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, rgba(234, 179, 8, 0.18) 0%, transparent 70%)',
            borderRadius: '50%',
            zIndex: 0,
            pointerEvents: 'none',
            animation: 'pulseGlow 3s ease-in-out infinite'
          }} />

          <div style={{
            background: '#ffffff',
            border: '2px solid #e5be53',
            borderRadius: '24px',
            padding: '44px 32px',
            textAlign: 'center',
            maxWidth: '420px',
            width: '90%',
            boxShadow: '0 24px 50px rgba(15, 38, 72, 0.2)',
            animation: 'scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            position: 'relative',
            zIndex: 1
          }}>
            <div style={{ position: 'relative', height: '100px', marginBottom: '20px' }}>
              <div style={{ fontSize: '72px', animation: 'bounceReward 2s infinite' }}>🎁</div>
              <div style={{
                position: 'absolute',
                top: '10px',
                left: '30%',
                fontSize: '24px'
              }}>✨</div>
              <div style={{
                position: 'absolute',
                bottom: '10px',
                right: '30%',
                fontSize: '24px'
              }}>✨</div>
            </div>

            <h2 style={{
              color: '#0f2342',
              fontSize: '28px',
              fontWeight: 900,
              margin: '0 0 12px',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              fontFamily: 'var(--font-fraunces), serif'
            }}>
              {collectRewardAmount.title || 'Reward Collected!'}
            </h2>

            <p style={{ color: 'var(--text-dim)', fontSize: '15px', margin: '0 0 28px', lineHeight: 1.5 }}>
              {collectRewardAmount.desc || 'Congratulations! You have successfully earned:'}
            </p>

            <div style={{
              fontSize: '32px',
              fontWeight: 900,
              color: '#0f2342',
              background: '#fef9e7',
              border: '2px dashed #e5be53',
              padding: '16px 28px',
              borderRadius: '16px',
              margin: '0 auto 36px',
              width: 'fit-content',
              boxShadow: '0 4px 16px rgba(212, 160, 36, 0.14)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span style={{ fontSize: '14px', textTransform: 'uppercase', color: '#92400e', fontWeight: 700, letterSpacing: '1px' }}>
                Total Earned
              </span>
              <span style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}>
                Rs {collectRewardAmount.pkr.toLocaleString()}
              </span>
              <span style={{ fontSize: '16px', color: 'var(--text-dim)', fontWeight: 600 }}>
                (${collectRewardAmount.usd.toFixed(2)})
              </span>
            </div>

            <button
              className="btn btn-gold"
              onClick={() => setShowCollectAnimModal(false)}
              style={{
                width: '100%',
                padding: '14px',
                fontWeight: 800,
                fontSize: '16px',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(212, 160, 36, 0.25)'
              }}
            >
              Awesome, Thanks!
            </button>
          </div>
        </div>
      )}
      {/* Crop Modal */}
      {showCropModal && cropImageSrc && (
        <div className="modal-bg show" style={{ zIndex: 999999 }}>
          <div className="modal" style={{ maxWidth: 500, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2ecfa', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#0f2342' }}>Crop Picture</h3>
              <button onClick={() => { setShowCropModal(false); setCropImageSrc(null); }} style={{ background: 'none', border: 'none', color: '#4c6484', cursor: 'pointer', fontSize: 24 }}>&times;</button>
            </div>
            <div style={{ position: 'relative', width: '100%', height: 400, background: '#e2ecfa' }}>
              <Cropper
                image={cropImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <div style={{ padding: '16px 24px', background: '#f1f6fd' }}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ color: '#4c6484', fontSize: 12, marginBottom: 8, display: 'block' }}>Zoom</label>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <button
                onClick={handleCropSave}
                style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #f7d560, #e5a91a)', color: '#181205', fontWeight: 800, border: 'none', borderRadius: 8, cursor: 'pointer' }}
              >
                Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdrawal Status Popups */}
      {activeWdPopup?.type === 'pending' && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 35, 66, 0.5)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            border: '1px solid #f59e0b',
            borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '24px',
            boxShadow: '0 20px 44px rgba(15, 38, 72, 0.18)', color: '#0f2342', textAlign: 'center', position: 'relative'
          }}>
            <button
              onClick={() => setActiveWdPopup(null)}
              style={{
                position: 'absolute', top: '14px', right: '14px', background: '#f1f6fd',
                border: '1px solid #cfe0f5', color: '#0f2342', width: '28px', height: '28px', borderRadius: '50%',
                cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </button>

            <div style={{ fontSize: '42px', marginBottom: '8px' }}>🟡</div>
            <h3 style={{ margin: '0 0 14px', fontSize: '19px', fontWeight: '700', color: '#d97706' }}>
              Withdrawal Request Submitted
            </h3>
            <div style={{ fontSize: '13.5px', color: '#4c6484', lineHeight: 1.6, textAlign: 'left', background: '#f1f6fd', padding: '16px', borderRadius: '10px', border: '1px solid #d0e0f4' }}>
              <p style={{ margin: '0 0 10px' }}>Your withdrawal request has been received successfully.</p>
              <p style={{ margin: '0 0 10px' }}>Your request is currently under review by our finance team.</p>
              <p style={{ margin: '0 0 10px' }}>Please wait while we verify your account and payment details.</p>
              <p style={{ margin: '0 0 10px', fontWeight: 'bold', color: '#d97706' }}>Status: Pending ⏳</p>
              <p style={{ margin: '0 0 10px' }}>Once approved, your payment will be transferred and you will receive a confirmation notification.</p>
              <p style={{ margin: 0, fontSize: '12px', color: '#7b92b0', fontStyle: 'italic' }}>*Estimated processing time 5 minutes to 2 hours*</p>
            </div>

            <button
              onClick={() => setActiveWdPopup(null)}
              className="btn btn-gold"
              style={{ marginTop: '20px', width: '100%', padding: '12px', fontSize: '15px', fontWeight: 'bold', borderRadius: '8px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {activeWdPopup?.type === 'approved' && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 35, 66, 0.5)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            border: '1px solid #86efac',
            borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '24px',
            boxShadow: '0 20px 44px rgba(15, 38, 72, 0.18)', color: '#0f2342', textAlign: 'center', position: 'relative'
          }}>
            <button
              onClick={closeNotificationWdPopup}
              style={{
                position: 'absolute', top: '14px', right: '14px', background: '#f1f6fd',
                border: '1px solid #cfe0f5', color: '#0f2342', width: '28px', height: '28px', borderRadius: '50%',
                cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </button>

            <div style={{ fontSize: '42px', marginBottom: '8px' }}>✅</div>
            <h3 style={{ margin: '0 0 14px', fontSize: '19px', fontWeight: '700', color: '#16a34a' }}>
              Withdrawal Approved
            </h3>
            <div style={{ fontSize: '13.5px', color: '#4c6484', lineHeight: 1.6, textAlign: 'left', background: '#f1f6fd', padding: '16px', borderRadius: '10px', border: '1px solid #d0e0f4' }}>
              <p style={{ margin: '0 0 10px', fontWeight: 'bold', color: '#0f2342' }}>Congratulations! Your withdrawal request has been approved.</p>
              <p style={{ margin: '0 0 10px' }}>Your payment has been sent successfully.</p>
              <p style={{ margin: '0 0 10px' }}>Please check your JazzCash/EasyPaisa/Bank account.</p>
              <p style={{ margin: 0, fontWeight: 'bold', color: '#16a34a' }}>Status: Approved ✅</p>
            </div>

            <button
              onClick={closeNotificationWdPopup}
              className="btn btn-gold"
              style={{ marginTop: '20px', width: '100%', padding: '12px', fontSize: '15px', fontWeight: 'bold', borderRadius: '8px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {activeWdPopup?.type === 'rejected' && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 35, 66, 0.5)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999999, padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            border: '1px solid #fca5a5',
            borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '24px',
            boxShadow: '0 20px 44px rgba(15, 38, 72, 0.18)', color: '#0f2342', textAlign: 'center', position: 'relative'
          }}>
            <button
              onClick={closeNotificationWdPopup}
              style={{
                position: 'absolute', top: '14px', right: '14px', background: '#f1f6fd',
                border: '1px solid #cfe0f5', color: '#0f2342', width: '28px', height: '28px', borderRadius: '50%',
                cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </button>

            <div style={{ fontSize: '42px', marginBottom: '8px' }}>❌</div>
            <h3 style={{ margin: '0 0 14px', fontSize: '19px', fontWeight: '700', color: '#dc2626' }}>
              Withdrawal Rejected
            </h3>
            <div style={{ fontSize: '13.5px', color: '#4c6484', lineHeight: 1.6, textAlign: 'left', background: '#fef2f2', padding: '16px', borderRadius: '10px', border: '1px solid #fecaca' }}>
              <p style={{ margin: '0 0 10px', fontWeight: 'bold', color: '#0f2342' }}>Unfortunately, your withdrawal request could not be approved.</p>
              <p style={{ margin: '0 0 10px', color: '#dc2626' }}><strong>Reason:</strong> {activeWdPopup.reason || 'Account details verification failed'}</p>
              <p style={{ margin: 0 }}>Please correct the issue and submit a new request.</p>
            </div>

            <button
              onClick={closeNotificationWdPopup}
              className="btn btn-gold"
              style={{ marginTop: '20px', width: '100%', padding: '12px', fontSize: '15px', fontWeight: 'bold', borderRadius: '8px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </div>
  )
}

