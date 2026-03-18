const fs = require('fs');
const path = require('path');

module.exports = (req, res, next) => {
  if (req.files && req.files.Snapshot) {
    const snapshot = req.files.Snapshot;
    const savePath = path.join(__dirname, '../public/snapshots', snapshot.name);

    snapshot.mv(savePath, (err) => {
      if (err) return next(err);

      // Lưu URL file vào req để sử dụng sau
      req.snapshotURL = '/snapshots/' + snapshot.name;
      next();
    });
  } else {
    next();
  }
};
