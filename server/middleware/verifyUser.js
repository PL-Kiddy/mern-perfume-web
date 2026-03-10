const verifyUser = (req, res, next) => {
  if (!req.user || (req.params.userId !== req.user.id && !req.user.isAdmin)) {
    return res.status(403).json({ error: 'Không có quyền thực hiện thao tác này' });
  }
  next();
};

module.exports = verifyUser;