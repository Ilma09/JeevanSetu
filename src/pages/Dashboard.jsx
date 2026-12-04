
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bot,
  MapPinned,
  Landmark,
  Droplets,
  CalendarHeart,
  Siren,
  Users,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
  HeartPulse,
  RefreshCw,
  Trash2,
  ClipboardList
} from 'lucide-react'

import SectionHeader from '../components/common/SectionHeader.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'

const quickActions = [
  {
    to: '/assistant',
    label: 'Ask AI Assistant',
    desc: 'Symptoms, reports, guidance',
    icon: Bot,
    tone: 'bg-teal-500'
  },
  {
    to: '/nearby-care',
    label: 'Find Care Nearby',
    desc: 'Explore healthcare facilities',
    icon: MapPinned,
    tone: 'bg-indigo-500'
  },
  {
    to: '/schemes',
    label: 'Scheme Navigator',
    desc: 'Explore government schemes',
    icon: Landmark,
    tone: 'bg-saffron-500'
  },
  {
    to: '/blood-connect',
    label: 'BloodConnect',
    desc: 'Find or register blood requests',
    icon: Droplets,
    tone: 'bg-red-500'
  },
  {
    to: '/health-camps',
    label: 'Health Camps',
    desc: 'Explore health camp information',
    icon: CalendarHeart,
    tone: 'bg-teal-600'
  },
  {
    to: '/emergency',
    label: 'Emergency SOS',
    desc: 'Emergency assistance',
    icon: Siren,
    tone: 'bg-indigo-600'
  }
]

