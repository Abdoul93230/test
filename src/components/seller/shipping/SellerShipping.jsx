import React, { useState } from 'react'
import { Plus, Settings, Calculator, TrendingUp, MapPin } from 'lucide-react'
import { useShippingPolicies, useShippingPolicyStats } from '../../../hooks/useShippingPolicies'
import { useAuth } from '../../../contexts/AuthContext'
import { formatCurrency } from '../../../lib/utils'
import PageHeader from '../../shared/PageHeader'
import { Button } from '../../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/Dialog'
import ShippingPolicyCard from './ShippingPolicyCard'
import ShippingPolicyForm from './ShippingPolicyForm'
import ShippingCalculator from './ShippingCalculator'
import { useToast } from '../../ui/Toast'

const SellerShipping = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  
  // États locaux
  const [showForm, setShowForm] = useState(false)
  const [editingPolicy, setEditingPolicy] = useState(null)
  const [showCalculator, setShowCalculator] = useState(false)

  // Queries
  const { data: policiesData, isLoading } = useShippingPolicies()
  const { data: stats } = useShippingPolicyStats()

  // Handlers
  const handleEditPolicy = (policy) => {
    setEditingPolicy(policy)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingPolicy(null)
  }

  // Actions de la barre d'en-tête
  const headerActions = [
    {
      label: 'Calculatrice',
      icon: <Calculator className="h-4 w-4" />,
      onClick: () => setShowCalculator(true),
      variant: 'outline'
    },
    {
      label: 'Nouvelle Politique',
      icon: <Plus className="h-4 w-4" />,
      onClick: () => setShowForm(true),
      variant: 'default'
    }
  ]

  const policies = policiesData?.zonePolicies || []
  const defaultPolicy = policies.find(p => p.isDefault)
  const otherPolicies = policies.filter(p => !p.isDefault)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header de page */}
      <PageHeader
        title="Configuration d'Expédition"
        description="Gérez vos politiques tarifaires et zones de livraison"
        breadcrumbs={[
          { label: 'Vendeur' },
          { label: 'Configuration d\'expédition' }
        ]}
        actions={headerActions}
      />

      {/* Statistiques */}
      {stats && (
        <div className="p-6 bg-white border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Settings className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Politiques</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stats.totalPolicies}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Actives</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stats.activePolicies}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <MapPin className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Zones couvertes</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {Object.values(stats.coverageByType || {}).reduce((sum, count) => sum + count, 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg ${
                    stats.hasDefaultPolicy ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <Settings className={`h-6 w-6 ${
                      stats.hasDefaultPolicy ? 'text-green-600' : 'text-red-600'
                    }`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Par défaut</p>
                    <p className={`text-lg font-semibold ${
                      stats.hasDefaultPolicy ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stats.hasDefaultPolicy ? 'Configurée' : 'Manquante'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <div className="p-6">
        <div className="space-y-6">
          {/* Message d'aide */}
          {policies.length === 0 && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-6">
                <div className="flex items-start">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MapPin className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-blue-900">
                      Commencez par configurer vos zones d'expédition
                    </h3>
                    <p className="text-blue-700 mt-1">
                      Définissez des tarifs spécifiques pour chaque zone ou créez une politique par défaut pour toutes les zones non configurées.
                    </p>
                    <Button
                      onClick={() => setShowForm(true)}
                      className="mt-4 bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Créer ma première politique
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Politique par défaut */}
          {defaultPolicy && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Politique par Défaut
              </h2>
              <ShippingPolicyCard
                policy={defaultPolicy}
                onEdit={handleEditPolicy}
                isDefault={true}
              />
            </div>
          )}

          {/* Politiques spécifiques */}
          {otherPolicies.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Politiques Spécifiques par Zone
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({otherPolicies.length} zone{otherPolicies.length > 1 ? 's' : ''})
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {otherPolicies.map((policy) => (
                  <ShippingPolicyCard
                    key={policy._id}
                    policy={policy}
                    onEdit={handleEditPolicy}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Message pour encourager plus de configurations */}
          {policies.length > 0 && !stats?.hasDefaultPolicy && (
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-6">
                <div className="flex items-start">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Settings className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-orange-900">
                      Recommandation : Créez une politique par défaut
                    </h3>
                    <p className="text-orange-700 mt-1">
                      Une politique par défaut sera appliquée à toutes les zones non configurées spécifiquement.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modals */}
      <Dialog open={showForm} onOpenChange={handleFormClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingPolicy ? 'Modifier la politique' : 'Créer une politique'}
            </DialogTitle>
          </DialogHeader>
          <ShippingPolicyForm
            policy={editingPolicy}
            onClose={handleFormClose}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showCalculator} onOpenChange={setShowCalculator}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Calculatrice de Frais d'Expédition</DialogTitle>
          </DialogHeader>
          <ShippingCalculator onClose={() => setShowCalculator(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SellerShipping