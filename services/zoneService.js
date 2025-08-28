const Zone = require('../models/Zone');

class ZoneService {
  // Obtenir toutes les zones avec pagination et filtres
  async getZones(options = {}) {
    const {
      page = 1,
      limit = 20,
      type,
      parent,
      search,
      sortBy = 'name',
      sortOrder = 1,
      includeInactive = false
    } = options;

    const skip = (page - 1) * limit;
    const query = {};

    // Filtres
    if (!includeInactive) {
      query.isActive = true;
    }
    if (type) {
      query.type = type;
    }
    if (parent !== undefined) {
      query.parent = parent === 'null' ? null : parent;
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { fullPath: new RegExp(search, 'i') },
        { code: new RegExp(search, 'i') }
      ];
    }

    // Exécuter la requête avec pagination
    const [zones, total] = await Promise.all([
      Zone.find(query)
        .populate('parent', 'name code type')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      Zone.countDocuments(query)
    ]);

    return {
      zones,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        limit,
        totalItems: total
      }
    };
  }

  // Obtenir une zone par ID
  async getZoneById(id) {
    const zone = await Zone.findById(id)
      .populate('parent', 'name code type fullPath')
      .populate('ancestors', 'name code type');

    if (!zone) {
      throw new Error('Zone introuvable');
    }

    return zone;
  }

  // Obtenir les enfants d'une zone
  async getZoneChildren(parentId, includeInactive = false) {
    const query = { parent: parentId };
    if (!includeInactive) {
      query.isActive = true;
    }

    return Zone.find(query)
      .sort('name')
      .populate('parent', 'name code type');
  }

  // Créer une nouvelle zone
  async createZone(zoneData) {
    // Valider le niveau en fonction du parent
    if (zoneData.parent) {
      const parentZone = await Zone.findById(zoneData.parent);
      if (!parentZone) {
        throw new Error('Zone parent introuvable');
      }
      if (parentZone.level >= 3) {
        throw new Error('Impossible de créer une zone enfant à ce niveau');
      }
      zoneData.level = parentZone.level + 1;
    } else {
      zoneData.level = 0;
    }

    // Valider la cohérence type/niveau
    const typeToLevel = {
      country: 0,
      region: 1,
      city: 2,
      district: 3
    };

    if (typeToLevel[zoneData.type] !== zoneData.level) {
      throw new Error(`Le type "${zoneData.type}" ne correspond pas au niveau ${zoneData.level}`);
    }

    const zone = new Zone(zoneData);
    await zone.save();
    
    return this.getZoneById(zone._id);
  }

  // Mettre à jour une zone
  async updateZone(id, updateData) {
    // Ne pas permettre de modifier parent et level directement
    delete updateData.parent;
    delete updateData.level;
    delete updateData.ancestors;
    delete updateData.fullPath;

    const zone = await Zone.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!zone) {
      throw new Error('Zone introuvable');
    }

    return this.getZoneById(id);
  }

  // Supprimer une zone (soft delete)
  async deleteZone(id) {
    // Vérifier qu'il n'y a pas d'enfants actifs
    const childrenCount = await Zone.countDocuments({ parent: id, isActive: true });
    if (childrenCount > 0) {
      throw new Error('Impossible de supprimer une zone qui a des sous-zones actives');
    }

    const zone = await Zone.findByIdAndUpdate(
      id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );

    if (!zone) {
      throw new Error('Zone introuvable');
    }

    return { message: 'Zone supprimée avec succès', zone };
  }

  // Obtenir l'arbre hiérarchique complet
  async getHierarchy(parentId = null, maxLevel = 3) {
    return Zone.getHierarchy(parentId, 0);
  }

  // Recherche avec auto-complétion
  async searchZones(query, limit = 20) {
    return Zone.search(query, limit);
  }

  // Obtenir les statistiques
  async getStats() {
    const [
      totalZones,
      activeZones,
      inactiveZones,
      statsByType,
      statsByLevel
    ] = await Promise.all([
      Zone.countDocuments(),
      Zone.countDocuments({ isActive: true }),
      Zone.countDocuments({ isActive: false }),
      Zone.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Zone.aggregate([
        { $group: { _id: '$level', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    return {
      total: totalZones,
      active: activeZones,
      inactive: inactiveZones,
      byType: statsByType,
      byLevel: statsByLevel
    };
  }

  // Vérifier la validité d'une hiérarchie
  async validateHierarchy(zoneId) {
    const zone = await Zone.findById(zoneId).populate('parent');
    if (!zone) return false;

    // Vérifier que le niveau correspond au type
    const typeToLevel = {
      country: 0,
      region: 1,
      city: 2,
      district: 3
    };

    return typeToLevel[zone.type] === zone.level;
  }
}

module.exports = new ZoneService();