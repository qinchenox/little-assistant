const express = require('express');
const multer = require('multer');
const XiaoXiaoAssistant = require('../core/agent');
const { authenticateToken, authorizeAdmin } = require('../../auth-service/utils/middleware');
const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const agent = new XiaoXiaoAssistant();

router.post('/process', upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'image', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]), async (req, res) => {
  try {
    let inputData;

    if (req.body.text) {
      inputData = {
        type: 'text',
        content: req.body.text
      };
    } else if (req.files && req.files.audio) {
      inputData = {
        type: 'voice',
        content: req.files.audio[0].buffer
      };
    } else if (req.files && req.files.image) {
      inputData = {
        type: 'image',
        content: req.files.image[0].buffer
      };
    } else if (req.files && req.files.file) {
      inputData = {
        type: 'file',
        content: req.files.file[0].buffer,
        filename: req.files.file[0].originalname,
        mimetype: req.files.file[0].mimetype
      };
    } else {
      return res.status(400).json({
        success: false,
        message: '请提供文字、语音、图片或文件输入'
      });
    }

    const result = await agent.processInput(inputData);
    res.json(result);
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({
      success: false,
      message: '处理请求时发生错误',
      error: error.message
    });
  }
});

router.get('/status', (req, res) => {
  try {
    const status = agent.getStatus();
    res.json({
      success: true,
      status: status
    });
  } catch (error) {
    console.error('Error getting status:', error);
    res.status(500).json({
      success: false,
      message: '获取智能体状态时发生错误',
      error: error.message
    });
  }
});

router.post('/model/connect', (req, res) => {
  try {
    const { modelType, apiEndpoint, apiKey } = req.body;
    
    if (!modelType || !apiEndpoint) {
      return res.status(400).json({
        success: false,
        message: '请提供模型类型和API端点'
      });
    }

    console.log('Connecting to model:', {
      modelType,
      apiEndpoint,
      apiKey: apiKey ? '***' : 'Not provided'
    });

    res.json({
      success: true,
      message: '模型连接配置已保存',
      modelType: modelType,
      apiEndpoint: apiEndpoint
    });
  } catch (error) {
    console.error('Error connecting to model:', error);
    res.status(500).json({
      success: false,
      message: '连接模型时发生错误',
      error: error.message
    });
  }
});

router.get('/model/config', (req, res) => {
  try {
    const modelConfig = {
      availableModels: [
        {
          type: 'text',
          name: '通用文本模型',
          status: 'available'
        },
        {
          type: 'voice',
          name: '语音识别模型',
          status: 'available'
        },
        {
          type: 'image',
          name: '图像识别模型',
          status: 'available'
        },
        {
          type: 'deepseek',
          name: 'DeepSeek文本模型',
          status: agent.getStatus().deepseek.status
        }
      ],
      defaultModel: 'text'
    };

    res.json({
      success: true,
      config: modelConfig
    });
  } catch (error) {
    console.error('Error getting model config:', error);
    res.status(500).json({
      success: false,
      message: '获取模型配置时发生错误',
      error: error.message
    });
  }
});

// DeepSeek配置端点（管理员权限）
router.post('/model/deepseek/config', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const config = req.body;
    const result = agent.configureDeepSeek(config);
    res.json(result);
  } catch (error) {
    console.error('Error configuring DeepSeek:', error);
    res.status(500).json({
      success: false,
      message: '配置DeepSeek时发生错误',
      error: error.message
    });
  }
});

router.get('/model/deepseek/status', (req, res) => {
  try {
    const status = agent.getDeepSeekStatus();
    res.json({
      success: true,
      status: status
    });
  } catch (error) {
    console.error('Error getting DeepSeek status:', error);
    res.status(500).json({
      success: false,
      message: '获取DeepSeek状态时发生错误',
      error: error.message
    });
  }
});

router.post('/model/deepseek/test', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const result = await agent.testDeepSeekConnection();
    res.json(result);
  } catch (error) {
    console.error('Error testing DeepSeek connection:', error);
    res.status(500).json({
      success: false,
      message: '测试DeepSeek连接时发生错误',
      error: error.message
    });
  }
});

router.post('/model/deepseek/delete', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const result = agent.deleteDeepSeekConfig();
    res.json(result);
  } catch (error) {
    console.error('Error deleting DeepSeek config:', error);
    res.status(500).json({
      success: false,
      message: '删除DeepSeek配置时发生错误',
      error: error.message
    });
  }
});

// 工具配置路由
router.get('/tools', authenticateToken, (req, res) => {
  try {
    const tools = agent.getTools();
    res.json({
      success: true,
      tools: tools
    });
  } catch (error) {
    console.error('Error getting tools:', error);
    res.status(500).json({
      success: false,
      message: '获取工具列表时发生错误',
      error: error.message
    });
  }
});

router.post('/tools', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const tool = req.body;
    const result = agent.addTool(tool);
    res.json(result);
  } catch (error) {
    console.error('Error adding tool:', error);
    res.status(500).json({
      success: false,
      message: '添加工具时发生错误',
      error: error.message
    });
  }
});

router.put('/tools/:id', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const toolId = req.params.id;
    const tool = req.body;
    const result = agent.updateTool(toolId, tool);
    res.json(result);
  } catch (error) {
    console.error('Error updating tool:', error);
    res.status(500).json({
      success: false,
      message: '更新工具时发生错误',
      error: error.message
    });
  }
});

router.delete('/tools/:id', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const toolId = req.params.id;
    const result = agent.deleteTool(toolId);
    res.json(result);
  } catch (error) {
    console.error('Error deleting tool:', error);
    res.status(500).json({
      success: false,
      message: '删除工具时发生错误',
      error: error.message
    });
  }
});

router.post('/tools/:id/call', authenticateToken, (req, res) => {
  try {
    const toolId = req.params.id;
    const params = req.body;
    const result = agent.callTool(toolId, params);
    res.json(result);
  } catch (error) {
    console.error('Error calling tool:', error);
    res.status(500).json({
      success: false,
      message: '调用工具时发生错误',
      error: error.message
    });
  }
});

module.exports = router;