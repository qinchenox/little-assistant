# 客服智能体系统

## 系统架构

本系统由以下核心组件组成：

1. **客服智能体 (Agent Service)**
   - 支持语音/文字/图片输入
   - 分析客户需求
   - 与转接员智能体通信

2. **API接口层**
   - 提供RESTful API接口
   - 预留后端模型接入点
   - 处理请求路由和参数验证

3. **转接员智能体 (Transfer Agent)**
   - 根据客服智能体的分析结果
   - 将不同任务分配给不同模型处理
   - 管理任务状态和结果回传

4. **协调器 (Coordinator)**
   - 处理智能体间的通信
   - 管理任务流转
   - 提供系统监控和日志

## 目录结构

```
├── agent-service/         # 客服智能体
│   ├── api/              # API接口
│   ├── core/             # 核心逻辑
│   └── utils/            # 工具函数
├── transfer-agent/       # 转接员智能体
│   ├── api/              # API接口
│   ├── core/             # 核心逻辑
│   └── utils/            # 工具函数
├── coordinator/          # 协调器
│   ├── core/             # 核心逻辑
│   └── api/              # API接口
├── tests/                # 测试文件
├── package.json          # 项目配置
└── index.js              # 主入口文件
```

## 系统流程

1. 客户通过API接口发送请求（语音/文字/图片）
2. 客服智能体接收并处理请求，分析客户需求
3. 客服智能体将分析结果发送给转接员智能体
4. 转接员智能体根据分析结果，选择合适的模型处理任务
5. 模型处理完成后，结果通过转接员智能体返回给客服智能体
6. 客服智能体将结果返回给客户

## 开发指南

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

### 运行测试
```bash
npm test
```

### 代码规范检查
```bash
npm run lint
```

## 接口文档

### 客服智能体API
- POST /api/agent/process - 处理客户请求
- GET /api/agent/status - 获取智能体状态

### 转接员智能体API
- POST /api/transfer/assign - 分配任务
- GET /api/transfer/tasks - 获取任务列表

### 协调器API
- GET /api/coordinator/health - 健康检查
- GET /api/coordinator/stats - 系统统计信息
