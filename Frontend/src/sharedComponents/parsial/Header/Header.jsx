import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../../lib/authContext'

const tab = ({ isActive }) => (isActive ? 'text-cobalt' : 'text-muted hover:text-ink')

const Header = () => {
  const { user } = useAuth()
  return (
    <header className="no-print flex h-14 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      <Link to="/" className="font-display text-xl font-extrabold">
        Plain<span className="bg-lime px-0.5">fit</span>
      </Link>
      <nav className="flex items-center gap-4 text-sm font-medium">
        <NavLink to="/CreatedResume" className={tab}>My resumes</NavLink>
        <NavLink to="/account" className={tab}>{user ? user.userName : 'Sign in'}</NavLink>
      </nav>
    </header>
  )
}

export default Header
