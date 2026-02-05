const https = require('https');
const fs = require('fs');
const path = require('path');

class DeepSeekAgent {
  constructor(apiKey, baseUrl = 'https://api.deepseek.com/v1') {
    this.configPath = path.join(__dirname, 'config.json');
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.model = 'deepseek-chat';
    this.prompt = '你是一个专业的需求分析助手，需要分析用户的需求并提供准确的回应。回应要简洁明了，避免使用不必要的符号。';
    this.loadConfig();
  }

  async processText(text, options = {}) {
    try {
      console.log('Processing text with DeepSeek:', text.substring(0, 50) + '...');
      
      const response = await this.callApi({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: this.prompt
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 1024,
        ...options
      });

      return {
        success: true,
        content: response.choices[0].message.content,
        usage: response.usage,
        model: response.model
      };
    } catch (error) {
      console.error('Error processing text with DeepSeek:', error);
      throw new Error(`DeepSeek API error: ${error.message}`);
    }
  }

  async callApi(payload) {
    return new Promise((resolve, reject) => {
      // 适配阿里云百炼API格式
      const alibabaPayload = {
        model: this.model,
        messages: payload.messages,
        temperature: payload.temperature || 0.7,
        max_tokens: payload.max_tokens || 1024
      };
      
      const data = JSON.stringify(alibabaPayload);
      const url = new URL('/chat/completions', this.baseUrl);
      
      const options = {
        hostname: url.hostname,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Length': Buffer.byteLength(data)
        }
      };

      const req = https.request(options, (res) => {
        let responseData = '';

        res.on('data', (chunk) => {
          responseData += chunk;
        });

        res.on('end', () => {
          if (res.statusCode === 200) {
            try {
              const response = JSON.parse(responseData);
              // 确保返回格式与DeepSeek一致
              resolve(response);
            } catch (error) {
              reject(new Error('Invalid JSON response'));
            }
          } else {
            reject(new Error(`API request failed with status ${res.statusCode}: ${responseData}`));
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.write(data);
      req.end();
    });
  }

  validateApiKey() {
    return !!this.apiKey && this.apiKey.length > 0;
  }

  getStatus() {
    return {
      status: this.validateApiKey() ? 'ready' : 'not_configured',
      model: this.model,
      baseUrl: this.baseUrl,
      apiKey: this.apiKey,
      prompt: this.prompt
    };
  }

  updateConfig(config) {
    if (config.apiKey) {
      this.apiKey = config.apiKey;
    }
    if (config.baseUrl) {
      this.baseUrl = config.baseUrl;
    }
    if (config.model) {
      this.model = config.model;
    }
    if (config.prompt) {
      this.prompt = config.prompt;
    }
    this.saveConfig();
  }

  saveConfig() {
    try {
      const config = {
        apiKey: this.apiKey,
        baseUrl: this.baseUrl,
        model: this.model,
        prompt: this.prompt
      };
      fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));
      console.log('DeepSeek config saved successfully');
    } catch (error) {
      console.error('Error saving DeepSeek config:', error);
    }
  }

  loadConfig() {
    try {
      if (fs.existsSync(this.configPath)) {
        const config = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
        if (config.apiKey) {
          this.apiKey = config.apiKey;
        }
        if (config.baseUrl) {
          this.baseUrl = config.baseUrl;
        }
        if (config.model) {
          this.model = config.model;
        }
        if (config.prompt) {
          this.prompt = config.prompt;
        }
        console.log('DeepSeek config loaded successfully');
      }
    } catch (error) {
      console.error('Error loading DeepSeek config:', error);
    }
  }

  deleteConfig() {
    try {
      if (fs.existsSync(this.configPath)) {
        fs.unlinkSync(this.configPath);
        this.apiKey = '';
        this.baseUrl = 'https://api.deepseek.com/v1';
        this.model = 'deepseek-chat';
        console.log('DeepSeek config deleted successfully');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting DeepSeek config:', error);
      return false;
    }
  }
}

module.exports = DeepSeekAgent;