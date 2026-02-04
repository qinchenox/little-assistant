const express = require('express');
const AuthService = require('../core/auth');
const { authenticateToken, authorizeAdmin } = require('../utils/middleware');
const router = express.Router();

const authService = new AuthService();

router.post('/register', (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '请提供用户名和密码'
      });
    }

    if (authService.getUserByUsername(username)) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }

    const userId = authService.registerUser(username, password, role);
    res.status(201).json({
      success: true,
      message: '用户注册成功',
      userId: userId
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({
      success: false,
      message: '注册用户时发生错误',
      error: error.message
    });
  }
});

router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '请提供用户名和密码'
      });
    }

    const result = authService.login(username, password);
    res.json({
      success: true,
      message: '登录成功',
      data: result
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(401).json({
      success: false,
      message: '登录失败',
      error: error.message
    });
  }
});

router.get('/profile', authenticateToken, (req, res) => {
  try {
    const user = authService.getUserByUsername(req.user.username);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息时发生错误',
      error: error.message
    });
  }
});

router.get('/users', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const users = authService.getAllUsers();
    res.json({
      success: true,
      users: users.map(user => ({
        id: user.id,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      })),
      total: users.length
    });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({
      success: false,
      message: '获取用户列表时发生错误',
      error: error.message
    });
  }
});

router.delete('/users/:username', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const username = req.params.username;
    const success = authService.deleteUser(username);

    if (!success) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      message: '用户删除成功'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: '删除用户时发生错误',
      error: error.message
    });
  }
});

module.exports = router;