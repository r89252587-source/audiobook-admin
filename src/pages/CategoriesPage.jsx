import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, GripVertical, X } from 'lucide-react'
import { getCategories, createCategory, updateCategory, deleteCategory, uploadCategoryImage } from '../services/supabase'
import { Header, Loader, Empty, Confirm } from '../components/layout/Header'
import { useAdminStore } from '../store'

function CategoryModal({ cat, onClose, onSaved }) {
  const { showToast } = useAdminStore()
  const [name,     setName]     = useState(cat?.name || '')
  const [order,    setOrder]    = useState(cat?.sort_order || 0)
  const [active,   setActive]   = useState(cat?.is_active ?? true)
  const [imgFile,  setImgFile]  = useState(null)
  const [preview,  setPreview]  = useState(cat?.image_url || '')
  const [saving,   setSaving]   = useState(false)
  const isEdit = !!cat

  const handleImg = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setImgFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleSubmit = async () => {
    if (!name.trim()) return showToast('Name required', 'error')
    setSaving(true)
    try {
      let imageUrl = cat?.image_url || ''
      const tempId = cat?.id || crypto.randomUUID()
      if (imgFile) imageUrl = await uploadCategoryImage(imgFile, tempId)

      const payload = { name: name.trim(), sort_order: +order, is_active: active, image_url: imageUrl }
      if (isEdit) await updateCategory(cat.id, payload)
      else        await createCategory({ ...payload, id: tempId })

      showToast(isEdit ? 'Category updated!' : 'Category added!')
      onSaved()
    } catch(e) {
      showToast(e.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
      <div className="card w-full max-w-sm fade-in">
        <div className="flex items-center justify-between p-4 border-b border-bg-4">
          <h2 className="font-display font-bold text-ink-1">{isEdit ? 'Edit Category' : 'Add Category'}</h2>
          <button onClick={onClose}><X size={16} className="text-ink-3 hover:text-ink-1" /></button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="label">Name *</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Self Help" />
          </div>
          <div>
            <label className="label">Sort Order</label>
            <input className="input" type="number" value={order} onChange={e => setOrder(e.target.value)} />
          </div>
          <div>
            <label className="label">Image</label>
            <div className="flex items-center gap-3">
              {preview && <img src={preview} alt="" className="w-12 h-12 rounded-lg object-cover" />}
              <label className="btn-ghost cursor-pointer text-xs">
                Choose Image
                <input type="file" className="hidden" accept="image/*" onChange={handleImg} />
              </label>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <div onClick={() => setActive(a => !a)} className={`w-9 h-5 rounded-full relative transition-colors ${active ? 'bg-brand' : 'bg-bg-4'}`}>
              <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-all ${active ? 'left-4.5' : 'left-0.5'}`} />
            </div>
            <span className="text-ink-2 text-sm">Active</span>
          </label>
        </div>
        <div className="flex justify-end gap-2 p-4 border-t border-bg-4">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="btn-brand">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  )
}

export default function CategoriesPage() {
  const { showToast } = useAdminStore()
  const [cats,    setCats]    = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null)
  const [confirm, setConfirm] = useState(null)

  const load = async () => {
    setLoading(true)
    const { data } = await getCategories()
    setCats(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleDelete = async () => {
    await deleteCategory(confirm.id)
    showToast('Category deleted')
    setConfirm(null)
    load()
  }

  return (
    <div className="flex flex-col h-full">
      <Header title={`Categories (${cats.length})`}>
        <button onClick={() => setModal('add')} className="btn-brand flex items-center gap-2">
          <Plus size={16} /> Add Category
        </button>
      </Header>

      <div className="flex-1 overflow-auto p-6">
        {loading ? <Loader /> : cats.length === 0 ? <Empty text="No categories yet" /> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {cats.map(cat => (
              <div key={cat.id} className="card p-4 flex flex-col items-center gap-3 relative group fade-in">
                {/* Status dot */}
                <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${cat.is_active ? 'bg-success' : 'bg-ink-3'}`} />

                {/* Image */}
                {cat.image_url
                  ? <img src={cat.image_url} alt={cat.name} className="w-16 h-16 rounded-xl object-cover" />
                  : <div className="w-16 h-16 rounded-xl bg-bg-4 flex items-center justify-center text-2xl">📚</div>
                }

                {/* Name */}
                <p className="text-ink-1 text-sm font-medium text-center leading-tight">{cat.name}</p>
                <p className="text-ink-3 text-xs">Order: {cat.sort_order}</p>

                {/* Actions (show on hover) */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setModal(cat)} className="p-1.5 bg-bg-4 rounded text-ink-2 hover:text-ink-1">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => setConfirm(cat)} className="p-1.5 bg-bg-4 rounded text-ink-2 hover:text-danger">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && <CategoryModal cat={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); load() }} />}
      {confirm && <Confirm message={`Delete "${confirm.name}"?`} onConfirm={handleDelete} onCancel={() => setConfirm(null)} />}
    </div>
  )
}
