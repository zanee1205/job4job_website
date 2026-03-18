
module.exports = function (req, res, next) {
  const user = req.session.user;

  if (!user || user.role !== 'recruiter') {
    return res.status(403).render('accessDenied', { message: 'Bạn không có quyền truy cập trang nhà tuyển dụng.' });
  }

  next();
};
