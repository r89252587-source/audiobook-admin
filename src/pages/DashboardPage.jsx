import { useEffect, useState } from 'react'
import { Users, BookOpen, Headphones, Download, Clock, TrendingUp } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { getAnalyticsSummary, getListeningTrend, getUserTrend } from '../services/supabase'
import { Header, Loader } from '../components/layout/Header'

const COLORS = ['#f97316','#3b82f6','#22c55e','#a855f7','#eab308','#ef4444']

export default function DashboardPage() {
  const [summary,   setSummary]   = useState(null)
  const [listening, setListening] = useState([])
  const [users,     setUsers]     = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    async function load() {
      const [s, l, u] = await Promise.all([
        getAnalyticsSummary(),
        getListeningTrend(30),
        getUserTrend(30)
      ])
      setSummary(s.data)
      setListening(l)
      setUsers(u)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <><Header title="Dashboard" /><Loader /></>

  const stats = [
    { label: 'Total Users',     value: summary?.total_users     || 0, icon: Users,      color: 'text-blue-400'   },
    { label: 'Total Books',     value: summary?.total_books     || 0, icon: BookOpen,   color: 'text-brand'      },
    { label: 'Total Listens',   value: summary?.total_listens   || 0, icon: Headphones, color: 'text-green-400'  },
    { label: 'Total Downloads', value: summary?.total_downloads || 0, icon: Download,   color: 'text-purple-400' },
    { label: 'DAU',             value: summary?.daily_active_users  || 0, icon: TrendingUp, color: 'text-yellow-400' },
    { label: 'WAU',             value: summary?.weekly_active_users || 0, icon: Clock,   color: 'text-pink-400'   },
  ]

  const genreData = summary?.genre_breakdown || []

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <Header title="Dashboard" />

      <div className="p-6 space-y-6">

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card fade-in">
              <Icon size={20} className={color} />
              <div>
                <p className="font-display font-bold text-2xl text-ink-1">{value.toLocaleString()}</p>
                <p className="text-ink-3 text-xs">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Listening trend */}
          <div className="card p-5">
            <p className="text-ink-1 font-medium text-sm mb-4">Listening Minutes — Last 30 days</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={listening}>
                <defs>
                  <linearGradient id="lGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f97316" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#52525b' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#52525b' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background:'#1a1a1a', border:'1px solid #27272a', borderRadius:8, fontSize:12 }} />
                <Area type="monotone" dataKey="minutes" stroke="#f97316" strokeWidth={2} fill="url(#lGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* New users trend */}
          <div className="card p-5">
            <p className="text-ink-1 font-medium text-sm mb-4">New Users — Last 30 days</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={users}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#52525b' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#52525b' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background:'#1a1a1a', border:'1px solid #27272a', borderRadius:8, fontSize:12 }} />
                <Bar dataKey="users" fill="#f97316" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Top books */}
          <div className="card p-5">
            <p className="text-ink-1 font-medium text-sm mb-4">Top Books</p>
            <div className="space-y-3">
              {(summary?.top_books || []).map((book, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="font-mono text-ink-3 text-xs w-4">{i+1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-ink-1 text-sm truncate">{book.title}</p>
                    <p className="text-ink-3 text-xs">{book.play_count} plays · ⭐ {book.average_rating}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Genre breakdown */}
          {genreData.length > 0 && (
            <div className="card p-5">
              <p className="text-ink-1 font-medium text-sm mb-4">Genre Breakdown</p>
              <div className="flex items-center gap-4">
                <PieChart width={140} height={140}>
                  <Pie data={genreData} dataKey="count" nameKey="genre" cx="50%" cy="50%" outerRadius={60} strokeWidth={0}>
                    {genreData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
                <div className="space-y-1.5">
                  {genreData.slice(0,6).map((g, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-ink-2 text-xs">{g.genre} ({g.count})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pending requests alert */}
        {summary?.pending_requests > 0 && (
          <div className="bg-brand/10 border border-brand/20 rounded-xl px-4 py-3 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-brand animate-pulse" />
            <p className="text-brand text-sm font-medium">
              {summary.pending_requests} book request{summary.pending_requests > 1 ? 's' : ''} pending your review
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
