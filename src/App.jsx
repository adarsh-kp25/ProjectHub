import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Loading from './components/Loading'

// Lazy-loaded pages for better initial load performance
const Home = lazy(() => import('./pages/Home'))
const ExploreProjects = lazy(() => import('./pages/ExploreProjects'))
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'))
const CreateProject = lazy(() => import('./pages/CreateProject'))
const EditProject = lazy(() => import('./pages/EditProject'))
const FindTeammates = lazy(() => import('./pages/FindTeammates'))
const CreateOpportunity = lazy(() => import('./pages/CreateOpportunity'))
const EditOpportunity = lazy(() => import('./pages/EditOpportunity'))
const OpportunityDetails = lazy(() => import('./pages/OpportunityDetails'))
const Profile = lazy(() => import('./pages/Profile'))
const EditProfile = lazy(() => import('./pages/EditProfile'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Bookmarks = lazy(() => import('./pages/Bookmarks'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Suspense fallback={<Loading message="Loading page..." />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<ExploreProjects />} />
              <Route
                path="/projects/create"
                element={
                  <ProtectedRoute>
                    <CreateProject />
                  </ProtectedRoute>
                }
              />
              <Route path="/projects/:projectId" element={<ProjectDetails />} />
              <Route
                path="/projects/:projectId/edit"
                element={
                  <ProtectedRoute>
                    <EditProject />
                  </ProtectedRoute>
                }
              />

              <Route path="/teammates" element={<FindTeammates />} />
              <Route
                path="/teammates/create"
                element={
                  <ProtectedRoute>
                    <CreateOpportunity />
                  </ProtectedRoute>
                }
              />
              <Route path="/teammates/:opportunityId" element={<OpportunityDetails />} />
              <Route
                path="/teammates/:opportunityId/edit"
                element={
                  <ProtectedRoute>
                    <EditOpportunity />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile/edit"
                element={
                  <ProtectedRoute>
                    <EditProfile />
                  </ProtectedRoute>
                }
              />
              <Route path="/profile/:userId" element={<Profile />} />

              {/* Private Authenticated Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookmarks"
                element={
                  <ProtectedRoute>
                    <Bookmarks />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                }
              />

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Informational Routes */}
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />

              {/* 404 Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
