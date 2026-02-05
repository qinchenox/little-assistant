const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const agentRoutes = require('./agent-service/api/routes');
const transferRoutes = require('./transfer-agent/api/routes');
const coordinatorRoutes = require('./coordinator/api/routes');
const authRoutes = require('./auth-service/api/routes');
const memoryRoutes = require('./memory-service/api/routes');
const { authenticateToken, authorizeAdmin } = require('./auth-service/utils/middleware');
const XiaoXiaoAssistant = require('./agent-service/core/agent');
const TransferAgent = require('./transfer-agent/core/transfer');
const Coordinator = require('./coordinator/core/coordinator');
const AuthService = require('./auth-service/core/auth');
const MemoryService = require('./memory-service/core/memory');

const app = express();
const PORT = process.env.PORT || 3000;

dotenv.config();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'frontend')));

const coordinator = new Coordinator();
const xiaoXiaoAgent = new XiaoXiaoAssistant();
const transferAgent = new TransferAgent();
const authService = new AuthService();
const memoryService = new MemoryService();

xiaoXiaoAgent.setCoordinator(coordinator);

coordinator.registerAgent('xiaoxiao-agent-1', 'xiaoxiao', xiaoXiaoAgent);
coordinator.registerAgent('transfer-agent-1', 'transfer', transferAgent);
coordinator.registerAgent('auth-service-1', 'auth', authService);
coordinator.registerAgent('memory-service-1', 'memory', memoryService);

coordinator.startMonitoring();

app.use('/api/auth', authRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/transfer', authenticateToken, transferRoutes);
app.use('/api/coordinator', authenticateToken, coordinatorRoutes);
app.use('/api/memory', memoryRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '小小助手系统 API',
    version: '1.0.0',
    endpoints: {
      agent: '/api/agent',
      transfer: '/api/transfer',
      coordinator: '/api/coordinator',
      memory: '/api/memory'
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  const healthStatus = coordinator.getHealthStatus();
  res.json({
    success: true,
    system: '小小助手系统',
    status: healthStatus.overall,
    health: healthStatus,
    timestamp: new Date().toISOString()
  });
});

app.get('/stats', (req, res) => {
  const stats = coordinator.getStats();
  res.json({
    success: true,
    system: '小小助手系统',
    stats: stats,
    timestamp: new Date().toISOString()
  });
});

app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: '接口不存在',
    path: req.path
  });
});

app.use((error, req, res, next) => {
  console.error('系统错误:', error);
  res.status(500).json({
    success: false,
    message: '系统内部错误',
    error: process.env.NODE_ENV === 'production' ? '服务器错误' : error.message
  });
});

app.listen(PORT, () => {
  console.log(`小小助手系统启动成功，监听端口: ${PORT}`);
  console.log(`API 文档: http://localhost:${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`系统状态: http://localhost:${PORT}/stats`);
});

module.exports = app;