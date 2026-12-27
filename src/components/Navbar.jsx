import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  Bookmark,
  Compass,
  FolderKanban,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  User,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

export default function Navbar() {
  const { isAuthenticated, user, unreadCount, logout, isFirebaseConfigured } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = async () => {
    await logout()
    closeMenu()
    navigate('/')
  }

  return (
    <>
      {!isFirebaseConfigured && (
        <div className="demo-banner" role="note">
          <div className="demo-banner-inner">
            <span>
              <strong>Local Demo Mode:</strong> Data is currently stored in this browser because
              Firebase keys are not set in <code>.env</code> yet.
            </span>
            <Link to="/about#setup" className="demo-banner-link">
              How to connect Firebase
            </Link>
          </div>
        </div>
      )}

      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand-link" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">
              <FolderKanban size={20} />
            </span>
            <span>ProjectHub</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink
              to="/projects"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Compass size={16} />
              Explore Projects
            </NavLink>
            <NavLink
              to="/teammates"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Users size={16} />
              Find Teammates
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Info size={16} />
              About
            </NavLink>
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Link to="/projects/create" className="btn btn-primary btn-sm">
                  <Plus size={16} />
                  Share Project
                </Link>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </NavLink>
                <NavLink
                  to="/bookmarks"
                  className={({ isActive }) => `nav-icon-btn ${isActive ? 'active' : ''}`}
                  aria-label="Bookmarked projects"
                  title="Bookmarks"
                >
                  <Bookmark size={18} />
                </NavLink>
                <NavLink
                  to="/notifications"
                  className={({ isActive }) => `nav-icon-btn ${isActive ? 'active' : ''}`}
                  aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="unread-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </NavLink>
                <NavLink
                  to={`/profile/${user.uid}`}
                  className="nav-link"
                  style={{ padding: '4px 8px' }}
                  title="My Profile"
                >
                  <Avatar name={user.displayName} src={user.photoURL} size="sm" />
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="nav-icon-btn"
                  aria-label="Log out"
                  title="Log out"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="nav-mobile-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <nav className={`mobile-menu ${menuOpen ? 'open' : ''}`} aria-label="Mobile navigation">
        <div className="mobile-menu-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <Compass size={16} />
            Explore Projects
          </NavLink>
          <NavLink to="/teammates" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <Users size={16} />
            Find Teammates
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            <Info size={16} />
            About
          </NavLink>

          <div className="mobile-menu-divider" />

          {isAuthenticated ? (
            <>
              <NavLink to="/projects/create" className="nav-link" onClick={closeMenu}>
                <Plus size={16} />
                Share Your Project
              </NavLink>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <LayoutDashboard size={16} />
                Dashboard
              </NavLink>
              <NavLink to="/bookmarks" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <Bookmark size={16} />
                Bookmarks
              </NavLink>
              <NavLink to="/notifications" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <Bell size={16} />
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
              </NavLink>
              <NavLink to={`/profile/${user.uid}`} className="nav-link" onClick={closeMenu}>
                <User size={16} />
                My Profile
              </NavLink>
              <button
                type="button"
                className="nav-link"
                onClick={handleLogout}
                style={{ border: 'none', background: 'none', textAlign: 'left', width: '100%' }}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <div className="flex-row mt-2">
              <Link to="/login" className="btn btn-secondary btn-full" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-full" onClick={closeMenu}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </>
  )
}
