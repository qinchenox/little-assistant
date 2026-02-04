const { v4: uuidv4 } = require('uuid');

class TransferAgent {
  constructor() {
    this.tasks = new Map();
    this.models = new Map();
    this.initializeDefaultModels();
  }

  initializeDefaultModels() {
    this.models.set('text-general', {
      id: 'text-general',
      name: '通用文本模型',
      type: 'text',
      endpoint: 'http://localhost:3000/api/models/text',
      status: 'available'
    });

    this.models.set('voice-recognition', {
      id: 'voice-recognition',
      name: '语音识别模型',
      type: 'voice',
      endpoint: 'http://localhost:3000/api/models/voice',
      status: 'available'
    });

    this.models.set('image-analysis', {
      id: 'image-analysis',
      name: '图像分析模型',
      type: 'image',
      endpoint: 'http://localhost:3000/api/models/image',
      status: 'available'
    });

    this.models.set('order-processing', {
      id: 'order-processing',
      name: '订单处理模型',
      type: 'specialized',
      endpoint: 'http://localhost:3000/api/models/order',
      status: 'available'
    });

    this.models.set('complaint-handling', {
      id: 'complaint-handling',
      name: '投诉处理模型',
      type: 'specialized',
      endpoint: 'http://localhost:3000/api/models/complaint',
      status: 'available'
    });
  }

  async assignTask(analysis) {
    try {
      const taskId = uuidv4();
      const selectedModel = this.selectModel(analysis);
      
      const task = {
        id: taskId,
        analysis: analysis,
        modelId: selectedModel.id,
        modelName: selectedModel.name,
        status: 'assigned',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      this.tasks.set(taskId, task);
      const processingResult = await this.processTask(task);
      
      return {
        success: true,
        taskId: taskId,
        modelAssigned: selectedModel.name,
        status: processingResult.status,
        result: processingResult.result
      };
    } catch (error) {
      console.error('Error assigning task:', error);
      return {
        success: false,
        message: '分配任务时发生错误',
        error: error.message
      };
    }
  }

  selectModel(analysis) {
    console.log('Selecting model for task...');
    
    const { intent, entities, inputType } = analysis;
    
    if (entities.some(entity => entity.type === 'order')) {
      return this.models.get('order-processing');
    }
    
    if (intent === 'complaint') {
      return this.models.get('complaint-handling');
    }
    
    switch (inputType) {
      case 'voice':
        return this.models.get('voice-recognition');
      case 'image':
        return this.models.get('image-analysis');
      default:
        return this.models.get('text-general');
    }
  }

  async processTask(task) {
    try {
      console.log(`Processing task ${task.id} with model ${task.modelName}...`);
      
      task.status = 'processing';
      task.updatedAt = new Date().toISOString();
      this.tasks.set(task.id, task);
      
      const model = this.models.get(task.modelId);
      const result = await this.callModel(model, task.analysis);
      
      task.status = 'completed';
      task.result = result;
      task.updatedAt = new Date().toISOString();
      this.tasks.set(task.id, task);
      
      return {
        status: 'completed',
        result: result
      };
    } catch (error) {
      console.error(`Error processing task ${task.id}:`, error);
      
      task.status = 'failed';
      task.error = error.message;
      task.updatedAt = new Date().toISOString();
      this.tasks.set(task.id, task);
      
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  async callModel(model, analysis) {
    try {
      console.log(`Calling model ${model.name} at ${model.endpoint}...`);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        modelId: model.id,
        modelName: model.name,
        response: `模拟${model.name}处理结果：${analysis.content}`,
        confidence: Math.random() * 0.3 + 0.7,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`调用模型${model.name}失败: ${error.message}`);
    }
  }

  getTask(taskId) {
    return this.tasks.get(taskId);
  }

  getTasks() {
    return Array.from(this.tasks.values());
  }

  getTasksByStatus(status) {
    return Array.from(this.tasks.values()).filter(task => task.status === status);
  }

  registerModel(modelConfig) {
    const modelId = modelConfig.id || uuidv4();
    const model = {
      id: modelId,
      name: modelConfig.name,
      type: modelConfig.type,
      endpoint: modelConfig.endpoint,
      status: modelConfig.status || 'available',
      createdAt: new Date().toISOString()
    };

    this.models.set(modelId, model);
    return model;
  }

  getModels() {
    return Array.from(this.models.values());
  }

  getModel(modelId) {
    return this.models.get(modelId);
  }

  updateModelStatus(modelId, status) {
    const model = this.models.get(modelId);
    if (model) {
      model.status = status;
      model.updatedAt = new Date().toISOString();
      this.models.set(modelId, model);
      return model;
    }
    return null;
  }

  getStats() {
    const totalTasks = this.tasks.size;
    const completedTasks = Array.from(this.tasks.values()).filter(task => task.status === 'completed').length;
    const failedTasks = Array.from(this.tasks.values()).filter(task => task.status === 'failed').length;
    const processingTasks = Array.from(this.tasks.values()).filter(task => task.status === 'processing').length;
    const availableModels = Array.from(this.models.values()).filter(model => model.status === 'available').length;
    const totalModels = this.models.size;

    return {
      totalTasks,
      completedTasks,
      failedTasks,
      processingTasks,
      availableModels,
      totalModels,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = TransferAgent;