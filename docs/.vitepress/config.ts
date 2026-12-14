import { defineConfig, type DefaultTheme } from 'vitepress'

const zhSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '开始阅读',
    collapsed: false,
    items: [
      { text: 'Introduce 导读与 MECE 地图', link: '/guide/' },
      { text: 'Entry 学习路线与资料', link: '/guide/entry' },
      { text: '交互式题库自测', link: '/practice/' },
      { text: '与 Interview Compass 的分工', link: '/guide/interview-compass' },
    ],
  },
  {
    text: '域 1 · 客户端与现代 Web',
    collapsed: false,
    items: [
      { text: 'Web 与 JS 基础', link: '/guide/basic' },
      { text: 'JS / TS 与浏览器原理', link: '/guide/advanced' },
      { text: '现代框架与运行时', link: '/guide/framework' },
    ],
  },
  {
    text: '域 2 · 后端、API 与数据层',
    collapsed: false,
    items: [
      { text: '后端、API、鉴权与数据层', link: '/guide/backend-data' },
      { text: '端到端系统架构', link: '/guide/architecture' },
    ],
  },
  {
    text: '域 3 · 工程化、云与可靠性',
    collapsed: false,
    items: [
      { text: '工程化、云部署与可观测性', link: '/guide/engineering' },
    ],
  },
  {
    text: '域 4 · AI 全栈与 Agent 工程',
    collapsed: false,
    items: [
      { text: 'AI 全栈、RAG、Agent 与评测', link: '/guide/ai-systems' },
    ],
  },
  {
    text: '域 5 · FDE 驻场交付与集成',
    collapsed: false,
    items: [
      { text: 'FDE 客户集成、原型与现场排障', link: '/guide/fde' },
    ],
  },
  {
    text: '域 6 · 实战机试、系统设计与基础',
    collapsed: false,
    items: [
      { text: '实战机试与手写总览', link: '/coding/' },
      { text: '机试：幂等 Webhook 与限流器', link: '/coding/webhook-idempotency' },
      { text: '机试：可中断 Tool-Calling Agent', link: '/coding/agent-tool-loop' },
      { text: 'FDE 现场排障实战', link: '/coding/live-debugging' },
      { text: '机试：混合 RAG、ACL 与 Eval 评分', link: '/coding/hybrid-rag-eval' },
      { text: '机试：持久化工作流与 Saga 补偿', link: '/coding/durable-workflow' },
      { text: '机试：MCP 工具注册与沙箱权限门禁', link: '/coding/mcp-sandbox-guard' },
      { text: '机试：内存文件管理系统', link: '/coding/file-manager' },
      { text: 'Fisher–Yates 乱序算法', link: '/coding/shuffle' },
      { text: '异步并发、Promise 与重试', link: '/coding/async-and-promise' },
      { text: '端到端系统设计专题', link: '/system-design/' },
      { text: 'CS 计算机基础', link: '/guide/foundation' },
    ],
  },
  {
    text: '专题深挖：JS 与手写原理',
    collapsed: true,
    items: [
      { text: '手写 Events 发布订阅', link: '/Collection/Events' },
      { text: '手写模板引擎', link: '/Collection/Template' },
      { text: '柯里化 Currying', link: '/Collection/Currying' },
      { text: '函数记忆 Memorization', link: '/Collection/memorization' },
      { text: '闭包深度解析', link: '/Collection/Clojure' },
      { text: '闭包之魔芋理解', link: '/Collection/closure_moyu' },
      { text: '继承与原型链', link: '/Collection/Inherit' },
      { text: '表达式与语句', link: '/Collection/ExpressionAndStatement' },
      { text: '逗号运算符解析', link: '/Collection/NumberExpression' },
      { text: '前端要给力系列导读', link: '/Collection/Geili' },
    ],
  },
  {
    text: '专题深挖：Web 与高可用',
    collapsed: true,
    items: [
      { text: '高并发与千万级访问', link: '/Collection/DozensOfVisits' },
      { text: '白屏排查全链路', link: '/Collection/WhiteScreen' },
      { text: '现代 HTML 语义与交互标签', link: '/Collection/NewHtmlTag' },
      { text: 'HTML 语义化与无障碍', link: '/Collection/semantization' },
      { text: '现代 SEO 与 GEO 基础', link: '/Collection/SEO' },
      { text: 'link 与 @import 演进', link: '/Collection/LinkAndImport' },
      { text: 'SVG 雪碧图与图标体系', link: '/Collection/sprite' },
      { text: 'HTTP 数据传输与存储边界', link: '/Collection/SendData' },
      { text: 'iframe 隔离与通信安全', link: '/Collection/iframeUse' },
      { text: '非算法与工程追问', link: '/Collection/OftenAsked' },
    ],
  },
  {
    text: '延伸随笔（职级与表达见 Compass）',
    collapsed: true,
    items: [
      { text: '延伸随笔导读', link: '/guide/team' },
      { text: '工程师成长阶段', link: '/team/Stages' },
      { text: '前端团队管理随笔', link: '/team/Team' },
    ],
  },
]

