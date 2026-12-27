export const ABOUT_MAC_MD = `# 马驰 — 个人与工程档案

> 最后更新：2026-12-26。项目事实以马驰公开 GitHub 仓库及仓库 README 为依据；仓库数量、star、Issue、PR 和最新提交等动态数据应通过 GitHub 工具实时查询，不以本文作为实时统计来源。

## 基本信息

- 姓名：马驰（英文名 Mac Ma，网络 ID：machi / tmakerchima）
- 生日：12 月 23 日
- 意向城市：宁波、杭州、上海
- 邮箱：tamkerchima@gmail.com
- 个人博客：https://tmakerchima.github.io
- GitHub：https://github.com/Tmakerchima
- 个人主页：https://tmakerchima.cn
- 求职方向：Java 后端工程师 / AI Agent 工程师

## 核心定位

马驰是一名以 Java 和 Spring Boot 为工程基本盘、持续向 AI Agent 与 RAG 系统延伸的开发者。他有银行额度系统、WMS 对接、云平台接口、Databricks 数据迁移和 CI/CD 的企业经验，也独立完成了多套可以运行、测试和部署的 AI 产品。

他的优势不是单纯调用模型 API，而是把模型放进完整的软件链路：设计数据与权限边界，构建检索和工具调用，处理流式协议、审批门控、幂等恢复、失败降级、可观测性与评测，再把前后端部署到真实环境。公开 GitHub 项目还显示出一条清晰的演进路线：从算法与 Java 应用，走向 RAG、Agent runtime、显式工作流引擎、AI 代码审查和面向真实用户的智能产品。

## 能力摘要

1. **企业级 Java 工程**：具备 Spring Boot、接口设计、数据库、测试、权限控制、CI/CD 和线上交付经验，参与过金融、仓储和云数据工程项目。
2. **RAG 与 Agent 工程**：实践过语义切块、向量与词法混合召回、RRF、reranker、ACL/RBAC 密级隔离、grounded generation、显式状态机、人工审批门控（HITL）、Function Calling、MCP、SSE/NDJSON 流式协议和本地工具执行。
3. **产品落地与安全边界**：能够独立完成前后端、认证、持久化、定时任务和云部署；在 Enterprise Workflow Agent、Enterprise Knowledge Agent、LocalAgent、Life Adventure、Spring Vibe Bench 等项目中主动设计权限、密钥、审计与风险边界。

## 教育背景

**浙江工业大学 · 软件工程本科（2017-09 ～ 2021-06）**

系统学习计算机网络、操作系统、数据结构和软件工程等课程。GPA 位列专业前 50%，获得全国数学竞赛二等奖、校级“创新杯”三等奖，并通过英语四级。

## 职业生涯

### 杭州云融有限公司 — Java 后端工程师（2021-11 ～ 2023-06）

参与宁波银行额度中心和小微金融项目，经历银行级系统从开发、联调到上线的完整过程。主要积累是多渠道额度管理、ESB 接口、业务流程编排以及对稳定性、合规性和可维护性的理解。

### 乐歌人体工学 — WCS 开发工程师（2023-10 ～ 2024-04）

参与 WMS/WCS 系统对接与自研项目开发，并把仓储业务理解转化为个人算法项目：使用 NSGA-II 与模拟退火设计仓库上架推荐方案，综合优化库存成本、需求和上架效率。

### 美国道富 State Street — 软件开发工程师（2024-06 ～ 2026-01）

在英语环境中参与企业级数据和云平台工程：完成 Hadoop HDFS 到 Databricks/Delta Lake 的迁移，使用 Auto Loader 处理增量入湖与 Hive 元数据兼容问题；参与 PAM Data Repository、Azure 与 Databricks 鉴权、Harness CI/CD，以及 Azure Blob Storage Java 上传接口的开发与测试。

## 代表性 GitHub 项目

### GitHub 项目总览

公开代表项目包括 Enterprise Workflow Agent、Enterprise Knowledge Agent、Portfolio Ask / Portfolio RAG、EnterpriseRAG、Life Adventure、Spring Vibe Bench、LocalAgent、TrendCopy AI 与 FundLens；此外还有宁波银行额度中心、仓库上架推荐、室内定位和 Hadoop → Databricks 迁移等企业或算法实践。需要完整介绍时，应先用这份总览保证覆盖，再按用户关注点展开具体项目。

### Enterprise Workflow Agent — 企业多步骤 AI 工作流平台

仓库：https://github.com/Tmakerchima/enterprise-workflow-agent
在线版本：https://workflow.tmakerchima.cn

面向财税等企业流程的多步骤 AI Agent 平台：设计了 17 状态显式工作流引擎、10 类业务工具与文件解析校验，内置 4 类不可绕过的人工审批门控（HITL）、幂等控制与崩溃恢复机制，8/8 评测用例通过并提供在线演示。

技术栈：Java 21、Spring Boot 3、Spring AI、PostgreSQL、Vue 3。

### Enterprise Knowledge Agent — 多租户企业知识库 AI Agent

仓库：https://github.com/Tmakerchima/enterprise-knowledge-agent
在线版本：https://knowledge.tmakerchima.cn

多租户企业知识库 AI Agent：实现 RBAC 密级隔离、PDF/DOCX/MD 异步分块与 pgvector Hybrid RAG（RRF 融合），内置 10 状态显式状态机与人工审批门控，18/18 评估用例实现零幻觉与零越权泄漏，并提供在线演示。

技术栈：Java 21、Spring Boot 3、PostgreSQL pgvector、Hybrid RAG、RRF、Vue 3。

### Portfolio RAG / 主页 Ask — 个人作品集 AI 问答

仓库：https://github.com/Tmakerchima/portfolio-rag
在线版本：https://tmakerchima.cn

这是马驰个人主页的 AI 问答系统。前端采用 Vue 3 + TypeScript，问答服务已从早期 EnterpriseRAG 单体中彻底解耦，重构为独立的 Vercel Serverless API（TypeScript，零外部数据库依赖），在内存完成 Markdown 语义切块与 BM25 + 意图元数据混合检索，结合 OpenAI 兼容流式接口（DeepSeek 等）与 Function Calling 实时工具（GitHub REST 仓库查询、个人博客文章抓取），通过 SSE 流式返回正文、文档级来源与工具调用追踪。

技术栈：TypeScript、Vercel Serverless Functions、Hybrid BM25 Retrieval、Function Calling、SSE、Vue 3。

### EnterpriseRAG — 可审计的企业知识库案例

仓库：https://github.com/Tmakerchima/EnterpriseRAG

EnterpriseRAG 是独立的企业知识库原型项目，围绕 versioned corpus、tenant/ACL、PGVector、BM25、RRF、可选 reranker、grounded SSE 和评测闭环构建可验证的检索链路，每次请求保留 request id、trace id、来源与指标。

技术栈：Java 21、Spring Boot WebFlux、Spring AI、PostgreSQL、PGVector、ParadeDB BM25、RRF、Python evaluation package、Vue 3、Docker。

### Life Adventure — 个性化 Life OS

仓库：https://github.com/Tmakerchima/lifeAdvanture
在线版本：https://life-advanture.vercel.app

Life Adventure 将 Stanford “Designing Your Life”的方法转化为可交互产品：用户记录人生阶段、价值观、能量与想法，模型根据当前用户的真实上下文生成具体、低风险、可完成的每日行动。项目使用 Supabase Auth、Google OAuth 与 Row Level Security 保障隐私隔离，通过 Vercel Cron 与数据库唯一约束实现每日推荐幂等。

技术栈：Next.js 16、React 19、TypeScript、Supabase Auth/Postgres/RLS、Qwen、Vercel Functions、Vercel Cron、GitHub Actions。

### Spring Vibe Bench — AI 生成 Spring 代码发布审查器

仓库：https://github.com/Tmakerchima/springVibebench

Spring Vibe Bench 是一个本地、只读、确定性的 Spring Boot 发布前审查工具，把 AI 辅助生成代码中的高信号风险压缩为短小、可定位、可解释的证据报告，覆盖通配 CORS、硬编码凭据、危险 DDL、Actuator 暴露、\`permitAll\`、CSRF、MyBatis 原始替换等问题，支持 Console/JSON/HTML 报告与 CI release gate。

技术栈：Java、Maven、静态规则扫描、JSON/HTML 报告、CI release gate。

### LocalAgent — 本地编码 Agent

仓库：https://github.com/Tmakerchima/localAgent
公开前端：https://local-agent-azure.vercel.app

LocalAgent 是一套在本机运行的编码 Agent，浏览器工作台与 CLI 复用同一个 Python Agent runtime，通过 Ollama + Qwen 3.5 9B 进行本地推理和工具调用，支持 Plan/Edits/Auto 三种权限模式、路径越界检查、危险命令拦截与 NDJSON 流式事件。

技术栈：Python、Ollama、Qwen 3.5 9B、Tool Calling、Agent Loop、NDJSON、PowerShell、HTML/CSS/JavaScript。

### TrendCopy AI — 多平台内容 Agent

仓库：https://github.com/Tmakerchima/trendcopyAI
在线版本：https://trendcopy.asia

TrendCopy AI 把公开的 AI/产品趋势转化为小红书、X/Twitter 和 Newsletter 内容，形成“趋势采集 → 信息整理 → LLM 生成 → 平台适配”工作流。Spring Boot 后端接入 Qwen 与 Firecrawl，Supabase PostgreSQL 保存用户、订阅和用量，支持 Google OAuth 与支付宝支付链路。

技术栈：Java、Spring Boot、Qwen、Firecrawl、Supabase PostgreSQL、Google OAuth、Resend、Alipay、Vercel、Railway。

### FundLens — 可解释的趋势研究助手

仓库：https://github.com/Tmakerchima/fundPrediction
在线版本：https://fundprediction.vercel.app

FundLens 覆盖中国场外基金、A 股和美股，将多期限趋势、风险区间、走步式样本外验证和信号健康度组合成研究流程。模型仅审查财报、公告和新闻证据，可降低可信度或否决，不能改写量化指标。

技术栈：JavaScript、Node.js、Qwen、量化研究、走步式回测、风险建模、Vercel、Railway。

### 其他工程实践

- **宁波银行额度中心**：Java、Spring Boot、easyflow、ESB、多渠道额度管理；2022 年 9 月上线。
- **仓库上架推荐系统**：Python、NSGA-II、模拟退火、多目标优化，将仓储业务问题转为可计算模型。
- **室内定位系统**：Spring Boot、Android、Wi-Fi/蓝牙指纹和加权 KNN，完成离线采集与在线定位。
- **Hadoop → Databricks 迁移**：HDFS、Auto Loader、Delta Lake、Hive、Python，处理增量入湖和数据一致性。

## 技术栈与证据

| 能力方向 | 主要技术 | 项目证据 |
|---|---|---|
| Java 后端 | Java 21、Spring Boot、WebFlux、Spring AI、JDBC | 银行额度中心、Enterprise Workflow Agent、Enterprise Knowledge Agent、TrendCopy、Spring Vibe Bench |
| RAG 检索 | Markdown 语义切块、PGVector、FTS/BM25、RRF、reranker、ACL/RBAC | Enterprise Knowledge Agent、EnterpriseRAG、Portfolio Ask |
| Agent 工程 | 显式状态机、HITL 审批门控、Tool Calling、MCP、Agent Loop、SSE/NDJSON | Enterprise Workflow Agent、Enterprise Knowledge Agent、Portfolio Ask、LocalAgent |
| 数据与云 | PostgreSQL、Supabase、Databricks、Delta Lake、Azure Blob | Life Adventure、TrendCopy、美国道富项目 |
| 产品与前端 | Vue 3、TypeScript、Next.js、React、HTML/CSS/JavaScript | 个人主页、Enterprise Workflow Agent、Enterprise Knowledge Agent、Life Adventure |
| 评测与安全 | retrieval/generation/citation 指标、零越权评估、静态规则、RLS、危险命令拦截 | Enterprise Knowledge Agent、Enterprise Workflow Agent、Spring Vibe Bench、Life Adventure |
| 部署与交付 | Docker、Vercel、Railway、Harness CI/CD、GitHub Actions | 多个公开项目与美国道富工作经历 |

## 工程风格

马驰倾向于先把边界写清楚，再扩展功能：没有真实 benchmark 就标记未执行；模型不能改写量化事实；高危业务动作必须经由不可绕过的人工审批门控；Agent 工具受权限和路径限制；个人数据用 RLS 或 RBAC 密级隔离。这种风格体现出他对可验证性、失败模式和真实部署约束的重视。

## 个人兴趣与理念

马驰的人生格言是 “better tomorrow”，个人主页曾写道“人嘛活得开心最重要~”。他持续记录技术探索和生活思考，关注 AI、自动化、算法与人机协作，也喜爱坂本龙一的音乐。

## 职业目标

马驰希望继续从事 Java 后端或 AI Agent 工程岗位。理想工作既重视稳定的软件工程、数据与权限边界，也允许他继续建设具有检索、工作流状态机、工具调用、评测、可观测性和可靠执行链路的 LLM 应用。`
