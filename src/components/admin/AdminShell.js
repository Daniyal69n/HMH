'use client'

import { useState } from 'react'
import styles from './admin.module.css'

export const ADMIN_NAV = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  },
  {
    id: 'users',
    label: 'All Users',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM6 20c0-3.5 3-5.5 6-5.5s6 2 6 5.5',
  },
  {
    id: 'withdrawals',
    label: 'Withdrawals',
    icon: 'M3 7h18v10H3zM3 10h18',
  },
  {
    id: 'planRequests',
    label: 'Plan Requests',
    icon: 'M12 3v18M5 8l7-5 7 5',
  },
  {
    id: 'plans',
    label: 'Plan',
    icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  },
  {
    id: 'manageAds',
    label: 'Manage Ads',
    icon: 'M8 5v14l11-7z',
  },
  {
    id: 'manageCourses',
    label: 'Manage Courses',
    icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  },
  {
    id: 'earningsControl',
    label: 'Earnings Control',
    icon: 'M12 8c-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4-1.8-4-4-4zM4 20c0-4 4-6 8-6s8 2 8 6',
  },
  {
    id: 'mysteryBoxes',
    label: 'Mystery Boxes',
    icon: 'M4 7h16v13H4zM4 7l2-4h12l2 4M12 11v5',
  },
  {
    id: 'payoutScreenshots',
    label: 'Payout Screenshots',
    icon: 'M4 4h16v16H4zM8 10h8M8 14h5M9 4v2M15 4v2',
  },
  {
    id: 'reviews',
    label: 'Reviews',
    icon: 'M12 2l2.4 7.4H22l-6 4.6 2.3 7-6.3-4.6L5.7 21l2.3-7-6-4.6h7.6z',
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    icon: 'M4 8h16l-1.5 11h-13zM8 8V6a4 4 0 0 1 8 0v2',
  },
  {
    id: 'socialTasks',
    label: 'Social Tasks',
    icon: 'M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10 21a2 2 0 0 0 4 0',
  },
  {
    id: 'appSettings',
    label: 'App Settings',
    icon: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  },
]

export default function AdminShell({
  activeTab,
  setActiveTab,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pageTitle =
    ADMIN_NAV.find((item) => item.id === activeTab)?.label ?? 'Admin'

  const selectTab = (id) => {
    setActiveTab(id)
    setSidebarOpen(false)
  }

  return (
    <div className={styles.adminApp}>
      {sidebarOpen && (
        <button
          type="button"
          className={styles.overlay}
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.sidebarHead}>
          <span className={styles.sidebarTitle}>Admin Panel</span>
          <button
            type="button"
            className={styles.sidebarClose}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <nav className={styles.nav}>
          {ADMIN_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.navItem} ${
                activeTab === item.id ? styles.navItemActive : ''
              }`}
              onClick={() => selectTab(item.id)}
            >
              <svg
                className={styles.navIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={item.icon} />
              </svg>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <h1 className={styles.topbarTitle}>{pageTitle}</h1>
          <button type="button" className={styles.logoutBtn} onClick={onLogout}>
            Logout
          </button>
        </header>

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  )
}
