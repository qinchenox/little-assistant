const express = require('express');
const TransferAgent = require('../core/transfer');
const router = express.Router();

const transferAgent = new TransferAgent();

router.post('/assign', async (req, res) => {
  try {
    const analysis = req.body;
    
    if (!analysis) {
      return res.status(400).json({
        success: false,
        message: '请提供分析结果'
      });
    }

    const result = await transferAgent.assignTask(analysis);
    res.json(result);
  } catch (error) {
    console.error('Error assigning task:', error);
    res.status(500).json({
      success: false,
      message: '分配任务时发生错误',
      error: error.message
    });
  }
});

router.get('/tasks', (req, res) => {
  try {
    const status = req.query.status;
    let tasks;

    if (status) {
      tasks = transferAgent.getTasksByStatus(status);
    } else {
      tasks = transferAgent.getTasks();
    }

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
    const task = transferAgent.getTask(taskId);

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

router.post('/models/register', (req, res) => {
  try {
    const modelConfig = req.body;
    
    if (!modelConfig.name || !modelConfig.type || !modelConfig.endpoint) {
      return res.status(400).json({
        success: false,
        message: '请提供模型名称、类型和端点'
      });
    }

    const model = transferAgent.registerModel(modelConfig);
    res.json({
      success: true,
      message: '模型注册成功',
      model: model
    });
  } catch (error) {
    console.error('Error registering model:', error);
    res.status(500).json({
      success: false,
      message: '注册模型时发生错误',
      error: error.message
    });
  }
});

router.get('/models', (req, res) => {
  try {
    const models = transferAgent.getModels();
    res.json({
      success: true,
      models: models,
      total: models.length
    });
  } catch (error) {
    console.error('Error getting models:', error);
    res.status(500).json({
      success: false,
      message: '获取模型列表时发生错误',
      error: error.message
    });
  }
});

router.get('/models/:modelId', (req, res) => {
  try {
    const modelId = req.params.modelId;
    const model = transferAgent.getModel(modelId);

    if (!model) {
      return res.status(404).json({
        success: false,
        message: '模型不存在'
      });
    }

    res.json({
      success: true,
      model: model
    });
  } catch (error) {
    console.error('Error getting model:', error);
    res.status(500).json({
      success: false,
      message: '获取模型时发生错误',
      error: error.message
    });
  }
});

router.put('/models/:modelId/status', (req, res) => {
  try {
    const modelId = req.params.modelId;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: '请提供模型状态'
      });
    }

    const model = transferAgent.updateModelStatus(modelId, status);
    if (!model) {
      return res.status(404).json({
        success: false,
        message: '模型不存在'
      });
    }

    res.json({
      success: true,
      message: '模型状态更新成功',
      model: model
    });
  } catch (error) {
    console.error('Error updating model status:', error);
    res.status(500).json({
      success: false,
      message: '更新模型状态时发生错误',
      error: error.message
    });
  }
});

router.get('/stats', (req, res) => {
  try {
    const stats = transferAgent.getStats();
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

module.exports = router;