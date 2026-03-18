
module.exports = function (role) {
  return (req, res, next) => {
    const user = req.session.user;

    if (!user || user.role !== role) {
      return res.status(403).render('accessDenied', { message: 'Bạn không có quyền truy cập trang này.' });
    }

    next();
  };
};
