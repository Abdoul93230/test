import React from 'react'
import { Edit, Trash2, Copy, ToggleLeft, ToggleRight, MapPin, Star } from 'lucide-react'
import { useDeleteShippingPolicy, useToggleShippingPolicy, useDuplicateShippingPolicy } from '../../../hooks/useShippingPolicies'
import { formatCurrency, getZoneIcon, buildZoneFullPath } from '../../../lib/utils'
import { Button } from '../../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card'
import { Badge } from '../../ui/Badge'
import { useToast } from '../../ui/Toast'

const ShippingPolicyCard = ({ policy, onEdit, isDefault = false }) => {
  const { toast } = useToast()
  
  const deletePolicy = useDeleteShippingPolicy()
  const togglePolicy = useToggleShippingPolicy()
  const duplicatePolicy = useDuplicateShippingPolicy()

  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette politique ?')) {
      return
    }

    try {
      await deletePolicy.mutateAsync(policy._id)
      toast({
        title: 'Succès',
        description: 'Politique supprimée avec succès',
        variant: 'success'
      })
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const handleToggle = async () => {
    try {
      await togglePolicy.mutateAsync({
        policyId: policy._id,
        isActive: !policy.isActive
      })
      toast({
        title: 'Succès',
        description: `Politique ${!policy.isActive ? 'activée' : 'désactivée'} avec succès`,
        variant: 'success'
      })
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const handleDuplicate = async () => {
    // Pour la duplication, on ouvre un sélecteur de zone
    // Pour cette démo, on va juste afficher un message
    toast({
      title: 'Info',
      description: 'Fonctionnalité de duplication à implémenter avec sélecteur de zone',
      variant: 'outline'
    })
  }

  // Calculer un exemple de coût
  const exampleWeight = 2.5
  const exampleCost = policy.fixedCost + (policy.costPerKg * exampleWeight)

  const zone = policy.zoneId

  return (
    <Card className={`relative ${!policy.isActive ? 'opacity-60' : ''} ${
      isDefault ? 'border-blue-200 bg-blue-50' : ''
    }`}>
      {/* Badge par défaut */}
      {isDefault && (
        <div className="absolute -top-2 -right-2 z-10">
          <Badge variant="default" className="bg-blue-600 text-white">
            <Star className="h-3 w-3 mr-1" />
            Par défaut
          </Badge>
        </div>
      )}

      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <span className="text-xl flex-shrink-0">
              {isDefault ? '🌍' : getZoneIcon(zone?.type)}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900 truncate">
                {isDefault ? 'Toutes les zones' : zone?.name}
              </h3>
              {!isDefault && zone && (
                <p className="text-sm text-gray-500 truncate">
                  {zone.fullPath || buildZoneFullPath(zone)}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Toggle actif/inactif */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggle}
              disabled={togglePolicy.isLoading}
              title={policy.isActive ? 'Désactiver' : 'Activer'}
            >
              {policy.isActive ? (
                <ToggleRight className="h-4 w-4 text-green-600" />
              ) : (
                <ToggleLeft className="h-4 w-4 text-gray-400" />
              )}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Tarifs */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-lg border">
            <p className="text-sm text-gray-600">Coût fixe</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(policy.fixedCost)}
            </p>
          </div>
          <div className="bg-white p-3 rounded-lg border">
            <p className="text-sm text-gray-600">Par kg</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(policy.costPerKg)}
            </p>
          </div>
        </div>

        {/* Exemple de calcul */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Exemple ({exampleWeight} kg) :</p>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Coût fixe :</span>
              <span>{formatCurrency(policy.fixedCost)}</span>
            </div>
            <div className="flex justify-between">
              <span>Poids ({exampleWeight} kg) :</span>
              <span>{formatCurrency(policy.costPerKg * exampleWeight)}</span>
            </div>
            <div className="flex justify-between font-medium border-t pt-1">
              <span>Total :</span>
              <span className="text-blue-600">{formatCurrency(exampleCost)}</span>
            </div>
          </div>
        </div>

        {/* Statut */}
        <div className="flex items-center justify-between">
          <Badge variant={policy.isActive ? 'success' : 'secondary'}>
            {policy.isActive ? 'Active' : 'Inactive'}
          </Badge>
          
          {!isDefault && zone && (
            <Badge variant="outline" className="text-xs">
              {zone.type === 'country' ? 'Pays' :
               zone.type === 'region' ? 'Région' :
               zone.type === 'city' ? 'Ville' : 'Quartier'}
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-2 pt-2 border-t">
          {!isDefault && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDuplicate}
              disabled={duplicatePolicy.isLoading}
              title="Dupliquer vers une autre zone"
            >
              <Copy className="h-4 w-4" />
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(policy)}
            title="Modifier"
          >
            <Edit className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deletePolicy.isLoading}
            className="text-red-600 hover:text-red-800"
            title="Supprimer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default ShippingPolicyCard