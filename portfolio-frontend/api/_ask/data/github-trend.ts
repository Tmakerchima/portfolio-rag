export const GITHUB_TREND_MD = `---
document_type: github_trend
snapshot_date: 2026-08-25
expires_at: 2026-09-08
analysis_date: 2026-08-25
analysis_expires_at: 2026-09-08
source_url: https://github.com/trending
time_window: weekly+monthly
---
# GitHub Trend 追踪 — AI Agent、RAG 与开发者工具

> 快照日期：2026-08-25
> 数据窗口：GitHub Trending · This week + This month
> 官方来源：https://github.com/trending?since=weekly 与 https://github.com/trending?since=monthly
> 说明：这是带日期的趋势快照，不是实时排行榜。周/月新增只表示抓取当时的 Trending 页面数据；需要当前 Star、提交、Issue 或 PR 时，应调用 GitHub 工具重新查询或说明快照已过期。

## 最新自动快照

| 仓库 | 入选信号 | 累计 Stars | 周/月新增 | 简介 |
|---|---|---:|---:|---|
| [harry0703/MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo) | 近一周 / 高 Star | 116,193 | 周 +10,647 | 利用 AI 大模型和自动化工作流一键生成高清短视频。 |
| [TencentCloud/TencentDB-Agent-Memory](https://github.com/TencentCloud/TencentDB-Agent-Memory) | 近一月 | 24,359 | 月 +15,093 | 团队级 AI Agent 记忆中心（Chat Memory、Skill、LLM-Wiki、Code-Graph）。 |
| [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) | 近一月 | 24,039 | 月 +14,346 | 帮助编码 Agent 保持精炼、直接输出的 Skill。 |
| [volcengine/OpenViking](https://github.com/volcengine/OpenViking) | 近一周 / 近一月 | 33,129 | 周 +4,048 / 月 +5,784 | Self-evolving Context Database for AI Agents，统一 Memory、RAG 与 Skills。 |
| [zhaoxuya520/reverse-skill](https://github.com/zhaoxuya520/reverse-skill) | 近一月 | 28,975 | 月 +19,889 | 逆向/渗透/安全技能路由包与自举工具链。 |
| [anthropics/claude-plugins-community](https://github.com/anthropics/claude-plugins-community) | 近一周 | 1,505 | 周 +877 | Claude Cowork / Claude Code 社区插件市场镜像。 |
| [microsoft/AI-For-Beginners](https://github.com/microsoft/AI-For-Beginners) | 近一月 / 高 Star | 66,862 | 月 +14,152 | 12 周 24 课 AI 入门课程。 |
| [virgiliojr94/book-to-skill](https://github.com/virgiliojr94/book-to-skill) | 近一月 | 25,371 | 月 +15,714 | 将技术书籍 PDF 转化为可复用的 Claude Code Skill。 |

## GitHub 趋势总览

该期快照显示，Agent 工程正向基础设施层深入：上下文被做成可观测的数据系统（如 OpenViking），跨 Agent 记忆与交接成为独立能力（如 ai-memory），运行时强调本地优先、审批与审计记录（如 maka），插件/Skill 形成标准化生态，安全扫描也扩展到 MCP 与 Skill 供应链（如 AI-Infra-Guard）。`
