const DeepSeekAgent = require('../models/deepseek/deepseek');

class XiaoXiaoAssistant {
  constructor() {
    this.coordinator = null;
    this.deepseekAgent = new DeepSeekAgent('sk-1a9f7c3642e34f5688f4ec040333a368');
    this.tools = [];
    this.toolsPath = require('path').join(__dirname, '../models/tools/tools.json');
    this.loadTools();
  }

  setCoordinator(coordinator) {
    this.coordinator = coordinator;
  }

  async processInput(input) {
    try {
      const processedInput = await this.processInputData(input);
      const analysis = await this.analyzeRequest(processedInput);
      
      // 当useDeepModel参数为true时，强制使用DeepSeek处理
      if (input.useDeepModel || (processedInput.type === 'text' && this.deepseekAgent.validateApiKey())) {
        try {
          const deepseekResult = await this.deepseekAgent.processText(processedInput.content || '请分析我的需求');
          analysis.deepseekResponse = deepseekResult;
          return {
            success: true,
            content: deepseekResult.content,
            model: 'deepseek',
            analysis: analysis
          };
        } catch (deepseekError) {
          console.warn('DeepSeek processing failed, falling back to transfer:', deepseekError);
        }
      }
      
      const transferResult = await this.transferToModel(analysis);
      return {
        ...transferResult,
        deepseekResponse: analysis.deepseekResponse
      };
    } catch (error) {
      console.error('Error processing input:', error);
      return {
        success: false,
        message: '处理请求时发生错误',
        error: error.message
      };
    }
  }

  async processInputData(input) {
    if (input.text) {
      return {
        type: 'text',
        content: input.text,
        processed: true
      };
    } else if (input.voice) {
      return await this.processVoiceInput(input.voice);
    } else if (input.image) {
      return await this.processImageInput(input.image);
    } else if (input.file) {
      return await this.processFileInput(input.file);
    } else if (input.type) {
      switch (input.type) {
        case 'text':
          return {
            type: 'text',
            content: input.content,
            processed: true
          };
        case 'voice':
          return await this.processVoiceInput(input.content);
        case 'image':
          return await this.processImageInput(input.content);
        case 'file':
          return await this.processFileInput(input);
        default:
          throw new Error('Unsupported input type');
      }
    } else {
      throw new Error('No input data provided');
    }
  }

  async processVoiceInput(audioData) {
    try {
      console.log('Processing voice input...');
      const text = await this.convertVoiceToText(audioData);
      return {
        type: 'voice',
        original: audioData,
        content: text,
        processed: true
      };
    } catch (error) {
      console.error('Error processing voice input:', error);
      throw error;
    }
  }

  async processImageInput(imageData) {
    try {
      console.log('Processing image input...');
      const text = await this.extractTextFromImage(imageData);
      return {
        type: 'image',
        original: imageData,
        content: text,
        processed: true
      };
    } catch (error) {
      console.error('Error processing image input:', error);
      throw error;
    }
  }

  async convertVoiceToText(audioData) {
    try {
      console.log('Converting voice to text...');
      return '模拟语音转文字结果';
    } catch (error) {
      throw new Error('语音转文字失败');
    }
  }

  async extractTextFromImage(imageData) {
    try {
      console.log('Extracting text from image...');
      return '模拟图片文字提取结果';
    } catch (error) {
      throw new Error('图片文字提取失败');
    }
  }

