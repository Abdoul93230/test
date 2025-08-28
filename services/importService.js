const Zone = require('../models/Zone');
const xlsx = require('xlsx');
const csv = require('csv-parser');
const fs = require('fs');

class ImportService {
  constructor() {
    this.typeMapping = {
      0: 'country',
      1: 'region', 
      2: 'city',
      3: 'district'
    };
  }

  // Parser un fichier CSV ou Excel
  async parseFile(filePath, fileType) {
    try {
      let data = [];
      
      if (fileType === 'csv') {
        data = await this.parseCSV(filePath);
      } else if (fileType === 'xlsx' || fileType === 'xls') {
        data = this.parseExcel(filePath);
      } else {
        throw new Error('Format de fichier non supporté. Utilisez CSV ou Excel.');
      }

      return this.validateImportData(data);
    } catch (error) {
      throw new Error(`Erreur lors du parsing du fichier: ${error.message}`);
    }
  }

  // Parser fichier CSV
  parseCSV(filePath) {
    return new Promise((resolve, reject) => {
      const results = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (row) => {
          // Convertir les clés en format standard
          const standardRow = this.standardizeRow(row);
          if (this.isValidRow(standardRow)) {
            results.push(standardRow);
          }
        })
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  // Parser fichier Excel
  parseExcel(filePath) {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length < 2) {
      throw new Error('Le fichier doit contenir au moins une ligne d\'en-tête et une ligne de données');
    }

    const headers = jsonData[0];
    const results = [];

    for (let i = 1; i < jsonData.length; i++) {
      const row = {};
      headers.forEach((header, index) => {
        row[header] = jsonData[i][index] || '';
      });
      
      const standardRow = this.standardizeRow(row);
      if (this.isValidRow(standardRow)) {
        results.push(standardRow);
      }
    }

    return results;
  }

  // Standardiser les noms de colonnes
  standardizeRow(row) {
    const standardized = {};
    const keys = Object.keys(row);
    
    // Mapping des colonnes possibles
    const columnMapping = {
      'pays': 'country',
      'country': 'country',
      'région': 'region',
      'region': 'region',
      'état': 'region',
      'state': 'region',
      'ville': 'city',
      'city': 'city',
      'quartier': 'district',
      'district': 'district',
      'commune': 'district',
      'arrondissement': 'district'
    };

    keys.forEach(key => {
      const normalizedKey = key.toLowerCase().trim();
      const mappedKey = columnMapping[normalizedKey] || normalizedKey;
      standardized[mappedKey] = (row[key] || '').toString().trim();
    });

    return standardized;
  }

  // Vérifier si une ligne est valide
  isValidRow(row) {
    return row.country && row.country.length > 0;
  }

  // Valider les données d'import
  validateImportData(data) {
    const validatedData = [];
    const errors = [];

    data.forEach((row, index) => {
      const lineNumber = index + 2; // +2 car ligne 1 = headers, index 0 = ligne 2
      
      try {
        if (!row.country) {
          errors.push(`Ligne ${lineNumber}: Le pays est requis`);
          return;
        }

        // Construire la hiérarchie
        const hierarchy = [row.country];
        if (row.region) hierarchy.push(row.region);
        if (row.city) hierarchy.push(row.city);
        if (row.district) hierarchy.push(row.district);

        validatedData.push({
          hierarchy,
          originalRow: row,
          lineNumber
        });
      } catch (error) {
        errors.push(`Ligne ${lineNumber}: ${error.message}`);
      }
    });

    return { validatedData, errors };
  }

  // Importer les zones avec logique intelligente
  async importZones(validatedData) {
    const result = {
      total: validatedData.length,
      created: 0,
      duplicates: 0,
      errors: 0,
      details: {
        created: [],
        duplicates: [],
        errors: []
      }
    };

    for (const item of validatedData) {
      try {
        await this.processHierarchy(item.hierarchy, result);
      } catch (error) {
        result.errors++;
        result.details.errors.push({
          line: item.lineNumber,
          error: error.message,
          data: item.originalRow
        });
      }
    }

    return result;
  }

  // Traiter une hiérarchie de zones
  async processHierarchy(hierarchy, result) {
    let parentId = null;
    let fullPath = '';

    for (let level = 0; level < hierarchy.length; level++) {
      const zoneName = hierarchy[level];
      if (!zoneName) continue;

      const zoneType = this.typeMapping[level];
      fullPath = level === 0 ? zoneName : `${fullPath} > ${zoneName}`;

      // Vérifier si la zone existe déjà
      const existingZone = await Zone.findOne({
        name: zoneName,
        type: zoneType,
        parent: parentId,
        level: level
      });

      if (existingZone) {
        // Zone existe déjà
        if (level === hierarchy.length - 1) {
          // C'est la dernière zone de la hiérarchie, compter comme doublon
          result.duplicates++;
          result.details.duplicates.push(fullPath);
        }
        parentId = existingZone._id;
      } else {
        // Créer la nouvelle zone
        const newZone = new Zone({
          name: zoneName,
          type: zoneType,
          parent: parentId,
          level: level,
          isActive: true
        });

        await newZone.save();
        
        result.created++;
        result.details.created.push(fullPath);
        
        parentId = newZone._id;
      }
    }
  }

  // Générer un rapport d'import
  generateImportReport(result) {
    const report = {
      summary: {
        total: result.total,
        created: result.created,
        duplicates: result.duplicates,
        errors: result.errors,
        successRate: result.total > 0 ? ((result.created / result.total) * 100).toFixed(2) : 0
      },
      details: result.details,
      timestamp: new Date().toISOString()
    };

    return report;
  }

  // Valider un fichier avant import
  async validateFile(filePath, fileType) {
    try {
      const { validatedData, errors } = await this.parseFile(filePath, fileType);
      
      return {
        isValid: errors.length === 0,
        rowCount: validatedData.length,
        errors,
        preview: validatedData.slice(0, 5) // Aperçu des 5 premières lignes
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [error.message],
        rowCount: 0,
        preview: []
      };
    }
  }
}

module.exports = new ImportService();