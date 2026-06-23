import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, BookOpen, ThumbsUp } from 'lucide-react'
import { getBookRequests, updateRequestStatus } from '../services/supabase'
import { Header, Loader, Empty } from '../components/layout/Header'
import { useAdminStore } from '../store'

const STATUS_TABS = ['all','pending','approved','rejected','uploaded']

const STATUS_STYLE = {
  pending:  'bg-warning/10 text-warning',
  approved: 'bg-success/10 text-success',
  rejected: 'bg-danger/10 text-danger',
  uploaded: 'bg-brand/10 text-brand',
}

export default function RequestsPage() {
  const { showToast } = useAdminStore()
  const [requests, setRequests] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [tab,      setTab]      = useState('all')
  const [noteModal, setNoteModal] = useState(null)  // { request, newStatus }
  const [note,     setNote]     = useState('')

  const load = async () => {
    setLoading(true)
    const { data } = await getBookRequests(tab === 'all' ? null : tab)
    setRequests(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [tab])

  const handleStatus = async (req, newStatus) => {
    if (newStatus === 'rejected') {
      setNoteModal({ req, newStatus })
      return
    }
    await updateRequestStatus(req.id, newStatus)
    showToast(`Marked as ${newStatus}`)
    load()
  }

  const confirmWithNote = async () => {
    await updateRequestStatus(noteModal.req.id, noteModal.newStatus, note)
    showToast(`Marked as ${noteModal.newStatus}`)
    setNoteModal(null)
    setNote('')
    load()
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Book Requests" />

      {/* Tabs */}
      <div className="flex gap-1 px-4 pt-4 border-b border-bg-4">
        {STATUS_TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg capitalize transition-colors
              ${tab === t ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink-1'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto">
        {loading ? <Loader /> : requests.length === 0 ? <Empty text="No requests" /> : (
          <table className="w-full">
            <thead className="sticky top-0 bg-bg-2 border-b border-bg-4">
              <tr>
                <th className="th">Book</th>
                <th className="th">Requested by</th>
                <th className="th">Language</th>
                <th className="th">Votes</th>
                <th className="th">Notes</th>
                <th className="th">Status</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req.id} className="table-row">
                  <td className="td">
                    <p className="font-medium text-ink-1">{req.title}</p>
                    <p className="text-ink-3 text-xs">{req.author || '—'}</p>
                  </td>
                  <td className="td text-ink-2">{req.profiles?.name || '—'}</td>
                  <td className="td"><span className="badge bg-bg-3 text-ink-2 capitalize">{req.language}</span></td>
                  <td className="td">
                    <div className="flex items-center gap-1 text-ink-2">
                      <ThumbsUp size={12} /> {req.vote_count}
                    </div>
                  </td>
                  <td className="td text-ink-3 text-xs max-w-xs truncate">{req.notes || '—'}</td>
                  <td className="td">
                    <span className={`badge ${STATUS_STYLE[req.status] || 'bg-bg-3 text-ink-2'} capitalize`}>
                      {req.status}
                    </span>
                    {req.admin_note && <p className="text-ink-3 text-xs mt-1 italic">{req.admin_note}</p>}
                  </td>
                  <td className="td">
                    <div className="flex gap-1">
                      {req.status !== 'approved' && req.status !== 'uploaded' && (
                        <button onClick={() => handleStatus(req, 'approved')} title="Approve"
                          className="p-1.5 rounded text-ink-3 hover:text-success transition-colors">
                          <CheckCircle size={15} />
                        </button>
                      )}
                      {req.status !== 'uploaded' && (
                        <button onClick={() => handleStatus(req, 'uploaded')} title="Mark Uploaded"
                          className="p-1.5 rounded text-ink-3 hover:text-brand transition-colors">
                          <BookOpen size={15} />
                        </button>
                      )}
                      {req.status !== 'rejected' && (
                        <button onClick={() => handleStatus(req, 'rejected')} title="Reject"
                          className="p-1.5 rounded text-ink-3 hover:text-danger transition-colors">
                          <XCircle size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Reject note modal */}
      {noteModal && (
        <div className="fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-5 fade-in space-y-3">
            <h3 className="font-display font-bold text-ink-1">Reject Request</h3>
            <p className="text-ink-2 text-sm">"{noteModal.req.title}" — add a note for the user (optional)</p>
            <textarea className="input resize-none" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Reason for rejection..." />
            <div className="flex justify-end gap-2">
              <button onClick={() => setNoteModal(null)} className="btn-ghost">Cancel</button>
              <button onClick={confirmWithNote} className="btn-danger">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
