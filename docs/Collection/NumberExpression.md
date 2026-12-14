---
title: 逗号运算符解析
difficulty: basic
section: JS Principles
---

# 逗号运算符解析：`(0, 1, 2)` 的结果是什么？

## 核心答案

结果：`2`

## 原因解析

括号内是由**逗号运算符（Comma Operator）**连接组成的表达式。  
逗号运算符会**从左到右依次对每个操作数求值**，并**返回最后一个操作数的求值结果**。

---

## 常见应用场景

### 1. `for` 循环中同时更新多个变量

```js
for (var i = 0, j = 10; i < j; i++, j--) {
  console.log('i:' + i + ' j:' + j + ' sum=' + (i + j))
}
```

### 2. 间接调用与解除 `this` 绑定（构建工具常见产物）

在 Babel / Rollup / TypeScript 编译 CommonJS 或 ESM 互操作代码时，经常能看到 `(0, obj.method)(arg)` 这种写法：

```js
const obj = {
  name: 'InterviewBook',
  getName() {
    return this?.name
  },
}

obj.getName() // 'InterviewBook'（作为方法调用，this 指向 obj）
;(0, obj.getName)() // undefined / TypeError（逗号运算符求值结果为函数引用本身，丢失了 obj 上下文）
```

理解这一点，就能一眼看懂打包压缩产物里 `(0, _module.fn)(...)` 为什么要故意加一个 `0,`。
