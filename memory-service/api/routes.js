const express = require('express');
const MemoryService = require('../core/memory');
const { authenticateToken, authorizeAdmin } = require('../../auth-service/utils/middleware');
const router = express.Router();

const memoryService = new MemoryService();

// 保存对话历史
router.post('/conversations', async (req, res) => {
  try {
    const conversation = req.body;
    const result = memoryService.saveConversation(conversation);
    res.json({
      success: true,
      message: '对话历史保存成功',
      data: result
    });
  } catch (error) {
    console.error('Error saving conversation:', error);
    res.status(500).json({
      success: false,
      message: '保存对话历史时发生错误',
      error: error.message
    });
  }
});

// 获取对话历史
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const conversations = memoryService.getConversations();
    res.json({
      success: true,
      data: conversations
    });
  } catch (error) {
    console.error('Error getting conversations:', error);
    res.status(500).json({
      success: false,
      message: '获取对话历史时发生错误',
      error: error.message
    });
  }
});

// 获取单个对话历史
router.get('/conversations/:id', authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;
    const conversations = memoryService.getConversations();
    const conversation = conversations.find(c => c.id === id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: '对话历史不存在'
      });
    }
    res.json({
      success: true,
      data: conversation
    });
  } catch (error) {
    console.error('Error getting conversation:', error);
    res.status(500).json({
      success: false,
      message: '获取对话历史时发生错误',
      error: error.message
    });
  }
});

// 保存用户反馈
router.post('/feedback', async (req, res) => {
  try {
    const feedback = req.body;
    const result = memoryService.saveFeedback(feedback);
    res.json({
      success: true,
      message: '反馈保存成功',
      data: result
    });
  } catch (error) {
    console.error('Error saving feedback:', error);
    res.status(500).json({
      success: false,
      message: '保存反馈时发生错误',
      error: error.message
    });
  }
});

// 获取反馈列表
router.get('/feedback', authenticateToken, async (req, res) => {
  try {
    const feedbacks = memoryService.getFeedback();
    res.json({
      success: true,
      data: feedbacks
    });
  } catch (error) {
    console.error('Error getting feedback:', error);
    res.status(500).json({
      success: false,
      message: '获取反馈时发生错误',
      error: error.message
    });
  }
});

// 获取改进建议
router.get('/improvements', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const improvements = memoryService.getImprovements();
    res.json({
      success: true,
      data: improvements
    });
  } catch (error) {
    console.error('Error getting improvements:', error);
    res.status(500).json({
      success: false,
      message: '获取改进建议时发生错误',
      error: error.message
    });
  }
});

// 更新改进建议状态
router.put('/improvements/:id/status', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    const result = memoryService.updateImprovementStatus(id, status);
    if (result) {
      res.json({
        success: true,
        message: '改进建议状态更新成功'
      });
    } else {
      res.status(404).json({
        success: false,
        message: '改进建议不存在'
      });
    }
  } catch (error) {
    console.error('Error updating improvement status:', error);
    res.status(500).json({
      success: false,
      message: '更新改进建议状态时发生错误',
      error: error.message
    });
  }
});

// 获取记忆库分析数据
router.get('/analytics', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const analytics = memoryService.analyzeConversations();
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({
      success: false,
      message: '获取分析数据时发生错误',
      error: error.message
    });
  }
});

// 获取记忆库状态
router.get('/status', async (req, res) => {
  try {
    const status = memoryService.getStatus();
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error getting status:', error);
    res.status(500).json({
      success: false,
      message: '获取记忆库状态时发生错误',
      error: error.message
    });
  }
});

// 获取最近的对话
router.get('/conversations/recent', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const conversations = memoryService.getRecentConversations(limit);
    res.json({
      success: true,
      data: conversations
    });
  } catch (error) {
    console.error('Error getting recent conversations:', error);
    res.status(500).json({
      success: false,
      message: '获取最近对话时发生错误',
      error: error.message
    });
  }
});

// 获取知识库
router.get('/knowledge', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const knowledge = memoryService.getKnowledgeBase();
    res.json({
      success: true,
      data: knowledge
    });
  } catch (error) {
    console.error('Error getting knowledge base:', error);
    res.status(500).json({
      success: false,
      message: '获取知识库时发生错误',
      error: error.message
    });
  }
});

// 生成改进报告
router.get('/reports/improvement', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const report = memoryService.generateImprovementReport();
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Error generating improvement report:', error);
    res.status(500).json({
      success: false,
      message: '生成改进报告时发生错误',
      error: error.message
    });
  }
});

// 清理旧数据
router.post('/cleanup', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const result = memoryService.cleanupOldData();
    if (result) {
      res.json({
        success: true,
        message: '旧数据清理成功'
      });
    } else {
      res.status(500).json({
        success: false,
        message: '旧数据清理失败'
      });
    }
  } catch (error) {
    console.error('Error cleaning up old data:', error);
    res.status(500).json({
      success: false,
      message: '清理旧数据时发生错误',
      error: error.message
    });
  }
});

// 获取分析数据
router.get('/analytics/detailed', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const analytics = memoryService.getAnalytics();
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error getting detailed analytics:', error);
    res.status(500).json({
      success: false,
      message: '获取详细分析数据时发生错误',
      error: error.message
    });
  }
});

module.exports = router;