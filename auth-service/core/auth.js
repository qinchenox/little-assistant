const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

class AuthService {
  constructor() {
    this.users = new Map();
    this.secretKey = process.env.JWT_SECRET || 'your-secret-key';
    this.initializeDefaultUsers();
  }

  initializeDefaultUsers() {
    this.registerUser('xiaoxiao', '123456', 'admin');
    console.log('Default admin user created: xiaoxiao/123456');
  }

  registerUser(username, password, role = 'customer') {
    const userId = uuidv4();
    this.users.set(username, {
      id: userId,
      username,
      password,
      role,
      createdAt: new Date().toISOString(),
      lastLogin: null
    });
    return userId;
  }

  login(username, password) {
    const user = this.users.get(username);
    if (!user) {
      throw new Error('用户不存在');
    }

    if (user.password !== password) {
      throw new Error('密码错误');
    }

    user.lastLogin = new Date().toISOString();
    this.users.set(username, user);

    const token = this.generateToken(user);
    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        lastLogin: user.lastLogin
      }
    };
  }

  generateToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role
      },
      this.secretKey,
      {
        expiresIn: '24h'
      }
    );
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, this.secretKey);
    } catch (error) {
      throw new Error('无效的令牌');
    }
  }

  getUserByUsername(username) {
    return this.users.get(username);
  }

  getUserById(userId) {
    for (const user of this.users.values()) {
      if (user.id === userId) {
        return user;
      }
    }
    return null;
  }

  updateUser(username, updates) {
    const user = this.users.get(username);
    if (user) {
      Object.assign(user, updates);
      this.users.set(username, user);
      return user;
    }
    return null;
  }

  deleteUser(username) {
    return this.users.delete(username);
  }

  getAllUsers() {
    return Array.from(this.users.values());
  }

  isAdmin(user) {
    return user && user.role === 'admin';
  }

  isCustomer(user) {
    return user && user.role === 'customer';
  }

  hasPermission(user, requiredRole) {
    if (this.isAdmin(user)) {
      return true;
    }
    return user && user.role === requiredRole;
  }
}

module.exports = AuthService;