const jwt = require('jsonwebtoken');

// Simuler une base d'utilisateurs (remplacer par votre système d'auth existant)
const users = {
  'admin123': { id: 'admin123', role: 'admin', name: 'Admin User' },
  'seller123': { id: 'seller123', role: 'seller', name: 'Vendeur Test' },
  'seller456': { id: 'seller456', role: 'seller', name: 'Vendeur 2' }
};

// Middleware de base pour extraire le token
const extractToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Token d\'authentification requis'
    });
  }

  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
    const user = users[decoded.userId];
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur introuvable'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token invalide'
    });
  }
};

// Middleware pour les admins uniquement
const requireAdmin = [extractToken, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs'
    });
  }
  next();
}];

// Middleware pour les vendeurs
const requireSeller = [extractToken, (req, res, next) => {
  if (req.user.role !== 'seller') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux vendeurs'
    });
  }
  next();
}];

// Middleware optionnel (pour les routes publiques qui peuvent bénéficier de l'auth)
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
      const user = users[decoded.userId];
      if (user) {
        req.user = user;
      }
    } catch (error) {
      // Ignore les erreurs pour l'auth optionnelle
    }
  }
  
  next();
};

// Utilitaire pour générer un token (pour les tests)
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'default_secret', { expiresIn: '24h' });
};

module.exports = {
  extractToken,
  requireAdmin,
  requireSeller,
  optionalAuth,
  generateToken,
  users // Export pour les tests
};