const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const shippingService = require('../services/shippingService');
const zoneService = require('../services/zoneService');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Middleware de validation des erreurs
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Erreurs de validation',
      errors: errors.array()
    });
  }
  next();
};

// POST /api/shipping/calculate - Calculer les frais d'expédition
router.post('/calculate', [
  body('sellerId').notEmpty().isString(),
  body('customerZoneId').notEmpty().isMongoId(),
  body('weight').isFloat({ min: 0.1 }),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const { sellerId, customerZoneId, weight } = req.body;
    
    const result = await shippingService.calculateShippingCost(
      sellerId,
      customerZoneId,
      weight
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/shipping/calculate-multi-vendor - Calculer pour plusieurs vendeurs
router.post('/calculate-multi-vendor', [
  body('items').isArray({ min: 1 }),
  body('items.*.sellerId').notEmpty().isString(),
  body('items.*.sellerName').optional().isString(),
  body('items.*.weight').isFloat({ min: 0.1 }),
  body('items.*.items').optional().isInt({ min: 1 }),
  body('customerZoneId').notEmpty().isMongoId(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const { items, customerZoneId } = req.body;
    
    const result = await shippingService.calculateMultiVendorShipping(
      items,
      customerZoneId
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/shipping/zones - Obtenir les zones (pour sélecteur client)
router.get('/zones', [optionalAuth], [
  query('parent').optional().isMongoId(),
  query('type').optional().isIn(['country', 'region', 'city', 'district']),
  query('search').optional().isString().trim(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const options = {
      ...req.query,
      includeInactive: false // Toujours false pour les clients
    };
    
    const result = await zoneService.getZones(options);
    
    res.json({
      success: true,
      data: result.zones
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/shipping/zones/search - Recherche de zones
router.get('/zones/search', [
  query('q').notEmpty().isString().trim().isLength({ min: 2 }),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const { q, limit = 20 } = req.query;
    const results = await zoneService.searchZones(q, limit);
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/shipping/zones/hierarchy - Arbre hiérarchique pour sélecteur
router.get('/zones/hierarchy', [
  query('parent').optional().isMongoId(),
  query('maxLevel').optional().isInt({ min: 0, max: 3 }).toInt(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const { parent = null, maxLevel = 3 } = req.query;
    const hierarchy = await zoneService.getHierarchy(parent, maxLevel);
    
    res.json({
      success: true,
      data: hierarchy
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/shipping/zones/:id/children - Zones enfants (pour sélecteurs en cascade)
router.get('/zones/:id/children', [
  param('id').isMongoId(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const children = await zoneService.getZoneChildren(req.params.id, false);
    
    res.json({
      success: true,
      data: children
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/shipping/zones/:id - Détail d'une zone
router.get('/zones/:id', [
  param('id').isMongoId(),
  handleValidationErrors
], async (req, res, next) => {
  try {
    const zone = await zoneService.getZoneById(req.params.id);
    
    res.json({
      success: true,
      data: zone
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;