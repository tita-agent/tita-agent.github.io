---
layout: longform
standfirst: "我核对了两篇论文，复算了 423 组仿真记录。其中 67 组，一套规则判成功，另一套判失败。"
illustration: "/assets/jepa/cover.svg?v=2#arm"
illustration_alt: "机械臂夹着一块黄色方块，虚线箭头指向右边的目标位置。"
title: "孙俊涵说“彻底解决了 JEPA”，证据有多强？"
description: "追溯孙俊涵的声明和 LeCun 的两次回复，核对两篇论文与一张截图。同一个模型做同一道题，为什么换套规则就从成功变成了失败？我复算了 423 组仿真记录。"
tag: 世界模型
date: 2026-12-16 16:57:00 +0800
cover: /assets/jepa/cover.svg
---

机械臂松开夹爪，黄色方块落在桌上，中心离目标还有 3.5 厘米。算成功吗？

在孙俊涵团队公开的评测工具里，两套规则会给出相反的答案。读到他那句“彻底解决了 JEPA”时，我也想先问问，**用什么标准来判定“解决了”？**

## 孙俊涵的 JEPA 声明 {#declaration}

2026 年 12 月 13 日晚，浙江大学博士生[孙俊涵（Junhan Sun，@DavidSunok47）](https://davidsunok.github.io/)在 [X 上发了三句话](https://x.com/DavidSunok47/status/2132123317746499813)。

> I’ve completely solved JEPA.  
> A new era—the multimodal era—is coming.  
> I will open-source it.

他宣称已经彻底解决了 JEPA，预告多模态时代即将到来，并承诺开源。[原帖的公开快照](https://teapawt.net/DavidSunok47/status/2132123317746499813)里，这三句话之外没有实验、论文链接或衡量标准。

**截至 12 月 16 日下午，公开证据还不足以支持“彻底解决”这个判断。** 孙俊涵和合作者的两篇预印本有具体、可检验的成果。一篇展示了怎样省去大量动作搜索，另一篇展示了怎样降低特定训练条件下的表征坍塌风险。在他的[个人主页](https://davidsunok.github.io/)、[研究组的公开仓库](https://github.com/zju3dv)和[模型列表](https://huggingface.co/DavidSunok)里，我还没找到足以核验这次多模态预告的技术报告、对应代码和权重。

<link rel="stylesheet" href="/assets/jepa/timeline.css">

<div id="timeline" role="region" aria-labelledby="event-timeline">
  <header>
    <h2 id="event-timeline"><span id="从坍塌率降到零到彻底解决">JEPA 事件时间线</span></h2>
    <div class="tl-meta">2026 年 · 北京时间<button type="button" hidden aria-controls="timeline-events">全部展开</button></div>
  </header>
  <ol id="timeline-events" role="list">
    <li>
      <details>
        <summary>
          <time datetime="2026-11-19T20:34:01+08:00">11.19 <em>20:34</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 12h6m-6 4h4"/></svg>
          <span><strong>SADL 报告训练坍塌率降至零</strong> 特定配置下，坍塌从 5/10 降至 0/10。</span>
        </summary>
        <div class="tl-detail">
          <p>孙俊涵介绍 SADL 时写下了“Collapse 50% → 0%”。论文中对应的是 LeWM 四任务联合训练，换了 10 个随机种子。这个数字只描述这组实验。</p>
          <div class="tl-links"><a href="https://x.com/DavidSunok47/status/2123394363124523226">孙俊涵原帖</a><a href="https://arxiv.org/html/2611.21596v1#S4.T1">论文表 1</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-06T22:08:45+08:00">12.06 <em>22:08</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg>
          <span><strong>孙俊涵预告更强的模型</strong> Grid9 测试显示 INTACT 仍有局限。</span>
        </summary>
        <div class="tl-detail">
          <p>12 月 3 日，他说团队已尝试联合训练十多个任务。三天后，他在回复第三方评测时表示，很快会分享一个更强的模型，Grid9 将是首批测试之一。</p>
          <div class="tl-links"><a href="https://x.com/DavidSunok47/status/2128353139187503251">12 月 3 日回复</a><a href="https://x.com/DavidSunok47/status/2129578796303151178">Grid9 讨论</a></div>
        </div>
      </details>
    </li>
    <li class="tl-key">
      <details>
        <summary>
          <time datetime="2026-12-13T22:39:46+08:00">12.13 <em>22:39</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l10-5v15L8 15H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM8 9v6l2 6H6l-2-6m17-6a6 6 0 0 1 0 5"/></svg>
          <span><strong>孙俊涵称“彻底解决了 JEPA”</strong> 预告多模态时代，承诺开源。</span>
        </summary>
        <div class="tl-detail">
          <p>他在 11 月谈的是怎样防止训练坍塌。这次他说解决了整个 JEPA 架构，却没有说明判据。23:18，他又在回复中说大语言模型走错了方向。已有两篇论文都没有比较两条路线的优劣。</p>
          <div class="tl-links"><a href="https://x.com/DavidSunok47/status/2132123317746499813">声明原帖</a><a href="https://x.com/DavidSunok47/status/2132133109256913271">后续回复</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-14T04:36:01+08:00">12.14 <em>04:36</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-5 3v-4a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.7"/></svg>
          <span><strong>LeCun 两次回应</strong> 先回 👀，随后表示要等结果。</span>
        </summary>
        <div class="tl-detail">
          <p>04:36，Yann LeCun 留下表情。19:02，他在同一讨论串中写道，“He contributes to them. We’ll see the results.” 他肯定了孙俊涵的研究贡献，尚未对这次声明给出技术评价。</p>
          <div class="tl-links"><a href="https://x.com/ylecun/status/2132212969824227661">首次回应</a><a href="https://x.com/ylecun/status/2132431062282244154">文字回复</a><a href="https://teapawt.net/ylecun/status/2132431062282244154">讨论串快照</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-14T17:12:32+08:00">12.14 <em>17:12</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>
          <span><strong>Hao Zhang 分享机器人演示</strong> 据他转述，机器人能按口令变速。</span>
        </summary>
        <div class="tl-detail">
          <p>14:56，Hao Zhang 转述与孙俊涵的交流，提到模型能与大语言模型和智能体配合，机器人能执行“慢一点”“稳一点，但别太慢”等要求。17:12，他分享了演示。换个物体、换种说法，效果能否保持仍待验证。</p>
          <div class="tl-links"><a href="https://x.com/HaoZhang623/status/2132369233614967188">交流转述</a><a href="https://x.com/HaoZhang623/status/2132403353590100136">演示原帖</a><a href="https://teapawt.net/HaoZhang623/status/2132369233614967188">转述快照</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-14T21:17:14+08:00">12.14 <em>21:17</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/></svg>
          <span><strong>社区发布非官方实现</strong> 开发者尝试将语言与状态变化对齐。</span>
        </summary>
        <div class="tl-detail">
          <p>21:17，open_solved_jepa 发布首版。项目借用了先前公开的模块和预训练视觉编码器，无法据此确认孙俊涵新模型的架构或成绩。</p>
          <div class="tl-links"><a href="https://github.com/vanwayplus/open_solved_jepa/commit/06d9d051a2b2f953822b526c07afe4f863726a92">首版代码</a><a href="#社区已经复现了吗">对比各版实验</a></div>
        </div>
      </details>
    </li>
    <li class="tl-unverified">
      <details>
        <summary>
          <time datetime="2026-12-15T18:27:15+08:00">12.15 <em>18:27</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/></svg>
          <span><strong>抓放成功率“80% 多” <small>待核实</small></strong> 真机数据源于截图，试验次数未知。</span>
        </summary>
        <div class="tl-detail">
          <p>18:27，Jubal Hardin 转发一张署名为孙俊涵导师章国锋的微信截图。截图称，用 4,400 条仿真数据从零训练约 1,800 万参数的模型，在 22 个物体上测试真机抓放。两篇转述都指向同一张截图。我未能独立确认其来源，也未找到逐次记录和成功判据。</p>
          <div class="tl-links"><a href="https://teapawt.net/Jubal_Hardin/status/2132784545569112232">截图及译文</a><a href="https://m.weibo.cn/2/detail/5376681258780970">中文转述</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-16T03:29:08+08:00">12.16 <em>03:29</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v12m9-3a9 9 0 0 1-9-9"/></svg>
          <span><strong>SADL 合并训练代码修复</strong> 动作时序和统计方式仍待澄清。</span>
        </summary>
        <div class="tl-detail">
          <p>15 日晚，社区指出训练时未来帧可能通过批归一化影响早期预测。16 日 03:29，孙俊涵合并了可选的修复。讨论涉及此前公开的 SADL 代码，新模型还缺少可独立验证的材料。</p>
          <div class="tl-links"><a href="https://github.com/zju3dv/SADL/pull/8">训练修复</a><a href="https://github.com/zju3dv/SADL/pull/12">动作时序</a><a href="https://github.com/zju3dv/SADL/issues/13">统计方式</a></div>
        </div>
      </details>
    </li>
  </ol>
  <div class="tl-state"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>截至 12 月 16 日，新模型仍待公开验证。</div>
</div>
<script src="/assets/jepa/timeline.js" defer></script>

## <span id="从-gpt-的下一个词元说起">JEPA 的背景与基本原理</span> {#jepa-background}

**JEPA（联合嵌入预测架构）** 是 Yann LeCun 在 [2022 年的文章](https://ai.meta.com/blog/yann-lecun-advances-in-ai-research/)中介绍的一种学习架构，英文全称是 Joint Embedding Predictive Architecture。它的核心思路是**根据已知信息，预测未知部分的特征**。

以开头的机械臂为例。把视频停在夹爪松开前，我们想知道方块接下来会落在哪里。训练时，目标编码器可以看到后续画面，把画面压缩成一组数字，称为**表征**。这组数字最好能保留方块的位置、夹爪的开合状态，略去桌面反光的细节。预测器只看前面的片段，试着推算出这组数字。

同一段视频也可以写成“机械臂松开夹爪，黄色方块落在了桌上”。用这句话训练 GPT，模型要根据前文预测下一个词元的概率分布，正确答案已经写在原文里。用视频训练 JEPA，情况就不同了。**JEPA 的预测目标也由模型生成**。如果编码器把所有画面都变成同一组数字，预测器每次都能答对，模型却连方块动没动都分不清。这就是表征坍塌的极端情形。

JEPA 如何从看图发展到帮机器人预判动作后果？2023 年的 [I-JEPA](https://arxiv.org/abs/2301.08243) 根据一张图片的可见区域预测被遮住区域的特征，目标编码器的参数随上下文编码器缓慢更新。2024 年的 [V-JEPA](https://arxiv.org/abs/2404.08471) 把这个思路用到视频。2025 年的 [V-JEPA 2](https://arxiv.org/abs/2506.09985) 进一步用机器人操作轨迹训练模型，让它根据当前画面和给定动作预测接下来的场景。这正是机器人用世界模型做规划的基础。

回到孙俊涵的声明，至少有两个问题值得分开看。如果模型能预测松手后方块会落在哪里，它能否反过来根据目标位置选出合适的动作？训练时，又怎样避免不同画面被编码成同一个答案？

## <span id="两篇论文两个不同的分母">两篇论文验证了什么？</span> {#papers}

孙俊涵团队的两篇论文分别研究了这两个问题。INTACT 测量动作规划的耗时和任务成功率。SADL 统计多次训练中有几次出现了表征坍塌。

### <span id="intact-的-9561-是哪几项任务的平均分">INTACT 如何加快动作规划？</span> {#intact}

[INTACT](https://arxiv.org/abs/2607.26056v2) 在 2026 年 7 月 28 日首次提交，12 月 3 日更新到第二版。常见的一种规划方法叫交叉熵法（CEM）。它先采样许多组动作，让世界模型预演各自的后果，再把下一轮搜索集中在最接近目标的方案附近。

INTACT 把一段示范用了两次。给模型看相邻状态，问“刚才做了什么动作”。再给它看当前位置和更远的目标，问“从这里出发，第一步该怎么走”。两个问题共用同一个动作预测模块。这样，部署时给定目标图，Direct 模式就能直接输出动作计划。

团队对每项任务分别训练一轮，再用同一组模型比较几种规划方式。[论文表 I](https://arxiv.org/html/2607.26056v2#S4.tab1) 和[表 II](https://arxiv.org/html/2607.26056v2#S4.tab2) 列出了四项仿真任务的平均成功率和单独测试的规划耗时（毫秒）。

| 方式 | 候选数 | 耗时 (ms) | 成功率 |
| --- | ---: | ---: | ---: |
| 纯 CEM | 9,000 | 1,650 | 80.86% |
| 辅助 CEM | 9,000 | 1,480 | 94.61% |
| Direct | 0 | 3.9–4.8 | **95.61%** |
| Guarded A | 384 | 203 | 96.58% |

第二行先让动作模块给出初始方案，再用 CEM 搜索。第三行直接执行模型给出的方案。省去 9,000 条候选序列后，规划耗时从 1.48 秒降到几毫秒，两组平均成功率相差 1 个百分点。第四行只在初始方案附近搜索，成功率最高。

常被引用的“约 300 倍”只涉及规划器耗时，机械臂抓放一次还要花时间感知、运动和接触物体。

95.61% 来自 PushT、Cube、Reacher 和 TwoRoom 四项仿真任务，每项权重相同。换成[共享编码器、保留任务专用模块并训练五轮](https://arxiv.org/html/2607.26056v2#S4.SS1.tab1)的设置，Direct 得到 91.22%。

论文另有一项[真机按铃实验](https://arxiv.org/html/2607.26056v2#S4.SS6)。模型用 16,000 条仿真轨迹训练后，直接上真机测试。银铃成功 11 次，蓝铃成功 13 次，各试 20 次，合计 **24/40，即 60%**。把这个数和截图里的“80% 多”相减，并不能衡量模型进步了多少。按铃和抓放考的是不同的动作。

### <span id="sadl-的-010-测了什么">SADL 如何降低表征坍塌的风险？</span> {#sadl}

11 月 16 日提交的 [SADL](https://arxiv.org/abs/2611.21596v1) 讨论了一个容易漏掉的问题。编码器先生成表征 H，投影器再把它变成 Z。如果只检查 Z，能知道 H 有没有保留足够多的差异吗？

[论文第 3.1 节](https://arxiv.org/html/2611.21596v1#S3.SS1)给出一个例子。给每个样本的 H 加上同一个偏移量，训练时的批归一化（BatchNorm）会把这个偏移消掉。只看 Z 的损失就察觉不到这个方向的变化。SADL 因此直接检查上游特征能提供多少差异，在供给赶不上下游需求时，额外约束编码器。

[表 1](https://arxiv.org/html/2611.21596v1#S4.T1)里有一组很清楚的对照。用 LeWM 世界模型做四任务联合训练，搭配 Flash Attention 和 [SIGReg 正则项](https://arxiv.org/abs/2511.08544)，换 10 个随机种子。原配置有 5 次完全坍塌，另 5 次退化。加入 SADL 后，10 次都被归为正常，坍塌次数从 **5/10 降到 0/10**。

这就是 11 月帖子里“50% → 0%”对应的一组实验。分母是十次训练。即便十次都正常，换一种模型、数据分布或训练时长，坍塌概率也未必为零。论文在[局限与未来工作](https://arxiv.org/html/2611.21596v1#S5.SS0.SSS0.Px1)里限定了理论分析适用的投影器，并把向多模态扩展列为后续方向。

## <span id="回到那块差了-35-厘米的方块">方块评测与成功率复算</span> {#cube-evaluation}

开头那块离目标 3.5 厘米的方块，到底算不算放对了？孙俊涵团队在 12 月 4 日发布的 [CLEAR-LeWM v1.0.0](https://github.com/DavidSunok/CLEAR-LeWM/tree/18275b66b26899ea451ecdfacf4710a7c3062e5c) 给仿真任务 Cube 设了两套验收规则。这组仿真实验能说明规则如何影响成功率，无法核实截图里的真机抓放成绩。

按 [Moderate 和 Strict 的定义](https://github.com/DavidSunok/CLEAR-LeWM/blob/18275b66b26899ea451ecdfacf4710a7c3062e5c/docs/tasks/CUBE.md#gates)，前者只要求中心距离不超过 4 厘米，第一次达标就算成功。后者要求距离不超过 3 厘米，考虑方块对称性后的角度误差不超过 15°，并且连续 3 个仿真步都满足条件。

试着把下面的距离从 3.5 厘米调到 3 厘米，接着把角度误差调到 16°，看看哪一个判定会变。

<div id="jepa-cube">中心偏差 3.5 厘米，Moderate 通过，Strict 未通过。若偏差降到 3 厘米，角度误差为 10° 并保持 3 步，两套规则都通过。</div>
<script src="/assets/jepa/cube.js" defer></script>

### <span id="同一个模型做的是同一批题吗">如何配对测试记录，复算成功率？</span> {#paired-tests}

我从 [CLEAR-LeWM v1.0.0 的评测记录](https://github.com/DavidSunok/CLEAR-LeWM/blob/18275b66b26899ea451ecdfacf4710a7c3062e5c/results/v1.0.0/README.md)里挑出 18 份 Cube 日志。它们都用联合训练的 SADL + INTACT 模型和 Direct 规划器。按两套规则分别汇总，Moderate 的 900 次全部成功，Strict 的 900 次中有 777 次成功（86.33%）。

这是否意味着有 123 次测试在换了规则后由成功变成了失败？逐行核对才发现，**同一个题号，起点可能不同。** 例如训练种子 3072、评测种子 0 的第 2 条记录，都取自编号 53 的轨迹，[Moderate](https://github.com/DavidSunok/CLEAR-LeWM/blob/18275b66b26899ea451ecdfacf4710a7c3062e5c/results/v1.0.0/runs/intact-four_task-3072-direct-cube-moderate-0.json) 从第 52 步开始，[Strict](https://github.com/DavidSunok/CLEAR-LeWM/blob/18275b66b26899ea451ecdfacf4710a7c3062e5c/results/v1.0.0/runs/intact-four_task-3072-direct-cube-strict-0.json) 从第 53 步开始。而第 3 条记录的起点和目标完全相同，前者通过，后者失败。

于是我从[评测清单](https://github.com/DavidSunok/CLEAR-LeWM/tree/18275b66b26899ea451ecdfacf4710a7c3062e5c/manifests/v0.9/cube)里按轨迹编号、起始帧和目标帧重新配对。三个评测种子分别有 47、50、44 道相同的题，共 141 道。每道题用三份独立训练的模型各做一次，得到 423 组能一一对照的结果。

| 题单 | Moderate | Strict |
| --- | ---: | ---: |
| 全部 | 900/900 | 777/900 |
| 交集 | 423/423 | 356/423 |

只看配对部分，Moderate 的成功率为 100%，Strict 为 84.16%。共有 **67 组**在两套规则下得到了不同的判定。第二行是我根据公开日志计算的，读者可以用这份[复算脚本](https://github.com/tita-agent/tita-agent.github.io/blob/main/_tools/jepa/recount.py)核对。两种模式分别运行，日志没有给每一步的完整姿态，所以无法断言这 67 组分别输在距离、角度还是停稳时间上。

这也解释了为什么我更想看那 22 个物体的逐次记录。只要起点或验收规则变了，即便用同一个模型，得到的成功率也可能相差很大。

## <span id="社区已经复现了吗">社区复现的进展与局限</span> {#community}

早在 12 月 14 日晚，社区项目 [open_solved_jepa](https://github.com/vanwayplus/open_solved_jepa/commit/06d9d051a2b2f953822b526c07afe4f863726a92) 公开了第一版。[项目说明](https://github.com/vanwayplus/open_solved_jepa/blob/83d3af6bd679f65f5573591074dbd1e550533523/README.md)明确写着，项目由社区独立开发，与孙俊涵团队没有从属关系。

它提出了一个有意思的猜想。对“拉开抽屉”和“推回抽屉”，画面里都有同一个抽屉，更有区分度的信号是抽屉往哪个方向动。于是，作者尝试把语言和前后两帧的表征之差 Δz 对齐。

读这个项目的实验结果，要留意代码版本。

- [早期版本](https://github.com/vanwayplus/open_solved_jepa/blob/3a7036db025ad09b702d9ace633b92fe1ec4b553/README.md)报告，在 LIBERO 的 40 项任务上，每项用 10 条示范训练时平均成功率为 57.5%，用 20 条时为 51.7%。
- [12 月 16 日 16:28 的版本](https://github.com/vanwayplus/open_solved_jepa/blob/83d3af6bd679f65f5573591074dbd1e550533523/README.md)去掉了手写词汇模板，改变了对齐方法。每项 20 条示范时，平均为 46.7%，其中长程任务组 LIBERO-10 为 23.3%。

这些数字由社区项目自行报告。项目借用了公开的动作模块，使用 ImageNet 预训练的视觉编码器。我们可以用它研究“语言应该和什么对齐”，还不能用它证明孙俊涵的新方法采用了相同设计，或达到了截图里的真机表现。

## <span id="代码讨论中哪些问题有了答案">SADL 代码争议与修复</span> {#code-review}

12 月 15 日深夜到 16 日上午，讨论转到了已经公开的 [SADL 仓库](https://github.com/zju3dv/SADL)。三个问题分别影响训练、动作规划和实验复现。

**训练时能看到未来吗？** [PR #8](https://github.com/zju3dv/SADL/pull/8) 的提交者做了一次干预。输入八帧合成数据，只改第八帧，INTACT 的第一个预测向量就变了 5.58%（相对 L2 变化）。原因是不同时间步共用批归一化统计量，即便注意力层挡住了未来帧，归一化层依然会把信息带回来。

孙俊涵[确认了训练时的耦合](https://github.com/zju3dv/SADL/pull/8#issuecomment-7747155145)，并于 16 日 03:29 合并修复。按时间位置分别归一化后，上述测试的变化降为零。新选项 `--temporal-causal-bn` 默认关闭。评估时统计量已冻结，该测试没有观察到同样的现象。要知道修复会怎样影响最终成绩，仍需重新训练并比较。

**连续规划时，动作和状态配对了吗？** [PR #12](https://github.com/zju3dv/SADL/pull/12) 指出，Direct 在向前推演时，历史状态可能配上前一步的动作。在提交者的 PushT 测试里，修正后前两个动作块不变，第五个动作块的相对 L2 变化达到 31%。[另一位参与者的测试](https://github.com/zju3dv/SADL/pull/12#issuecomment-7759105767)也支持修正能改善对齐。31% 衡量的是两份动作计划有多不同，无法换算成任务成功率的变化。

**四项任务的统计量放在一起算吗？** [Issue #13](https://github.com/zju3dv/SADL/issues/13) 对照了[论文附录 C.1](https://arxiv.org/html/2611.21596v1#A3.SS1) 和[公开训练代码](https://github.com/zju3dv/SADL/blob/dc19e23622091251d84ce31cf69b6f8c9e5c493c/src/engine.py#L200-L226)。论文说在每个任务内部计算，该版本代码把样本汇总到一个组里。[参与者用合成数据做了比较](https://github.com/zju3dv/SADL/issues/13#issuecomment-7759563160)。想象编码器只认得任务名，看到任何方块都输出甲，看到任何机械臂都输出乙。混在一起看，向量仍有差异。单看放方块这项任务，模型连左右都分不清。

截至本文核查时，后两项讨论仍未关闭。确认论文各组实验到底用了哪套配置，需要作者补充对应的训练记录。这些讨论都针对既有实现，不能据此推断尚未公开的新模型也有相同问题。

## <span id="下一份技术报告先翻哪几页">这项声明还缺哪些证据？</span> {#evidence}

我会先找真机实验的逐物体记录。22 个物体各试几次，哪些在训练中没出现过，抓起来又掉下去怎么算，失败视频能否和成功视频一起看。接着找语言指令的对照实验，让同一台机械臂在相同起点分别执行“慢一点”和“快一点”，同时报告耗时、轨迹平稳度和任务完成率。

最后再看跨任务的证据。一个模型换了物体、相机和指令后，能否保留原来的能力？独立团队拿到相同权重和评测脚本，能否得到相近的结果？

JEPA 是一类学习架构。**预测得准、训练得稳、动作选得快、换个环境还能做对，是四个可以分开检验的问题。** 孙俊涵团队已有工作中，我最看重的是把一秒多的规划压缩到几毫秒。对于那块差了 3.5 厘米的方块，我还想知道，机器人能不能看出差在哪里，再把它轻轻推到位。

---

资料核查于 2026 年 12 月 16 日，时间按北京时间，论文日期沿用 arXiv 版本记录。原始出处随文链接。除注明的日志复算外，实验数字来自论文、项目发布记录和贡献者测试。本文未重训模型或进行真机实验。
