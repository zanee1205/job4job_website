const Sequelize = require('sequelize');
const sequelize = require('../config/db');

const Employer = require('./employer');
const Job = require('./job');
const Application = require('./application');
const User = require('./user');
const Category = require('./category');

// Khởi tạo model với sequelize instance
const models = {
  Employer: Employer,
  Job: Job,
  Application: Application,
  User: User,
  Category: Category,
};

// Thực hiện associate cho từng model nếu có
Object.values(models)
  .filter(model => typeof model.associate === "function")
  .forEach(model => model.associate(models));

module.exports = {
  ...models,
  sequelize,
  Sequelize,
};
