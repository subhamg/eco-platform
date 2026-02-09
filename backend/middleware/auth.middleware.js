const jwt = require('jsonwebtoken');
const config = require('../config');
const { unauthorizedResponse, forbiddenResponse } = require('../utils/response');

function extractToken(authHeader) {
  if (!authHeader) return null;
  // Strip "Bearer " prefix if present
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
}

function ensureWebToken(req, res, next) {
  const token = extractToken(req.headers['authorization']);
  
  if (!token) {
    const { response, statusCode } = unauthorizedResponse('Authentication required');
    return res.status(statusCode).json(response);
  }

  jwt.verify(token, config.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
      const { response, statusCode } = unauthorizedResponse(msg);
      return res.status(statusCode).json(response);
    }

    req.user = decoded;
    req.user_id = decoded.id;
    req.email = decoded.email;
    req.address = decoded.address;
    return next();
  });
}

function ensureWebTokenForAdmin(req, res, next) {
  const token = extractToken(req.headers['authorization']);
  
  if (!token) {
    const { response, statusCode } = unauthorizedResponse('Authentication required');
    return res.status(statusCode).json(response);
  }

  jwt.verify(token, config.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
      const { response, statusCode } = unauthorizedResponse(msg);
      return res.status(statusCode).json(response);
    }

    if (decoded.role !== 'cpadmin') {
      const { response, statusCode } = forbiddenResponse('Admin access required');
      return res.status(statusCode).json(response);
    }

    req.user = decoded;
    req.user_id = decoded.id;
    req.email = decoded.email;
    req.address = decoded.address;
    return next();
  });
}

module.exports = { ensureWebToken, ensureWebTokenForAdmin };
