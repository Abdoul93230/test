import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { useToast } from '../components/ui/Toast'

const LoginPage = () => {
  const { login, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  // Si déjà connecté, rediriger selon le rôle
  if (isAuthenticated) {
    return <Navigate to="/admin/zones" replace />
  }

  // Fonction de connexion simulée
  const handleLogin = async (role) => {
    setIsLoading(true)
    
    // Simuler un appel API
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Données utilisateur simulées
    const users = {
      admin: {
        id: 'admin123',
        name: 'Administrateur',
        email: 'admin@marketplace.com',
        role: 'admin'
      },
      seller: {
        id: 'seller123',
        name: 'Vendeur Test',
        email: 'seller@marketplace.com',
        role: 'seller'
      }
    }
    
    // Token simulé
    const token = `fake-jwt-token-${role}-${Date.now()}`
    
    login(users[role], token)
    
    toast({
      title: 'Connexion réussie',
      description: `Bienvenue ${users[role].name} !`,
      variant: 'success'
    })
    
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Système de Gestion des Zones
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Connectez-vous pour accéder à votre interface
          </p>
        </div>

        {/* Cartes de connexion */}
        <div className="space-y-4">
          {/* Admin */}
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">🔧</span>
                </div>
                Administrateur
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Gérez les zones géographiques et la hiérarchie
              </p>
              <ul className="text-sm text-gray-500 mb-6 space-y-1">
                <li>• Création/modification des zones</li>
                <li>• Import CSV/Excel</li>
                <li>• Gestion de la hiérarchie</li>
                <li>• Statistiques complètes</li>
              </ul>
              <Button
                onClick={() => handleLogin('admin')}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? 'Connexion...' : 'Se connecter comme Admin'}
              </Button>
            </CardContent>
          </Card>

          {/* Seller */}
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">🚚</span>
                </div>
                Vendeur
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Configurez vos politiques tarifaires d'expédition
              </p>
              <ul className="text-sm text-gray-500 mb-6 space-y-1">
                <li>• Configuration des tarifs par zone</li>
                <li>• Politique par défaut</li>
                <li>• Calculatrice de frais</li>
                <li>• Gestion des politiques actives</li>
              </ul>
              <Button
                onClick={() => handleLogin('seller')}
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {isLoading ? 'Connexion...' : 'Se connecter comme Vendeur'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Info technique */}
        <div className="text-center text-sm text-gray-500">
          <p>
            Cette démo utilise une authentification simulée.
            <br />
            En production, intégrez votre système d'auth existant.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage