import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import { Toast } from './components/layout/Header'
import DashboardPage  from './pages/DashboardPage'
import BooksPage      from './pages/BooksPage'
import CategoriesPage from './pages/CategoriesPage'
import RequestsPage   from './pages/RequestsPage'
import UsersPage      from './pages/UsersPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-bg-1">
        <Sidebar />
        <main className="flex-1 overflow-hidden flex flex-col">
          <Routes>
            <Route path="/"           element={<DashboardPage />}  />
            <Route path="/books"      element={<BooksPage />}      />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/requests"   element={<RequestsPage />}   />
            <Route path="/users"      element={<UsersPage />}      />
          </Routes>
        </main>
        <Toast />
      </div>
    </BrowserRouter>
  )
}
