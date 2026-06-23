import { useEffect, useState, useRef } from 'react'
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react'
import { getBooks, createBook, updateBook, deleteBook, togglePublish, uploadFile } from '../services/supabase'
import { Header, Loader, Empty, Confirm } from '../components/layout/Header'
import { useAdminStore } from '../store'

// ── Book Form Modal ───────────────────────────────────────────
const LANGS = ['english', 'hindi']

function BookModal({ book, onClose, onSaved }) {
  const { showToast } = useAdminStore()

  // Safely merge DB object so null JSONB columns don't crash the form
  const initForm = () => {
    const base = { title:'', author:'', narrator:'', genre:'', language:'hindi', description:'', duration_seconds:0, pdf_total_pages:0, is_premium:false, is_published:false, tags:[], cover_url:'', audio_urls:{ english:'', hindi:'' }, pdf_urls:{ english:'', hindi:'' } }
    if (!book) return base
    return {
      ...base,
      ...book,
      audio_urls: { english:'', hindi:'', ...(book.audio_urls || {}) },
      pdf_urls:   { english:'', hindi:'', ...(book.pdf_urls   || {}) },
      tags: book.tags || [],
    }
  }

  const [form, setForm]   = useState(initForm)
  const [files, setFiles] = useState({ cover: null })
  const [uploading, setUploading] = useState(false)
  const isEdit = !!book

  const genres = ['Self Help','Non Fiction','Fiction','Thriller','Spiritual','Biography','Business','History','Science','Children','Romance','Comedy','Philosophy','Politics','Health','Mystery','Fantasy','True Crime','Mythology','Technology']
  const AVAILABLE_TAGS = ['finance','investing','wealth','self-improvement','productivity','leadership','motivation','relationships','health','fitness','diet','nutrition','psychology','mindfulness','meditation','spirituality','startup','marketing','sales','sci-fi','education','personal-finance','career','communication','self-help','non-fiction','fiction','thriller','spiritual','biography','business','history','science','children','romance','comedy','philosophy','politics','mystery','fantasy','true-crime','mythology','technology']

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const toggleTag = (tag) => {
    const current = form.tags || [];
    if (current.includes(tag)) {
      set('tags', current.filter(t => t !== tag));
    } else {
      if (current.length >= 5) return showToast('Max 5 tags allowed', 'error');
      set('tags', [...current, tag]);
    }
  }

  // Helper to set a nested language URL key inside audio_urls / pdf_urls
  const setLangUrl = (field, lang, val) =>
    setForm(f => ({ ...f, [field]: { ...(f[field] || {}), [lang]: val } }))

  const handleSubmit = async () => {
    if (!form.title || !form.author || !form.genre) return showToast('Title, author, genre required', 'error')
    setUploading(true)
    try {
      const bookId = book?.id || crypto.randomUUID()
      let coverUrl = form.cover_url || ''

      if (files.cover) coverUrl = await uploadFile('book-covers', files.cover, `${bookId}.jpg`)

      // Build JSONB objects — only include non-empty strings
      const audio_urls = Object.fromEntries(
        Object.entries(form.audio_urls || {}).filter(([, v]) => v && v.trim())
      )
      const pdf_urls = Object.fromEntries(
        Object.entries(form.pdf_urls || {}).filter(([, v]) => v && v.trim())
      )

      // Strip old single-url fields if still present, then spread clean form
      const { audio_url: _a, pdf_url: _p, ...restForm } = form
      const payload = { ...restForm, id: bookId, cover_url: coverUrl, audio_urls, pdf_urls }

      if (isEdit) await updateBook(bookId, payload)
      else        await createBook(payload)

      showToast(isEdit ? 'Book updated!' : 'Book created!')
      onSaved()
    } catch (e) {
      showToast('Error: ' + e.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto fade-in">
        <div className="flex items-center justify-between p-5 border-b border-bg-4">
          <h2 className="font-display font-bold text-ink-1">{isEdit ? 'Edit Book' : 'Add Book'}</h2>
          <button onClick={onClose} className="text-ink-3 hover:text-ink-1"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Title *</label>
              <input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Book title" />
            </div>
            <div>
              <label className="label">Author *</label>
              <input className="input" value={form.author} onChange={e => set('author', e.target.value)} placeholder="Author name" />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Narrator</label>
              <input className="input" value={form.narrator || ''} onChange={e => set('narrator', e.target.value)} placeholder="Narrator name" />
            </div>
            <div>
              <label className="label">Duration (seconds)</label>
              <input className="input" type="number" value={form.duration_seconds} onChange={e => set('duration_seconds', +e.target.value)} />
            </div>
            <div>
              <label className="label">PDF Total Pages</label>
              <input
                className="input"
                type="number"
                value={form.pdf_total_pages || 0}
                onChange={e => set('pdf_total_pages', +e.target.value)}
                placeholder="0 if no PDF"
              />
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Genre *</label>
              <select className="input" value={form.genre} onChange={e => set('genre', e.target.value)}>
                <option value="">Select genre</option>
                {genres.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Language</label>
              <select className="input" value={form.language} onChange={e => set('language', e.target.value)}>
                <option value="hindi">Hindi</option>
                <option value="english">English</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={3} value={form.description || ''} onChange={e => set('description', e.target.value)} placeholder="Book description..." />
          </div>

          {/* Tags */}
          <div>
            <label className="label flex items-center justify-between">
              <span>Tags (Max 5)</span>
              <span className="text-xs text-ink-3">{(form.tags || []).length}/5</span>
            </label>
            <div className="flex flex-wrap gap-2 mt-1">
              {AVAILABLE_TAGS.map(t => {
                const isSelected = (form.tags || []).includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      isSelected ? 'bg-brand text-white' : 'bg-bg-3 text-ink-2 hover:bg-bg-4 border border-bg-4'
                    }`}
                  >
                    {t}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <label className="label">Cover Image</label>
            <div className="flex gap-3 items-center">
              <label className="flex flex-col items-center gap-2 border border-dashed border-bg-4 hover:border-brand rounded-lg p-3 cursor-pointer transition-colors flex-shrink-0 w-28">
                <Upload size={16} className={files.cover || form.cover_url ? 'text-brand' : 'text-ink-3'} />
                <span className="text-xs text-ink-3 text-center truncate w-full">
                  {files.cover ? files.cover.name : form.cover_url ? '✓ File set' : 'Upload'}
                </span>
                <input type="file" className="hidden" accept="image/*" onChange={e => setFiles(f => ({ ...f, cover: e.target.files[0] }))} />
              </label>
              <div className="flex-1 relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-ink-3 uppercase">URL</span>
                <input
                  type="text"
                  className="input text-xs pl-10 w-full"
                  placeholder="https://... (or upload a file)"
                  value={form.cover_url || ''}
                  onChange={e => set('cover_url', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Audio URLs — per language */}
          <div className="space-y-2">
            <label className="label flex items-center gap-2">
              🎧 Audio URLs
              <span className="text-ink-3 font-normal text-xs">(per language)</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {LANGS.map(lang => {
                const filled = !!(form.audio_urls || {})[lang]?.trim()
                return (
                  <div key={lang} className="relative">
                    <span className={`absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase ${
                      filled ? 'text-brand' : 'text-ink-3'
                    }`}>{lang}</span>
                    {filled && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-green-400 text-xs">✓</span>}
                    <input
                      type="text"
                      className={`input text-xs pl-14 pr-6 ${
                        filled ? 'border-brand/40 bg-brand/5' : ''
                      }`}
                      placeholder="https://audio-url..."
                      value={(form.audio_urls || {})[lang] || ''}
                      onChange={e => setLangUrl('audio_urls', lang, e.target.value)}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* PDF URLs — per language */}
          <div className="space-y-2">
            <label className="label flex items-center gap-2">
              📄 PDF URLs
              <span className="text-ink-3 font-normal text-xs">(per language)</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {LANGS.map(lang => {
                const filled = !!(form.pdf_urls || {})[lang]?.trim()
                return (
                  <div key={lang} className="relative">
                    <span className={`absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase ${
                      filled ? 'text-brand' : 'text-ink-3'
                    }`}>{lang}</span>
                    {filled && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-green-400 text-xs">✓</span>}
                    <input
                      type="text"
                      className={`input text-xs pl-14 pr-6 ${
                        filled ? 'border-brand/40 bg-brand/5' : ''
                      }`}
                      placeholder="https://pdf-url..."
                      value={(form.pdf_urls || {})[lang] || ''}
                      onChange={e => setLangUrl('pdf_urls', lang, e.target.value)}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* URL Coverage summary */}
          {(() => {
            const audioLangs = LANGS.filter(l => (form.audio_urls || {})[l]?.trim())
            const pdfLangs   = LANGS.filter(l => (form.pdf_urls   || {})[l]?.trim())
            if (!audioLangs.length && !pdfLangs.length) return null
            return (
              <div className="rounded-lg bg-bg-3 border border-bg-4 px-4 py-3 text-xs space-y-1">
                <p className="text-ink-3 font-semibold uppercase tracking-wide mb-1">URL Coverage</p>
                {audioLangs.length > 0 && (
                  <p className="text-ink-2">🎧 Audio: {audioLangs.map(l => <span key={l} className="inline-block bg-brand/20 text-brand rounded px-1.5 py-0.5 mr-1 capitalize">{l}</span>)}</p>
                )}
                {pdfLangs.length > 0 && (
                  <p className="text-ink-2">📄 PDF: {pdfLangs.map(l => <span key={l} className="inline-block bg-purple-500/20 text-purple-300 rounded px-1.5 py-0.5 mr-1 capitalize">{l}</span>)}</p>
                )}
              </div>
            )
          })()}

          {/* Toggles */}
          <div className="flex gap-6">
            {[['is_premium','Premium'], ['is_published','Published']].map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => set(k, !form[k])} className={`w-10 h-6 rounded-full transition-colors relative ${form[k] ? 'bg-brand' : 'bg-bg-4'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${form[k] ? 'left-5' : 'left-1'}`} />
                </div>
                <span className="text-ink-2 text-sm">{l}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 p-5 border-t border-bg-4">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={handleSubmit} disabled={uploading} className="btn-brand">
            {uploading ? 'Saving...' : isEdit ? 'Update Book' : 'Add Book'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Books Page ────────────────────────────────────────────────
export default function BooksPage() {
  const { showToast } = useAdminStore()
  const [books,   setBooks]   = useState([])
  const [count,   setCount]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [page,    setPage]    = useState(0)
  const [modal,   setModal]   = useState(null)   // null | 'add' | book object
  const [confirm, setConfirm] = useState(null)   // book to delete
  const debounce = useRef(null)

  const load = async () => {
    setLoading(true)
    const { data, count: c } = await getBooks(page, 20, search)
    setBooks(data || [])
    setCount(c || 0)
    setLoading(false)
  }

  useEffect(() => { load() }, [page])

  useEffect(() => {
    clearTimeout(debounce.current)
    debounce.current = setTimeout(() => { setPage(0); load() }, 400)
  }, [search])

  const handleDelete = async () => {
    await deleteBook(confirm.id)
    showToast('Book deleted')
    setConfirm(null)
    load()
  }

  const handleToggle = async (book) => {
    await togglePublish(book.id, book.is_published)
    showToast(book.is_published ? 'Unpublished' : 'Published')
    load()
  }

  const fmt = (s) => s >= 3600 ? `${Math.floor(s/3600)}h ${Math.floor((s%3600)/60)}m` : `${Math.floor(s/60)}m`

  return (
    <div className="flex flex-col h-full">
      <Header title={`Books (${count})`}>
        <button onClick={() => setModal('add')} className="btn-brand flex items-center gap-2">
          <Plus size={16} /> Add Book
        </button>
      </Header>

      {/* Search */}
      <div className="p-4 border-b border-bg-4">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <input className="input pl-9" placeholder="Search books..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading ? <Loader /> : books.length === 0 ? <Empty text="No books yet" /> : (
          <table className="w-full">
            <thead className="sticky top-0 bg-bg-2 border-b border-bg-4">
              <tr>
                <th className="th">Book</th>
                <th className="th">Genre</th>
                <th className="th">Audio</th>
                <th className="th">PDF</th>
                <th className="th">Duration</th>
                <th className="th">Plays</th>
                <th className="th">Rating</th>
                <th className="th">Status</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book.id} className="table-row">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      {book.cover_url
                        ? <img src={book.cover_url} alt="" className="w-9 h-12 object-cover rounded" />
                        : <div className="w-9 h-12 bg-bg-4 rounded" />
                      }
                      <div>
                        <p className="font-medium text-ink-1 leading-tight">{book.title}</p>
                        <p className="text-ink-3 text-xs">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td"><span className="badge bg-bg-3 text-ink-2">{book.genre}</span></td>
                  {/* Audio language badges */}
                  <td className="td">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(book.audio_urls || {}).filter(([,v]) => v).map(([lang]) => (
                        <span key={lang} className="badge bg-brand/15 text-brand capitalize text-[10px]">{lang}</span>
                      ))}
                      {!Object.values(book.audio_urls || {}).some(Boolean) && <span className="text-ink-3 text-xs">—</span>}
                    </div>
                  </td>
                  {/* PDF language badges */}
                  <td className="td">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(book.pdf_urls || {}).filter(([,v]) => v).map(([lang]) => (
                        <span key={lang} className="badge bg-purple-500/15 text-purple-300 capitalize text-[10px]">{lang}</span>
                      ))}
                      {!Object.values(book.pdf_urls || {}).some(Boolean) && <span className="text-ink-3 text-xs">—</span>}
                    </div>
                  </td>
                  <td className="td text-ink-2">{fmt(book.duration_seconds || 0)}</td>
                  <td className="td text-ink-2">{(book.play_count||0).toLocaleString()}</td>
                  <td className="td text-ink-2">⭐ {book.average_rating || '—'}</td>
                  <td className="td">
                    <span className={`badge ${book.is_published ? 'bg-success/10 text-success' : 'bg-ink-3/10 text-ink-3'}`}>
                      {book.is_published ? 'Live' : 'Draft'}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setModal(book)} className="p-1.5 text-ink-3 hover:text-ink-1 rounded"><Edit2 size={14} /></button>
                      <button onClick={() => handleToggle(book)} className="p-1.5 text-ink-3 hover:text-ink-1 rounded">
                        {book.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button onClick={() => setConfirm(book)} className="p-1.5 text-ink-3 hover:text-danger rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-bg-4">
        <p className="text-ink-3 text-xs">{count} books total</p>
        <div className="flex gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p-1)} className="btn-ghost text-xs py-1 px-3">Prev</button>
          <button disabled={(page+1)*20 >= count} onClick={() => setPage(p => p+1)} className="btn-ghost text-xs py-1 px-3">Next</button>
        </div>
      </div>

      {/* Modals */}
      {modal && <BookModal book={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); load() }} />}
      {confirm && <Confirm message={`Delete "${confirm.title}"? This cannot be undone.`} onConfirm={handleDelete} onCancel={() => setConfirm(null)} />}
    </div>
  )
}
