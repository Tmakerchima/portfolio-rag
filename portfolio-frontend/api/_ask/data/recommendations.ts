export interface Recommendation {
  question: string
  category: string
}

export const RECOMMENDATIONS: readonly Recommendation[] = [
  {
    question: '马驰最近完成了哪些 GitHub 项目？',
    category: 'projects',
  },
  {
    question: '马驰的 AI Agent 与 RAG 项目是怎么设计的？',
    category: 'engineering',
  },
  {
    question: '马驰的博客最近更新了哪些文章？',
    category: 'blog',
  },
]
