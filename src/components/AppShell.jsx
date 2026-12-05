import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { Icon } from './Icon'
import { Wordmark } from './Wordmark'

const NAV_GROUPS = [
  {
    label: 'Practice',
    items: [
      { to: '/', label: 'Home', icon: 'home', end: true },
      { to: '/practice', label: 'Practice', icon: 'practice' },
      { to: '/history', label: 'History', icon: 'history' },
    ],
  },
  {
    label: 'Support',
    items: [
      { to: '/ask', label: 'Ask', icon: 'ask' },
      { to: '/qiblah', label: 'Qiblah', icon: 'qiblah' },
    ],
  },
]

const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items)

function initialsFor(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function navClass({ isActive }) {
  return `pp-nav-item ${isActive ? 'is-active' : ''}`
}

function bottomClass({ isActive }) {
  return `pp-bottom-item ${isActive ? 'is-active' : ''}`
}

export function AppShell() {
  const { user, logout } = useAuth()

  return (
    <>
      <a href="#main" className="pp-skip">
        Skip to content
      </a>

      <div className="pp-shell">
        <aside className="pp-rail">
          <div>
            <Link to="/" className="pp-wordmark-link" aria-label="PrayPal home">
              <Wordmark />
            </Link>

            <nav aria-label="Main">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="pp-nav-group">
                  <p id={`nav-${group.label.toLowerCase()}`} className="pp-nav-label">
                    {group.label}
                  </p>
                  <ul className="space-y-1" aria-labelledby={`nav-${group.label.toLowerCase()}`}>
                    {group.items.map((item) => (
                      <li key={item.to}>
                        <NavLink to={item.to} end={item.end} className={navClass}>
                          <Icon name={item.icon} size={19} />
                          <span>{item.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="pp-rail-foot">
            <div className="pp-user">
              <span className="pp-avatar" aria-hidden="true">
                {initialsFor(user.name)}
              </span>
              <span className="min-w-0">
                <span className="pp-user-name">{user.name}</span>
                <span className="pp-user-email">{user.email}</span>
              </span>
            </div>
            <div className="pp-rail-actions">
              <button type="button" onClick={logout} className="pp-icon-button" aria-label="Log out" title="Log out">
                <Icon name="logout" />
              </button>
            </div>
          </div>
        </aside>

        <div className="pp-main-column">
          <header className="pp-mobile-bar">
            <Link to="/" aria-label="PrayPal home">
              <Wordmark />
            </Link>
            <div className="flex items-center gap-1">
              <button type="button" onClick={logout} className="pp-icon-button" aria-label="Log out" title="Log out">
                <Icon name="logout" />
              </button>
            </div>
          </header>

          <main id="main" className="pp-main">
            <Outlet />
          </main>

          <nav className="pp-bottom-nav" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={bottomClass}>
                <Icon name={item.icon} size={21} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </>
  )
}
