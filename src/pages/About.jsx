import { Link } from 'react-router-dom'
import { Compass, Layers, Rocket, ShieldCheck, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { missingFirebaseKeys } from '../services/firebase'

export default function About() {
  const { isFirebaseConfigured } = useAuth()

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>About ProjectHub</h1>
            <p className="page-subtitle">
              Discover. Showcase. Collaborate. A dedicated space for student projects across every
              field of study.
            </p>
          </div>
        </div>

        <div className="form-grid" style={{ gap: 20 }}>
          <div className="card">
            <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>The Problem We Address</h2>
            <p className="text-muted">
              Every semester, students build impressive projects—apps, design studies, hardware
              prototypes, brand kits, AI experiments, and research papers. Too often, that work stays
              buried inside old folders or slide decks after grading ends, and students who want to
              collaborate struggle to find teammates outside their own department.
            </p>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>Our Mission</h2>
            <p className="text-muted">
              ProjectHub gives students from software, design, engineering, science, and creative
              disciplines one clean platform to document their work, build a real portfolio, and
              connect with peers to turn ideas into completed projects.
            </p>
          </div>

          <div className="grid-2">
            <div className="card">
              <Compass size={22} color="#2563EB" className="mb-2" />
              <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>Who Can Use It</h3>
              <p className="text-muted text-sm">
                Any student or learner—whether you write code, design interfaces, solder circuits,
                illustrate posters, train ML models, or conduct academic research.
              </p>
            </div>
            <div className="card">
              <Users size={22} color="#7C3AED" className="mb-2" />
              <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>How Students Benefit</h3>
              <p className="text-muted text-sm">
                Build a shareable project portfolio, learn from real problem-and-solution writeups,
                bookmark helpful references, and find multidisciplinary teammates.
              </p>
            </div>
          </div>

          <div className="card" id="setup">
            <div className="flex-row mb-2">
              <ShieldCheck size={20} color={isFirebaseConfigured ? '#16A34A' : '#D97706'} />
              <h2 style={{ fontSize: '1.25rem' }}>
                Backend Status:{' '}
                {isFirebaseConfigured ? 'Firebase Connected' : 'Local Demo Mode Active'}
              </h2>
            </div>

            {isFirebaseConfigured ? (
              <p className="text-muted text-sm">
                ProjectHub is connected to your Firebase project for live Authentication, Cloud
                Firestore database storage, and Firebase Storage uploads.
              </p>
            ) : (
              <div className="text-muted text-sm form-grid" style={{ gap: 10 }}>
                <p>
                  To switch from Local Demo Mode (browser storage) to live cloud storage with real
                  accounts:
                </p>
                <ol style={{ listStyle: 'decimal', paddingLeft: 20, display: 'grid', gap: 6 }}>
                  <li>Create a free project in the Firebase Console.</li>
                  <li>
                    Enable <strong>Authentication (Email/Password)</strong>,{' '}
                    <strong>Cloud Firestore</strong>, and <strong>Firebase Storage</strong>.
                  </li>
                  <li>
                    Copy <code>.env.example</code> to <code>.env</code> and fill in your Firebase
                    web app keys:
                    {missingFirebaseKeys.length > 0 && (
                      <span style={{ display: 'block', marginTop: 4 }}>
                        Missing: <code>{missingFirebaseKeys.join(', ')}</code>
                      </span>
                    )}
                  </li>
                  <li>
                    Deploy the included <code>firestore.rules</code> and <code>storage.rules</code>{' '}
                    files to keep your data secure.
                  </li>
                  <li>Restart the Vite dev server.</li>
                </ol>
              </div>
            )}
          </div>

          <div className="flex-row flex-wrap">
            <Link to="/projects" className="btn btn-primary">
              <Layers size={16} />
              Explore Projects
            </Link>
            <Link to="/contact" className="btn btn-secondary">
              <Rocket size={16} />
              Send Feedback
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
