# 思源 .sy 文件结构参考

## 顶层结构

```json
{
  "ID": "20260705170738-v4j052v",
  "Spec": "2",
  "Type": "NodeDocument",
  "Properties": {
    "id": "20260705170738-v4j052v",
    "title": "文档标题",
    "type": "doc",
    "updated": "20260705170738"
  },
  "Children": [ /* 块节点数组 */ ]
}
```

## ID 格式
- `YYYYMMDDHHMMSS-7位随机小写字母数字`
- 示例：`20260705170738-v4j052v`
- 全文档内所有块 ID 必须唯一

## 块节点类型

### NodeHeading（标题）
```json
{
  "ID": "...",
  "Type": "NodeHeading",
  "HeadingLevel": 2,
  "Properties": {"id": "...", "updated": "..."},
  "Children": [{"Type": "NodeText", "Data": "标题文字"}]
}
```
- HeadingLevel: 1-6

### NodeParagraph（段落）
```json
{
  "ID": "...",
  "Type": "NodeParagraph",
  "Properties": {"id": "...", "updated": "..."},
  "Children": [
    {"Type": "NodeText", "Data": "普通文字"},
    {"Type": "NodeTextMark", "TextMarkType": "strong", "TextMarkTextContent": "加粗"},
    {"Type": "NodeTextMark", "TextMarkType": "mark", "TextMarkTextContent": "高亮"},
    {"Type": "NodeTextMark", "TextMarkType": "strong mark", "TextMarkTextContent": "加粗+高亮"}
  ]
}
```

### NodeTextMark（行内标记）
- `TextMarkType` 支持空格分隔多类型
- 类型：`strong`（加粗）/ `mark`（高亮）/ `em`（斜体）/ `s`（删除线）/ `u`（下划线）/ `code`（行内代码）/ `a`（链接）
- 嵌套示例：`"strong mark"` = 加粗+高亮

### NodeList（列表）
```json
{
  "ID": "...",
  "Type": "NodeList",
  "ListData": {},
  "Properties": {"id": "...", "updated": "..."},
  "Children": [
    {
      "ID": "...",
      "Type": "NodeListItem",
      "ListData": {"BulletChar": 42, "Marker": "Kg=="},
      "Properties": {"id": "...", "updated": "..."},
      "Children": [
        {
          "ID": "...",
          "Type": "NodeParagraph",
          "Properties": {"id": "...", "updated": "..."},
          "Children": [/* NodeText / NodeTextMark */]
        }
      ]
    }
  ]
}
```
- `BulletChar: 42` = `*`（无序列表）
- 有序列表 `ListData` 含 `Typ: 1, Start: 1`

### NodeBlockquote（引用块）
```json
{
  "ID": "...",
  "Type": "NodeBlockquote",
  "Properties": {"id": "...", "updated": "..."},
  "Children": [
    {"Type": "NodeBlockquoteOpen"},
    {/* 段落节点 */},
    {/* 段落节点 */},
    {"Type": "NodeBlockquoteClose"}
  ]
}
```

### NodeThematicBreak（分隔线）
```json
{
  "ID": "...",
  "Type": "NodeThematicBreak",
  "Properties": {"id": "...", "updated": "..."},
  "Children": []
}
```

## 文件存储路径
- 笔记本根：`<SIYUAN_WORKSPACE>/data/<notebookId>\`
- 文档：`<docId>.sy`
- 子文档：`<parentId>\<docId>.sy`

## 关键配置
- 工作区：`<SIYUAN_WORKSPACE>`
- 数据目录：`<SIYUAN_WORKSPACE>/data`
- 配置文件：`<SIYUAN_WORKSPACE>/conf/conf.json`
- API token：`conf.json` 的 `api.token` 字段
- API 地址：`conf.json` 的 `serverAddrs` 数组（通常 `http://127.0.0.1:53060`）
