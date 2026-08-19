import React from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { Link, useLocation } from 'react-router-dom'

const Navbar = () => {
  const { loginWithRedirect, logout, isAuthenticated } = useAuth0()
  const location = useLocation()

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-content">
          <div className="logo">
            <Link to="/" className="logo-link">
              <img src="/images/lsl_logo_big.png" alt="Lightspeed Saber League" className="logo-image" />
              <span className="logo-tag">CAPTAINS</span>
            </Link>
          </div>

          <ul className="nav-links">
            <li><Link to="/" className={location.pathname === '/' ? 'active' : ''}>Team Rankings</Link></li>
            {isAuthenticated && <li><Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>My Team</Link></li>}
          </ul>

          <div className="auth-section">
            {isAuthenticated ? (
              <button
                className="btn btn-secondary"
                onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
              >
                Logout
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => loginWithRedirect()}
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
