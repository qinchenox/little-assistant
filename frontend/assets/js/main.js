document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    checkLoginStatus();
    
    // 初始化
    initTabs();
    initEventListeners();
    checkSystemStatus();

    // 标签页切换
    function initTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const tab = this.dataset.tab;
                
                // 更新标签按钮状态
                tabBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');

                // 更新内容区域
                const tabContents = document.querySelectorAll('.tab-content');
                tabContents.forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tab}-tab`).classList.add('active');
            });
        });
    }

    // 事件监听器
    function initEventListeners() {
        // 发送消息按钮
        document.getElementById('sendMessage').addEventListener('click', sendMessage);

        // 文字输入回车发送
        document.getElementById('textInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        // 清空聊天记录
        document.getElementById('clearChat').addEventListener('click', clearChat);

        // 语音录制
        document.getElementById('startRecord').addEventListener('click', startRecording);
        document.getElementById('stopRecord').addEventListener('click', stopRecording);

        // 图片上传预览
        document.getElementById('imageInput').addEventListener('change', previewImage);

        // 文件上传预览
        document.getElementById('fileInput').addEventListener('change', previewFile);

        // 快速操作按钮
        document.querySelectorAll('.quick-action').forEach(btn => {
            btn.addEventListener('click', function() {
                const text = this.textContent.trim();
                document.getElementById('textInput').value = text;
                switchToTab('text');
                sendMessage();
            });
        });
    }

    // 发送消息函数已移至文件末尾，包含认证令牌支持

    // 添加消息到聊天窗口
    function addMessage(type, content) {
        const chatBody = document.getElementById('chatBody');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;

        const now = new Date();
        const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${content}</p>
                <span class="message-time">${time}</span>
            </div>
        `;

        chatBody.appendChild(messageDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    // 清空聊天记录
    function clearChat() {
        if (confirm('确定要清空聊天记录吗？')) {
            document.getElementById('chatBody').innerHTML = `
                <div class="message bot-message">
                    <div class="message-content">
                        <p>您好！我是小小助手，专门分析您的需求并调动合适的模型为您提供回应。</p>
                        <span class="message-time">刚刚</span>
                    </div>
                </div>
            `;
        }
    }

    // 切换到指定标签页
    function switchToTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            if (btn.dataset.tab === tab) {
                btn.click();
            }
        });
    }

    // 开始录音
    function startRecording() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('您的浏览器不支持语音录制');
            return;
        }

        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                window.mediaRecorder = new MediaRecorder(stream);
                window.audioChunks = [];

                window.mediaRecorder.addEventListener('dataavailable', event => {
                    window.audioChunks.push(event.data);
                });

                window.mediaRecorder.addEventListener('stop', () => {
                    const audioBlob = new Blob(window.audioChunks, { type: 'audio/wav' });
                    window.recordedAudio = audioBlob;
                    document.getElementById('recordingStatus').textContent = '录音完成，点击发送';
                });

                window.mediaRecorder.start();
                document.getElementById('startRecord').disabled = true;
                document.getElementById('stopRecord').disabled = false;
                document.getElementById('recordingStatus').textContent = '正在录音...';
            })
            .catch(error => {
                console.error('录音失败:', error);
                alert('录音权限被拒绝');
            });
    }

    // 停止录音
    function stopRecording() {
        if (window.mediaRecorder && window.mediaRecorder.state === 'recording') {
            window.mediaRecorder.stop();
            window.mediaRecorder.stream.getTracks().forEach(track => track.stop());
            document.getElementById('startRecord').disabled = false;
            document.getElementById('stopRecord').disabled = true;
        }
    }

    // 预览图片
    function previewImage(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            const imagePreview = document.getElementById('imagePreview');
            imagePreview.innerHTML = `
                <img src="${e.target.result}" alt="预览">
                <button class="remove-image" onclick="removeImage()">
                    <i class="fas fa-times"></i>
                </button>
            `;
            window.selectedImage = file;
        };
        reader.readAsDataURL(file);
    }

    // 移除图片
    window.removeImage = function() {
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('imageInput').value = '';
        window.selectedImage = null;
    };

    // 文件预览
    function previewFile(event) {
        const file = event.target.files[0];
        if (!file) return;

        const filePreview = document.getElementById('filePreview');
        filePreview.innerHTML = `
            <div class="file-info">
                <i class="fas fa-file"></i>
                <span>${file.name}</span>
                <span class="file-size">${formatFileSize(file.size)}</span>
                <button class="remove-file" onclick="removeFile()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        window.selectedFile = file;
    }

    // 移除文件
    window.removeFile = function() {
        document.getElementById('filePreview').innerHTML = '';
        document.getElementById('fileInput').value = '';
        window.selectedFile = null;
    };

    // 格式化文件大小
    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    }

    // 显示加载状态
    function showLoading() {
        document.getElementById('loadingOverlay').classList.add('active');
    }

    // 隐藏加载状态
    function hideLoading() {
        document.getElementById('loadingOverlay').classList.remove('active');
    }

    // 检查系统状态
    async function checkSystemStatus() {
        try {
            const response = await fetch('http://localhost:3000/health');
            if (response.ok) {
                const data = await response.json();
                console.log('系统状态:', data);
            }
        } catch (error) {
            console.error('检查系统状态失败:', error);
        }
    }

    // 更新最近对话
    function updateRecentChats(message) {
        const recentChats = document.getElementById('recentChats');
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-item';
        
        const now = new Date();
        const time = `${now.getMonth() + 1}/${now.getDate()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        chatItem.innerHTML = `
            <div class="chat-preview">${message}</div>
            <div class="chat-time">${time}</div>
        `;

        // 清空"暂无对话记录"提示
        if (recentChats.querySelector('.no-chats')) {
            recentChats.innerHTML = '';
        }

        // 添加到最前面
        recentChats.insertBefore(chatItem, recentChats.firstChild);

        // 限制最多显示5条
        const chatItems = recentChats.querySelectorAll('.chat-item');
        if (chatItems.length > 5) {
            chatItems[chatItems.length - 1].remove();
        }
    }

    // 模拟系统状态更新
    setInterval(() => {
        const statusIndicators = document.querySelectorAll('.status-indicator');
        statusIndicators.forEach(indicator => {
            if (Math.random() > 0.95) {
                indicator.classList.remove('online');
                indicator.classList.add('offline');
            } else {
                indicator.classList.remove('offline');
                indicator.classList.add('online');
            }
        });
    }, 30000);

    // 检查登录状态
    function checkLoginStatus() {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        
        if (token && user) {
            const parsedUser = JSON.parse(user);
            updateUserInfo(parsedUser);
        } else {
            showLoginButton();
        }
    }

    // 更新用户信息
    function updateUserInfo(user) {
        const userInfoDiv = document.getElementById('userInfo');
        const authActionsDiv = document.getElementById('authActions');
        const adminConfigSection = document.getElementById('adminConfigSection');
        
        userInfoDiv.innerHTML = `
            <div class="user-menu">
                <span>${user.username} (${user.role === 'admin' ? '管理员' : '客户'})</span>
                <div class="user-dropdown">
                    <a href="#" onclick="showProfile()">个人资料</a>
                    <a href="#" onclick="logout()" class="logout">退出登录</a>
                </div>
            </div>
        `;
        
        authActionsDiv.innerHTML = '';
        
        // 显示管理员配置界面
        if (user.role === 'admin') {
            adminConfigSection.style.display = 'block';
            initAdminConfig();
        } else {
            adminConfigSection.style.display = 'none';
        }
    }

    // 显示登录按钮
    function showLoginButton() {
        const userInfoDiv = document.getElementById('userInfo');
        const authActionsDiv = document.getElementById('authActions');
        
        userInfoDiv.innerHTML = `
            <span class="status-indicator online"></span>
            <span>系统在线</span>
        `;
        
        authActionsDiv.innerHTML = `
            <a href="login.html" class="btn btn-secondary">
                <i class="fas fa-sign-in-alt"></i> 登录
            </a>
        `;
    }

    // 显示个人资料
    window.showProfile = function() {
        const user = JSON.parse(localStorage.getItem('user'));
        alert(`用户名: ${user.username}\n角色: ${user.role === 'admin' ? '管理员' : '客户'}\n上次登录: ${new Date(user.lastLogin).toLocaleString()}`);
    };

    // 退出登录
    window.logout = function() {
        if (confirm('确定要退出登录吗？')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        }
    };

    // 初始化管理员配置
  function initAdminConfig() {
    // 加载DeepSeek状态
    loadDeepSeekStatus();
    
    // 绑定保存配置按钮
    const saveConfigBtn = document.getElementById('saveDeepSeekConfig');
    if (saveConfigBtn) {
      saveConfigBtn.addEventListener('click', saveDeepSeekConfig);
    }
    
    // 绑定测试连接按钮
    const testConnectionBtn = document.getElementById('testDeepSeekConnection');
    if (testConnectionBtn) {
      testConnectionBtn.addEventListener('click', testDeepSeekConnection);
    }
    
    // 绑定删除配置按钮
    const deleteConfigBtn = document.getElementById('deleteDeepSeekConfig');
    if (deleteConfigBtn) {
      deleteConfigBtn.addEventListener('click', deleteDeepSeekConfig);
    }
    
    // 初始化工具配置
    initToolConfig();
    
    // 初始化记忆库管理
    initMemoryManagement();
  }

  // 初始化记忆库管理
  function initMemoryManagement() {
    const memoryManagementSection = document.getElementById('memoryManagementSection');
    if (memoryManagementSection) {
      memoryManagementSection.style.display = 'block';
    }
    
    // 加载记忆库状态
    loadMemoryStatus();
    
    // 绑定刷新状态按钮
    const refreshBtn = document.getElementById('refreshMemoryStatus');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', loadMemoryStatus);
    }
    
    // 绑定生成改进报告按钮
    const generateReportBtn = document.getElementById('generateImprovementReport');
    if (generateReportBtn) {
      generateReportBtn.addEventListener('click', generateImprovementReport);
    }
    
    // 绑定清理旧数据按钮
    const cleanupBtn = document.getElementById('cleanupMemoryData');
    if (cleanupBtn) {
      cleanupBtn.addEventListener('click', cleanupMemoryData);
    }
  }

  // 加载记忆库状态
  async function loadMemoryStatus() {
    try {
      showLoading();
      
      const token = localStorage.getItem('token');
      const response = await fetch('/api/memory/reports/improvement', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      if (result.success) {
        const report = result.data;
        
        // 更新状态显示
        document.getElementById('memoryTotalConversations').textContent = report.summary.totalConversations || 0;
        document.getElementById('memoryTotalFeedbacks').textContent = report.summary.totalFeedbacks || 0;
        document.getElementById('memoryTotalImprovements').textContent = report.pendingImprovements?.length || 0;
        
        // 获取知识库数据
        const knowledgeResponse = await fetch('/api/memory/knowledge', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const knowledgeResult = await knowledgeResponse.json();
        if (knowledgeResult.success) {
          const knowledge = knowledgeResult.data;
          document.getElementById('memoryTotalKnowledge').textContent = knowledge.bestPractices?.length || 0;
        }
        
        // 更新评分和改进率
        document.getElementById('memoryAverageRating').textContent = report.summary.averageRating || '0.0';
        document.getElementById('memoryImprovementRate').textContent = report.summary.improvementRate || '0%';
        
        // 加载最近反馈
        loadRecentFeedbacks();
      }
    } catch (error) {
      console.error('加载记忆库状态失败:', error);
    } finally {
      hideLoading();
    }
  }

  // 加载最近反馈
  async function loadRecentFeedbacks() {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/memory/feedback', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      if (result.success) {
        const feedbacks = result.data.slice(-10).reverse();
        const feedbackList = document.getElementById('recentFeedbacks');
        
        if (feedbacks.length === 0) {
          feedbackList.innerHTML = '<p class="no-data">暂无反馈数据</p>';
          return;
        }
        
        feedbackList.innerHTML = feedbacks.map(feedback => {
          const ratingStars = Array(5).fill().map((_, index) => {
            return `<i class="fas fa-star ${index < feedback.rating ? 'active' : ''}"></i>`;
          }).join('');
          
          return `
            <div class="feedback-item">
              <div class="feedback-item-header">
                <div class="feedback-item-rating">
                  ${ratingStars}
                </div>
                <div class="feedback-item-date">
                  ${new Date(feedback.createdAt).toLocaleString('zh-CN')}
                </div>
              </div>
              <div class="feedback-item-comment">
                ${feedback.comment || '无评论'}
              </div>
            </div>
          `;
        }).join('');
      }
    } catch (error) {
      console.error('加载最近反馈失败:', error);
    }
  }

  // 生成改进报告
  async function generateImprovementReport() {
    try {
      showLoading();
      
      const token = localStorage.getItem('token');
      const response = await fetch('/api/memory/reports/improvement', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      if (result.success) {
        const report = result.data;
        
        // 显示报告内容
        let reportContent = `
          <h4>改进报告 - ${new Date(report.generatedAt).toLocaleString('zh-CN')}</h4>
          <h5>摘要</h5>
          <ul>
            <li>对话总数: ${report.summary.totalConversations}</li>
            <li>反馈总数: ${report.summary.totalFeedbacks}</li>
            <li>平均评分: ${report.summary.averageRating}</li>
            <li>改进率: ${report.summary.improvementRate}</li>
          </ul>
        `;
        
        if (report.topIssues && report.topIssues.length > 0) {
          reportContent += `
            <h5>主要问题</h5>
            <ul>
              ${report.topIssues.map(issue => `<li>${issue.issue}: ${issue.count}次</li>`).join('')}
            </ul>
          `;
        }
        
        if (report.recommendations && report.recommendations.length > 0) {
          reportContent += `
            <h5>改进建议</h5>
            <ul>
              ${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
          `;
        }
        
        alert(reportContent);
      } else {
        alert('生成改进报告失败');
      }
    } catch (error) {
      console.error('生成改进报告失败:', error);
      alert('生成改进报告时发生错误');
    } finally {
      hideLoading();
    }
  }

  // 清理旧数据
  async function cleanupMemoryData() {
    if (!confirm('确定要清理旧数据吗？这将删除部分历史记录以优化系统性能。')) {
      return;
    }
    
    try {
      showLoading();
      
      const token = localStorage.getItem('token');
      const response = await fetch('/api/memory/cleanup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      if (result.success) {
        alert('旧数据清理成功！');
        // 刷新状态
        loadMemoryStatus();
      } else {
        alert('旧数据清理失败');
      }
    } catch (error) {
      console.error('清理旧数据失败:', error);
      alert('清理旧数据时发生错误');
    } finally {
      hideLoading();
    }
  }

  // 初始化工具配置
  function initToolConfig() {
    const toolConfigSection = document.getElementById('toolConfigSection');
    const addToolBtn = document.getElementById('addToolBtn');
    
    if (toolConfigSection) {
      toolConfigSection.style.display = 'block';
    }
    
    if (addToolBtn) {
      addToolBtn.addEventListener('click', openToolModal);
    }
    
    loadTools();
  }

  // 打开工具模态框
  function openToolModal(tool = null) {
    const modal = document.getElementById('toolModal');
    const modalTitle = document.getElementById('modalTitle');
    const toolName = document.getElementById('toolName');
    const toolType = document.getElementById('toolType');
    const toolApiUrl = document.getElementById('toolApiUrl');
    const toolApiKey = document.getElementById('toolApiKey');
    const toolDescription = document.getElementById('toolDescription');
    
    if (tool) {
      modalTitle.textContent = '编辑工具';
      toolName.value = tool.name;
      toolType.value = tool.type;
      toolApiUrl.value = tool.apiUrl;
      toolApiKey.value = tool.apiKey;
      toolDescription.value = tool.description;
      window.currentToolId = tool.id;
    } else {
      modalTitle.textContent = '添加工具';
      toolName.value = '';
      toolType.value = 'api';
      toolApiUrl.value = '';
      toolApiKey.value = '';
      toolDescription.value = '';
      window.currentToolId = null;
    }
    
    modal.classList.add('active');
  }

  // 关闭工具模态框
  window.closeToolModal = function() {
    const modal = document.getElementById('toolModal');
    modal.classList.remove('active');
    window.currentToolId = null;
  }

  // 保存工具配置
  window.saveTool = function() {
    const toolName = document.getElementById('toolName').value;
    const toolType = document.getElementById('toolType').value;
    const toolApiUrl = document.getElementById('toolApiUrl').value;
    const toolApiKey = document.getElementById('toolApiKey').value;
    const toolDescription = document.getElementById('toolDescription').value;
    
    if (!toolName) {
      alert('请填写工具名称');
      return;
    }
    
    // 对于某些工具类型，API地址是可选的
    const requiredToolTypes = ['api', 'model', 'service'];
    if (requiredToolTypes.includes(toolType) && !toolApiUrl) {
      alert('请填写API地址');
      return;
    }
    
    const tool = {
      id: window.currentToolId || Date.now().toString(),
      name: toolName,
      type: toolType,
      apiUrl: toolApiUrl,
      apiKey: toolApiKey,
      description: toolDescription
    };
    
    let tools = JSON.parse(localStorage.getItem('tools') || '[]');
    
    if (window.currentToolId) {
      // 编辑现有工具
      tools = tools.map(t => t.id === tool.id ? tool : t);
    } else {
      // 添加新工具
      tools.push(tool);
    }
    
    localStorage.setItem('tools', JSON.stringify(tools));
    loadTools();
    closeToolModal();
    alert('工具保存成功');
  }

  // 加载工具列表
  function loadTools() {
    const toolList = document.getElementById('toolList');
    if (!toolList) return;
    
    const tools = JSON.parse(localStorage.getItem('tools') || '[]');
    
    if (tools.length === 0) {
      toolList.innerHTML = '<p class="no-tools">暂无工具配置</p>';
      return;
    }
    
    // 根据工具类型获取颜色类名
    function getToolColorClass(type) {
      switch (type) {
        case 'video':
          return 'tool-video';
        case 'workflow':
          return 'tool-workflow';
        case 'asset':
          return 'tool-asset';
        case 'quality':
          return 'tool-quality';
        case 'api':
          return 'tool-api';
        case 'model':
          return 'tool-model';
        case 'service':
          return 'tool-service';
        default:
          return 'tool-default';
      }
    }
    
    // 根据工具类型获取图标类名
    function getToolIconClass(type) {
      switch (type) {
        case 'video':
          return 'fas fa-video';
        case 'workflow':
          return 'fas fa-project-diagram';
        case 'asset':
          return 'fas fa-database';
        case 'quality':
          return 'fas fa-check-circle';
        case 'api':
          return 'fas fa-code';
        case 'model':
          return 'fas fa-brain';
        case 'service':
          return 'fas fa-server';
        default:
          return 'fas fa-tools';
      }
    }
    
    toolList.innerHTML = tools.map(tool => `
      <div class="tool-item ${getToolColorClass(tool.type)}">
        <div class="tool-item-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i class="${getToolIconClass(tool.type)}"></i>
            <span class="tool-item-name">${tool.name}</span>
            <span class="tool-type-badge">${tool.type}</span>
          </div>
          <div class="tool-item-actions">
            <button class="btn btn-secondary" onclick="editTool('${tool.id}')">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-danger" onclick="deleteTool('${tool.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="tool-item-config">
          ${tool.apiUrl ? `<input type="text" value="${tool.apiUrl}" disabled>` : '<input type="text" value="无API地址" disabled>'}
          <input type="text" value="${tool.description || '无描述'}" disabled>
        </div>
      </div>
    `).join('');
    
    // 加载工具调用按钮
    loadToolCallButtons();
  }

  // 编辑工具
  window.editTool = function(toolId) {
    const tools = JSON.parse(localStorage.getItem('tools') || '[]');
    const tool = tools.find(t => t.id === toolId);
    if (tool) {
      openToolModal(tool);
    }
  }

  // 删除工具
  window.deleteTool = function(toolId) {
    if (confirm('确定要删除这个工具吗？')) {
      let tools = JSON.parse(localStorage.getItem('tools') || '[]');
      tools = tools.filter(t => t.id !== toolId);
      localStorage.setItem('tools', JSON.stringify(tools));
      loadTools();
      alert('工具删除成功');
    }
  }

  // 加载工具调用按钮
  function loadToolCallButtons() {
    const chatContainer = document.querySelector('.chat-container');
    if (!chatContainer) return;
    
    // 检查是否已经存在工具调用按钮区域
    let toolCallButtons = document.querySelector('.tool-call-buttons');
    if (!toolCallButtons) {
      toolCallButtons = document.createElement('div');
      toolCallButtons.className = 'tool-call-buttons';
      chatContainer.appendChild(toolCallButtons);
    }
    
    const tools = JSON.parse(localStorage.getItem('tools') || '[]');
    
    if (tools.length === 0) {
      toolCallButtons.innerHTML = '';
      return;
    }
    
    toolCallButtons.innerHTML = tools.map(tool => `
      <button class="tool-call-btn" onclick="callTool('${tool.id}')">
        <i class="fas fa-tool"></i> ${tool.name}
      </button>
    `).join('');
  }

  // 调用工具
  window.callTool = function(toolId) {
    const tools = JSON.parse(localStorage.getItem('tools') || '[]');
    const tool = tools.find(t => t.id === toolId);
    if (!tool) return;
    
    showLoading();
    
    // 模拟工具调用
    setTimeout(() => {
      hideLoading();
      addMessage('bot', `正在调用工具: ${tool.name}<br>API地址: ${tool.apiUrl}`);
      
      // 模拟工具响应
      setTimeout(() => {
        addMessage('bot', `工具 ${tool.name} 调用成功！<br>这是一个模拟的工具响应结果。`);
      }, 2000);
    }, 1000);
  }

    // 加载DeepSeek状态
    async function loadDeepSeekStatus() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/agent/model/deepseek/status', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                const deepseekStatus = document.getElementById('deepseekStatus');
                if (deepseekStatus) {
                    if (result.status.status === 'ready') {
                        deepseekStatus.className = 'status-indicator online';
                    } else {
                        deepseekStatus.className = 'status-indicator offline';
                    }
                }
                
                // 加载API密钥和基本URL
                const deepseekApiKey = document.getElementById('deepseekApiKey');
                const deepseekBaseUrl = document.getElementById('deepseekBaseUrl');
                const agentPrompt = document.getElementById('agentPrompt');
                
                if (deepseekApiKey) {
                    deepseekApiKey.value = result.status.apiKey || 'sk-1a9f7c3642e34f5688f4ec040333a368';
                }
                
                if (deepseekBaseUrl) {
                    deepseekBaseUrl.value = result.status.baseUrl || 'https://ark.cn-beijing.aliyuncs.com/api/v3';
                }
                
                // 加载智能体提示词
                if (agentPrompt) {
                    agentPrompt.value = result.status.prompt || '你是一个专业的需求分析助手，需要分析用户的需求并提供准确的回应。回应要简洁明了，避免使用不必要的符号。';
                }
            }
        } catch (error) {
            console.error('Error loading DeepSeek status:', error);
            // 加载失败时使用默认值
            const deepseekApiKey = document.getElementById('deepseekApiKey');
            const deepseekBaseUrl = document.getElementById('deepseekBaseUrl');
            const agentPrompt = document.getElementById('agentPrompt');
            
            if (deepseekApiKey) {
                deepseekApiKey.value = 'sk-53cf4fc393f046d09e11c7791d08abb1';
            }
            
            if (deepseekBaseUrl) {
                deepseekBaseUrl.value = 'https://ark.cn-beijing.aliyuncs.com/api/v3';
            }
            
            if (agentPrompt) {
                agentPrompt.value = '你是一个专业的需求分析助手，需要分析用户的需求并提供准确的回应。回应要简洁明了，避免使用不必要的符号。';
            }
        }
    }

    // 保存DeepSeek配置
    async function saveDeepSeekConfig() {
        const apiKey = document.getElementById('deepseekApiKey').value;
        const baseUrl = document.getElementById('deepseekBaseUrl').value;
        const prompt = document.getElementById('agentPrompt').value;
        
        if (!apiKey) {
            alert('请输入API密钥');
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/agent/model/deepseek/config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ 
                    apiKey, 
                    baseUrl: baseUrl || 'https://ark.cn-beijing.aliyuncs.com/api/v3',
                    prompt: prompt || '你是一个专业的需求分析助手，需要分析用户的需求并提供准确的回应。回应要简洁明了，避免使用不必要的符号。'
                })
            });
            
            const result = await response.json();
            if (result.success) {
                alert('配置保存成功');
                loadDeepSeekStatus();
            } else {
                alert('配置保存失败: ' + result.message);
            }
        } catch (error) {
            console.error('Error saving DeepSeek config:', error);
            alert('保存配置时发生错误');
        }
    }

    // 测试DeepSeek连接
    async function testDeepSeekConnection() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/agent/model/deepseek/test', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const result = await response.json();
            if (result.success) {
                alert('连接测试成功!\n' + result.response);
                loadDeepSeekStatus();
            } else {
                alert('连接测试失败: ' + result.error);
            }
        } catch (error) {
            console.error('Error testing DeepSeek connection:', error);
            alert('测试连接时发生错误');
        }
    }

    // 删除DeepSeek配置
    async function deleteDeepSeekConfig() {
        if (!confirm('确定要删除DeepSeek配置吗？删除后需要重新填写API密钥。')) {
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/agent/model/deepseek/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const result = await response.json();
            if (result.success) {
                alert('配置删除成功');
                // 清空输入框
                document.getElementById('deepseekApiKey').value = '';
                document.getElementById('deepseekBaseUrl').value = '';
                loadDeepSeekStatus();
            } else {
                alert('配置删除失败: ' + result.message);
            }
        } catch (error) {
            console.error('Error deleting DeepSeek config:', error);
            alert('删除配置时发生错误');
        }
    }

    // 修改发送消息函数，添加认证令牌和记忆库功能
    function sendMessage() {
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        let inputData;
        let userMessageContent;

        switch (activeTab) {
            case 'text':
                const text = document.getElementById('textInput').value.trim();
                if (!text) return;
                inputData = { text };
                userMessageContent = text;
                break;
            case 'voice':
                if (!window.recordedAudio) {
                    alert('请先录制语音');
                    return;
                }
                inputData = { voice: window.recordedAudio };
                userMessageContent = '语音消息';
                break;
            case 'image':
                if (!window.selectedImage) {
                    alert('请先选择图片');
                    return;
                }
                inputData = { image: window.selectedImage };
                userMessageContent = '图片消息';
                break;
            case 'file':
                if (!window.selectedFile) {
                    alert('请先选择文件');
                    return;
                }
                inputData = { file: window.selectedFile };
                userMessageContent = '文件消息';
                break;
            default:
                return;
        }

        // 显示用户消息
        addMessage('user', userMessageContent);

        // 清空输入
        if (activeTab === 'text') {
            document.getElementById('textInput').value = '';
        } else if (activeTab === 'voice') {
            window.recordedAudio = null;
            document.getElementById('recordingStatus').textContent = '点击开始录音';
        } else if (activeTab === 'image') {
            window.selectedImage = null;
            document.getElementById('imagePreview').innerHTML = '';
        } else if (activeTab === 'file') {
            window.selectedFile = null;
            document.getElementById('filePreview').innerHTML = '';
        }

        // 显示加载状态
        showLoading();

        try {
            // 调用后端API，使用Deep模型处理请求
            let response;
            let headers = {
                'Content-Type': 'application/json'
            };
            
            // 添加认证令牌
            const token = localStorage.getItem('token');
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            if (activeTab === 'text') {
                response = fetch('/api/agent/process', {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify({ ...inputData, useDeepModel: true })
                });
            } else if (activeTab === 'voice' || activeTab === 'image' || activeTab === 'file') {
                const formData = new FormData();
                if (activeTab === 'voice') {
                    formData.append('audio', inputData.voice);
                } else if (activeTab === 'image') {
                    formData.append('image', inputData.image);
                } else if (activeTab === 'file') {
                    formData.append('file', inputData.file);
                }
                formData.append('useDeepModel', 'true');
                
                // 表单数据不需要Content-Type
                let formHeaders = {};
                if (token) {
                    formHeaders['Authorization'] = `Bearer ${token}`;
                }
                
                response = fetch('/api/agent/process', {
                    method: 'POST',
                    headers: formHeaders,
                    body: formData
                });
            }

            response.then(async (res) => {
                if (!res.ok) {
                    throw new Error('API请求失败');
                }

                const result = await res.json();
                console.log('API响应:', result);

                // 显示机器人回复
                let botReply = '请求已处理';
                if (result.success) {
                    if (result.content) {
                        botReply = result.content;
                    } else if (result.analysis && result.analysis.content) {
                        botReply = result.analysis.content;
                    }
                    addMessage('bot', botReply);
                } else {
                    botReply = '抱歉，处理您的请求时发生错误';
                    addMessage('bot', botReply);
                }

                // 保存对话历史到记忆库
                saveConversationToMemory(userMessageContent, botReply, result.success);

                // 显示反馈收集界面
                showFeedbackUI(botReply);

                // 更新最近对话
                updateRecentChats(userMessageContent);
            }).catch(error => {
                console.error('发送消息失败:', error);
                const errorMessage = '抱歉，系统暂时无法处理您的请求';
                addMessage('bot', errorMessage);
                // 保存错误对话到记忆库
                saveConversationToMemory(userMessageContent, errorMessage, false);
                // 显示反馈收集界面
                showFeedbackUI(errorMessage);
            }).finally(() => {
                hideLoading();
            });
        } catch (error) {
            console.error('发送消息失败:', error);
            const errorMessage = '抱歉，系统暂时无法处理您的请求';
            addMessage('bot', errorMessage);
            // 保存错误对话到记忆库
            saveConversationToMemory(userMessageContent, errorMessage, false);
            // 显示反馈收集界面
            showFeedbackUI(errorMessage);
            hideLoading();
        }
    }

    // 保存对话到记忆库
    function saveConversationToMemory(userMessage, botReply, success) {
        try {
            const conversation = {
                messages: [
                    {
                        role: 'user',
                        content: userMessage,
                        timestamp: new Date().toISOString()
                    },
                    {
                        role: 'assistant',
                        content: botReply,
                        timestamp: new Date().toISOString()
                    }
                ],
                success: success,
                timestamp: new Date().toISOString()
            };

            fetch('/api/memory/conversations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(conversation)
            })
            .then(response => response.json())
            .then(data => {
                console.log('对话保存成功:', data);
                // 保存对话成功后，自动收集反馈
                collectFeedbackAutomatically(userMessage, botReply, success);
            })
            .catch(error => {
                console.error('保存对话失败:', error);
                // 即使对话保存失败，也收集反馈
                collectFeedbackAutomatically(userMessage, botReply, false);
            });
        } catch (error) {
            console.error('保存对话到记忆库失败:', error);
            // 即使发生错误，也收集反馈
            collectFeedbackAutomatically(userMessage, botReply, false);
        }
    }

    // 隐藏的反馈收集功能（在后台运行）
    function showFeedbackUI(botReply) {
        try {
            // 不在前端显示反馈界面，只在后台收集数据
            // 这里可以添加自动反馈收集逻辑，例如基于对话内容的自动评分
            console.log('反馈功能在后台运行，不显示前端界面');
            
            // 可以在这里添加自动分析对话质量的逻辑
            // 例如：分析回复的相关性、准确性、完整性等
            
        } catch (error) {
            console.error('后台反馈功能失败:', error);
        }
    }

    // 后台反馈收集功能
    function collectFeedbackAutomatically(userMessage, botReply, success) {
        try {
            // 这里可以添加自动反馈收集逻辑
            // 例如：基于对话内容的自动评分和分析
            
            // 示例：简单的自动评分逻辑
            let autoRating = 4; // 默认评分
            let autoComment = '自动收集的反馈';
            
            // 基于对话长度和内容简单分析
            if (!success) {
                autoRating = 2;
                autoComment = '系统处理失败';
            } else if (botReply.length < 50) {
                autoRating = 3;
                autoComment = '回复过于简短';
            } else if (botReply.includes('不理解') || botReply.includes('无法回答')) {
                autoRating = 2;
                autoComment = '回复质量不佳';
            }
            
            // 构建反馈数据
            const feedback = {
                rating: autoRating,
                comment: autoComment,
                botReply: botReply,
                userMessage: userMessage,
                success: success,
                timestamp: new Date().toISOString()
            };
            
            // 发送反馈到服务器
            fetch('/api/memory/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(feedback)
            })
            .then(response => response.json())
            .then(data => {
                console.log('自动反馈提交成功:', data);
            })
            .catch(error => {
                console.error('自动提交反馈失败:', error);
            });
        } catch (error) {
            console.error('自动反馈收集失败:', error);
        }
    }
});