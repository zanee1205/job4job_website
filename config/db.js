const dotenv = require('dotenv');
dotenv.config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST,
    dialect: 'mssql', 
    logging: false,  
    dialectOptions: {
        options: {
            encrypt: false, 
            trustServerCertificate: true
        }
    }
});

sequelize.authenticate()
    .then(() => {
        console.log('Kết nối SQL Server thành công!');
    })
    .catch(err => {
        console.error('Kết nối SQL Server thất bại:', err);
    });

module.exports = sequelize;

