const verifyAdmin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: 'Yêu cầu quyền admin' });
  }
  next();
};

module.exports = verifyAdmin;