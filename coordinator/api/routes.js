const express = require('express');
const Coordinator = require('../core/coordinator');
const router = express.Router();

const coordinator = new Coordinator();

router.get('/health', (req, res) => {
  try {
    const healthStatus = coordinator.getHealthStatus();
    res.json({
      success: true,
      health: healthStatus
    });
  } catch (error) {
    console.error('Error getting health status:', error);
    res.status(500).json({
      success: false,
      message: '获取健康状态时发生错误',
      error: error.message
    });
  }
});

router.get('/stats', (req, res) => {
  try {
    const stats = coordinator.getStats();
    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息时发生错误',
      error: error.message
    });
  }
});

router.get('/agents', (req, res) => {
  try {
    const agents = coordinator.getAllAgents();
    res.json({
      success: true,
      agents: agents,
      total: agents.length
    });
  } catch (error) {
    console.error('Error getting agents:', error);
    res.status(500).json({
      success: false,
      message: '获取智能体列表时发生错误',
      error: error.message
    });
  }
});

router.get('/agents/:agentId', (req, res) => {
  try {
    const agentId = req.params.agentId;
    const agent = coordinator.getAgent(agentId);

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: '智能体不存在'
      });
    }

    res.json({
      success: true,
      agent: agent
    });
  } catch (error) {
    console.error('Error getting agent:', error);
    res.status(500).json({
      success: false,
      message: '获取智能体时发生错误',
      error: error.message
    });
  }
});

router.post('/agents/:agentId/heartbeat', (req, res) => {
  try {
    const agentId = req.params.agentId;
    const success = coordinator.heartbeat(agentId);

    if (!success) {
      return res.status(404).json({
        success: false,
        message: '智能体不存在'
      });
    }

    res.json({
      success: true,
      message: '心跳更新成功',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error updating heartbeat:', error);
    res.status(500).json({
      success: false,
      message: '更新心跳时发生错误',
      error: error.message
    });
  }
});

router.get('/tasks', (req, res) => {
  try {
    const tasks = coordinator.getTasks();
    res.json({
      success: true,
      tasks: tasks,
      total: tasks.length
    });
  } catch (error) {
    console.error('Error getting tasks:', error);
    res.status(500).json({
      success: false,
      message: '获取任务列表时发生错误',
      error: error.message
    });
  }
});

router.get('/tasks/:taskId', (req, res) => {
  try {
    const taskId = req.params.taskId;
    const task = coordinator.getTask(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: '任务不存在'
      });
    }

    res.json({
      success: true,
      task: task
    });
  } catch (error) {
    console.error('Error getting task:', error);
    res.status(500).json({
      success: false,
      message: '获取任务时发生错误',
      error: error.message
    });
  }
});

router.get('/messages', (req, res) => {
  try {
    const messages = coordinator.getMessageQueue();
    res.json({
      success: true,
      messages: messages,
      total: messages.length
    });
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({
      success: false,
      message: '获取消息队列时发生错误',
      error: error.message
    });
  }
});

router.post('/messages', (req, res) => {
  try {
    const { from, to, content } = req.body;

    if (!from || !to || !content) {
      return res.status(400).json({
        success: false,
        message: '请提供发送方、接收方和消息内容'
      });
    }

    const messageId = coordinator.sendMessage(from, to, content);
    res.json({
      success: true,
      messageId: messageId,
      message: '消息发送成功'
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      message: '发送消息时发生错误',
      error: error.message
    });
  }
});

module.exports = router;