# 私人书房

一个自用的读书网站。书架里的书在 `b2/` 和 `books/`，目录在 `shelf.json`；其余的书在打开时从来源直接读取。

- 古籍：殆知阁古代文献（github.com/garychowcmu/daizhigev20）
- 外文和部分中文书：Project Gutenberg（gutenberg.org），经 GITenberg 副本读取，按美国版权法属于公版
- `books.json` 只有书名、作者和分类，整理自 ebook-treasure-chest

`text.js` 负责把纯文本切成章节，`index.html` 是网站本身。
