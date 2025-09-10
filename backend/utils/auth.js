const jwt = require('jsonwebtoken');

const auth = (roles = []) => {
  console
  return (req, res, next) => {
    try {
      const token = req.header('Authorization').replace('Bearer ', '');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      
      if(roles.length && !roles.includes(req.user.role)) {
        return res.status(403).send({ error: 'Forbidden' });
      }
      
      next();
    } catch (error) {
      res.status(401).send({ error: 'Please authenticate' });
    }
  };
};

module.exports = auth;
