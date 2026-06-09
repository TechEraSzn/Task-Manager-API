const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
   const header = req.headers.authorization

   if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
        error : 'No token provided'
    });
}

    const token = header.split(' ')[1];
    
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.userId = decoded.id;
            next();
        }  catch (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({
                    error : 'Token has expired, please log in again'
                });
            }
            return res.status(401).json({
                error : 'Invalid token'
            })
        }
      };

module.exports = authenticate;