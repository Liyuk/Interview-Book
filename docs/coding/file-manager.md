---
title: 前端机试：内存文件管理系统
difficulty: advanced
section: Coding Challenges
---

# 前端机试：内存文件管理系统

<LabStatusBar slug="file-manager" />

## 机试题目背景（限时 45 分钟）

在前端高频实战机试中，除了单点算法，面试官越来越倾向考察**领域建模与状态一致性管理**。本题要求实现一个**纯内存虚拟文件管理系统（In-Memory Virtual File System）**，整合以下三大核心子系统：

1. **虚拟路径路由与历史栈导航（Path Router & History）**
   - 支持绝对路径与相对路径解析（规范化 `.`、`..`、多余 `/`）。
   - 支持 `cd(path)`、`pwd()`，以及类似浏览器的 `back()` / `forward()` 历史导航；在回退后执行新的 `cd`，必须清空前进栈（truncate forward stack）。
2. **目录树与文件句柄操作（CRUD & File Descriptor）**
   - 目录操作：`mkdir(path, { recursive?: boolean })`、`ls(path?)`、`rm(path, { recursive?: boolean })`。
   - 文件操作：`open(path, mode)` 返回自增文件描述符 `fd`；支持 `read(fd, length?)`、`write(fd, content)`、`seek(fd, offset)`、`truncate(fd, length)` 与 `close(fd)`。
   - 游标与权限边界：维护独立的读写游标 `cursor`；只读句柄禁止写入；`close(fd)` 后禁止继续读写；删除或修改已打开文件时保持语义清晰。
3. **快速路径与内容检索（Prefix / Inverted Index）**
   - `findByPrefix(prefix)`：按文件名或路径前缀检索匹配条目。
   - `searchContent(keyword)`：基于词元倒排索引检索包含关键字的文件路径列表，文件写入/截断/删除时需同步维护索引一致性。

---

## 架构拆解与设计权衡

在 45 分钟机试中，切忌一开始就堆砌细枝末节，建议先花 5 分钟在白板/注释中列出三层边界：

### 1. 节点树模型（VFS Node）

使用 Discriminated Union（可辨识联合类型）区分目录节点与文件节点：

- `DirectoryNode`：`kind: 'dir'`、`name`、`children: Map<string, VfsNode>`、`updatedAt`
- `FileNode`：`kind: 'file'`、`name`、`content: string`、`updatedAt`
- 路径规范化器 `normalizePath(cwd, input)`：使用栈处理 `split('/')`，遇到 `''` 或 `'.'` 跳过，遇到 `'..'` 弹出栈顶（根目录再 `..` 仍停留在 `/`）。

### 2. 导航历史栈（History Stack）

维护 `history: string[]`（初始为 `['/']`）和 `historyIndex: number`（初始为 `0`）：

- `cd(target)`：校验目标存在且为目录后，截断 `history.slice(0, historyIndex + 1)` 并压入新路径，更新 `historyIndex`。
- `back()` / `forward()`：检查边界后移动 `historyIndex` 并同步当前工作目录 `cwd`。

### 3. 句柄表与倒排索引（FD Table & Search Index）

- **FD Table**：`Map<number, { filePath: string; mode: 'r' | 'w' | 'rw'; cursor: number }>`。注意 `write` 时若 `cursor` 在字符串中间，覆盖写入并推进 `cursor`；若超出末尾则追加；`truncate(fd, len)` 截断文本并将 `Math.min(cursor, len)` 对齐游标。
- **搜索索引**：将文件正文按非字母数字/中文分词拆为小写词元 `Set<string>`，维护 `invertedIndex: Map<string, Set<string>>`（词元 -> 文件路径集合）以及 `fileTokens: Map<string, Set<string>>`，从而在文件更新或删除时以 `O(tokens)` 完成增量更新，无需全量重建索引。

<AnswerReveal title="查看系统设计与 TypeScript 核心实现">