function StatCard({ icon: Icon, label, value, description, tone = 'teal' }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    saffron: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600'
  }

  return (
    <div className="card p-4">
      <div className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon size={19} />
      </div>
      <p className="mt-3 text-xs font-medium text-ink/50">{label}</p>
      <p className="mt-1 font-display text-2xl font-extrabold text-ink">
        {value}
      </p>
      <p className="mt-1 text-xs text-ink/45">{description}</p>
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <p className="rounded-xl bg-gray-50 px-3 py-4 text-sm text-ink/50">
      {message}
    </p>
  )
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()

  const [schemes, setSchemes] = useState([])
  const [savedSchemes, setSavedSchemes] = useState([])
  const [applications, setApplications] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingApplicationId, setDeletingApplicationId] = useState(null)

  useEffect(() => {
    if (authLoading) return

    let cancelled = false

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const schemeResult = await apiRequest('/schemes?verified=true')

        if (cancelled) return

        setSchemes(schemeResult.schemes || [])

        if (user) {
          const [savedResult, applicationResult] = await Promise.all([
            apiRequest('/schemes/user/saved'),
            apiRequest('/schemes/user/applications')
          ])

          if (cancelled) return

          setSavedSchemes(savedResult.schemes || [])
          setApplications(applicationResult.applications || [])
        } else {
          setSavedSchemes([])
          setApplications([])
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load dashboard information.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      cancelled = true
    }
  }, [user?.id, authLoading])

  async function deleteDraftApplication(applicationId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this draft application? This action cannot be undone.'
    )

    if (!confirmed) return

    setError('')

    try {
      setDeletingApplicationId(applicationId)

      await apiRequest(`/schemes/applications/${applicationId}`, {
        method: 'DELETE'
      })

      setApplications((previous) =>
        previous.filter((application) => application.id !== applicationId)
      )
    } catch (err) {
      setError(err.message || 'Unable to delete draft application.')
    } finally {
      setDeletingApplicationId(null)
    }
  }

  const approvedApplications = applications.filter(
    (application) => application.status === 'APPROVED'
  )

  const pendingApplications = applications.filter(
    (application) =>
      ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW'].includes(application.status)
  )

  const topSchemes = schemes.slice(0, 3)

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || 'there'

  const location = [user?.district, user?.state]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-2xl bg-indigo-500 px-6 py-7 text-white shadow-pop md:px-9 md:py-9 animate-rise-in">

        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-saffron-500/10" />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
              <ShieldCheck size={13} />
              {location || 'JeevanSetu Health Portal'}
            </p>

            <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight md:text-3xl">
              Namaste, {firstName} 👋
            </h1>

            <p className="mt-2 max-w-lg text-sm text-white/75">
              Welcome to your JeevanSetu dashboard.
              Explore government healthcare schemes, manage your saved
              schemes and track your applications in one place.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/assistant" className="btn-accent">
                <Bot size={16} />
                Talk to AI Assistant
              </Link>

              <Link
                to="/emergency"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <Siren size={16} />
                Emergency help
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 md:block">
            <div className="grid h-32 w-32 place-items-center rounded-full border-4 border-white/15 bg-white/5">
              <div className="text-center">
                <HeartPulse size={32} className="mx-auto mb-2" />
                <p className="text-[10px] font-medium text-white/70">
                  Your health
                </p>
                <p className="text-[10px] font-medium text-white/70">
                  companion
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Loading and errors */}
      {loading && (
        <div className="card flex items-center gap-3 p-4 text-sm text-ink/60">
          <RefreshCw size={18} className="animate-spin" />
          Loading your dashboard from the database...
        </div>
      )}

      {error && (
        <div className="card border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Unable to complete the operation.</p>
          <p className="mt-1">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Database statistics */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">

        <StatCard
          icon={Landmark}
          label="Available schemes"
          value={loading ? '...' : schemes.length}
          description="Active verified database records"
          tone="saffron"
        />

        <StatCard
          icon={ShieldCheck}
          label="Approved applications"
          value={loading ? '...' : approvedApplications.length}
          description="Applications marked approved"
          tone="teal"
        />

        <StatCard
          icon={HeartPulse}
          label="Pending applications"
          value={loading ? '...' : pendingApplications.length}
          description="Draft, submitted or under review"
          tone="indigo"
        />

        <StatCard
          icon={Users}
          label="Saved schemes"
          value={loading ? '...' : savedSchemes.length}
          description="Schemes saved to your account"
          tone="red"
        />

      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Main column */}
        <section className="lg:col-span-2">

          <SectionHeader
            title="Quick actions"
            subtitle="Everything you need, one tap away"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="card group flex items-start gap-3.5 p-4 transition-transform hover:-translate-y-0.5"
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ${action.tone}`}>
                  <action.icon size={18} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    {action.label}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/50">
                    {action.desc}
                  </p>
                </div>

                <ArrowUpRight
                  size={16}
                  className="mt-1 shrink-0 text-ink/25 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-500"
                />
              </Link>
            ))}

          </div>

          {/* Application tracker */}
          <div className="card mt-6 p-5">

            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Your scheme applications
                </p>
                <p className="mt-1 text-xs text-ink/45">
                  Live records from your account
                </p>
              </div>

              <Link
                to="/schemes"
                className="text-xs font-semibold text-teal-600"
              >
                Explore schemes
              </Link>
            </div>

            {applications.length === 0 ? (
              <EmptyState message="You haven't started any scheme applications yet." />
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 4).map((application) => (
                  <div
                    key={application.id}
                    className="flex flex-col gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {application.scheme?.name || 'Government scheme'}
                      </p>

                      {application.referenceNo && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-teal-600">
                          <ClipboardList size={12} />
                          {application.referenceNo}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-ink/45">
                        Updated {new Date(application.updatedAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        {application.status.replaceAll('_', ' ')}
                      </span>

                      {application.status === 'DRAFT' && (
                        <button
                          onClick={() => deleteDraftApplication(application.id)}
                          disabled={deletingApplicationId === application.id}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={13} />
                          {deletingApplicationId === application.id
                            ? 'Deleting...'
                            : 'Delete Draft'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Modules awaiting database integration */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                BloodConnect
              </p>
              <p className="mt-2 font-display text-lg font-bold text-ink">
                Blood donation support
              </p>
              <p className="mt-2 text-xs text-ink/50">
                Live blood requests will appear here once the BloodConnect
                database and API are integrated.
              </p>
              <Link
                to="/blood-connect"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-red-600"
              >
                Open BloodConnect <ChevronRight size={14} />
              </Link>
            </div>

            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
                Health camps
              </p>
              <p className="mt-2 font-display text-lg font-bold text-ink">
                Community health events
              </p>
              <p className="mt-2 text-xs text-ink/50">
                Upcoming events will appear here when verified camp records
                are available through the backend.
              </p>
              <Link
                to="/health-camps"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-500"
              >
                Explore health camps <ChevronRight size={14} />
              </Link>
            </div>

          </div>

        </section>

        {/* Side column */}
        <section className="space-y-6">

          {/* Scheme list */}
          <div className="card p-5">

            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Government schemes
                </p>
                <p className="mt-1 text-xs text-ink/45">
                  From your scheme database
                </p>
              </div>

              <Link
                to="/schemes"
                className="text-xs font-semibold text-teal-600"
              >
                See all
              </Link>
            </div>

            {topSchemes.length === 0 ? (
              <EmptyState message="No verified schemes are currently available." />
            ) : (
              <div className="space-y-3">
                {topSchemes.map((scheme) => (
                  <div
                    key={scheme.id}
                    className="border-b border-teal-50 pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-sm font-medium text-ink">
                      {scheme.name}
                    </p>
                    <p className="mt-1 text-xs text-ink/45">
                      {scheme.category}
                    </p>
                    <p className="mt-1 text-xs text-teal-600">
                      Verified database record
                    </p>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Saved schemes */}
          <div className="card p-5">

            <div className="mb-3 flex items-center gap-2">
              <Landmark size={17} className="text-teal-600" />
              <p className="text-sm font-semibold text-ink">
                Your saved schemes
              </p>
            </div>

            {savedSchemes.length === 0 ? (
              <EmptyState message="You haven't saved any schemes yet. Explore the Scheme Navigator to save schemes." />
            ) : (
              <div className="space-y-3">
                {savedSchemes.slice(0, 4).map((scheme) => (
                  <div key={scheme.id}>
                    <p className="text-sm font-medium text-ink">
                      {scheme.name}
                    </p>
                    <p className="text-xs text-ink/45">
                      {scheme.category}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/schemes"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-600"
            >
              Open Scheme Navigator <ChevronRight size={14} />
            </Link>

          </div>

          {/* Family portal */}
          <div className="card p-5">

            <div className="mb-3 flex items-center gap-2">
              <HeartPulse size={17} className="text-teal-600" />
              <p className="text-sm font-semibold text-ink">
                Family Health Portal
              </p>
            </div>

            <EmptyState message="Family health records are not yet connected to your database." />

            <Link
              to="/family"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-600"
            >
              Open family portal <ChevronRight size={14} />
            </Link>

          </div>

        </section>

      </div>
    </div>
  )
}
