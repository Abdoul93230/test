import React, { useState } from 'react'
import { ChevronRight, ChevronDown, Edit, Trash2, Plus, MapPin } from 'lucide-react'
import { useZoneHierarchy } from '../../../hooks/useZones'
import { getZoneIcon, getZoneTypeLabel } from '../../../lib/utils'
import { Button } from '../../ui/Button'
import { Badge } from '../../ui/Badge'
import { Card, CardContent } from '../../ui/Card'

const ZoneTreeView = ({ onEdit, onDelete }) => {
  const { data: hierarchy, isLoading } = useZoneHierarchy()
  const [expandedNodes, setExpandedNodes] = useState(new Set())

  const toggleNode = (nodeId) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId)
    } else {
      newExpanded.add(nodeId)
    }
    setExpandedNodes(newExpanded)
  }

  const renderNode = (zone, level = 0) => {
    const hasChildren = zone.children && zone.children.length > 0
    const isExpanded = expandedNodes.has(zone._id)
    const indent = level * 24

    return (
      <div key={zone._id}>
        {/* Nœud principal */}
        <div
          className="flex items-center justify-between p-3 hover:bg-gray-50 border-b border-gray-100"
          style={{ paddingLeft: `${12 + indent}px` }}
        >
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            {/* Toggle pour les nœuds avec enfants */}
            <div className="w-4 flex justify-center">
              {hasChildren ? (
                <button
                  onClick={() => toggleNode(zone._id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
              ) : (
                <div className="w-4" />
              )}
            </div>

            {/* Icône du type */}
            <span className="text-lg flex-shrink-0">
              {getZoneIcon(zone.type)}
            </span>

            {/* Informations de la zone */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-900 truncate">
                  {zone.name}
                </span>
                <Badge variant="outline" className="text-xs">
                  {getZoneTypeLabel(zone.type)}
                </Badge>
                {!zone.isActive && (
                  <Badge variant="secondary" className="text-xs">
                    Inactive
                  </Badge>
                )}
              </div>
              <div className="text-sm text-gray-500 truncate">
                <code className="bg-gray-100 px-1 rounded text-xs">
                  {zone.code}
                </code>
                {hasChildren && (
                  <span className="ml-2">
                    {zone.children.length} sous-zone{zone.children.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(zone)}
              title="Modifier"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(zone)}
              title="Supprimer"
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Enfants */}
        {hasChildren && isExpanded && (
          <div>
            {zone.children.map(child => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="h-4 w-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!hierarchy || hierarchy.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <MapPin className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Aucune zone trouvée</h3>
          <p className="text-gray-500 mt-1">
            Commencez par créer votre première zone géographique.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="max-h-[800px] overflow-y-auto">
          {/* En-tête */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Hiérarchie des zones
              </h3>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedNodes(new Set(hierarchy.map(z => z._id)))}
                >
                  Tout développer
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedNodes(new Set())}
                >
                  Tout replier
                </Button>
              </div>
            </div>
          </div>

          {/* Arbre */}
          <div className="divide-y divide-gray-100">
            {hierarchy.map(zone => (
              <div key={zone._id} className="group">
                {renderNode(zone)}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ZoneTreeView