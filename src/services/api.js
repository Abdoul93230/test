import axios from 'axios'

// Configuration de base d'Axios
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Intercepteur pour gérer les réponses et erreurs
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    // Gestion globale des erreurs
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('authToken')
      window.location.href = '/login'
      return
    }

    // Retourner l'erreur formatée
    const errorMessage = error.response?.data?.message || error.message || 'Une erreur est survenue'
    
    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      errors: error.response?.data?.errors
    })
  }
)

// Services API pour les zones (Admin)
export const adminZonesApi = {
  // Obtenir toutes les zones avec pagination et filtres
  getZones: (params = {}) => {
    return api.get('/admin/zones', { params })
  },

  // Obtenir statistiques des zones
  getStats: () => {
    return api.get('/admin/zones/stats')
  },

  // Obtenir hiérarchie des zones
  getHierarchy: (params = {}) => {
    return api.get('/admin/zones/hierarchy', { params })
  },

  // Rechercher des zones
  searchZones: (query, limit = 20) => {
    return api.get('/admin/zones/search', { params: { q: query, limit } })
  },

  // Obtenir une zone par ID
  getZoneById: (id) => {
    return api.get(`/admin/zones/${id}`)
  },

  // Obtenir les enfants d'une zone
  getZoneChildren: (id, includeInactive = false) => {
    return api.get(`/admin/zones/${id}/children`, { params: { includeInactive } })
  },

  // Créer une zone
  createZone: (data) => {
    return api.post('/admin/zones', data)
  },

  // Mettre à jour une zone
  updateZone: (id, data) => {
    return api.put(`/admin/zones/${id}`, data)
  },

  // Supprimer une zone
  deleteZone: (id) => {
    return api.delete(`/admin/zones/${id}`)
  },

  // Importer zones depuis CSV/Excel
  importZones: (formData) => {
    return api.post('/admin/zones/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // Valider un fichier avant import
  validateImport: (formData) => {
    return api.post('/admin/zones/validate-import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}

// Services API pour les politiques d'expédition (Seller)
export const sellerShippingApi = {
  // Obtenir les politiques du vendeur
  getPolicies: (params = {}) => {
    return api.get('/seller/shipping-policies', { params })
  },

  // Obtenir statistiques des politiques
  getStats: () => {
    return api.get('/seller/shipping-policies/stats')
  },

  // Créer/modifier politique
  setPolicy: (data) => {
    return api.post('/seller/shipping-policies', data)
  },

  // Modifier une politique
  updatePolicy: (policyId, data) => {
    return api.put(`/seller/shipping-policies/${policyId}`, data)
  },

  // Supprimer une politique
  deletePolicy: (policyId) => {
    return api.delete(`/seller/shipping-policies/${policyId}`)
  },

  // Activer/désactiver politique
  togglePolicy: (policyId, isActive) => {
    return api.patch(`/seller/shipping-policies/${policyId}/toggle`, { isActive })
  },

  // Dupliquer une politique
  duplicatePolicy: (policyId, targetZoneId) => {
    return api.post(`/seller/shipping-policies/${policyId}/duplicate`, { targetZoneId })
  },

  // Obtenir zones disponibles pour configuration
  getAvailableZones: (params = {}) => {
    return api.get('/seller/zones/available', { params })
  },

  // Calculer frais d'expédition (test)
  calculateShipping: (data) => {
    return api.post('/seller/shipping/calculate', data)
  }
}

// Services API publics pour l'expédition (Client)
export const publicShippingApi = {
  // Calculer frais d'expédition
  calculateShipping: (data) => {
    return api.post('/shipping/calculate', data)
  },

  // Calculer pour plusieurs vendeurs
  calculateMultiVendor: (data) => {
    return api.post('/shipping/calculate-multi-vendor', data)
  },

  // Obtenir zones pour sélection client
  getZones: (params = {}) => {
    return api.get('/shipping/zones', { params })
  },

  // Rechercher zones
  searchZones: (query, limit = 20) => {
    return api.get('/shipping/zones/search', { params: { q: query, limit } })
  },

  // Obtenir hiérarchie des zones
  getHierarchy: (params = {}) => {
    return api.get('/shipping/zones/hierarchy', { params })
  },

  // Obtenir enfants d'une zone
  getZoneChildren: (id) => {
    return api.get(`/shipping/zones/${id}/children`)
  },

  // Obtenir détail d'une zone
  getZoneById: (id) => {
    return api.get(`/shipping/zones/${id}`)
  }
}

export default api