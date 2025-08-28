import React, { useState } from 'react'
import { Calculator, ArrowRight } from 'lucide-react'
import { useCalculateShipping } from '../../../hooks/useShippingPolicies'
import { formatCurrency, formatWeight, buildZoneFullPath } from '../../../lib/utils'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card'
import ZoneSelector from '../../shared/ZoneSelector'
import { useToast } from '../../ui/Toast'

const ShippingCalculator = ({ onClose }) => {
  const { toast } = useToast()
  const [selectedZone, setSelectedZone] = useState(null)
  const [weight, setWeight] = useState('2.5')
  const [result, setResult] = useState(null)
  
  const calculateShipping = useCalculateShipping()

  const handleCalculate = async () => {
    if (!selectedZone) {
      toast({
        title: 'Zone requise',
        description: 'Veuillez sélectionner une zone de destination',
        variant: 'destructive'
      })
      return
    }

    if (!weight || weight <= 0) {
      toast({
        title: 'Poids requis',
        description: 'Veuillez saisir un poids valide',
        variant: 'destructive'
      })
      return
    }

    try {
      const response = await calculateShipping.mutateAsync({
        customerZoneId: selectedZone._id,
        weight: parseFloat(weight)
      })
      
      setResult(response.data)
    } catch (error) {
      toast({
        title: 'Erreur de calcul',
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const handleReset = () => {
    setSelectedZone(null)
    setWeight('2.5')
    setResult(null)
  }

  return (
    <div className="space-y-6">
      {/* Formulaire de calcul */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Calcul des Frais d'Expédition
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Zone de destination */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Zone de destination *
            </label>
            <ZoneSelector
              selectedZone={selectedZone}
              onSelect={setSelectedZone}
              placeholder="Sélectionner une zone de destination..."
            />
          </div>

          {/* Poids */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Poids de la commande (kg) *
            </label>
            <Input
              type="number"
              min="0.1"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="2.5"
            />
            <p className="text-sm text-gray-500 mt-1">
              Poids total de tous les produits de la commande
            </p>
          </div>

          {/* Bouton de calcul */}
          <Button
            onClick={handleCalculate}
            disabled={!selectedZone || !weight || calculateShipping.isLoading}
            className="w-full"
          >
            {calculateShipping.isLoading ? (
              'Calcul en cours...'
            ) : (
              <>
                Calculer les frais
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Résultat du calcul */}
      {result && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">Résultat du Calcul</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Détails de la commande */}
            <div className="bg-white p-4 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-800 mb-3">Détails de la commande :</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Destination :</span>
                  <span className="font-medium text-gray-900">
                    {buildZoneFullPath(selectedZone)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Poids total :</span>
                  <span className="font-medium text-gray-900">
                    {formatWeight(result.weight)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Politique appliquée :</span>
                  <span className="font-medium text-gray-900">
                    {result.appliedPolicy.zone}
                  </span>
                </div>
              </div>
            </div>

            {/* Calcul détaillé */}
            <div className="bg-white p-4 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-800 mb-3">Calcul détaillé :</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Coût fixe :</span>
                  <span className="font-medium">{formatCurrency(result.fixedCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Coût au poids ({formatWeight(result.weight)} × {formatCurrency(result.costPerKg)}/kg) :
                  </span>
                  <span className="font-medium">{formatCurrency(result.weightCost)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="text-lg font-bold text-green-800">Total à payer :</span>
                  <span className="text-xl font-bold text-green-600">
                    {formatCurrency(result.totalCost)}
                  </span>
                </div>
              </div>
            </div>

            {/* Type de politique appliquée */}
            <div className="text-sm text-green-700 bg-green-100 p-3 rounded-lg">
              <strong>Information :</strong> Cette commande utilise la 
              {result.appliedPolicy.type === 'default' ? ' politique par défaut' : ' politique spécifique'} 
              pour "{result.appliedPolicy.zone}".
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-between">
        {result && (
          <Button
            variant="outline"
            onClick={handleReset}
          >
            Nouveau calcul
          </Button>
        )}
        <Button
          onClick={onClose}
          className={result ? '' : 'w-full'}
        >
          Fermer
        </Button>
      </div>
    </div>
  )
}

export default ShippingCalculator