  async processFileInput(fileData) {
    try {
      console.log('Processing file input...');
      const fileName = fileData.filename || 'unknown_file';
      const fileType = fileData.mimetype || 'application/octet-stream';
      
      console.log(`File received: ${fileName}, Type: ${fileType}`);
      
      // 根据文件类型进行不同的处理
      let processedContent = `文件处理结果：\n`;
      processedContent += `文件名：${fileName}\n`;
      processedContent += `文件类型：${fileType}\n`;
      
      // 模拟文件内容提取
      if (fileType.includes('word') || fileType.includes('doc')) {
        processedContent += `文件类型：Word文档\n`;
        processedContent += `处理方式：提取文档内容并分析`;
      } else if (fileType.includes('powerpoint') || fileType.includes('ppt')) {
        processedContent += `文件类型：PowerPoint演示文稿\n`;
        processedContent += `处理方式：提取幻灯片内容并分析`;
      } else if (fileType.includes('audio')) {
        processedContent += `文件类型：音频文件\n`;
        processedContent += `处理方式：转换为文本并分析`;
      } else if (fileType.includes('video')) {
        processedContent += `文件类型：视频文件\n`;
        processedContent += `处理方式：提取关键帧并分析`;
      } else {
        processedContent += `文件类型：其他文件\n`;
        processedContent += `处理方式：分析文件结构并提取信息`;
      }
      
      return {
        type: 'file',
        original: fileData,
        content: processedContent,
        processed: true
      };
    } catch (error) {
      console.error('Error processing file input:', error);
      throw new Error('文件处理失败');
    }
  }

  async analyzeRequest(processedInput) {
    console.log('Analyzing user request...');
    
    const analysis = {
      inputType: processedInput.type,
      content: processedInput.content,
      intent: this.determineIntent(processedInput.content),
      entities: this.extractEntities(processedInput.content),
      urgency: this.assessUrgency(processedInput.content),
      timestamp: new Date().toISOString()
    };

    return analysis;
  }

  determineIntent(content) {
    const intentKeywords = {
      'inquiry': ['咨询', '了解', '请问', '想知道'],
      'request': ['请求', '需要', '希望', '要求'],
      'feedback': ['反馈', '建议', '意见', '评价'],
      'creative': ['创意', '生成', '设计', '创作'],
      'search': ['查询', '搜索', '查找', '获取']
    };

    for (const [intent, keywords] of Object.entries(intentKeywords)) {
      if (keywords.some(keyword => content.includes(keyword))) {
        return intent;
      }
    }

    return 'general';
  }

  extractEntities(content) {
    const entities = [];
    
    if (content.includes('创意')) {
      entities.push({ type: 'creative', value: '创意相关' });
    }
    if (content.includes('信息')) {
      entities.push({ type: 'information', value: '信息相关' });
    }
    if (content.includes('技术')) {
      entities.push({ type: 'technical', value: '技术相关' });
    }
    if (content.includes('分析')) {
      entities.push({ type: 'analysis', value: '分析相关' });
    }

    return entities;
  }

