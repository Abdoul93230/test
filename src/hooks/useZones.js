import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminZonesApi, publicShippingApi } from '../services/api'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

// Hook pour obtenir les zones (admin)
export const useZones = (params = {}) => {
  const { isAdmin } = useAuth()
  
  return useQuery({
    queryKey: ['zones', params],
    queryFn: () => isAdmin ? adminZonesApi.getZones(params) : publicShippingApi.getZones(params),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook pour obtenir les statistiques des zones (admin uniquement)
export const useZoneStats = () => {
  const { isAdmin } = useAuth()
  
  return useQuery({
    queryKey: ['zone-stats'],
    queryFn: adminZonesApi.getStats,
    enabled: isAdmin,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Hook pour obtenir la hiérarchie des zones
export const useZoneHierarchy = (params = {}) => {
  const { isAdmin } = useAuth()
  
  return useQuery({
    queryKey: ['zone-hierarchy', params],
    queryFn: () => isAdmin ? adminZonesApi.getHierarchy(params) : publicShippingApi.getHierarchy(params),
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Hook pour rechercher des zones
export const useZoneSearch = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const { isAdmin } = useAuth()

  const searchZones = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const response = isAdmin 
        ? await adminZonesApi.searchZones(query)
        : await publicShippingApi.searchZones(query)
      
      setSearchResults(response.data || [])
    } catch (error) {
      console.error('Erreur lors de la recherche:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    searchZones,
    isSearching
  }
}

// Hook pour obtenir une zone par ID
export const useZone = (zoneId) => {
  const { isAdmin } = useAuth()
  
  return useQuery({
    queryKey: ['zone', zoneId],
    queryFn: () => isAdmin ? adminZonesApi.getZoneById(zoneId) : publicShippingApi.getZoneById(zoneId),
    enabled: !!zoneId,
  })
}

// Hook pour obtenir les enfants d'une zone
export const useZoneChildren = (parentId, includeInactive = false) => {
  const { isAdmin } = useAuth()
  
  return useQuery({
    queryKey: ['zone-children', parentId, includeInactive],
    queryFn: () => isAdmin 
      ? adminZonesApi.getZoneChildren(parentId, includeInactive)
      : publicShippingApi.getZoneChildren(parentId),
    enabled: !!parentId,
  })
}

// Mutations pour les opérations CRUD (admin uniquement)
export const useCreateZone = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: adminZonesApi.createZone,
    onSuccess: () => {
      queryClient.invalidateQueries(['zones'])
      queryClient.invalidateQueries(['zone-hierarchy'])
      queryClient.invalidateQueries(['zone-stats'])
    }
  })
}

export const useUpdateZone = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }) => adminZonesApi.updateZone(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['zones'])
      queryClient.invalidateQueries(['zone-hierarchy'])
      queryClient.invalidateQueries(['zone'])
    }
  })
}

export const useDeleteZone = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: adminZonesApi.deleteZone,
    onSuccess: () => {
      queryClient.invalidateQueries(['zones'])
      queryClient.invalidateQueries(['zone-hierarchy'])
      queryClient.invalidateQueries(['zone-stats'])
    }
  })
}

// Hook pour l'import de zones
export const useImportZones = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: adminZonesApi.importZones,
    onSuccess: () => {
      queryClient.invalidateQueries(['zones'])
      queryClient.invalidateQueries(['zone-hierarchy'])
      queryClient.invalidateQueries(['zone-stats'])
    }
  })
}

export const useValidateImport = () => {
  return useMutation({
    mutationFn: adminZonesApi.validateImport
  })
}