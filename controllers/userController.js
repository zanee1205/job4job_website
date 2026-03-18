const UserService = require('../services/userService');
const bcrypt = require('bcrypt');
const  jwt = require('jsonwebtoken');
const UserController = {
  
  getAllUsers: async (req, res) => {
    try {
      const users = await UserService.getAllUsers();
      res.status(200).json(users);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
  
  Login: async (req, res) => {
    try {
        const { email, password } = req.body;
    
        if (!email || !password) {
          return res.status(400).json({ error: 'Vui lòng nhập email và mật khẩu' });
        }
        
        const user = await UserService.getUserByEmail(email);
        if (!user) {
          return res.status(404).json({ error: 'Email không tồn tại' });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
          return res.status(401).json({ error: 'Sai mật khẩu!' });
        }
        
        if(user.status != 'active'){
          return res.status(401).json({ error: 'Tài khoản bị khóa!' });
        }
        // Lưu thông tin user vào session
        req.session.user = {
          id: user.Id,
          email: user.email,
          username: user.username,
          role: user.role
        };
        const data = req.session.user;
        const accessToken = jwt.sign(data, process.env.SECRET_KEY, {expiresIn: '30m'});
        return res.status(200).json({success:true, message: 'Đăng nhập thành công!', role: user.role, accessToken });
    
      } catch (err) {
        console.error('Chi tiết lỗi login:', err);
        return res.status(500).json({ error: 'Có lỗi xảy ra ở server!' });
      }
    },

  getUserById: async (req, res) => {
    try {
      const user = await UserService.getUserById(req.params.id);
      res.status(200).json(user);
    } catch (error) {
      res.status(404).json({ message: error.message });
    }
  },

  
  createUser: async (req, res) => {
    try {
      req.body.password = await bcrypt.hash(req.body.password, 10);
      const newUser = await UserService.createUser(req.body);
      res.status(201).json(newUser);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  
  updateUser: async (req, res) => {
    try {
      const updatedUser = await UserService.updateUser(req.params.id, req.body);
      res.status(200).json(updatedUser);
    } catch (error) {
      res.status(404).json({ message: error.message });
    }
  },

  
  deleteUser: async (req, res) => {
    try {
      const result = await UserService.deleteUser(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(404).json({ message: error.message });
    }
  }
};

module.exports = UserController;
