import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider, ToastViewport } from './components/ui/Toast'

// Import des pages principales
import AdminZones from './components/admin/zones/AdminZones'
import SellerShipping from './components/seller/shipping/SellerShipping'
import LoginPage from './pages/LoginPage'

// Créer le client React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <Routes>
                {/* Route de connexion */}
                <Route path="/login" element={<LoginPage />} />
                
                {/* Routes admin */}
                <Route path="/admin/zones" element={<AdminZones />} />
                
                {/* Routes seller */}
                <Route path="/seller/shipping" element={<SellerShipping />} />
                
                {/* Route par défaut */}
                <Route path="/" element={<Navigate to="/login" replace />} />
              </Routes>
            </div>
          </Router>
          <ToastViewport />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App