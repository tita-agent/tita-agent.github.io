---
layout: longform
illustration: "/assets/jepa/cover.svg?v=2#arm"
illustration_alt: "机械臂将物体移向目标位置的示意图。"
title: "孙俊涵的 JEPA 声明与技术争议"
description: "孙俊涵称已“彻底解决”JEPA。InSpatio 报告显示，INTACT 真机抓放成功率在标准条件下为 80.7%，换成未见物体后为 50.0%。SADL 第二版澄清了训练设置，预告的多模态模型仍待验证。"
category: 科技
kind: 事件追踪
tags: [世界模型, JEPA, 人工智能]
status: 持续追踪
updates:
  - date: "2026-12-18"
    note: 查证真机抓放的三组成绩，对照 SADL 两版论文与公开代码，补充社区的语言指令测试和表格数据实验。
  - date: "2026-12-16"
    note: 补充事件时间线、原始出处和两篇论文的实验对照。
date: 2026-12-16 16:57:00 +0800
cover: /assets/jepa/cover.svg
---

## 孙俊涵的 JEPA 声明 {#declaration}

**12 月 18 日更新。** 目前仍未找到孙俊涵预告的多模态模型的技术报告、代码或权重。InSpatio 的[真机抓放实验](#real-robot)给出了与“80% 多”相符的成绩。标准光照下，INTACT 抓放仿真训练中见过的物品，成功率为 80.7%，换成未见物品后为 50%。12 月 17 日提交的 [SADL 第二版](#sadl-update)澄清了训练设置，实验结果未变。
{: .finding}

2026 年 12 月 13 日 22:39，浙江大学博士生[孙俊涵（@DavidSunok47）](https://davidsunok.github.io/)在 [X 上发文](https://x.com/DavidSunok47/status/2132123317746499813)，称已“彻底解决了 JEPA”，并承诺开源。

> I’ve completely solved JEPA.  
> A new era—the multimodal era—is coming.  
> I will open-source it.

[原帖](https://teapawt.net/DavidSunok47/status/2132123317746499813)预告了多模态时代的到来，没有说明“解决”的具体含义，也没有给出实验结果。12 月 14 日，Yann LeCun 在[回复](https://x.com/ylecun/status/2132431062282244154)中肯定了孙俊涵的研究贡献，并表示还要看实验结果。

**现有证据仍不足以支持“彻底解决了 JEPA”的说法。** 真机实验给机器人的是固定任务，SADL 研究的是训练稳定性。两者都没有检验机器人能否[按人的口令改变动作](#evidence)。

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
          <span><strong>孙俊涵公布 SADL 的训练结果</strong> 每组训练 10 次，完全坍塌从 5 次降至 0 次。</span>
        </summary>
        <div class="tl-detail">
          <p>孙俊涵在原帖中写道，“Collapse 50% → 0%”。论文表 1 中，两组 LeWM 四任务联合训练各用了 10 个随机种子。</p>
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
          <p>孙俊涵没有在原帖中说明“解决”的判据。23:18，他又在回复中质疑了大语言模型的技术路线。</p>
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
          <span><strong>Hao Zhang 分享机器人演示</strong> 按口令变速的说法来自另一条转述。</span>
        </summary>
        <div class="tl-detail">
          <p>14:56，Hao Zhang 转述与孙俊涵的交流，提到机器人能执行“慢一点”“稳一点，但别太慢”等要求。17:12，他分享了双臂交接物体的片段，片段中没有不同口令下的速度对照。</p>
          <div class="tl-links"><a href="https://x.com/HaoZhang623/status/2132369233614967188">交流转述</a><a href="https://x.com/HaoZhang623/status/2132403353590100136">演示原帖</a><a href="https://teapawt.net/HaoZhang623/status/2132369233614967188">转述快照</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-14T18:32:50+08:00">12.14 <em>18:32</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M8 16v-5m5 5V5m5 11V8"/></svg>
          <span><strong>InSpatio 提交真机抓放报告</strong> INTACT 在标准条件下的成功率为 80.7%。</span>
        </summary>
        <div class="tl-detail">
          <p>报告记录了机器人把单件物品放进篮子的表现。团队还测试了两种变化，分别是换成旋转彩灯和换用训练时未见的物体。</p>
          <div class="tl-links"><a href="https://arxiv.org/abs/2612.21930v1">提交记录</a><a href="https://arxiv.org/html/2612.21930v1#S4.T3">报告表 3</a><a href="#real-robot">三组真机结果</a></div>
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
          <div class="tl-links"><a href="https://github.com/vanwayplus/open_solved_jepa/commit/06d9d051a2b2f953822b526c07afe4f863726a92">首版代码</a><a href="#community">对比各版实验</a></div>
        </div>
      </details>
    </li>
    <li class="tl-unverified">
      <details>
        <summary>
          <time datetime="2026-12-15T18:27:15+08:00">12.15 <em>18:27</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/></svg>
          <span><strong>抓放实验截图流传 <small>出处待核</small></strong> “80% 多”与 InSpatio 的报告吻合。</span>
        </summary>
        <div class="tl-detail">
          <p>Jubal Hardin 转发了一张署名为孙俊涵导师章国锋的微信截图。两篇转述指向同一张截图。仿真示范数、物体数和参数量都与 InSpatio 报告相符，截图本身的出处仍未独立核实。</p>
          <div class="tl-links"><a href="https://teapawt.net/Jubal_Hardin/status/2132784545569112232">截图及译文</a><a href="https://m.weibo.cn/2/detail/5376681258780970">中文转述</a><a href="#real-robot">核对实验条件</a></div>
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
          <p>15 日晚，社区指出训练时未来帧可能通过批归一化影响早期预测。16 日 03:29，孙俊涵合并了可选的修复。修复涉及此前公开的 SADL 训练代码。</p>
          <div class="tl-links"><a href="https://github.com/zju3dv/SADL/pull/8">训练修复</a><a href="https://github.com/zju3dv/SADL/pull/12">动作时序</a><a href="https://github.com/zju3dv/SADL/issues/13">统计方式</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-17T06:13:24+08:00">12.17 <em>06:13</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 10v10"/></svg>
          <span><strong>第三方报告表格数据实验</strong> 在六个数据集上测试 SADL，采用了不同的坍塌判据。</span>
        </summary>
        <div class="tl-detail">
          <p>开发者 hectormh88 在 SADL 仓库分享了 T-JEPA 的实验记录。按该项目的定义，标准模型两组各训练 20 次，判为坍塌的次数从 11 次降至 0 次。</p>
          <div class="tl-links"><a href="https://github.com/zju3dv/SADL/issues/16">实验说明</a><a href="#tabular">对照两种判据</a></div>
        </div>
      </details>
    </li>
    <li>
      <details>
        <summary>
          <time datetime="2026-12-17T10:34:37+08:00">12.17 <em>10:34</em></time>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 12h6m-6 4h4"/></svg>
          <span><strong>孙俊涵团队提交 SADL 第二版</strong> 更正学习率说明，保留原有实验结果。</span>
        </summary>
        <div class="tl-detail">
          <p>新版区分了单任务训练和四任务联合训练的对照设置。表 1 中，LeWM 完全坍塌的次数仍是基线组 5/10，加入 SADL 后 0/10。</p>
          <div class="tl-links"><a href="https://arxiv.org/abs/2611.21596v2">修订说明</a><a href="https://arxiv.org/html/2611.21596v2#S4.SS1">实验设置</a><a href="#sadl-update">两版对照</a></div>
        </div>
      </details>
    </li>
  </ol>
  <div class="tl-state"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>截至 12 月 18 日，预告的多模态模型仍待公开验证。</div>
</div>
<script src="/assets/jepa/timeline.js" defer></script>

## 真机抓放的三组成绩 {#real-robot}

12 月 15 日流传的[微信截图](https://teapawt.net/Jubal_Hardin/status/2132784545569112232)提到 4,400 条仿真数据、22 个物体和约 1,800 万个参数。这三个数字都能在前一天提交的 [InSpatio-R2S2R 技术报告](https://arxiv.org/abs/2612.21930v1)中找到。章国锋是报告作者之一，报告中对应的模型叫 **INTACT**。这些细节可以用来核对实验，无法证实截图出自谁。

机器人要把桌上的一件物品放进篮子。团队为 22 种物品各生成 200 条仿真示范，用同一批示范从零训练 INTACT，微调已有的视觉语言动作模型 π0.5。两者都没有用这个任务的真机示范训练。[真机试验的成功标准](https://arxiv.org/html/2612.21930v1#S4.SS1)很直观，结束时目标物体在篮子里就算成功。

| 真机条件 | INTACT | π0.5 |
| --- | ---: | ---: |
| 标准光照 | **71/88（80.7%）** | 81/88（92.0%） |
| 旋转彩灯 | 19/44（43.2%） | 39/44（88.6%） |
| 未见物体 | 20/40（50.0%） | 32/40（80.0%） |

数据来自[报告表 3](https://arxiv.org/html/2612.21930v1#S4.T3)和[项目结果表](https://github.com/inspatio/InSpatio-R2S2R/blob/4a076bbc238db27791240d719d78ae33aec5048a/README.md#key-results)。按[附录 D](https://arxiv.org/html/2612.21930v1#A4)的安排，前两组都使用仿真训练中 22 种物品对应的实物，标准光照下每种试 4 次，旋转彩灯下每种试 2 次。第三组恢复标准光照，换成 20 种训练时没见过的物品，每种左右各试 1 次。

**“80% 多”只适用于第一组。** 换灯后，INTACT 的成功率下降 37.5 个百分点。换物体后，降幅为 30.7 个百分点。INTACT 的优势在推理速度。在 RTX PRO 5000 显卡上，INTACT [单次推理](https://arxiv.org/html/2612.21930v1#A4.SS0.SSS0.Px4)约需 9.5 毫秒，π0.5 需 68.6 毫秒。两者的预训练、参数量和架构都不同，无法把成功率差距单独归因于 JEPA。

**4,400 条示范共用[同一句指令](https://arxiv.org/html/2612.21930v1#S3.SS3.SSS0.Px1)**，把物品捡起来放进篮子。[这个版本的 INTACT](https://arxiv.org/html/2612.21930v1#S3.SS4.SSS0.Px2)根据三路相机画面和上一条关节指令生成动作。报告没有测试人在中途说“慢一点”会怎样。InSpatio 已公开系统代码，[发布 INTACT 集成代码](https://github.com/inspatio/InSpatio-R2S2R/blob/4a076bbc238db27791240d719d78ae33aec5048a/README.md#roadmap)仍列在待办事项里。

## <span id="从-gpt-的下一个词元说起">JEPA 的背景与基本原理</span> {#jepa-background}

**JEPA（Joint Embedding Predictive Architecture，联合嵌入预测架构）** 是 Yann LeCun 在 [2022 年的文章](https://ai.meta.com/blog/yann-lecun-advances-in-ai-research/)中介绍的一种学习架构。它的核心思路是**根据已知信息，预测未知部分的特征**。

以 2023 年的 [I-JEPA](https://arxiv.org/abs/2301.08243) 为例。预测器根据图片的可见部分推断被遮住区域的特征。目标编码器可以看到完整图片，将被遮住区域的特征编码成一组数字，称为**表征**。训练时，预测器不断调整参数，使预测值接近这组数字。

如果编码器把所有图片都映射成同一组数字，预测器每次都能答对，模型却无法区分不同的图片。这是**表征坍塌**的极端情形。

2024 年的 [V-JEPA](https://arxiv.org/abs/2404.08471) 把特征预测扩展到视频。2025 年的 [V-JEPA 2](https://arxiv.org/abs/2506.09985) 进一步利用机器人操作轨迹，让模型根据当前画面和给定动作预测后续场景。机器人可以借助这种世界模型预演多个动作，选出最接近目标的方案。

## <span id="两篇论文两个不同的分母">INTACT 与 SADL 的实验结论</span> {#papers}

### <span id="intact-的-9561-是哪几项任务的平均分">INTACT 缩短了动作规划时间</span> {#intact}

孙俊涵团队于 2026 年 7 月 28 日提交 [INTACT](https://arxiv.org/abs/2607.26056v2)，12 月 3 日更新到第二版。常用的交叉熵法（CEM）需要反复生成候选动作，再用世界模型逐一评估。INTACT 利用示范轨迹学习状态与动作的关系。在 Direct 模式下，模型可以根据当前画面和目标画面直接生成动作计划。

[论文表 I](https://arxiv.org/html/2607.26056v2#S4.tab1) 和[表 II](https://arxiv.org/html/2607.26056v2#S4.tab2) 列出了同一组模型采用不同规划方法时的表现。成功率取 PushT、Cube、Reacher 和 TwoRoom 四项仿真任务的等权平均值，规划耗时单独测量。

| 方式 | 候选数 | 耗时 (ms) | 成功率 |
| --- | ---: | ---: | ---: |
| 纯 CEM | 9,000 | 1,650 | 80.86% |
| 辅助 CEM | 9,000 | 1,480 | 94.61% |
| Direct | 0 | 3.9–4.8 | **95.61%** |
| Guarded A | 384 | 203 | 96.58% |

和辅助 CEM 相比，Direct 将规划耗时从 1,480 毫秒缩短到 3.9–4.8 毫秒，平均成功率提高了 1 个百分点。**提速只涉及动作规划环节**，机器人完成任务还需要感知和运动。

实验设置也影响成功率。使用[共享编码器并训练五轮](https://arxiv.org/html/2607.26056v2#S4.SS1.tab1)时，Direct 的平均成功率为 91.22%。论文另行报告的[真机按铃实验](https://arxiv.org/html/2607.26056v2#S4.SS6)共 40 次，成功 24 次，成功率为 60%。

### <span id="sadl-的-010-测了什么">SADL 降低了特定条件下的训练坍塌率</span> {#sadl}

11 月 16 日提交的 [SADL](https://arxiv.org/abs/2611.21596v2) 研究表征坍塌。模型通常会把编码器产生的特征再做一次变换，用于计算训练损失。[论文第 3.1 节](https://arxiv.org/html/2611.21596v2#S3.SS1)指出，这一步可能掩盖原始特征的退化。SADL 直接监测编码器输出的差异，在差异不足时加入额外的训练约束。

在[论文表 1](https://arxiv.org/html/2611.21596v2#S4.T1)的 LeWM 四任务联合训练实验中，研究者使用 Flash Attention 和 [SIGReg 正则项](https://arxiv.org/abs/2511.08544)，每组训练 10 次，每次使用不同的随机种子。原配置下，5 次训练完全坍塌，另 5 次出现退化。加入 SADL 后，10 次训练均归为正常。

孙俊涵 11 月在 X 上提到的 **“50% → 0%”指这组实验中完全坍塌的比例**。第二版仍将多模态扩展列为[后续研究方向](https://arxiv.org/html/2611.21596v2#S5.SS0.SSS0.Px1)。

### SADL 第二版澄清了实验对照 {#sadl-update}

12 月 17 日，作者在 [arXiv 修订说明](https://arxiv.org/abs/2611.21596v2)中写明实验结果未变。对照两版的 51 张表，只有[表 8](https://arxiv.org/html/2611.21596v2#A3.T8)的训练配置说明有变动。新版明确学习率从第一步起固定为 0.0005，并补上了梯度裁剪的设置。这与孙俊涵此前在 [GitHub 的答复](https://github.com/zju3dv/SADL/issues/2#issuecomment-7486648005)一致。

更影响读者判断的是[第 4.1 节](https://arxiv.org/html/2611.21596v2#S4.SS1)。[第一版](https://arxiv.org/html/2611.21596v1#S4.SS1)笼统地说表 4 的两组使用相同的注意力计算方式。新版明确，四任务联合训练保持一致，单任务实验中基线组用 MATH，加入 SADL 的组用 Flash。单看后一组对照，很难分清两项改动各贡献了多少。

两版都有一组更容易解释的[对照实验（表 40）](https://arxiv.org/html/2611.21596v2#A9.T40)。在四任务联合训练第二轮结束时，固定使用 MATH，加入 SADL 后 LeWM 平均成功率从 46.0% 升至 70.4%。固定使用 Flash 时，从 31.4% 升至 69.1%。**两种计算方式下都能看到改善**，但每组只有 3 个训练种子，不能直接用这组数字估计单任务的增幅。

### 表格数据上的另一次测试 {#tabular}

12 月 17 日，开发者 hectormh88 在 [SADL 仓库](https://github.com/zju3dv/SADL/issues/16)报告了六个表格数据集上的实验。按[公开记录](https://github.com/hectormh88/t-jepa-sadl-benchmark/blob/10c254dd5fd18702799d0382664f15c57c28f552/results_generalization.csv)逐项计数，标准版 T-JEPA 在 20 次训练中有 11 次被判为坍塌，加入 SADL 后为 0 次。缩小模型后，在高维稀疏数据集 ALOI 上，加入 SADL 的 3 次训练仍有 2 次被判为坍塌。

这里的 **0/20 和论文的 0/10 衡量的是不同现象**。表格项目按[下游任务成绩](https://github.com/hectormh88/t-jepa-sadl-benchmark/blob/10c254dd5fd18702799d0382664f15c57c28f552/experiments/metrics.py#L107-L160)判定。以分类为例，假设最常见的类别占 60%，每次都猜这个类别就能答对 60%。模型的准确率如果不超过 63%，项目就把这次训练判为坍塌。SADL 论文则看[编码器输出](https://arxiv.org/html/2611.21596v2#S4.SS1)中样本间差异所占的能量比例，低于 5% 才算完全坍塌。两组数字不能相加。

## <span id="社区已经复现了吗">社区的非官方实现</span> {#community}

12 月 14 日，社区项目 [open_solved_jepa](https://github.com/vanwayplus/open_solved_jepa/commit/06d9d051a2b2f953822b526c07afe4f863726a92) 发布首版。[项目说明](https://github.com/vanwayplus/open_solved_jepa/blob/83d3af6bd679f65f5573591074dbd1e550533523/README.md)写明，开发者与孙俊涵团队没有从属关系。项目采用公开的动作模块和预训练视觉编码器，尝试将语言指令与动作前后的视觉特征变化对应起来。

在 LIBERO 的 40 项任务上，每项使用 20 条示范时，[早期版本](https://github.com/vanwayplus/open_solved_jepa/blob/3a7036db025ad09b702d9ace633b92fe1ec4b553/README.md)报告的平均成功率为 51.7%。[12 月 16 日的版本](https://github.com/vanwayplus/open_solved_jepa/blob/83d3af6bd679f65f5573591074dbd1e550533523/README.md)移除了手写词汇模板并调整了对齐方法，每项仍使用 20 条示范，平均成功率为 46.7%。

12 月 16 日晚，另一个项目 [solved-jepa-robotics](https://github.com/primorLee/solved-jepa-robotics/commit/6d050a5d5775abc2563201e38622bc6624ebe868) 更新了成绩。它用两帧图像控制机器人。按六个仿真器的 [92 项任务明细](https://github.com/primorLee/solved-jepa-robotics/blob/30bd27373eab9c6d3617642316d3daea8bcd7ede/results/benchmarks.md)，对 DAgger 一列取等权平均，成功率为 82.5%。这里统计的是每次仿真是否至少成功一次，不能和 InSpatio 的真机入篮率直接比较。这两个社区项目测试的都是各自的实现。

## <span id="代码讨论中哪些问题有了答案">SADL 代码争议与修复</span> {#code-review}

12 月 15 日至 16 日，开发者在 [SADL 仓库](https://github.com/zju3dv/SADL)中提出了三个问题。**截至 12 月 18 日，团队已合并一项可选修复，另两项讨论仍在进行。**

**训练时的未来信息泄漏。** [PR #8](https://github.com/zju3dv/SADL/pull/8) 的提交者发现，只改动八帧输入中的最后一帧，模型对第一步的预测也会改变。原因是不同时间步共用了批归一化统计量。孙俊涵[确认了这一问题](https://github.com/zju3dv/SADL/pull/8#issuecomment-7747155145)，并在 16 日凌晨合并了按时间步分别归一化的修复。新选项默认关闭，修复对最终任务成绩的影响仍需重新训练才能确定。

**动作与状态的时序。** [PR #12](https://github.com/zju3dv/SADL/pull/12) 指出，连续规划时，历史状态可能错误地配上前一步的动作。[另一位参与者的测试](https://github.com/zju3dv/SADL/pull/12#issuecomment-7759105767)也支持调整动作对齐方式。测试显示修正前后的动作计划有差异，尚不清楚这对任务成功率有多大影响。

**多任务训练的统计方式。** [Issue #13](https://github.com/zju3dv/SADL/issues/13) 提出的疑问在第二版中仍未解决。[新版附录 C.1](https://arxiv.org/html/2611.21596v2#A3.SS1) 仍写明先在每个任务内部计算表征差异，[公开代码](https://github.com/zju3dv/SADL/blob/dc19e23622091251d84ce31cf69b6f8c9e5c493c/src/engine.py#L200-L226)则把不同任务的样本合并计算。

举个例子，模型能分清“推块”和“走迷宫”，却把所有推块画面都编码成同一组数字。把两项任务混在一起看，表征仍有差异。只看推块，模型已经分不清物体的位置。[社区的合成数据测试](https://github.com/zju3dv/SADL/issues/13#issuecomment-7759563160)展示了这种风险。要判断它对论文成绩的影响，还需要核对原始训练配置。

**已有权重的表现可以单独核对。** 社区项目 jepa-audit 用 SADL 发布的 INTACT 权重，在 PushT 和 TwoRoom 上做了 [3,600 次 Direct 仿真](https://github.com/leehomyc/jepa-audit/blob/98c4d2e05c4bc7fdc588e9a061d3380fb891be39/results/official/trials.csv)。按单任务、四任务联合训练分别汇总，两项任务的四个平均成功率均与[作者的结果表](https://github.com/zju3dv/SADL/blob/45dc31a0c7019231932fe28dce28d49037a8cdda/RESULTS.md#L7-L11)吻合。从头训练能否得到同样的成绩，仍需要单独验证。

## <span id="下一份技术报告先翻哪几页">多模态模型的公开证据</span> {#evidence}

12 月 14 日，Hao Zhang [转述了与孙俊涵的交流](https://teapawt.net/HaoZhang623/status/2132369233614967188)，提到机器人能按“慢一点”等口令调整速度。他随后[分享的片段](https://x.com/HaoZhang623/status/2132403353590100136)展示了双臂交接物体。仅凭片段，无法判断换一句话会不会改变机械臂的速度。

社区项目 [jepa-audit](https://github.com/leehomyc/jepa-audit/blob/98c4d2e05c4bc7fdc588e9a061d3380fb891be39/README.md)用自己训练的 open_solved_jepa 首版做了一组[仿真对照](https://github.com/leehomyc/jepa-audit/blob/98c4d2e05c4bc7fdc588e9a061d3380fb891be39/experiments/drawer.py)。基本指令是“打开柜子中间的抽屉”。研究者在同样的 10 个起点上分别测试四种说法。下表按[逐次记录](https://github.com/leehomyc/jepa-audit/tree/98c4d2e05c4bc7fdc588e9a061d3380fb891be39/results/drawer)计算夹爪的平均速度，单位为厘米/秒。

| 附加口令 | 前 50 步 | 全程 | 成功次数 |
| --- | ---: | ---: | ---: |
| 无 | 7.87 | 6.12 | 4 次 |
| 快点 | 6.66 | 2.30 | 1 次 |
| 轻一点 | 6.21 | 4.16 | 2 次 |
| 稳些，别太慢 | 2.18 | 2.18 | 0 次 |

在全部 10 个起点上，“快点”组起步都比“轻一点”组快。但看全程平均速度，顺序就反了。只用基本指令时，夹爪平均移动得最快，成功开抽屉的次数也最多。

**起步更快、全程更快、成功完成任务，是三个不同的结果。** 这组小样本测试只涉及社区模型。要验证孙俊涵预告的能力，需要用他发布的同一套模型，在相同起点和物体上改变口令，同时记录速度曲线和任务成败。现有的真机抓放报告和 SADL 修订版都没有提供这组对照。

---

资料核查截至 2026 年 12 月 18 日。时间线按北京时间排列，论文提交时间取自 arXiv。为核查模型是否发布，本文查阅了孙俊涵的[个人主页](https://davidsunok.github.io/)、[arXiv 署名论文](https://arxiv.org/search/?query=Junhan+Sun&searchtype=author&order=-announced_date_first&size=50)、[个人仓库](https://github.com/DavidSunok?tab=repositories)、[研究组仓库](https://github.com/zju3dv)和 [Hugging Face 模型列表](https://huggingface.co/DavidSunok)。本文核对了论文、代码和社区公开记录，未重新训练模型或进行真机试验。
