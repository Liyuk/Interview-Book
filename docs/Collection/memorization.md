---
title: 函数记忆与缓存（Memoization）
difficulty: intermediate
section: Coding Challenges
---

# 函数记忆与缓存（Memoization）

## 一、核心原理

将上一次的计算结果保存起来，避免对相同输入重复执行高代价计算，这种带有记忆能力的函数称为**函数记忆（Memoization）**（动态规划与自顶向下记忆化搜索的常见基础技术）。

```js
function memorize(f) {
  var cache = {}
  return function () {
    var key = arguments.length + ':' + Array.prototype.join.call(arguments, ',')
    if (key in cache) return cache[key]
    else return (cache[key] = f.apply(this, arguments))
  }
}
```

- **闭包保存私有缓存**：利用闭包将 `cache` 对象安全隔离在函数作用域内部。
- **Key 构造逻辑**：将实参数量与参数序列拼接为缓存键（注意仅用 `join(',')` 对包含对象参数或含 `,` 字符串会碰撞，生产中更推荐嵌套 `Map` 或自定义序列化器）。
- **命中即返回**：若缓存中存在对应键直接返回；否则执行原函数并写回缓存。

## 二、使用示例：最大公约数（欧几里得算法）

```js
// 返回两个整数的最大公约数
// 使用欧几里得算法: https://en.wikipedia.org/wiki/Euclidean_algorithm
function gcd(a, b) {
  var t
  if (a < b) (t = b), (b = a), (a = t)
  while (b != 0) (t = b), (b = a % b), (a = t)
  return a
}

var gcdmemo = memorize(gcd)
gcdmemo(85, 187) // => 17
```

`代码分析 By 魔芋`：
- 执行 `var gcdmemo = memorize(gcd);` 时，`cache` 为空对象，`gcdmemo` 持有返回的闭包函数。
- 首次调用 `gcdmemo(85, 187)`，生成 `key`（如 `"2:85,187"`），缓存未命中，调用 `gcd(85, 187)` 并存入 `cache`。
- 第二次以相同参数调用时，`key in cache` 命中，直接 `O(1)` 返回 `17`。

---

## 三、常见应用与现代改进

### 应用一：带记忆功能的递归函数

```js
var factorial = memorize(function (n) {
  return n <= 1 ? 1 : n * factorial(n - 1)
})
factorial(5) // => 120，同时缓存了 1 ~ 5 的中间计算结果
```

### 应用二：基于键值缓存的数组去重

```js
function unique(arr) {
  var ret = []
  var hash = {}
  for (var i = 0; i < arr.length; i++) {
    var item = arr[i]
    var key = typeof item + ':' + item
    if (hash[key] !== 1) {
      ret.push(item)
      hash[key] = 1
    }
  }
  return ret
}
```

> **现代 JS 工程建议**：
> 1. **避免原型键污染**：使用 `Object.create(null)` 或 `Map`（推荐）代替普通 `{}`，防止入参为 `'toString'` / `'constructor'` 时误命中原型链属性。
> 2. **引用类型缓存与防泄漏**：若缓存键是对象，优先使用 **`WeakMap`**（树状多参数可用 `Map` + `WeakMap` 混合 Trie 树），允许外部对象销毁后自动垃圾回收；若输入空间无限，务必配合 **LRU（Least Recently Used）淘汰策略**限制最大缓存条目数。