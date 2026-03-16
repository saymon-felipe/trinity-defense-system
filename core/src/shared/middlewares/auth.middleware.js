const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(401).json({ 
      status: 'ERROR', 
      message: 'Acesso negado. Token ausente.' 
    });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      status: 'ERROR', 
      message: 'Formato de token invalido.' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ 
      status: 'ERROR', 
      message: 'Token corrompido ou expirado.' 
    });
  }
};

const requireAccessLevel = (requiredLevel) => {
  return (req, res, next) => {
    if (!req.user || req.user.access_level < requiredLevel) {
      return res.status(403).json({ 
        status: 'ERROR', 
        message: `Acesso tatico negado. Nivel ${requiredLevel} exigido.` 
      });
    }
    next();
  };
};

module.exports = { verifyToken, requireAccessLevel };