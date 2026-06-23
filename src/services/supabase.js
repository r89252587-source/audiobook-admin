import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY  = import.meta.env.VITE_SUPABASE_SERVICE_KEY  // service role key for admin

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// ── ANALYTICS ─────────────────────────────────────────────────
export const getAnalyticsSummary = () =>
  supabase.rpc('get_admin_analytics')

export const getListeningTrend = async (days = 30) => {
  const since = new Date(Date.now() - days * 86400000).toISOString()
  const { data } = await supabase
    .from('listening_events')
    .select('listened_at, session_minutes')
    .gte('listened_at', since)
  const grouped = {}
  data?.forEach(r => {
    const day = r.listened_at.split('T')[0]
    grouped[day] = (grouped[day] || 0) + (r.session_minutes || 0)
  })
  return Object.entries(grouped).map(([date, minutes]) => ({ date, minutes })).sort((a,b) => a.date.localeCompare(b.date))
}

export const getUserTrend = async (days = 30) => {
  const since = new Date(Date.now() - days * 86400000).toISOString()
  const { data } = await supabase.from('profiles').select('created_at').gte('created_at', since)
  const grouped = {}
  data?.forEach(r => {
    const day = r.created_at.split('T')[0]
    grouped[day] = (grouped[day] || 0) + 1
  })
  return Object.entries(grouped).map(([date, users]) => ({ date, users })).sort((a,b) => a.date.localeCompare(b.date))
}

// ── BOOKS ──────────────────────────────────────────────────────
export const getBooks = (page = 0, limit = 20, search = '') => {
  let q = supabase.from('audiobooks').select('*', { count: 'exact' })
  if (search) q = q.ilike('title', `%${search}%`)
  return q.order('created_at', { ascending: false }).range(page * limit, page * limit + limit - 1)
}

export const getBookById = (id) =>
  supabase.from('audiobooks').select('*').eq('id', id).single()

export const createBook = (data) =>
  supabase.from('audiobooks').insert(data).select().single()

export const updateBook = (id, data) =>
  supabase.from('audiobooks').update({ ...data, updated_at: new Date().toISOString() }).eq('id', id).select().single()

export const deleteBook = (id) =>
  supabase.from('audiobooks').delete().eq('id', id)

export const togglePublish = (id, current) =>
  supabase.from('audiobooks').update({ is_published: !current }).eq('id', id)

// ── STORAGE UPLOAD ─────────────────────────────────────────────
export const uploadFile = async (bucket, file, path) => {
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

export const deleteFile = (bucket, path) =>
  supabase.storage.from(bucket).remove([path])

// ── CATEGORIES ─────────────────────────────────────────────────
export const getCategories = () =>
  supabase.from('categories_selection').select('*').order('sort_order')

export const createCategory = (data) =>
  supabase.from('categories_selection').insert(data).select().single()

export const updateCategory = (id, data) =>
  supabase.from('categories_selection').update(data).eq('id', id).select().single()

export const deleteCategory = (id) =>
  supabase.from('categories_selection').delete().eq('id', id)

export const uploadCategoryImage = (file, id) =>
  uploadFile('book-covers', file, `categories/${id}-${file.name}`)

// ── BOOK REQUESTS ──────────────────────────────────────────────
export const getBookRequests = (status = null) => {
  let q = supabase.from('book_requests').select('*, profiles(name)').order('vote_count', { ascending: false })
  if (status) q = q.eq('status', status)
  return q
}

export const updateRequestStatus = (id, status, adminNote = '') =>
  supabase.from('book_requests').update({ status, admin_note: adminNote }).eq('id', id)

// ── USERS ──────────────────────────────────────────────────────
export const getUsers = (page = 0, limit = 20) =>
  supabase.from('profiles')
    .select('*, listening_events(count)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(page * limit, page * limit + limit - 1)
