import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './lib/AuthProvider'
import RootLayout from './sharedComponents/layouts/Root-Layout'
import Home from './pages/homePages/Home'
import Account from './pages/Account/Account'
import CreatedResume from './pages/CreatedResume/CreatedResume'
import GenerateResume from './pages/GenerateResume/GenerateResume'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<RootLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/account" element={<Account />} />
            <Route path="/CreatedResume" element={<CreatedResume />} />
            <Route path="/GenerateResume/:id" element={<GenerateResume />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
