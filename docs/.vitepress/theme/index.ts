import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import AnswerReveal from './components/AnswerReveal.vue'
import ChapterProgress from './components/ChapterProgress.vue'
import GitHubStars from './components/GitHubStars.vue'
import LabStatusBar from './components/LabStatusBar.vue'
import StudyDashboard from './components/StudyDashboard.vue'
import './custom.css'

const theme: Theme = {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(GitHubStars),
    })
  },
  enhanceApp({ app }) {
    app.component('StudyDashboard', StudyDashboard)
    app.component('ChapterProgress', ChapterProgress)
    app.component('AnswerReveal', AnswerReveal)
    app.component('LabStatusBar', LabStatusBar)
  },
}

export default theme
