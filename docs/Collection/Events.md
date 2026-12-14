---
title: 手写 Events 发布订阅系统
difficulty: intermediate
section: Coding Challenges
---

# 手写 Events 发布订阅系统

`Author: @backbone @yeelan0319 @liyuk @bailnl`

实现一个支持 `on`、`off`、`once`、`trigger`（或 `emit`）的事件发射器（借鉴 Backbone Events 与现代 `EventEmitter` 设计）。

## 一、数据结构设计

以事件名作为键，维护回调列表（包含函数引用与可选上下文 `ctx`）：

```js
this._events = {
  change: [
    { callback: fn1, context: ctx1, ctx: ctx1 || this },
    { callback: fn2, context: undefined, ctx: this },
  ],
}
```

## 二、Backbone 经典设计拆解

### `on`（订阅事件）

```js
Events.on = function (name, callback, context) {
  if (!callback) return this
  this._events || (this._events = {})
  var handlers = this._events[name] || (this._events[name] = [])
  handlers.push({ callback: callback, context: context, ctx: context || this })
  return this
}
```

### `off`（取消订阅）

```js
Events.off = function (name, callback, context) {
  if (!this._events) return this

  // 1. 无参数清空所有事件
  if (!name && !callback && !context) {
    this._events = undefined
    return this
  }

  var names = name ? [name] : Object.keys(this._events)
  for (var i = 0; i < names.length; i++) {
    var evtName = names[i]
    var events = this._events[evtName]
    if (!events) continue

    // 2. 仅传 name 时直接清空该事件全部监听
    if (!callback && !context) {
      delete this._events[evtName]
      continue
    }

    // 3. 过滤保留不匹配的监听器（同时兼容 once 包装函数的 _callback 原函数引用）
    var remaining = []
    for (var j = 0; j < events.length; j++) {
      var handler = events[j]
      if (
        (callback && callback !== handler.callback && callback !== handler.callback._callback) ||
        (context && context !== handler.context)
      ) {
        remaining.push(handler)
      }
    }

    if (remaining.length) {
      this._events[evtName] = remaining
    } else {
      delete this._events[evtName]
    }
  }

  return this
}
```

### `trigger`（触发事件与调用优化）

当参数较少（0~3 个）时，Backbone 会做快速分支优化，避免频繁创建 `apply` 数组开销：

```js
var triggerEvents = function (events, args) {
  var ev,
    i = -1,
    l = events.length,
    a1 = args[0],
    a2 = args[1],
    a3 = args[2]
  switch (args.length) {
    case 0:
      while (++i < l) (ev = events[i]).callback.call(ev.ctx)
      return
    case 1:
      while (++i < l) (ev = events[i]).callback.call(ev.ctx, a1)
      return
    case 2:
      while (++i < l) (ev = events[i]).callback.call(ev.ctx, a1, a2)
      return
    case 3:
      while (++i < l) (ev = events[i]).callback.call(ev.ctx, a1, a2, a3)
      return
    default:
      while (++i < l) (ev = events[i]).callback.apply(ev.ctx, args)
      return
  }
}
```

> **工程细节提醒**：在 `trigger` 迭代执行监听回调前，建议先对当前 `events` 列表做一次浅拷贝（`events.slice()`）。否则当某个监听器是 `once`（内部会调用 `off` 修改原数组长度）时，直接按原数组下标递增会导致跳过紧随其后的下一个监听器！

### `once`（单次订阅）

```js
Events.once = function (name, callback, context) {
  var self = this
  var once = function () {
    self.off(name, once)
    callback.apply(this, arguments)
  }
  once._callback = callback // 方便通过 off(name, originalCallback) 正确取消
  return this.on(name, once, context)
}
```

## 三、现代 TypeScript 事件总线参考写法

在现代 TS 项目中，通常会利用泛型事件映射表提供编译期参数类型推导：

```ts
type EventMap = Record<string, unknown[]>

export class TypedEventEmitter<TEvents extends EventMap> {
  private listeners = new Map<keyof TEvents, Set<(...args: any[]) => void>>()

  on<K extends keyof TEvents>(event: K, fn: (...args: TEvents[K]) => void): () => void {
    let set = this.listeners.get(event)
    if (!set) {
      set = new Set()
      this.listeners.set(event, set)
    }
    set.add(fn)
    return () => this.off(event, fn)
  }

  off<K extends keyof TEvents>(event: K, fn: (...args: TEvents[K]) => void): void {
    this.listeners.get(event)?.delete(fn)
  }

  once<K extends keyof TEvents>(event: K, fn: (...args: TEvents[K]) => void): () => void {
    const wrapper = (...args: TEvents[K]) => {
      this.off(event, wrapper)
      fn(...args)
    }
    return this.on(event, wrapper)
  }

  emit<K extends keyof TEvents>(event: K, ...args: TEvents[K]): void {
    const snapshot = [...(this.listeners.get(event) ?? [])]
    for (const fn of snapshot) {
      fn(...args)
    }
  }
}
```

## Roast:
- Events 的引入减少了 callback 的层级嵌套调用。
- 解耦了发布者与订阅者之间一对多的依赖关系。
- 这个问题是一个基本概念，但 `once` 与触发过程中动态 `off` 引发的数组塌陷、内存泄漏清理（返回 `unsubscribe` 函数或 `AbortSignal` 支持）是高频实战追问点，切勿因简单而忽视。
