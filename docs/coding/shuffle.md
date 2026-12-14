---
title: Fisher–Yates 乱序算法
difficulty: intermediate
section: Coding Challenges
---

# Fisher–Yates 乱序算法

<LabStatusBar slug="shuffle" />

## 题目描述

实现一个泛型函数 `shuffle<T>(items: readonly T[]): T[]`，在不修改原数组的前提下，返回包含相同元素的随机排列，要求**所有 `n!` 种排列出现的概率严格相等（均为 `1 / n!`）**。

进阶追问：

1. 为什么在面试中直接写 `arr.sort(() => Math.random() - 0.5)` 是错误的？
2. 如何用数学归纳法证明 Fisher–Yates 洗牌算法的均匀性？
3. 如何编写一个 10 万次蒙特卡洛分布校验脚本来验证你的实现没有偏差？

---

## 为什么 `sort(() => Math.random() - 0.5)` 存在严重偏差？

很多候选人会写出看似简洁的一行代码：

```ts
// ❌ 错误示范：存在严重概率偏差，且依赖底层排序算法实现
const badShuffle = <T>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5)
```

这种写法存在两个根本性问题：

1. **违反比较器（Comparator）的严格弱序契约**：`Array.prototype.sort` 要求比较函数满足传递性（若 `a < b` 且 `b < c` 则 `a < c`）和反对称性（`cmp(a, b) = -cmp(b, a)`）。随机返回正负值破坏了排序算法对比较结果的逻辑假设。
2. **分布极度不均匀**：以 V8 引擎早期的插入排序（小数组）或 TimSort（现代 V8）为例，元素的交换路径是不对称的。比如长度仅 3 的数组 `[1, 2, 3]`，一共有 `3! = 6` 种排列，理想概率各为 `16.67%`；而基于 `Math.random() - 0.5` 的排序中，某些排列的出现概率可能高达 `25%~30%`，另一些则不足 `10%`。在抽奖、洗牌、A/B 随机分桶场景中这是严重的线上事故隐患。

---

## Fisher–Yates（Knuth）洗牌算法原理与数学证明

现代最常用的版本是 Richard Durstenfeld 改进（并由 Donald Knuth 在《计算机程序设计艺术》中推广）的**原地倒序扫描版本**，时间复杂度 `O(n)`，仅需 `O(1)` 额外空间（若保留输入不变则复制一次数组，空间复杂度 `O(n)`）：

1. 从最后一个下标 `i = n - 1` 开始，倒序遍历至 `i = 1`。
2. 在闭区间 `[0, i]` 中等概率随机选择一个整数 `j = Math.floor(Math.random() * (i + 1))`。
3. 交换 `result[i]` 与 `result[j]`（注意允许 `i === j`，即元素保留在当前位置）。

### 均匀性数学证明

假设输入数组共有 `n` 个互异元素，我们要证明任意给定排列出现的概率为 `1 / n!`：

- **第 1 步（确定末尾位置 `n - 1`）**：从 `n` 个元素中等概率选 1 个放入 `result[n - 1]`，每个元素被选中的概率均为 `1 / n`。
- **第 2 步（确定位置 `n - 2`）**：剩余未定元素共有 `n - 1` 个，从 `result[0..n-2]` 中等概率选 1 个放入 `result[n - 2]`，在条件概率下选中某个特定剩余元素的概率为 `1 / (n - 1)`。
- **依此类推至第 `k` 步**：位置 `n - k` 从尚未被定格的 `n - k + 1` 个元素中选出，概率为 `1 / (n - k + 1)`。

由概率乘法公式，任意一条确定排列的形成路径概率为：

```text
P(特定排列) = (1 / n) * (1 / (n - 1)) * (1 / (n - 2)) * ... * (1 / 1) = 1 / n!
```

每个位置的选择互相独立且覆盖全部 `n!` 种可能，因此 Fisher–Yates 算法在理论上具备**严格均匀性**。

---

## 工程实践注意事项

- **保持不可变性**：优先克隆输入数组后再原地置换，避免在 React / Vue 状态或并发调用中产生隐蔽副作用。
- **边界情况**：空数组 `[]` 和单元素数组 `[x]` 应直接返回新数组副本；`j` 必须包含 `i` 本身，若错误写成 `[0, i - 1]`（即 Sattolo 算法），则永远不会产生含不动点的排列，导致无法生成全部 `n!` 种排列。
- **安全随机源**：在加密抽奖或高安全性发券场景中，`Math.random()` 不是密码学安全伪随机数生成器（CSPRNG），应替换为 `crypto.getRandomValues` 并使用拒绝采样避免模偏差（Modulo Bias）。

<AnswerReveal title="查看 TypeScript 实现与 10 万次分布校验">

```ts
/**
 * Fisher-Yates (Durstenfeld/Knuth) 无偏洗牌算法
 * 时间复杂度: O(n) | 空间复杂度: O(n)（保留原数组不被修改）
 */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    // 闭区间 [0, i] 等概率随机索引（必须包含 i 本身）
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 10 万次蒙特卡洛分布均匀性校验脚本
 * 对 [1, 2, 3, 4] 共 4! = 24 种排列统计频次，对比 Fisher-Yates 与 sort(() => Math.random() - 0.5)
 */
function verifyUniformity(trials = 100_000): void {
  const sample = [1, 2, 3, 4]
  const expected = trials / 24 // 约 4166.67

  const countDist = (fn: (arr: number[]) => number[]) => {
    const counts = new Map<string, number>()
    for (let k = 0; k < trials; k++) {
      const key = fn(sample).join(',')
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    const values = [...counts.values()]
    const min = Math.min(...values)
    const max = Math.max(...values)
    const maxDeviationPct = ((Math.max(Math.abs(max - expected), Math.abs(min - expected)) / expected) * 100).toFixed(2)
    return { permutations: counts.size, min, max, maxDeviationPct }
  }

  const fyStats = countDist((arr) => shuffle(arr))
  const badStats = countDist((arr) => [...arr].sort(() => Math.random() - 0.5))

  console.log('Expected per permutation:', expected.toFixed(1))
  console.log('Fisher-Yates:', fyStats)
  console.log('Array.sort random:', badStats)
}

verifyUniformity()
// 典型输出：
// Expected per permutation: 4166.7
// Fisher-Yates: { permutations: 24, min: ~3980, max: ~4350, maxDeviationPct: '~4.5%' }
// Array.sort random: { permutations: 24, min: ~2200, max: ~7400, maxDeviationPct: '~77.6%' }
```

</AnswerReveal>
