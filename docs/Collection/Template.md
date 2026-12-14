---
title: 手写模板引擎
difficulty: intermediate
section: Coding Challenges
---

# 实现一个基本的模板引擎

`Author: @liyuk`

主要思路为使用正则表达式匹配模板占位符，结合作用域查找与 HTML 转义将数据渲染为最终字符串（或编译为可执行渲染函数）。

## 一、基础正则替换实现

```js
// 封装
function renderTemplate(templateId, data) {
  // 获取模板字符串
  var str = document.getElementById(templateId).innerHTML
  // 正则表达式匹配 <%= name %>
  var reg = /<%=\s*(\w+)\s*%>/
  var match
  while ((match = reg.exec(str))) {
    var val = data[match[1]] ?? ''
    str = str.replace(match[0], escapeHtml(val))
  }
  return str
}

var data = {
  name: 'haha',
  age: 22,
}
// 调用模板引擎
var html = renderTemplate('template', data)
document.body.innerHTML = html
```

```html
<!-- html template -->
<script type="text/template" id="template">
  <div>这是一个 div <%= name %></div>
  <p>这是一个 p <%= age %></p>
</script>
```

## 二、工程化完善要点

简单的实现本质是正则匹配与字符串替换，若要达到生产级可用，还需要考虑以下 5 个方面：

- **嵌套属性路径解析**：如果涉及 `user.profile.name` 这类层级访问，需要按 `.` 分隔路径（或允许安全表达式求值）逐层读取。
- **控制流与编译期生成（Codegen）**：若涉及 `v-if`、`v-for` 或 `<% if (...) { %>` 控制语句，需先进行词法/语法扫描切分静态文本与动态代码段，再预编译为 `new Function(...)` 渲染函数以提升重复渲染性能。
- **避免替换结果二次命中**：如果 `data.name` 本身恰好包含 `<%= age %>` 字符串，使用逐次 `while (reg.exec(str))` 原地替换会造成死循环或二次注入；正确做法是一次性 `str.replace(globalReg, ...)` 或先切分 Token 再 `join('')`。
- **XSS 漏洞防范**：默认对插值结果执行 HTML 字符实体转义，仅在明确声明非转义指令时输出原始 HTML：

```js
function escapeHtml(html) {
  return String(html)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
```

## Roast
这个题入门很简单，属于基本概念。  
但如果继续往编译原理与现代框架方向深挖，可以延伸出如下题目：
- 正则引擎的回溯原理是什么？如何避免恶意输入触发 ReDoS？
- 模板编译中的词法分析（Tokenizer）、语法分析（Parser -> AST）、语义优化（如 Vue 静态提升 `hoistStatic` / PatchFlag）分别负责什么？
- 如何用非正则的状态机（FSM）实现模板解析？
- 模板数据发生变化时，细粒度响应式（Signals / Effect）与 Virtual DOM Diff 分别执行了什么更新操作？