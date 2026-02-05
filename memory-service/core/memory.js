const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class MemoryService {
  constructor() {
    this.dataPath = path.join(__dirname, '../../data');
    this.conversationsPath = path.join(this.dataPath, 'conversations.json');
    this.feedbackPath = path.join(this.dataPath, 'feedback.json');
    this.improvementsPath = path.join(this.dataPath, 'improvements.json');
    this.knowledgePath = path.join(this.dataPath, 'knowledge.json');
    this.analyticsPath = path.join(this.dataPath, 'analytics.json');
    this.initialize();
  }

  // 初始化数据存储
  initialize() {
    if (!fs.existsSync(this.dataPath)) {
      fs.mkdirSync(this.dataPath, { recursive: true });
    }

    // 初始化对话历史文件
    if (!fs.existsSync(this.conversationsPath)) {
      fs.writeFileSync(this.conversationsPath, JSON.stringify([]));
    }

    // 初始化反馈文件
    if (!fs.existsSync(this.feedbackPath)) {
      fs.writeFileSync(this.feedbackPath, JSON.stringify([]));
    }

    // 初始化改进建议文件
    if (!fs.existsSync(this.improvementsPath)) {
      fs.writeFileSync(this.improvementsPath, JSON.stringify([]));
    }

    // 初始化知识库文件
    if (!fs.existsSync(this.knowledgePath)) {
      fs.writeFileSync(this.knowledgePath, JSON.stringify({
        commonQuestions: [],
        bestPractices: [],
        improvementHistory: []
      }));
    }

    // 初始化分析数据文件
    if (!fs.existsSync(this.analyticsPath)) {
      fs.writeFileSync(this.analyticsPath, JSON.stringify({
        dailyStats: [],
        trends: {},
        lastUpdated: new Date().toISOString()
      }));
    }
  }

  // 保存对话历史
  saveConversation(conversation) {
    try {
      const conversations = this.getConversations();
      const newConversation = {
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        ...conversation
      };
      
      // 限制对话历史数量，保持系统性能
      const maxConversations = 1000;
      if (conversations.length >= maxConversations) {
        conversations.shift(); // 移除最旧的对话
      }
      
      conversations.push(newConversation);
      fs.writeFileSync(this.conversationsPath, JSON.stringify(conversations));
      
      // 更新分析数据
      this.updateAnalytics();
      
      return newConversation;
    } catch (error) {
      console.error('Error saving conversation:', error);
      throw error;
    }
  }

  // 获取对话历史
  getConversations() {
    try {
      const data = fs.readFileSync(this.conversationsPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting conversations:', error);
      return [];
    }
  }

  // 获取最近的对话
  getRecentConversations(limit = 50) {
    try {
      const conversations = this.getConversations();
      return conversations.slice(-limit).reverse();
    } catch (error) {
      console.error('Error getting recent conversations:', error);
      return [];
    }
  }

  // 保存用户反馈
  saveFeedback(feedback) {
    try {
      const feedbacks = this.getFeedback();
      const newFeedback = {
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        ...feedback
      };
      feedbacks.push(newFeedback);
      
      // 限制反馈数量
      const maxFeedbacks = 2000;
      if (feedbacks.length >= maxFeedbacks) {
        feedbacks.shift();
      }
      
      fs.writeFileSync(this.feedbackPath, JSON.stringify(feedbacks));
      
      // 分析反馈并生成改进建议
      this.analyzeFeedback(newFeedback);
      
      // 更新知识库
      this.updateKnowledgeBase(newFeedback);
      
      // 更新分析数据
      this.updateAnalytics();
      
      return newFeedback;
    } catch (error) {
      console.error('Error saving feedback:', error);
      throw error;
    }
  }

  // 获取用户反馈
  getFeedback() {
    try {
      const data = fs.readFileSync(this.feedbackPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting feedback:', error);
      return [];
    }
  }

  // 分析反馈并生成改进建议
  analyzeFeedback(feedback) {
    try {
      const improvements = this.getImprovements();
      
      // 基于反馈类型生成改进建议
      let improvement = null;
      
      if (feedback.rating < 3) {
        // 低评分反馈，生成改进建议
        improvement = {
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          type: 'improvement',
          feedbackId: feedback.id,
          conversationId: feedback.conversationId,
          issue: feedback.comment || '用户反馈评分低',
          suggestion: this.generateSuggestion(feedback),
          priority: this.calculatePriority(feedback),
          status: 'pending'
        };
        improvements.push(improvement);
        fs.writeFileSync(this.improvementsPath, JSON.stringify(improvements));
      } else if (feedback.rating >= 4) {
        // 高评分反馈，记录成功案例
        const knowledge = this.getKnowledgeBase();
        knowledge.bestPractices.push({
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          feedbackId: feedback.id,
          botReply: feedback.botReply,
          comment: feedback.comment || '用户反馈评分高',
          rating: feedback.rating
        });
        this.saveKnowledgeBase(knowledge);
      }
      
      return improvement;
    } catch (error) {
      console.error('Error analyzing feedback:', error);
      throw error;
    }
  }

  // 计算改进建议优先级
  calculatePriority(feedback) {
    if (feedback.rating === 1) {
      return 'high';
    } else if (feedback.rating === 2) {
      return 'medium';
    }
    return 'low';
  }

  // 生成改进建议
  generateSuggestion(feedback) {
    // 基于反馈内容生成改进建议
    if (feedback.comment.includes('不理解') || feedback.comment.includes('没明白')) {
      return '改进对用户问题的理解能力，增加更多追问和澄清的逻辑。';
    } else if (feedback.comment.includes('不准确') || feedback.comment.includes('错误')) {
      return '提高信息的准确性，增加事实核查的步骤。';
    } else if (feedback.comment.includes('慢') || feedback.comment.includes('延迟')) {
      return '优化回复速度，考虑缓存常见问题的回复。';
    } else if (feedback.comment.includes('无关') || feedback.comment.includes('不相关')) {
      return '提高回复的相关性，确保回答直接针对用户问题。';
    } else if (feedback.comment.includes('重复') || feedback.comment.includes('啰嗦')) {
      return '优化回复简洁性，避免重复内容。';
    } else {
      return '基于用户反馈，整体改进回复质量和相关性。';
    }
  }

  // 获取改进建议
  getImprovements() {
    try {
      const data = fs.readFileSync(this.improvementsPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting improvements:', error);
      return [];
    }
  }

  // 更新改进建议状态
  updateImprovementStatus(id, status) {
    try {
      const improvements = this.getImprovements();
      const index = improvements.findIndex(item => item.id === id);
      if (index !== -1) {
        improvements[index].status = status;
        improvements[index].updatedAt = new Date().toISOString();
        fs.writeFileSync(this.improvementsPath, JSON.stringify(improvements));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating improvement status:', error);
      return false;
    }
  }

  // 获取知识库
  getKnowledgeBase() {
    try {
      const data = fs.readFileSync(this.knowledgePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting knowledge base:', error);
      return {
        commonQuestions: [],
        bestPractices: [],
        improvementHistory: []
      };
    }
  }

  // 保存知识库
  saveKnowledgeBase(knowledge) {
    try {
      fs.writeFileSync(this.knowledgePath, JSON.stringify(knowledge));
      return true;
    } catch (error) {
      console.error('Error saving knowledge base:', error);
      return false;
    }
  }

  // 更新知识库
  updateKnowledgeBase(feedback) {
    try {
      const knowledge = this.getKnowledgeBase();
      
      // 分析用户问题模式
      if (feedback.botReply) {
        // 这里可以添加更复杂的分析逻辑
        // 例如提取常见问题模式、回复模式等
      }
      
      this.saveKnowledgeBase(knowledge);
    } catch (error) {
      console.error('Error updating knowledge base:', error);
    }
  }

  // 分析对话数据，生成统计信息
  analyzeConversations() {
    try {
      const conversations = this.getConversations();
      const feedbacks = this.getFeedback();
      const improvements = this.getImprovements();
      
      // 计算平均评分
      const ratedFeedbacks = feedbacks.filter(f => f.rating);
      const averageRating = ratedFeedbacks.length > 0 
        ? ratedFeedbacks.reduce((sum, f) => sum + f.rating, 0) / ratedFeedbacks.length 
        : 0;
      
      // 分析常见问题
      const commonIssues = this.identifyCommonIssues(feedbacks);
      
      // 分析对话长度和响应时间
      const conversationStats = this.analyzeConversationStats(conversations);
      
      // 分析改进建议状态
      const improvementStats = this.analyzeImprovementStats(improvements);
      
      // 分析评分分布
      const ratingDistribution = this.analyzeRatingDistribution(feedbacks);
      
      return {
        totalConversations: conversations.length,
        totalFeedbacks: feedbacks.length,
        totalImprovements: improvements.length,
        averageRating: averageRating.toFixed(2),
        commonIssues,
        conversationStats,
        improvementStats,
        ratingDistribution,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error analyzing conversations:', error);
      return null;
    }
  }

  // 分析评分分布
  analyzeRatingDistribution(feedbacks) {
    const distribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    };
    
    feedbacks.forEach(feedback => {
      if (feedback.rating && distribution.hasOwnProperty(feedback.rating)) {
        distribution[feedback.rating]++;
      }
    });
    
    return distribution;
  }

  // 分析改进建议统计
  analyzeImprovementStats(improvements) {
    const stats = {
      total: improvements.length,
      pending: 0,
      inProgress: 0,
      completed: 0,
      highPriority: 0,
      mediumPriority: 0,
      lowPriority: 0
    };
    
    improvements.forEach(improvement => {
      if (improvement.status === 'pending') {
        stats.pending++;
      } else if (improvement.status === 'inProgress') {
        stats.inProgress++;
      } else if (improvement.status === 'completed') {
        stats.completed++;
      }
      
      if (improvement.priority === 'high') {
        stats.highPriority++;
      } else if (improvement.priority === 'medium') {
        stats.mediumPriority++;
      } else if (improvement.priority === 'low') {
        stats.lowPriority++;
      }
    });
    
    return stats;
  }

  // 识别常见问题
  identifyCommonIssues(feedbacks) {
    const issues = {};
    feedbacks.forEach(feedback => {
      if (feedback.comment) {
        // 简单的关键词分析
        const keywords = ['不理解', '不准确', '慢', '错误', '无关', '重复', '复杂', '模糊', '不清楚'];
        keywords.forEach(keyword => {
          if (feedback.comment.includes(keyword)) {
            if (!issues[keyword]) {
              issues[keyword] = 0;
            }
            issues[keyword]++;
          }
        });
      }
    });
    
    // 转换为数组并排序
    return Object.entries(issues)
      .map(([issue, count]) => ({ issue, count }))
      .sort((a, b) => b.count - a.count);
  }

  // 分析对话统计信息
  analyzeConversationStats(conversations) {
    const totalLength = conversations.length;
    const avgMessages = totalLength > 0 
      ? conversations.reduce((sum, conv) => sum + (conv.messages?.length || 0), 0) / totalLength 
      : 0;
    
    const avgWordsPerMessage = totalLength > 0 
      ? conversations.reduce((sum, conv) => {
          const totalWords = conv.messages?.reduce((msgSum, msg) => {
            return msgSum + (msg.content?.split(' ').length || 0);
          }, 0) || 0;
          return sum + totalWords;
        }, 0) / totalLength 
      : 0;
    
    return {
      totalLength,
      avgMessages: avgMessages.toFixed(2),
      avgWordsPerMessage: avgWordsPerMessage.toFixed(2)
    };
  }

  // 更新分析数据
  updateAnalytics() {
    try {
      const analytics = this.getAnalytics();
      const today = new Date().toISOString().split('T')[0];
      
      // 更新每日统计
      const dailyStats = analytics.dailyStats || [];
      let todayStats = dailyStats.find(stat => stat.date === today);
      
      if (!todayStats) {
        todayStats = {
          date: today,
          conversations: 0,
          feedbacks: 0,
          improvements: 0,
          avgRating: 0
        };
        dailyStats.push(todayStats);
      }
      
      // 更新统计数据
      const feedbacks = this.getFeedback();
      const todayFeedbacks = feedbacks.filter(f => f.createdAt.startsWith(today));
      todayStats.feedbacks = todayFeedbacks.length;
      
      if (todayFeedbacks.length > 0) {
        todayStats.avgRating = (todayFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / todayFeedbacks.length).toFixed(2);
      }
      
      // 限制每日统计数据数量
      if (dailyStats.length > 90) {
        dailyStats.shift();
      }
      
      analytics.dailyStats = dailyStats;
      analytics.lastUpdated = new Date().toISOString();
      
      this.saveAnalytics(analytics);
    } catch (error) {
      console.error('Error updating analytics:', error);
    }
  }

  // 获取分析数据
  getAnalytics() {
    try {
      const data = fs.readFileSync(this.analyticsPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting analytics:', error);
      return {
        dailyStats: [],
        trends: {},
        lastUpdated: new Date().toISOString()
      };
    }
  }

  // 保存分析数据
  saveAnalytics(analytics) {
    try {
      fs.writeFileSync(this.analyticsPath, JSON.stringify(analytics));
      return true;
    } catch (error) {
      console.error('Error saving analytics:', error);
      return false;
    }
  }

  // 获取记忆库状态
  getStatus() {
    return {
      status: 'active',
      totalConversations: this.getConversations().length,
      totalFeedbacks: this.getFeedback().length,
      totalImprovements: this.getImprovements().length,
      totalKnowledgeItems: this.getKnowledgeBase().bestPractices.length,
      lastUpdated: new Date().toISOString()
    };
  }

  // 生成改进报告
  generateImprovementReport() {
    try {
      const analytics = this.analyzeConversations();
      const improvements = this.getImprovements();
      const recentFeedbacks = this.getFeedback().slice(-50);
      
      return {
        summary: {
          totalConversations: analytics.totalConversations,
          totalFeedbacks: analytics.totalFeedbacks,
          averageRating: analytics.averageRating,
          improvementRate: this.calculateImprovementRate()
        },
        topIssues: analytics.commonIssues.slice(0, 5),
        pendingImprovements: improvements.filter(i => i.status === 'pending').slice(0, 10),
        recentFeedback: recentFeedbacks,
        recommendations: this.generateRecommendations(analytics),
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating improvement report:', error);
      return null;
    }
  }

  // 计算改进率
  calculateImprovementRate() {
    try {
      const feedbacks = this.getFeedback();
      const recentFeedbacks = feedbacks.slice(-100);
      const olderFeedbacks = feedbacks.slice(-200, -100);
      
      if (recentFeedbacks.length === 0 || olderFeedbacks.length === 0) {
        return 'N/A';
      }
      
      const recentAvg = recentFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / recentFeedbacks.length;
      const olderAvg = olderFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / olderFeedbacks.length;
      
      const improvementRate = ((recentAvg - olderAvg) / olderAvg * 100).toFixed(2);
      return improvementRate + '%';
    } catch (error) {
      console.error('Error calculating improvement rate:', error);
      return 'N/A';
    }
  }

  // 生成改进建议
  generateRecommendations(analytics) {
    const recommendations = [];
    
    // 基于评分分布生成建议
    if (analytics.ratingDistribution[1] > analytics.ratingDistribution[5]) {
      recommendations.push('紧急改进回复质量，特别是针对低评分反馈的问题。');
    }
    
    // 基于常见问题生成建议
    if (analytics.commonIssues.length > 0) {
      const topIssue = analytics.commonIssues[0];
      recommendations.push(`重点解决"${topIssue.issue}"问题，已收到${topIssue.count}次相关反馈。`);
    }
    
    // 基于改进建议状态生成建议
    if (analytics.improvementStats.pending > analytics.improvementStats.completed) {
      recommendations.push('加快处理待处理的改进建议，提高系统整体质量。');
    }
    
    return recommendations;
  }

  // 清理旧数据
  cleanupOldData() {
    try {
      // 清理旧对话
      const conversations = this.getConversations();
      const maxConversations = 1000;
      if (conversations.length > maxConversations) {
        const cleanedConversations = conversations.slice(-maxConversations);
        fs.writeFileSync(this.conversationsPath, JSON.stringify(cleanedConversations));
      }
      
      // 清理旧反馈
      const feedbacks = this.getFeedback();
      const maxFeedbacks = 2000;
      if (feedbacks.length > maxFeedbacks) {
        const cleanedFeedbacks = feedbacks.slice(-maxFeedbacks);
        fs.writeFileSync(this.feedbackPath, JSON.stringify(cleanedFeedbacks));
      }
      
      // 清理旧改进建议
      const improvements = this.getImprovements();
      const maxImprovements = 500;
      if (improvements.length > maxImprovements) {
        // 保留未完成的改进建议，只清理已完成的
        const pendingImprovements = improvements.filter(i => i.status !== 'completed');
        const completedImprovements = improvements.filter(i => i.status === 'completed').slice(-(maxImprovements - pendingImprovements.length));
        const cleanedImprovements = [...pendingImprovements, ...completedImprovements];
        fs.writeFileSync(this.improvementsPath, JSON.stringify(cleanedImprovements));
      }
      
      return true;
    } catch (error) {
      console.error('Error cleaning up old data:', error);
      return false;
    }
  }
}

module.exports = MemoryService;