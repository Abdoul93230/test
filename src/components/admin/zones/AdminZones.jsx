import React, { useState } from 'react'
import { Plus, Upload, Download, Eye, Edit, Trash2, Search, Filter } from 'lucide-react'
import { useZones, useZoneStats, useDeleteZone } from '../../../hooks/useZones'
import { useAuth } from '../../../contexts/AuthContext'
import { formatCurrency, getZoneTypeLabel, getZoneIcon } from '../../../lib/utils'
import PageHeader from '../../shared/PageHeader'
import ActionBar from '../../shared/ActionBar'
import { Button } from '../../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card'
import { Badge } from '../../ui/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/Dialog'
import ImportZones from './ImportZones'
import ZoneForm from './ZoneForm'
import ZoneTreeView from './ZoneTreeView'
import ZoneStats from './ZoneStats'
import { useToast } from '../../ui/Toast'

const AdminZones = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  
  // États locaux
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    type: '',
    parent: '',
    isActive: true
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(20)
  const [viewMode, setViewMode] = useState('table') // 'table' ou 'tree'
  const [showImport, setShowImport] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingZone, setEditingZone] = useState(null)

  // Queries
  const { data: zonesData, isLoading, error } = useZones({
    page: currentPage,
    limit: pageSize,
    search: searchTerm,
    ...filters
  })

  const { data: stats } = useZoneStats()
  const deleteZoneMutation = useDeleteZone()

  // Handlers
  const handleSearch = (value) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const handleEdit = (zone) => {
    setEditingZone(zone)
    setShowForm(true)
  }

  const handleDelete = async (zone) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${zone.name}" ?`)) {
      return
    }

    try {
      await deleteZoneMutation.mutateAsync(zone._id)
      toast({
        title: 'Succès',
        description: 'Zone supprimée avec succès',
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

  const handleFormClose = () => {
    setShowForm(false)
    setEditingZone(null)
  }

  // Actions de la barre d'en-tête
  const headerActions = [
    {
      label: 'Importer CSV',
      icon: <Upload className="h-4 w-4" />,
      onClick: () => setShowImport(true),
      variant: 'outline'
    },
    {
      label: 'Nouvelle Zone',
      icon: <Plus className="h-4 w-4" />,
      onClick: () => setShowForm(true),
      variant: 'default'
    }
  ]

  // Actions de la barre d'actions
  const actionBarActions = [
    {
      label: viewMode === 'table' ? 'Vue Arbre' : 'Vue Table',
      onClick: () => setViewMode(viewMode === 'table' ? 'tree' : 'table'),
      variant: 'outline'
    }
  ]

  // Filtres de la barre d'actions
  const actionBarFilters = [
    <select
      key="type-filter"
      value={filters.type}
      onChange={(e) => handleFilterChange('type', e.target.value)}
      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
    >
      <option value="">Tous les types</option>
      <option value="country">Pays</option>
      <option value="region">Région</option>
      <option value="city">Ville</option>
      <option value="district">Quartier</option>
    </select>,
    <select
      key="status-filter"
      value={filters.isActive}
      onChange={(e) => handleFilterChange('isActive', e.target.value === 'true')}
      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
    >
      <option value={true}>Actives</option>
      <option value={false}>Inactives</option>
      <option value="">Toutes</option>
    </select>
  ]

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center text-red-600">
          Erreur lors du chargement des zones : {error.message}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header de page */}
      <PageHeader
        title="Gestion des Zones"
        description="Gérez les zones géographiques et leur hiérarchie pour l'expédition"
        breadcrumbs={[
          { label: 'Administration' },
          { label: 'Zones géographiques' }
        ]}
        actions={headerActions}
      />

      {/* Statistiques */}
      {stats && <ZoneStats stats={stats} />}

      {/* Barre d'actions */}
      <ActionBar
        searchPlaceholder="Rechercher une zone..."
        searchValue={searchTerm}
        onSearchChange={handleSearch}
        filters={actionBarFilters}
        actions={actionBarActions}
      />

      {/* Contenu principal */}
      <div className="p-6">
        {viewMode === 'table' ? (
          <ZoneTable
            zones={zonesData?.zones || []}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : (
          <ZoneTreeView
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Pagination */}
        {zonesData?.pagination && (
          <Pagination
            pagination={zonesData.pagination}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* Modals */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Importer des zones</DialogTitle>
          </DialogHeader>
          <ImportZones onClose={() => setShowImport(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showForm} onOpenChange={handleFormClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingZone ? 'Modifier la zone' : 'Créer une zone'}
            </DialogTitle>
          </DialogHeader>
          <ZoneForm
            zone={editingZone}
            onClose={handleFormClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Composant Table des zones
const ZoneTable = ({ zones, isLoading, onEdit, onDelete }) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Zone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {zones.map((zone) => (
                <tr key={zone._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-lg mr-3">{getZoneIcon(zone.type)}</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {zone.name}
                        </div>
                        {zone.fullPath && (
                          <div className="text-sm text-gray-500">
                            {zone.fullPath}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant="outline">
                      {getZoneTypeLabel(zone.type)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <code className="bg-gray-100 px-2 py-1 rounded">
                      {zone.code}
                    </code>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {zone.parent?.name || '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={zone.isActive ? 'success' : 'secondary'}>
                      {zone.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(zone)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(zone)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {zones.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">
              <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium">Aucune zone trouvée</h3>
              <p className="mt-1">Essayez de modifier vos filtres ou d'ajouter une nouvelle zone.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Composant Pagination
const Pagination = ({ pagination, onPageChange }) => {
  const { current, total, totalItems } = pagination

  const pages = []
  const startPage = Math.max(1, current - 2)
  const endPage = Math.min(total, current + 2)

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }

  return (
    <div className="flex items-center justify-between mt-6">
      <div className="text-sm text-gray-700">
        Affichage de {((current - 1) * 20) + 1} à {Math.min(current * 20, totalItems)} sur {totalItems} zones
      </div>
      <div className="flex space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(current - 1)}
          disabled={current <= 1}
        >
          Précédent
        </Button>
        {pages.map((page) => (
          <Button
            key={page}
            variant={page === current ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(current + 1)}
          disabled={current >= total}
        >
          Suivant
        </Button>
      </div>
    </div>
  )
}

export default AdminZones