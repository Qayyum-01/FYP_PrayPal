import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { Icon } from './Icon'
import { Wordmark } from './Wordmark'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/practice', label: 'Practice', icon: 'practice' },
  { to: '/history', label: 'History', icon: 'history' },
  { to: '/ask', label: 'Ask', icon: 'ask' },
  { to: '/qiblah', label: 'Qiblah', icon: 'qiblah' },
]

function navClass({ isActive }) {
  return `pp-nav-item ${isActive ? 'is-active' : ''}`
}

function bottomClass({ isActive }) {
  return `pp-bottom-item ${isActive ? 'is-active' : ''}`
}

export function AppShell() {
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <>
      <a href="#main" className="pp-skip">
        Skip to content
      </a>

      <div className={`pp-shell ${isHome ? 'is-home' : ''}`}>
        <header className="pp-topbar">
          <nav className="pp-topbar-nav" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link to="/" className="pp-wordmark-link" aria-label="PrayPal home">
            <img className="pp-brand-icon" src="/brand-mark.svg" alt="" width="28" height="28" />
            <Wordmark className="text-white" accentClassName="text-[#ff8bde]" />
          </Link>

          <div className="pp-topbar-user">
            <button
              type="button"
              onClick={logout}
              className="pp-icon-button"
              aria-label="Log out"
              title="Log out"
            >
              <Icon name="logout" />
            </button>
          </div>
        </header>

        <main id="main" className={`pp-main ${isHome ? 'pp-main-home' : ''}`}>
          <Outlet />
        </main>

        <nav className="pp-bottom-nav" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={bottomClass}>
              <Icon name={item.icon} size={22} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  )
}
