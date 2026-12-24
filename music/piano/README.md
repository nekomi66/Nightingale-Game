# 钢琴采样 · `music/piano/`

v3.7 起，「钢 琴」是默认音效方案。这个目录就是它的声音来源。

## 目录里有什么

| 文件 | 说明 |
|---|---|
| `C2.mp3` … `C6.mp3` | 17 个采样点，每八度 4 个（C / D# / F# / A），32 kHz 单声道，2.4–5.0 秒 |
| `piano-samples.js` | 上面 17 个 mp3 的 base64 内嵌包（自动生成，**不要手改**） |
| `LICENSE.txt` | 采样来源与署名（Salamander Grand Piano V3，CC BY 3.0） |

## 两条加载路径

```
http(s) 打开  →  fetch music/piano/*.mp3（并行、可缓存） → decodeAudioData
file:// 打开  →  <script> music/piano/piano-samples.js → atob → decodeAudioData
```

为什么要内嵌：手机 WebView 用 `file://` 打开时，`fetch` / `XHR` 都不允许读同目录
mp3（CORS 视为不透明源）。不内嵌的话，真机上永远只能听到合成钢琴。

`js/sfx-piano.js` 会按协议自动选路，两条路都失败才退回合成钢琴（6 个非谐泛音 +
击槌噪声），并在「设置 › 诊断中心 › 音效链路」里写明当前用的是哪一路。

## 换了采样之后

1. 把新的 mp3 按同样文件名放进本目录（音名用 `C2` / `Ds2` / `Fs2` / `A2` 这种写法）；
2. 重新生成内嵌包：

   ```bash
   python3 tools/build-piano-data.py
   ```

3. 打开一次游戏，确认诊断中心显示「钢琴采样：sample · 17/17 · embed」。

## 采样许可

Salamander Grand Piano V3，演奏 / 录制：Alexander Holm，CC BY 3.0。
完整署名与转码说明见 `LICENSE.txt`。转载本作时请保留该文件。
