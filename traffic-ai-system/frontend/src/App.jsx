import { useState, useEffect } from 'react'
import SplashScreen from './components/SplashScreen'
import LoginScreen  from './components/LoginScreen'
import Dashboard    from './pages/Dashboard'
import AnalyticsPage from './pages/AnalyticsPage'
import ViolationsPage from './pages/ViolationsPage'
import RoleSelectionScreen from './pages/RoleSelectionScreen'
import UserOnboardingScreen from './pages/UserOnboardingScreen'
import UserDashboard from './pages/UserDashboard'

const App = () => {
  const [showSplash,       setShowSplash]       = useState(true)
  const [role,             setRole]             = useState(null)
  const [userProfile,      setUserProfile]      = useState(null)
  const [isAuthenticated,  setIsAuthenticated]  = useState(false)
  const [currentPage,      setCurrentPage]      = useState('dashboard')

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  if (showSplash)        return <SplashScreen />
  
  if (!role) {
    return <RoleSelectionScreen onRoleSelect={setRole} />
  }

  if (role === 'user') {
    if (!userProfile) {
      return <UserOnboardingScreen onComplete={setUserProfile} />
    }
    return <UserDashboard user={userProfile} onLogout={() => { setRole(null); setUserProfile(null); }} />
  }

  if (role === 'management') {
    if (!isAuthenticated)  return <LoginScreen onLogin={() => setIsAuthenticated(true)} />
    
    if (currentPage === 'analytics') {
      return <AnalyticsPage onNavigate={setCurrentPage} />
    }
    
    if (currentPage === 'violations') {
      return <ViolationsPage onNavigate={setCurrentPage} />
    }
    
    return <Dashboard onNavigate={setCurrentPage} />
  }
}

export default App
