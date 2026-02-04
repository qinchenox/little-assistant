const { v4: uuidv4 } = require('uuid');

class Coordinator {
  constructor() {
    this.agents = new Map();
    this.transferAgent = null;
    this.messageQueue = [];
    this.tasks = new Map();
    this.stats = {
      totalRequests: 0,
      completedRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      lastUpdated: new Date().toISOString()
    };
  }

  registerAgent(agentId, agentType, agentInstance) {
    this.agents.set(agentId, {
      id: agentId,
      type: agentType,
      instance: agentInstance,
      status: 'online',
      registeredAt: new Date().toISOString(),
      lastHeartbeat: new Date().toISOString()
    });

    if (agentType === 'transfer') {
      this.transferAgent = agentInstance;
    }

    console.log(`Agent registered: ${agentId} (${agentType})`);
    return agentId;
  }

  unregisterAgent(agentId) {
    const agent = this.agents.get(agentId);
    if (agent) {
      this.agents.delete(agentId);
      console.log(`Agent unregistered: ${agentId} (${agent.type})`);
      return true;
    }
    return false;
  }

  getAgent(agentId) {
    return this.agents.get(agentId);
  }

  getAllAgents() {
    return Array.from(this.agents.values());
  }

  async transferToOperator(analysis) {
    try {
      const taskId = uuidv4();
      const startTime = Date.now();

      this.stats.totalRequests++;

      if (!this.transferAgent) {
        throw new Error('转接员智能体未注册');
      }

      const transferResult = await this.transferAgent.assignTask(analysis);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      this.updateStats(responseTime, transferResult.success);

      const task = {
        id: taskId,
        analysis: analysis,
        transferResult: transferResult,
        responseTime: responseTime,
        status: transferResult.success ? 'completed' : 'failed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      this.tasks.set(taskId, task);

      return {
        success: true,
        taskId: taskId,
        transferResult: transferResult,
        responseTime: responseTime
      };
    } catch (error) {
      console.error('Error transferring to operator:', error);
      this.stats.failedRequests++;
      this.stats.lastUpdated = new Date().toISOString();

      return {
        success: false,
        message: '转接任务时发生错误',
        error: error.message
      };
    }
  }

  async transferToModel(analysis) {
    try {
      const taskId = uuidv4();
      const startTime = Date.now();

      this.stats.totalRequests++;

      if (!this.transferAgent) {
        throw new Error('转接智能体未注册');
      }

      const transferResult = await this.transferAgent.assignTask(analysis);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      this.updateStats(responseTime, transferResult.success);

      const task = {
        id: taskId,
        analysis: analysis,
        transferResult: transferResult,
        responseTime: responseTime,
        status: transferResult.success ? 'completed' : 'failed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      this.tasks.set(taskId, task);

      return {
        success: true,
        taskId: taskId,
        transferResult: transferResult,
        responseTime: responseTime
      };
    } catch (error) {
      console.error('Error transferring to model:', error);
      this.stats.failedRequests++;
      this.stats.lastUpdated = new Date().toISOString();

      return {
        success: false,
        message: '转接模型时发生错误',
        error: error.message
      };
    }
  }

  updateStats(responseTime, success) {
    if (success) {
      this.stats.completedRequests++;
      this.stats.averageResponseTime = (
        (this.stats.averageResponseTime * (this.stats.completedRequests - 1) + responseTime) /
        this.stats.completedRequests
      );
    } else {
      this.stats.failedRequests++;
    }
    this.stats.lastUpdated = new Date().toISOString();
  }

  sendMessage(fromAgentId, toAgentId, message) {
    const messageId = uuidv4();
    const messageData = {
      id: messageId,
      from: fromAgentId,
      to: toAgentId,
      content: message,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.messageQueue.push(messageData);
    console.log(`Message sent from ${fromAgentId} to ${toAgentId}: ${message.type}`);

    this.processMessage(messageData);
    return messageId;
  }

  async processMessage(message) {
    try {
      const toAgent = this.agents.get(message.to);
      if (toAgent) {
        message.status = 'processing';
        message.updatedAt = new Date().toISOString();

        await this.deliverMessage(toAgent, message);

        message.status = 'delivered';
        message.updatedAt = new Date().toISOString();
      } else {
        message.status = 'failed';
        message.error = '目标智能体不存在';
        message.updatedAt = new Date().toISOString();
      }
    } catch (error) {
      console.error('Error processing message:', error);
      message.status = 'failed';
      message.error = error.message;
      message.updatedAt = new Date().toISOString();
    }
  }

  async deliverMessage(agent, message) {
    console.log(`Delivering message to ${agent.id} (${agent.type})`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  getMessageQueue() {
    return this.messageQueue;
  }

  getTasks() {
    return Array.from(this.tasks.values());
  }

  getTask(taskId) {
    return this.tasks.get(taskId);
  }

  getStats() {
    return this.stats;
  }

  getHealthStatus() {
    const agents = Array.from(this.agents.values());
    const onlineAgents = agents.filter(agent => agent.status === 'online').length;
    const totalAgents = agents.length;

    const healthStatus = {
      overall: onlineAgents === totalAgents ? 'healthy' : 'degraded',
      agents: {
        total: totalAgents,
        online: onlineAgents,
        offline: totalAgents - onlineAgents
      },
      transferAgent: this.transferAgent ? 'online' : 'offline',
      messageQueueSize: this.messageQueue.length,
      pendingTasks: Array.from(this.tasks.values()).filter(task => task.status === 'processing').length,
      timestamp: new Date().toISOString()
    };

    return healthStatus;
  }

  heartbeat(agentId) {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.lastHeartbeat = new Date().toISOString();
      agent.status = 'online';
      this.agents.set(agentId, agent);
      return true;
    }
    return false;
  }

  checkAgentHealth() {
    const now = Date.now();
    Array.from(this.agents.values()).forEach(agent => {
      const lastHeartbeat = new Date(agent.lastHeartbeat).getTime();
      if (now - lastHeartbeat > 30000) {
        agent.status = 'offline';
        this.agents.set(agent.id, agent);
        console.warn(`Agent ${agent.id} (${agent.type}) is offline`);
      }
    });
  }

  clearOldMessages() {
    const now = Date.now();
    this.messageQueue = this.messageQueue.filter(message => {
      const messageTime = new Date(message.createdAt).getTime();
      return now - messageTime < 3600000;
    });
  }

  clearOldTasks() {
    const now = Date.now();
    Array.from(this.tasks.values()).forEach((task, taskId) => {
      const taskTime = new Date(task.createdAt).getTime();
      if (now - taskTime > 86400000) {
        this.tasks.delete(taskId);
      }
    });
  }

  startMonitoring() {
    setInterval(() => {
      this.checkAgentHealth();
      this.clearOldMessages();
      this.clearOldTasks();
    }, 60000);

    console.log('Coordinator monitoring started');
  }
}

module.exports = Coordinator;