```ts
import assert from 'node:assert/strict'

export type OpenMode = 'r' | 'w' | 'rw'

interface BaseNode {
  name: string
  updatedAt: number
}

interface DirNode extends BaseNode {
  kind: 'dir'
  children: Map<string, VfsNode>
}

interface FileNode extends BaseNode {
  kind: 'file'
  content: string
}

type VfsNode = DirNode | FileNode

interface FileHandle {
  fd: number
  path: string
  mode: OpenMode
  cursor: number
}

export interface EntrySummary {
  name: string
  path: string
  kind: 'dir' | 'file'
  size: number
}

export class MemoryFileSystem {
  private root: DirNode = {
    kind: 'dir',
    name: '/',
    children: new Map(),
    updatedAt: Date.now(),
  }

  private history: string[] = ['/']
  private historyIndex = 0

  private nextFd = 1
  private handles = new Map<number, FileHandle>()

  // 倒排索引：token -> Set<filePath>
  private invertedIndex = new Map<string, Set<string>>()
  private fileTokens = new Map<string, Set<string>>()

  public pwd(): string {
    return this.history[this.historyIndex]
  }

  public resolvePath(input: string): string {
    const baseParts = input.startsWith('/')
      ? []
      : this.pwd().split('/').filter(Boolean)

    for (const part of input.split('/')) {
      if (!part || part === '.') continue
      if (part === '..') {
        baseParts.pop()
      } else {
        baseParts.push(part)
      }
    }

    return '/' + baseParts.join('/')
  }

  public cd(target: string): string {
    const resolved = this.resolvePath(target)
    const node = this.getNode(resolved)
    if (!node || node.kind !== 'dir') {
      throw new Error(`Directory not found: ${resolved}`)
    }
    if (resolved !== this.pwd()) {
      this.history = this.history.slice(0, this.historyIndex + 1)
      this.history.push(resolved)
      this.historyIndex = this.history.length - 1
    }
    return resolved
  }

  public back(): string {
    if (this.historyIndex > 0) {
      this.historyIndex -= 1
    }
    return this.pwd()
  }

  public forward(): string {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex += 1
    }
    return this.pwd()
  }

  public mkdir(target: string, options: { recursive?: boolean } = {}): void {
    const resolved = this.resolvePath(target)
    if (resolved === '/') return

    const parts = resolved.split('/').filter(Boolean)
    let current = this.root

    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i]
      const existing = current.children.get(seg)
      const isLast = i === parts.length - 1

      if (!existing) {
        if (!isLast && !options.recursive) {
          throw new Error(`Parent directory does not exist for: ${resolved}`)
        }
        const dir: DirNode = {
          kind: 'dir',
          name: seg,
          children: new Map(),
          updatedAt: Date.now(),
        }
        current.children.set(seg, dir)
        current = dir
      } else if (existing.kind === 'file') {
        throw new Error(`Path segment is a file: ${seg}`)
      } else {
        if (isLast && !options.recursive) {
          throw new Error(`Directory already exists: ${resolved}`)
        }
        current = existing
      }
    }
  }

  public ls(target = '.'): EntrySummary[] {
    const resolved = this.resolvePath(target)
    const node = this.getNode(resolved)
    if (!node) {
      throw new Error(`Path not found: ${resolved}`)
    }
    if (node.kind === 'file') {
      return [
        {
          name: node.name,
          path: resolved,
          kind: 'file',
          size: node.content.length,
        },
      ]
    }
    return [...node.children.values()]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((child) => ({
        name: child.name,
        path: resolved === '/' ? `/${child.name}` : `${resolved}/${child.name}`,
        kind: child.kind,
        size: child.kind === 'file' ? child.content.length : child.children.size,
      }))
  }

  public rm(target: string, options: { recursive?: boolean } = {}): void {
    const resolved = this.resolvePath(target)
    if (resolved === '/') {
      throw new Error('Cannot remove root directory')
    }
    const { parent, name } = this.getParentAndName(resolved)
    const node = parent.children.get(name)
    if (!node) {
      throw new Error(`Path not found: ${resolved}`)
    }
    if (node.kind === 'dir' && node.children.size > 0 && !options.recursive) {
      throw new Error(`Directory not empty: ${resolved}`)
    }

    // 清理相关句柄与索引
    this.cleanupSubtree(resolved, node)
    parent.children.delete(name)
  }

  public open(target: string, mode: OpenMode = 'r'): number {
    const resolved = this.resolvePath(target)
    const { parent, name } = this.getParentAndName(resolved)
    let node = parent.children.get(name)

    if (!node) {
      if (mode === 'r') {
        throw new Error(`File not found: ${resolved}`)
      }
      node = {
        kind: 'file',
        name,
        content: '',
        updatedAt: Date.now(),
      }
      parent.children.set(name, node)
      this.updateIndex(resolved, '')
    } else if (node.kind === 'dir') {
      throw new Error(`Cannot open directory as file: ${resolved}`)
    }

    const fd = this.nextFd++
    this.handles.set(fd, {
      fd,
      path: resolved,
      mode,
      cursor: 0,
    })
    return fd
  }

  public read(fd: number, length?: number): string {
    const handle = this.requireHandle(fd)
    if (handle.mode === 'w') {
      throw new Error(`Handle ${fd} is write-only`)
    }
    const file = this.requireFile(handle.path)
    const end = length === undefined ? file.content.length : handle.cursor + Math.max(0, length)
    const chunk = file.content.slice(handle.cursor, end)
    handle.cursor = Math.min(file.content.length, handle.cursor + chunk.length)
    return chunk
  }

  public write(fd: number, data: string): number {
    const handle = this.requireHandle(fd)
    if (handle.mode === 'r') {
      throw new Error(`Handle ${fd} is read-only`)
    }
    const file = this.requireFile(handle.path)
    const before = file.content.slice(0, handle.cursor)
    const after = file.content.slice(handle.cursor + data.length)
    file.content = before + data + after
    file.updatedAt = Date.now()
    handle.cursor += data.length

    this.updateIndex(handle.path, file.content)
    return data.length
  }

  public seek(fd: number, offset: number): number {
    const handle = this.requireHandle(fd)
    const file = this.requireFile(handle.path)
    handle.cursor = Math.max(0, Math.min(offset, file.content.length))
    return handle.cursor
  }

  public truncate(fd: number, length: number): void {
    const handle = this.requireHandle(fd)
    if (handle.mode === 'r') {
      throw new Error(`Handle ${fd} is read-only`)
    }
    const file = this.requireFile(handle.path)
    const targetLen = Math.max(0, length)
    file.content = file.content.slice(0, targetLen)
    file.updatedAt = Date.now()
    handle.cursor = Math.min(handle.cursor, targetLen)
    this.updateIndex(handle.path, file.content)
  }

  public close(fd: number): void {
    if (!this.handles.delete(fd)) {
      throw new Error(`Invalid file descriptor: ${fd}`)
    }
  }

  public findByPrefix(prefix: string): string[] {
    const normalizedPrefix = prefix.toLowerCase()
    const matches: string[] = []

    const walk = (dir: DirNode, currentPath: string): void => {
      for (const child of dir.children.values()) {
        const childPath = currentPath === '/' ? `/${child.name}` : `${currentPath}/${child.name}`
        if (
          child.name.toLowerCase().startsWith(normalizedPrefix) ||
          childPath.toLowerCase().startsWith(normalizedPrefix)
        ) {
          matches.push(childPath)
        }
        if (child.kind === 'dir') {
          walk(child, childPath)
        }
      }
    }

    walk(this.root, '/')
    return matches.sort()
  }

  public searchContent(keyword: string): string[] {
    const token = keyword.trim().toLowerCase()
    if (!token) return []
    const hits = this.invertedIndex.get(token)
    return hits ? [...hits].sort() : []
  }

  private getNode(resolvedPath: string): VfsNode | undefined {
    if (resolvedPath === '/') return this.root
    const parts = resolvedPath.split('/').filter(Boolean)
    let curr: VfsNode = this.root
    for (const part of parts) {
      if (curr.kind !== 'dir') return undefined
      const next = curr.children.get(part)
      if (!next) return undefined
      curr = next
    }
    return curr
  }

  private getParentAndName(resolvedPath: string): { parent: DirNode; name: string } {
    const parts = resolvedPath.split('/').filter(Boolean)
    const name = parts.pop()
    if (!name) {
      throw new Error(`Invalid target path: ${resolvedPath}`)
    }
    const parentPath = '/' + parts.join('/')
    const parent = this.getNode(parentPath)
    if (!parent || parent.kind !== 'dir') {
      throw new Error(`Parent directory not found: ${parentPath}`)
    }
    return { parent, name }
  }

  private requireHandle(fd: number): FileHandle {
    const handle = this.handles.get(fd)
    if (!handle) {
      throw new Error(`File descriptor is closed or invalid: ${fd}`)
    }
    return handle
  }

  private requireFile(resolvedPath: string): FileNode {
    const node = this.getNode(resolvedPath)
    if (!node || node.kind !== 'file') {
      throw new Error(`File no longer exists: ${resolvedPath}`)
    }
    return node
  }

  private tokenize(content: string): Set<string> {
    const tokens = content.toLowerCase().match(/[\p{L}\p{N}_-]+/gu) ?? []
    return new Set(tokens)
  }

  private updateIndex(filePath: string, content: string): void {
    const prevTokens = this.fileTokens.get(filePath)
    if (prevTokens) {
      for (const token of prevTokens) {
        const set = this.invertedIndex.get(token)
        set?.delete(filePath)
        if (set && set.size === 0) {
          this.invertedIndex.delete(token)
        }
      }
    }

    const nextTokens = this.tokenize(content)
    this.fileTokens.set(filePath, nextTokens)
    for (const token of nextTokens) {
      let set = this.invertedIndex.get(token)
      if (!set) {
        set = new Set()
        this.invertedIndex.set(token, set)
      }
      set.add(filePath)
    }
  }

  private cleanupSubtree(currentPath: string, node: VfsNode): void {
    if (node.kind === 'file') {
      this.updateIndex(currentPath, '')
      this.fileTokens.delete(currentPath)
      for (const [fd, handle] of this.handles.entries()) {
        if (handle.path === currentPath) {
          this.handles.delete(fd)
        }
      }
      return
    }

    for (const child of node.children.values()) {
      const childPath = currentPath === '/' ? `/${child.name}` : `${currentPath}/${child.name}`
      this.cleanupSubtree(childPath, child)
    }
  }
}

function runSelfTests() {
  const fs = new MemoryFileSystem()
  fs.mkdir('/projects/demo', { recursive: true })
  assert.equal(fs.cd('/projects/../projects/demo'), '/projects/demo')
  assert.equal(fs.back(), '/')
  assert.equal(fs.forward(), '/projects/demo')

  const fd = fs.open('notes.txt', 'rw')
  fs.write(fd, 'hello vector rag')
  assert.equal(fs.seek(fd, 6), 6)
  assert.equal(fs.read(fd), 'vector rag')
  assert.deepEqual(fs.searchContent('vector'), ['/projects/demo/notes.txt'])

  fs.truncate(fd, 5)
  fs.seek(fd, 0)
  assert.equal(fs.read(fd), 'hello')
  assert.deepEqual(fs.searchContent('vector'), [])

  fs.close(fd)
  fs.rm('/projects', { recursive: true })
  assert.equal(fs.ls('/').length, 0)

  console.log('[file-manager] All assertions passed.')
}

runSelfTests()
```

</AnswerReveal>

## 面试加分项（追问准备）

- **Trie 优化前缀检索**：若节点数达到十万级，`findByPrefix` 递归扫描可替换为基于路径段或字符的 Trie 前缀树。
- **快照与持久化**：引入 `serialize()` / `hydrate()` 导出 JSON，结合 `IndexedDB` 或 `OPFS`（Origin Private File System）即可将内存 VFS 升级为浏览器端持久化工作区。
- **权限与符号链接**：若追问软链接（symlink），需检测循环引用（Visited Set / 最大跳转深度 `ELOOP`）。
