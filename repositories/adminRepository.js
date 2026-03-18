const User = require('../models/user');
const Job = require('../models/job');
const Application = require('../models/application');
const Category = require('../models/category');
const Sequelize = require('sequelize');

const { Op } = require('sequelize');

module.exports = {
  // 1. Tổng quan hệ thống
  getOverviewStats: async () => {
    const [users, recruiters, jobs, applications] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      User.count({ where: { role: 'recruiter' } }),
      Job.count(),
      Application.count()
    ]);

    return { users, recruiters, jobs, applications };
  },

  getUserCountPerMonth: async () => {
    try {
  const results = await User.sequelize.query(
    `
    SELECT FORMAT(created_at, 'yyyy-MM') AS month, COUNT(id) AS count
    FROM Users
    GROUP BY FORMAT(created_at, 'yyyy-MM')
    ORDER BY month ASC
    `,
    {
      type: Sequelize.QueryTypes.SELECT,
    }
  );
  return results.map(r => ({
    month: r.month,
    count: parseInt(r.count)
  }));
} catch (error) {
  console.error("Lỗi SQL cụ thể: ", error.original || error);
  throw error;
}
    },


  getTopCategories: async (limit = 5) => {
  try {
    const results = await Job.sequelize.query(
      `
      SELECT c.name AS name, COUNT(j.id) AS count
      FROM Jobs j
      INNER JOIN Category c ON j.CategoryId = c.Id
      GROUP BY c.Name
      ORDER BY count DESC
      OFFSET 0 ROWS FETCH NEXT :limit ROWS ONLY
      `,
      {
        replacements: { limit },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    return results.map(r => ({
      name: r.name,
      count: parseInt(r.count)
    }));
  } catch (error) {
    console.error("Lỗi SQL top danh mục: ", error.original || error);
    throw error;
  }
},


};
