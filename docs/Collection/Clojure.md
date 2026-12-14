---
title: 闭包深度解析
difficulty: intermediate
section: JS Principles
---

# 闭包深度解析（JavaScript）

`Author: @liyuk`

闭包这个东西，无疑是 JS 中最为核心也最容易踩坑的一个概念。  
重点在于对**词法作用域（函数构成的作用域链）**的理解——理解了词法作用域在定义时而非调用时决定，正推、反推都可以解决绝大多数闭包与 `this` 指向问题。

这里推荐一篇经典的原理阐释文章与本站配套图文解析：

- [【译】看权威的 Wikipedia 如何解释闭包 译者@ne_smalltown](https://segmentfault.com/a/1190000007386162)
- [闭包之魔芋理解（含详细逐行解析与运行结果）](/Collection/closure_moyu)

下面三道高频闭包变体题，建议先自己口算输出，再结合现代 `let` 块级作用域与箭头函数对比思考：

## 经典变体练习

### 题 1：对象方法与自执行函数中的 `this` 绑定

```js
var num = 1;
var o = {
    num: 2,
    add: function() {
        this.num = 3;
        console.log('add', this);
        (function() {
            console.log('closure', this);
            console.log(this.num);
            this.num = 4;
        })();
        console.log(this.num);
    },
    sub: function() {
        console.log(this.num);
    }
}
o.add();
console.log(o.num);
console.log(num);
var sub = o.sub;
sub();

// 请写出输出结果（非严格模式下）
```

### 题 2：嵌套闭包与参数链式捕获

```js
function fun(n, o) {
  console.log(o)
  return {
    fun: function(m) {
      return fun(m, n);
    }
  };
}
var a = fun(0);  a.fun(1);  a.fun(2);  a.fun(3); // undefined, 0, 0, 0
var b = fun(0).fun(1).fun(2).fun(3);             // undefined, 0, 1, 2
var c = fun(0).fun(1);  c.fun(2);  c.fun(3);     // undefined, 0, 1, 1

// 关键：每次调用 fun(m, n) 时，n 取自外层哪一次调用所创建的词法作用域？
```

### 题 3：循环中的定时器与闭包捕获

```js
// 最基础题（var 声明只有函数/全局作用域，输出 9 个 10）
for (var i = 1; i < 10; i++) {
    setTimeout(function() {
        console.log(i);
    }, 1000);
}

// 变体一：IIFE 形参捕获每次迭代值（依次输出 1 ~ 9）
for (var i = 1; i < 10; i++) {
    (function(i) {
        setTimeout(function() {
            console.log(i);
        }, i * 1000);
    })(i);
}

// 变体二：IIFE 未传参，仍沿作用域链找外层 var i（每隔 1s 输出 10）
for (var i = 1; i < 10; i++) {
    (function() {
        setTimeout(function() {
            console.log(i);
        }, i * 1000);
    })();
}

// 变体三：回调自带形参 i 遮蔽外层变量，未传实参（依次输出 9 个 undefined）
for (var i = 1; i < 10; i++) {
    (function() {
        setTimeout(function(i) {
            console.log(i);
        }, i * 1000);
    })();
}

// 现代 ES6+ 解法：使用 let 每次迭代创建独立词法块级环境
for (let i = 1; i < 10; i++) {
    setTimeout(() => {
        console.log(i);
    }, i * 1000);
}
```

理解闭包形成的原因，核心在于分清**定义时（词法作用域确定）**和**运行时（变量当前值与调用点 `this` 绑定）**的区别。
