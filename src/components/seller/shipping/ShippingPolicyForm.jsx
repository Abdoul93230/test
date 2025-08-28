import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Save, X, Calculator } from 'lucide-react'
import { useCreateShippingPolicy, useUpdateShippingPolicy } from '../../../hooks/useShippingPolicies'
import { formatCurrency } from '../../../lib/utils'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card'
import ZoneSelector from '../../shared/ZoneSelector'
import { useToast } from '../../ui/Toast'

const ShippingPolicyForm = ({ policy = null, onClose }) => {
  const { toast } = useToast()
  const isEditing = !!policy
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      fixedCost: policy?.fixedCost || 1000,
      costPerKg: policy?.costPerKg || 500,
      isDefault: policy?.isDefault || false,
      isActive: policy?.isActive !== false
    }
  })

  const [selectedZone, setSelectedZone] = useState(policy?.zoneId || null)
  const [testWeight, setTestWeight] = useState(2.5)
  
  const createPolicy = useCreateShippingPolicy()
  const updatePolicy = useUpdateShippingPolicy()

  // Watching form values for live calculation
  const watchedFixedCost = watch('fixedCost') || 0
  const watchedCostPerKg = watch('costPerKg') || 0
  const watchedIsDefault = watch('isDefault')

  // Calculer le coût total pour le test
  const calculateTestCost = () => {
    const fixedCost = Number(watchedFixedCost) || 0
    const costPerKg = Number(watchedCostPerKg) || 0
    const weight = Number(testWeight) || 0
    return fixedCost + (costPerKg * weight)
  }

  const onSubmit = async (data) => {
    // Validation
    if (!data.isDefault && !selectedZone) {
      toast({
        title: 'Zone requise',
        description: 'Veuillez sélectionner une zone ou cocher "Politique par défaut"',
        variant: 'destructive'
      })
      return
    }

    if (data.fixedCost < 0 || data.costPerKg < 0) {
      toast({
        title: 'Tarifs invalides',
        description: 'Les coûts ne peuvent pas être négatifs',
        variant: 'destructive'
      })
      return
    }

    try {
      const policyData = {
        ...data,
        zoneId: data.isDefault ? null : selectedZone._id,
        fixedCost: Number(data.fixedCost),
        costPerKg: Number(data.costPerKg)
      }

      if (isEditing) {
        await updatePolicy.mutateAsync({
          policyId: policy._id,
          data: policyData
        })
        toast({
          title: 'Succès',
          description: 'Politique modifiée avec succès',
          variant: 'success'
        })
      } else {
        await createPolicy.mutateAsync(policyData)
        toast({
          title: 'Succès',
          description: 'Politique créée avec succès',
          variant: 'success'
        })
      }
      
      onClose()
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const isLoading = createPolicy.isLoading || updatePolicy.isLoading

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Configuration de base */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Configuration Tarifaire</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Politique par défaut */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              {...register('isDefault')}
              className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <div>
              <label className="text-sm font-medium text-gray-700">
                Politique par défaut
              </label>
              <p className="text-sm text-gray-500 mt-1">
                Cette politique s'appliquera à toutes les zones non configurées spécifiquement
              </p>
            </div>
          </div>

          {/* Sélecteur de zone */}
          {!watchedIsDefault && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Zone cible *
              </label>
              <ZoneSelector
                selectedZone={selectedZone}
                onSelect={setSelectedZone}
                placeholder="Sélectionner une zone..."
              />
            </div>
          )}

          {/* Coût fixe */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Coût fixe (CFA) *
            </label>
            <Input
              type="number"
              min="0"
              step="50"
              {...register('fixedCost', { 
                required: 'Le coût fixe est requis',
                min: { value: 0, message: 'Le coût fixe ne peut pas être négatif' }
              })}
              placeholder="1000"
            />
            {errors.fixedCost && (
              <p className="text-sm text-red-600 mt-1">{errors.fixedCost.message}</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Montant fixe ajouté à chaque expédition, indépendamment du poids
            </p>
          </div>

          {/* Coût par kg */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Coût par kilogramme (CFA) *
            </label>
            <Input
              type="number"
              min="0"
              step="50"
              {...register('costPerKg', { 
                required: 'Le coût par kg est requis',
                min: { value: 0, message: 'Le coût par kg ne peut pas être négatif' }
              })}
              placeholder="500"
            />
            {errors.costPerKg && (
              <p className="text-sm text-red-600 mt-1">{errors.costPerKg.message}</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Montant multiplié par le poids total de la commande
            </p>
          </div>

          {/* Statut actif */}
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              {...register('isActive')}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label className="text-sm font-medium text-gray-700">
              Politique active
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Calculatrice de test */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center text-blue-800">
            <Calculator className="h-5 w-5 mr-2" />
            Test de Calcul
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-700 mb-2">
              Poids de test (kg)
            </label>
            <Input
              type="number"
              min="0.1"
              step="0.1"
              value={testWeight}
              onChange={(e) => setTestWeight(e.target.value)}
              className="max-w-xs"
              placeholder="2.5"
            />
          </div>

          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-800 mb-3">Calcul détaillé :</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Coût fixe :</span>
                <span className="font-medium">{formatCurrency(watchedFixedCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Poids ({testWeight} kg) :</span>
                <span className="font-medium">
                  {formatCurrency(watchedCostPerKg * testWeight)}
                </span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="font-medium text-gray-900">Total :</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatCurrency(calculateTestCost())}
                </span>
              </div>
            </div>
          </div>

          {selectedZone && !watchedIsDefault && (
            <div className="text-sm text-blue-700">
              <strong>Zone cible :</strong> {selectedZone.name}
              {selectedZone.fullPath && (
                <div className="text-blue-600">{selectedZone.fullPath}</div>
              )}
            </div>
          )}

          {watchedIsDefault && (
            <div className="text-sm text-blue-700">
              <strong>Politique par défaut</strong> - S'applique à toutes les zones non configurées
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
        >
          <X className="h-4 w-4 mr-2" />
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
        >
          <Save className="h-4 w-4 mr-2" />
          {isLoading 
            ? 'Enregistrement...' 
            : isEditing ? 'Modifier' : 'Créer'
          }
        </Button>
      </div>
    </form>
  )
}

export default ShippingPolicyForm