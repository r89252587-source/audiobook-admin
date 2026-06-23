import { useEffect, useState } from 'react'
import { getUsers } from '../services/supabase'
import { Header, Loader, Empty } from '../components/layout/Header'

export default function UsersPage() {
  const [users,   setUsers]   = useState([])
  const [count,   setCount]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [page,    setPage]    = useState(0)

  const load = async () => {
    setLoading(true)
    const { data, count: c } = await getUsers(page)
    setUsers(data || [])
    setCount(c || 0)
    setLoading(false)
  }

  useEffect(() => { load() }, [page])

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—'
  const fmtMins = (m) => m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m}m`

  return (
    <div className="flex flex-col h-full">
      <Header title={`Users (${count})`} />

      <div className="flex-1 overflow-auto">
        {loading ? <Loader /> : users.length === 0 ? <Empty text="No users yet" /> : (
          <table className="w-full">
            <thead className="sticky top-0 bg-bg-2 border-b border-bg-4">
              <tr>
                <th className="th">User</th>
                <th className="th">Language</th>
                <th className="th">Categories</th>
                <th className="th">Listening Time</th>
                <th className="th">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="table-row">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      {user.avatar_url
                        ? <img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
                        : <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center text-brand text-xs font-bold">
                            {(user.name || 'U')[0].toUpperCase()}
                          </div>
                      }
                      <div>
                        <p className="text-ink-1 font-medium text-sm">{user.name || 'Anonymous'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td"><span className="badge bg-bg-3 text-ink-2 capitalize">{user.language_pref || 'both'}</span></td>
                  <td className="td">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(user.selected_categories || []).slice(0,3).map(c => (
                        <span key={c} className="badge bg-brand/10 text-brand text-xs">{c}</span>
                      ))}
                      {(user.selected_categories || []).length > 3 && (
                        <span className="badge bg-bg-3 text-ink-3 text-xs">+{user.selected_categories.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="td text-ink-2">{fmtMins(user.total_minutes || 0)}</td>
                  <td className="td text-ink-3">{fmtDate(user.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-bg-4">
        <p className="text-ink-3 text-xs">{count} users total</p>
        <div className="flex gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p-1)} className="btn-ghost text-xs py-1 px-3">Prev</button>
          <button disabled={(page+1)*20 >= count} onClick={() => setPage(p => p+1)} className="btn-ghost text-xs py-1 px-3">Next</button>
        </div>
      </div>
    </div>
  )
}
