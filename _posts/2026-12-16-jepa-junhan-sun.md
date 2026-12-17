---
layout: longform
illustration: "/assets/jepa/cover.svg?v=2#arm"
illustration_alt: "机械臂将物体移向目标位置的示意图。"
title: "孙俊涵的 JEPA 声明与技术争议"
description: "孙俊涵在 X 上称已“彻底解决”JEPA，并承诺开源。Yann LeCun 表示还要看实验结果。已公开的两篇论文分别研究机器人动作规划和训练稳定性。"
category: 科技
kind: 事件追踪
tags: [世界模型, JEPA, 人工智能]
status: 持续追踪
updates:
  - date: "2026-12-16"
    note: 补充事件时间线、原始出处和两篇论文的实验对照。
date: 2026-12-16 16:57:00 +0800
cover: /assets/jepa/cover.svg
---

## 孙俊涵的 JEPA 声明 {#declaration}

2026 年 12 月 13 日 22:39，浙江大学博士生[孙俊涵（@DavidSunok47）](https://davidsunok.github.io/)在 [X 上发文](https://x.com/DavidSunok47/status/2132123317746499813)，称已“彻底解决了 JEPA”，并承诺开源。

> I’ve completely solved JEPA.  
> A new era—the multimodal era—is coming.  
> I will open-source it.

[原帖](https://teapawt.net/DavidSunok47/status/2132123317746499813)预告了多模态时代的到来，没有说明“解决”的具体含义，也没有给出实验结果。12 月 14 日，Yann LeCun 在[回复](https://x.com/ylecun/status/2132431062282244154)中肯定了孙俊涵的研究贡献，并表示还要看实验结果。

**截至 12 月 16 日，公开证据不足以支持“彻底解决了 JEPA”的说法。** 孙俊涵团队已公开的两篇预印本分别研究机器人动作规划和训练稳定性。孙俊涵的[个人主页](https://davidsunok.github.io/)、[研究组仓库](https://github.com/zju3dv)和[模型列表](https://huggingface.co/DavidSunok)中尚未见新模型的技术报告、代码和权重。
{: .finding}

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
          <span><strong>Hao Zhang 分享机器人演示</strong> 据他转述，机器人能按口令变速。</span>
        </summary>
        <div class="tl-detail">
          <p>14:56，Hao Zhang 转述与孙俊涵的交流，提到模型能与大语言模型和智能体配合，机器人能执行“慢一点”“稳一点，但别太慢”等要求。17:12，他分享了演示。</p>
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
          <div class="tl-links"><a href="https://github.com/vanwayplus/open_solved_jepa/commit/06d9d051a2b2f953822b526c07afe4f863726a92">首版代码</a><a href="#community">对比各版实验</a></div>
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
          <p>18:27，Jubal Hardin 转发一张署名为孙俊涵导师章国锋的微信截图。截图称，用 4,400 条仿真数据从零训练约 1,800 万参数的模型，在 22 个物体上测试真机抓放。两篇转述都指向同一张截图。截图来源尚未独立核实，公开材料中缺少逐次记录和成功判据。</p>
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
          <p>15 日晚，社区指出训练时未来帧可能通过批归一化影响早期预测。16 日 03:29，孙俊涵合并了可选的修复。修复涉及此前公开的 SADL 训练代码。</p>
          <div class="tl-links"><a href="https://github.com/zju3dv/SADL/pull/8">训练修复</a><a href="https://github.com/zju3dv/SADL/pull/12">动作时序</a><a href="https://github.com/zju3dv/SADL/issues/13">统计方式</a></div>
        </div>
      </details>
    </li>
  </ol>
  <div class="tl-state"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>截至 12 月 16 日，新模型仍待公开验证。</div>
</div>
<script src="/assets/jepa/timeline.js" defer></script>

## <span id="从-gpt-的下一个词元说起">JEPA 的背景与基本原理</span> {#jepa-background}

**JEPA（Joint Embedding Predictive Architecture，联合嵌入预测架构）** 是 Yann LeCun 在 [2022 年的文章](https://ai.meta.com/blog/yann-lecun-advances-in-ai-research/)中介绍的一种学习架构。它的核心思路是**根据已知信息，预测未知部分的特征**。

以 2023 年的 [I-JEPA](https://arxiv.org/abs/2301.08243) 为例。预测器根据图片的可见部分推断被遮住区域的特征。目标编码器可以看到完整图片，将被遮住区域的特征编码成一组数字，称为**表征**。训练时，预测器不断调整参数，使预测值接近这组数字。

如果编码器把所有图片都映射成同一组数字，预测器每次都能答对，模型却无法区分不同的图片。这是**表征坍塌**的极端情形。

2024 年的 [V-JEPA](https://arxiv.org/abs/2404.08471) 把特征预测扩展到视频。2025 年的 [V-JEPA 2](https://arxiv.org/abs/2506.09985) 进一步利用机器人操作轨迹，让模型根据当前画面和给定动作预测后续场景。机器人可以借助这种世界模型预演多个动作，选出最接近目标的方案。

## <span id="两篇论文两个不同的分母">两篇论文的实验结论</span> {#papers}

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

11 月 16 日提交的 [SADL](https://arxiv.org/abs/2611.21596v1) 研究表征坍塌。模型通常会把编码器产生的特征再做一次变换，用于计算训练损失。[论文第 3.1 节](https://arxiv.org/html/2611.21596v1#S3.SS1)指出，这一步可能掩盖原始特征的退化。SADL 直接监测编码器输出的差异，在差异不足时加入额外的训练约束。

在[论文表 1](https://arxiv.org/html/2611.21596v1#S4.T1)的 LeWM 四任务联合训练实验中，研究者使用 Flash Attention 和 [SIGReg 正则项](https://arxiv.org/abs/2511.08544)，每组训练 10 次，每次使用不同的随机种子。原配置下，5 次训练完全坍塌，另 5 次出现退化。加入 SADL 后，10 次训练均归为正常。

孙俊涵 11 月在 X 上提到的 **“50% → 0%”指这组实验中完全坍塌的比例**。论文将多模态扩展列为[后续研究方向](https://arxiv.org/html/2611.21596v1#S5.SS0.SSS0.Px1)。

## <span id="社区已经复现了吗">社区的非官方实现</span> {#community}

12 月 14 日，社区项目 [open_solved_jepa](https://github.com/vanwayplus/open_solved_jepa/commit/06d9d051a2b2f953822b526c07afe4f863726a92) 发布首版。[项目说明](https://github.com/vanwayplus/open_solved_jepa/blob/83d3af6bd679f65f5573591074dbd1e550533523/README.md)写明，开发者与孙俊涵团队没有从属关系。项目采用公开的动作模块和预训练视觉编码器，尝试将语言指令与动作前后的视觉特征变化对应起来。

在 LIBERO 的 40 项任务上，每项使用 20 条示范时，[早期版本](https://github.com/vanwayplus/open_solved_jepa/blob/3a7036db025ad09b702d9ace633b92fe1ec4b553/README.md)报告的平均成功率为 51.7%。[12 月 16 日的版本](https://github.com/vanwayplus/open_solved_jepa/blob/83d3af6bd679f65f5573591074dbd1e550533523/README.md)移除了手写词汇模板并调整了对齐方法，每项仍使用 20 条示范，平均成功率为 46.7%。

这些成绩来自社区自己的实现。孙俊涵尚未公开新模型的设计和权重，**目前无法确认社区项目复现了他所说的方法**。

## <span id="代码讨论中哪些问题有了答案">SADL 代码争议与修复</span> {#code-review}

12 月 15 日至 16 日，开发者在 [SADL 仓库](https://github.com/zju3dv/SADL)中提出了三个问题，涉及已公开的训练和规划代码。

**训练时的未来信息泄漏。** [PR #8](https://github.com/zju3dv/SADL/pull/8) 的提交者发现，只改动八帧输入中的最后一帧，模型对第一步的预测也会改变。原因是不同时间步共用了批归一化统计量。孙俊涵[确认了这一问题](https://github.com/zju3dv/SADL/pull/8#issuecomment-7747155145)，并在 16 日凌晨合并了按时间步分别归一化的修复。新选项默认关闭，修复对最终任务成绩的影响仍需重新训练才能确定。

**动作与状态的时序。** [PR #12](https://github.com/zju3dv/SADL/pull/12) 指出，连续规划时，历史状态可能错误地配上前一步的动作。[另一位参与者的测试](https://github.com/zju3dv/SADL/pull/12#issuecomment-7759105767)也支持调整动作对齐方式。测试显示修正前后的动作计划有差异，尚不清楚这对任务成功率有多大影响。

**多任务训练的统计方式。** [Issue #13](https://github.com/zju3dv/SADL/issues/13) 指出，[论文附录 C.1](https://arxiv.org/html/2611.21596v1#A3.SS1) 描述的是按任务分别统计，[公开代码](https://github.com/zju3dv/SADL/blob/dc19e23622091251d84ce31cf69b6f8c9e5c493c/src/engine.py#L200-L226)则把不同任务的样本合并计算。[合成数据测试](https://github.com/zju3dv/SADL/issues/13#issuecomment-7759563160)表明，合并计算可能掩盖单个任务内部的特征退化。

截至 12 月 16 日，后两项讨论仍未关闭。

## <span id="下一份技术报告先翻哪几页">多模态模型的公开证据</span> {#evidence}

**语言指令演示。** 12 月 14 日，Hao Zhang [转述了与孙俊涵的交流](https://x.com/HaoZhang623/status/2132369233614967188)，并[分享机器人演示](https://x.com/HaoZhang623/status/2132403353590100136)。据他介绍，机器人能按“慢一点”等口令调整速度。公开材料中没有不同指令、物体和场景下的对照结果。

**真机抓放成功率。** 12 月 15 日流传的“80% 多”来自一张署名为章国锋的微信截图。[英文转述](https://teapawt.net/Jubal_Hardin/status/2132784545569112232)和[中文转述](https://m.weibo.cn/2/detail/5376681258780970)引用的是同一张截图。截图提到测试了 22 个物体，未给出每个物体的试验次数、成功判据和逐次结果，来源也尚未得到独立核实。

要核验这次多模态声明，仍需公开模型的技术方案、评测条件和可供独立复现的实验结果。

---

资料核查截至 2026 年 12 月 16 日。事件时间为北京时间，论文日期沿用 arXiv 记录。实验数据来自论文和项目公开报告。
