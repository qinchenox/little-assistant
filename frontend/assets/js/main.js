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
    
    if (!toolName || !toolApiUrl) {
      alert('请填写工具名称和API地址');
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
    
    toolList.innerHTML = tools.map(tool => `
      <div class="tool-item">
        <div class="tool-item-header">
          <span class="tool-item-name">${tool.name}</span>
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
          <input type="text" value="${tool.apiUrl}" disabled>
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
            const response = await fetch('http://localhost:3000/api/agent/model/deepseek/status');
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
            }
        } catch (error) {
            console.error('Error loading DeepSeek status:', error);
        }
    }

    // 保存DeepSeek配置
    async function saveDeepSeekConfig() {
        const apiKey = document.getElementById('deepseekApiKey').value;
        const baseUrl = document.getElementById('deepseekBaseUrl').value;
        
        if (!apiKey) {
            alert('请输入API密钥');
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/api/agent/model/deepseek/config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ apiKey, baseUrl: baseUrl || 'https://api.deepseek.com' })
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
            const response = await fetch('http://localhost:3000/api/agent/model/deepseek/test', {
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
            const response = await fetch('http://localhost:3000/api/agent/model/deepseek/delete', {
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

    // 修改发送消息函数，添加认证令牌
    function sendMessage() {
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        let inputData;

        switch (activeTab) {
            case 'text':
                const text = document.getElementById('textInput').value.trim();
                if (!text) return;
                inputData = { text };
                break;
            case 'voice':
                if (!window.recordedAudio) {
                    alert('请先录制语音');
                    return;
                }
                inputData = { voice: window.recordedAudio };
                break;
            case 'image':
                if (!window.selectedImage) {
                    alert('请先选择图片');
                    return;
                }
                inputData = { image: window.selectedImage };
                break;
            default:
                return;
        }

        // 显示用户消息
        const userMessage = inputData.text || (activeTab === 'voice' ? '语音消息' : '图片消息');
        addMessage('user', userMessage);

        // 清空输入
        if (activeTab === 'text') {
            document.getElementById('textInput').value = '';
        } else if (activeTab === 'voice') {
            window.recordedAudio = null;
            document.getElementById('recordingStatus').textContent = '点击开始录音';
        } else if (activeTab === 'image') {
            window.selectedImage = null;
            document.getElementById('imagePreview').innerHTML = '';
        }

        // 显示加载状态
        showLoading();

        try {
            // 调用后端API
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
                response = fetch('http://localhost:3000/api/agent/process', {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(inputData)
                });
            } else if (activeTab === 'voice' || activeTab === 'image') {
                const formData = new FormData();
                if (activeTab === 'voice') {
                    formData.append('audio', inputData.voice);
                } else {
                    formData.append('image', inputData.image);
                }
                
                // 表单数据不需要Content-Type
                let formHeaders = {};
                if (token) {
                    formHeaders['Authorization'] = `Bearer ${token}`;
                }
                
                response = fetch('http://localhost:3000/api/agent/process', {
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
                if (result.success) {
                    let reply = '请求已转接给接线员';
                    if (result.analysis && result.analysis.content) {
                        reply = `已分析您的请求: ${result.analysis.content}`;
                    }
                    addMessage('bot', reply);
                } else {
                    addMessage('bot', '抱歉，处理您的请求时发生错误');
                }

                // 更新最近对话
                updateRecentChats(userMessage);
            }).catch(error => {
                console.error('发送消息失败:', error);
                addMessage('bot', '抱歉，系统暂时无法处理您的请求');
            }).finally(() => {
                hideLoading();
            });
        } catch (error) {
            console.error('发送消息失败:', error);
            addMessage('bot', '抱歉，系统暂时无法处理您的请求');
            hideLoading();
        }
    }
});