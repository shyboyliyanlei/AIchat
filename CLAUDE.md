## 项目概述
使用 React + TypeScript 开发的 AI 聊天助手，调用智谱 AI API 实现对话功能。

## 核心功能
1. 用户可以输入问题，AI 给出回答
2. 支持多轮对话，AI 能记住之前的对话内容
3. AI 回答要逐字显示，不要一次性全部出现
4. 对话记录要保存在本地，刷新页面不会丢失
5. 可以清空对话，开始新的话题
6. AI 的回答支持 Markdown 格式，包括代码高亮

## 界面要求
- 类似微信的聊天界面
- 用户消息在右边，AI 消息在左边
- 底部有输入框和发送按钮
- 简洁现代的设计风格

## 功能要求
- 实现流式输出，AI 回答要逐字显示
- 支持多轮对话，要把历史消息发送给 API
- 对话历史要保存在 LocalStorage
- 支持 Markdown 渲染和代码高亮

## 技术栈
- React + TypeScript + Vite
- Tailwind CSS
- 智谱 AI API
- LocalStorage 存储对话历史
- react-markdown 渲染 Markdown

## 数据结构
- Message: role（user 或 assistant）、content（内容）、timestamp（时间戳）
- 对话历史存储在 LocalStorage 中

## API 调用
- 使用智谱 AI Chat Completions API
- 启用 stream 模式实现流式输出
- API Key 存储在环境变量中

## 开发规范
- 使用 TypeScript，确保类型安全
- 使用 Tailwind CSS 编写样式
- API Key 从环境变量读取，不要硬编码
- 错误要有友好的提示

## 注意事项
- 要处理 API 调用失败的情况
- 加载时要有明确的提示
- 输入框在发送时要禁用，避免重复发送
