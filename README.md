# 微信小程序集成 OCRia-nano-1 WASM 可行性探索报告
# Feasibility Report: Integrating OCRia-nano-1 WASM into WeChat Mini Program

## 📌 项目背景 (Background)
本项目旨在探索在微信小程序环境下，利用 WebAssembly (WASM) 技术直接端侧运行轻量级文档解析模型 **OCRia-nano-1 (Liteparse)** 的可行性，以期实现无需服务器的纯本地、高隐私、低延迟的 PDF OCR 解析功能。

This project aims to explore the feasibility of running the lightweight document parsing model **OCRia-nano-1 (Liteparse)** directly on the client side in a WeChat Mini Program environment using WebAssembly (WASM) technology. The goal is to achieve a fully local, highly private, and low-latency PDF OCR parsing function without the need for a server.

---

## 🛠️ 实验过程与关键报错 (Experiment Process & Key Errors)

### 阶段一：基础 WASM 运行验证 (Phase 1: Basic WASM Verification)
*   **操作**: 下载了一个极简的 `add.wasm` 文件，放入项目目录，并使用 `WXWebAssembly.instantiate('/wasm/add.wasm', {})` 进行加载。
*   **结果**: **成功**。控制台正常打印出 `15 + 27 = 42`。证明微信小程序基础库（3.18.2）在模拟器环境下支持基本的 WASM 功能。
*   **Action**: Downloaded a minimal `add.wasm` file and loaded it using `WXWebAssembly.instantiate()`. 
*   **Result**: **Success**. The console printed `42`, proving that the basic WeChat Mini Program library supports basic WASM functionality.

### 阶段二：尝试集成 `@llamaindex/liteparse-wasm` (Phase 2: Integration Attempt)
我们通过 `npm` 安装了官方的 `@llamaindex/liteparse-wasm` 包，并在集成过程中遇到了一系列兼容性阻碍：
We installed the official `@llamaindex/liteparse-wasm` package via `npm` and encountered a series of compatibility roadblocks:

1.  **构建 npm 失败 (NPM Build Failure)**:
    *   **报错**: `SyntaxError: Unexpected token`
    *   **原因**: 底层 JS 胶水代码使用了小程序构建器不支持的新语法（如可选链 `?.`）。
2.  **`import.meta` 报错 (import.meta Error)**:
    *   **报错**: `SyntaxError: Cannot use 'import.meta' outside a module`
    *   **解决**: 手动修改 `libs/liteparse_wasm.js`，将 `import.meta.url` 替换为硬编码的本地路径 `'/libs/liteparse_wasm_bg.wasm'`。
3.  **`WebAssembly` 对象未定义 (WebAssembly Undefined)**:
    *   **报错**: `ReferenceError: WebAssembly is not defined`
    *   **解决**: 在小程序环境中，必须全局将 `WebAssembly` 指向 `WXWebAssembly`。
4.  **异常处理标签缺失 (Missing Exception Tags)**:
    *   **报错**: `ReferenceError: WebAssembly.Tag is not defined`
    *   **解决**: 手动在胶水代码顶部打桩（Polyfill），伪造了一个空的 `WebAssembly.Tag` 对象。

### 阶段三：遇到根本性拦截 (Phase 3: Fundamental Blockage)
*   **报错**: `CompileError: WebAssembly.instantiate(): invalid value type 'externref', enable with --experimental-wasm-reftypes`
*   **原因分析**: `@llamaindex/liteparse-wasm` 是针对现代浏览器编译的，默认启用了 `wasm-bindgen` 的引用类型（Reference Types）特性（即 `externref`）。然而，微信小程序内置的 V8/Node.js 引擎版本较旧，**不支持** 解析带有 `externref` 标记的 WASM 二进制文件。
*   **Error**: `CompileError: invalid value type 'externref'`
*   **Cause**: The package is compiled for modern browsers and uses the `externref` (Reference Types) feature. However, the V8/Node.js engine embedded in the WeChat Developer Tools is outdated and **does not support** parsing WASM binaries containing `externref` definitions.

---

## 💡 最终结论 (Final Conclusion)

**当前无法直接在小程序客户端端侧运行 `@llamaindex/liteparse-wasm`。**
这是由于微信小程序的底层 JS 引擎版本限制所致，无法通过修改顶层 JS 代码来绕过。除非微信官方在未来版本中升级底层引擎以支持 `reference-types` 提案，或者由官方团队提供使用 `--no-reference-types` 编译的专用 WASM 二进制包，否则此路不通。

**It is currently infeasible to run `@llamaindex/liteparse-wasm` directly on the client side in WeChat Mini Programs.** 
This limitation is caused by the underlying JS engine version of WeChat and cannot be bypassed by modifying the top-level JS code. This approach will remain blocked until WeChat officially upgrades its engine to support the `reference-types` proposal, or until the maintainers provide a specially compiled WASM binary using the `--no-reference-types` flag.

---

## 🚀 架构演进建议 (Architectural Recommendations)

基于以上探索，若要在微信小程序中实现 PDF OCR 功能，建议采用以下替代方案：
Based on the exploration above, the following alternative architectures are recommended for implementing PDF OCR in WeChat Mini Programs:

1.  **云端/云函数 OCR 架构 (Serverless / Cloud Function OCR)**: 
    小程序端仅负责提取 PDF 文件并上传（或通过 `wx.cloud.uploadFile` 上传至云存储），由后端服务器或云函数运行 OCR 模型，最后将 Markdown 结果返回给小程序端渲染。
    *The Mini Program handles file selection and uploads it to a server or cloud function. The backend runs the OCR model and returns the Markdown result.*
    
2.  **寻找极简原生 WebAssembly 替代方案 (Explore Minimalist WASM Alternatives)**:
    寻找或自行编译不依赖 `externref`，且不含高级特性（如 Exception Handling）的轻量级 C/C++ WASM OCR 引擎（如修改版的 Tesseract Lite）。
    *Look for or compile lightweight OCR engines that do not rely on `externref` or advanced WASM features.*