  assessUrgency(content) {
    const urgentKeywords = ['紧急', '马上', '现在', '立刻'];
    const mediumKeywords = ['尽快', '希望', '期待'];

    if (urgentKeywords.some(keyword => content.includes(keyword))) {
      return 'high';
    } else if (mediumKeywords.some(keyword => content.includes(keyword))) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  async transferToModel(analysis) {
    if (this.coordinator) {
      console.log('Transferring to model via coordinator...');
      return await this.coordinator.transferToModel(analysis);
    } else {
      console.log('Direct transfer to model...');
      return {
        success: true,
        message: '请求已转接给相应模型',
        analysis: analysis
      };
    }
  }

  getStatus() {
    return {
      status: 'active',
      timestamp: new Date().toISOString(),
      coordinatorConnected: !!this.coordinator,
      deepseek: this.deepseekAgent.getStatus()
    };
  }

  configureDeepSeek(config) {
    this.deepseekAgent.updateConfig(config);
    return {
      success: true,
      message: 'DeepSeek配置更新成功',
      status: this.deepseekAgent.getStatus()
    };
  }

  getDeepSeekStatus() {
    return this.deepseekAgent.getStatus();
  }

  async testDeepSeekConnection() {
    try {
      const response = await this.deepseekAgent.processText('测试连接');
      return {
        success: true,
        message: 'DeepSeek连接测试成功',
        response: response.content.substring(0, 50) + '...'
      };
    } catch (error) {
      return {
        success: false,
        message: 'DeepSeek连接测试失败',
        error: error.message
      };
    }
  }

  deleteDeepSeekConfig() {
    try {
      const result = this.deepseekAgent.deleteConfig();
      return {
        success: result,
        message: result ? 'DeepSeek配置删除成功' : 'DeepSeek配置不存在'
      };
    } catch (error) {
      return {
        success: false,
        message: '删除DeepSeek配置时发生错误',
        error: error.message
      };
    }
  }

  // 工具配置相关方法

  loadTools() {
    try {
      const fs = require('fs');
      if (fs.existsSync(this.toolsPath)) {
        const tools = JSON.parse(fs.readFileSync(this.toolsPath, 'utf8'));
        this.tools = tools;
        console.log('Tools loaded successfully');
      }
    } catch (error) {
      console.error('Error loading tools:', error);
    }
  }

  saveTools() {
    try {
      const fs = require('fs');
      fs.writeFileSync(this.toolsPath, JSON.stringify(this.tools, null, 2));
      console.log('Tools saved successfully');
    } catch (error) {
      console.error('Error saving tools:', error);
    }
  }

  getTools() {
    return this.tools;
  }

  addTool(tool) {
    try {
      if (!tool.name || !tool.apiUrl) {
        return {
          success: false,
          message: '工具名称和API地址不能为空'
        };
      }

      const newTool = {
        id: tool.id || Date.now().toString(),
        name: tool.name,
        type: tool.type || 'api',
        apiUrl: tool.apiUrl,
        apiKey: tool.apiKey || '',
        description: tool.description || '',
        createdAt: new Date().toISOString()
      };

      this.tools.push(newTool);
      this.saveTools();

      return {
        success: true,
        message: '工具添加成功',
        tool: newTool
      };
    } catch (error) {
      return {
        success: false,
        message: '添加工具时发生错误',
        error: error.message
      };
    }
  }

  updateTool(toolId, tool) {
    try {
      const index = this.tools.findIndex(t => t.id === toolId);
      if (index === -1) {
        return {
          success: false,
          message: '工具不存在'
        };
      }

      const updatedTool = {
        ...this.tools[index],
        ...tool,
        updatedAt: new Date().toISOString()
      };

      this.tools[index] = updatedTool;
      this.saveTools();

      return {
        success: true,
        message: '工具更新成功',
        tool: updatedTool
      };
    } catch (error) {
      return {
        success: false,
        message: '更新工具时发生错误',
        error: error.message
      };
    }
  }

  deleteTool(toolId) {
    try {
      const index = this.tools.findIndex(t => t.id === toolId);
      if (index === -1) {
        return {
          success: false,
          message: '工具不存在'
        };
      }

      this.tools.splice(index, 1);
      this.saveTools();

      return {
        success: true,
        message: '工具删除成功'
      };
    } catch (error) {
      return {
        success: false,
        message: '删除工具时发生错误',
        error: error.message
      };
    }
  }

  async callTool(toolId, params = {}) {
    try {
      const tool = this.tools.find(t => t.id === toolId);
      if (!tool) {
        return {
          success: false,
          message: '工具不存在'
        };
      }

      console.log('Calling tool:', tool.name, 'with params:', params);

      // 模拟工具调用
      // 实际项目中，这里应该根据工具类型和配置进行实际的API调用
      const response = {
        success: true,
        data: {
          toolName: tool.name,
          result: '工具调用成功',
          params: params,
          timestamp: new Date().toISOString()
        }
      };

      return {
        success: true,
        message: '工具调用成功',
        response: response
      };
    } catch (error) {
      return {
        success: false,
        message: '调用工具时发生错误',
        error: error.message
      };
    }
  }
}

module.exports = XiaoXiaoAssistant;