export default defineConfig({
  base: '/Interview-Book/',
  outDir: '../dist',
  lastUpdated: true,
  cleanUrls: false,
  sitemap: {
    hostname: 'https://liyuk.github.io/Interview-Book/',
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/Interview-Book/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#3eaf7c' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Interview Book' }],
    ['meta', { property: 'og:title', content: 'Interview Book' }],
    [
      'meta',
      {
        property: 'og:description',
        content: '面向全栈、AI 应用与驻场交付工程师（FDE）的开源技术知识库、实战机试与系统设计手册',
      },
    ],
    ['meta', { property: 'og:url', content: 'https://liyuk.github.io/Interview-Book/' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    socialLinks: [
      {
        icon: 'github',
        ariaLabel: 'GitHub repository',
        link: 'https://github.com/Liyuk/Interview-Book',
      },
    ],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档',
              },
              modal: {
                displayDetails: '显示详细列表',
                resetButtonTitle: '清除查询条件',
                backButtonTitle: '关闭搜索',
                noResultsText: '无法找到相关结果',
                footer: {
                  selectText: '选择',
                  selectKeyAriaLabel: 'enter',
                  navigateText: '切换',
                  navigateUpKeyAriaLabel: 'up arrow',
                  navigateDownKeyAriaLabel: 'down arrow',
                  closeText: '关闭',
                  closeKeyAriaLabel: 'escape',
                },
              },
            },
          },
        },
      },
    },
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'Interview Book',
      description: '面向全栈、AI 应用与驻场交付工程师（FDE）的开源技术知识库、实战机试与系统设计手册',
      themeConfig: {
        logo: '/logo.svg',
        nav: [
          { text: '知识体系', link: '/guide/' },
          { text: '题库自测', link: '/practice/' },
          { text: '实战机试', link: '/coding/' },
          { text: '系统设计', link: '/system-design/' },
          { text: 'FDE 交付', link: '/guide/fde' },
          { text: 'Compass', link: 'https://liyuk.github.io/interview-compass/' },
        ],
        socialLinks: [
          {
            icon: 'github',
            ariaLabel: 'GitHub repository',
            link: 'https://github.com/Liyuk/Interview-Book',
          },
        ],
        sidebar: {
          '/guide/': zhSidebar,
          '/practice/': zhSidebar,
          '/coding/': zhSidebar,
          '/system-design/': zhSidebar,
          '/Collection/': zhSidebar,
          '/team/': zhSidebar,
        },
        editLink: {
          pattern: 'https://github.com/Liyuk/Interview-Book/edit/master/docs/:path',
          text: '在 GitHub 上编辑此页',
        },
        footer: {
          message: '基于 MIT 协议开源',
          copyright: 'Copyright © 2018-present Liyuk',
        },
        outline: {
          level: [2, 3],
          label: '本页目录',
        },
        docFooter: {
          prev: '上一篇',
          next: '下一篇',
        },
        lastUpdated: {
          text: '最后更新于',
        },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '主题',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        langMenuLabel: '切换语言',
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'Interview Book',
      description:
        'Open-source technical handbook, practical coding lab, and end-to-end system design guide for Full-Stack, AI Systems, and Forward Deployed Engineers (FDE)',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/en/guide/' },
          { text: 'Roadmap', link: '/en/guide/roadmap' },
          { text: 'Study Hub', link: '/en/practice/' },
          { text: 'Labs', link: '/coding/' },
          { text: 'System Design', link: '/system-design/' },
          { text: 'Compass', link: 'https://liyuk.github.io/interview-compass/en/' },
        ],
        sidebar: {
          '/en/': [
            {
              text: 'Getting Started',
              collapsed: false,
              items: [
                { text: 'Introduction', link: '/en/guide/' },
                { text: 'Learning Roadmap', link: '/en/guide/roadmap' },
                { text: 'Study Hub', link: '/en/practice/' },
                { text: 'Contributing', link: '/en/guide/contributing' },
              ],
            },
            {
              text: 'All 6 MECE Domains (ZH Deep Dives)',
              collapsed: false,
              items: [
                { text: '1. Web & JS Basics', link: '/guide/basic' },
                { text: '1. JS, TS & Browser Internals', link: '/guide/advanced' },
                { text: '1. Modern Frameworks & Runtimes', link: '/guide/framework' },
                { text: '2. Backend, API & Data', link: '/guide/backend-data' },
                { text: '2. End-to-End Architecture', link: '/guide/architecture' },
                { text: '3. Engineering, Cloud & Obs', link: '/guide/engineering' },
                { text: '4. AI Systems & Agents', link: '/guide/ai-systems' },
                { text: '5. Forward Deployed (FDE)', link: '/guide/fde' },
                { text: '6. Coding & Debug Labs (9)', link: '/coding/' },
                { text: '6. End-to-End System Design (10)', link: '/system-design/' },
                { text: '6. CS Foundations', link: '/guide/foundation' },
              ],
            },
          ],
        },
        editLink: {
          pattern: 'https://github.com/Liyuk/Interview-Book/edit/master/docs/:path',
          text: 'Edit this page on GitHub',
        },
        footer: {
          message: 'Released under the MIT License.',
          copyright: 'Copyright © 2018-present Liyuk',
        },
      },
    },
  },
})
