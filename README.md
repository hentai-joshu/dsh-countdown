# dsh-countdown

给 DeepSeek Harness 加一个左侧栏「倒数日」页面：把考试、截止日期和期待的日子放在眼前，一天一天数着过。

![dsh-countdown](icon.svg)

## 功能

- 在左侧栏打开「倒数日」，查看「即将到来」和「已过期」两个分组。
- 显示「今天」「还有 N 天」「已过期 N 天」，3 天内红色提醒，14 天内警告色提醒。
- 新建、编辑、删除事项；事项名称、日期和可选时间都会保存。
- 只使用本机 DSH 存储，不上传数据，也不需要额外服务。
- 首次安装写入少量通用示例，可随时删除。当前界面仅提供中文。

## 安装

需要 DeepSeek Harness **0.3.x（至少 0.3.0-rc.1）**。在 DSH 终端中运行：

```bash
dsh plugin --profile desktop add git+https://github.com/hentai-joshu/dsh-countdown.git
```

如果使用的 profile 不叫 `desktop`，把命令里的 `desktop` 换成你的 profile 名。安装后重新打开 DSH，在左侧栏选择「倒数日」。

## 使用

1. 点击「＋ 新建倒数日」。
2. 填写事项名称、日期，时间可选。
3. 点击「保存」。条目会出现在「即将到来」分组中。
4. 鼠标移到条目上，点击「编辑」或「删除」。

日期按本地日历计算剩余天数；跨夏令时也不会多算或少算一天。条目按日期、时间排序。删除后无法恢复，请谨慎操作。

## 隐私

所有数据保存在当前 DSH profile 的本机存储中，由同一个 DSH 进程提供的同源接口读写。插件不会向外部服务发送数据。

## 开发

```bash
npm run check
npm pack --dry-run
```

宿主端是 `index.js`，客户端是 `client.js`，通过 `cordis.patch.yml` 注册为 DSH bundle。公开副本不包含任何个人日程。

## License

[MIT](LICENSE) © hentai-joshu
