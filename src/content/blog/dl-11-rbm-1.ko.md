---
title: "딥러닝 (11) — Restricted Boltzmann Machine (1)"
summary: "같은 층의 연결을 제거하면 무엇을 계산할 수 있을까? RBM의 에너지에서 가시 상태의 음의 로그우도와 양방향 시그모이드 조건부 확률을 유도합니다."
date: 2026-12-07
lang: ko
translationKey: dl-11-rbm-1
archive: study
subject: ai
tag: "딥러닝"
draft: false
---

> <strong>한 줄 핵심 요약</strong> — RBM은 손실 함수 대신 물리학의 <strong>에너지(Energy)</strong>로 데이터의 확률밀도함수(PDF)를 정의하는 이분 그래프 생성 모델입니다. 같은 층 내 연결을 제거(`Restricted`)함으로써 양방향 조건부 확률 $p(h_i=1\mid\mathbf{v})$와 $p(v_j=1\mid\mathbf{h})$가 일반 신경망의 순전파(선형 결합 + 시그모이드)와 정확히 일치하게 됩니다.

<details class="note-toggle note-toggle--h3" open>
<summary>01 · 볼츠만 머신에서 RBM으로 — 깊이와 추상화</summary>
<div class="note-toggle-body">

딥러닝에서 '깊다(Deep)'는 말에는 두 가지 의미가 있습니다. <strong>구조적 깊이(physical depth)</strong>는 층을 몇 개 쌓았는지를 가리키며, <strong>추상화(Abstraction)</strong>는 관측값의 조합에서 그 배후의 잠재 속성을 표현하는 능력입니다. RBM은 은닉층이 하나뿐이지만 레이어 간 <strong>추상화(Abstraction)</strong>가 매우 잘 이루어지기 때문에 '딥러닝의 시초'로 불립니다.

볼츠만 머신(Boltzmann Machine, BM)에서 가시 벡터 $\mathbf{v}$는 눈·코·입처럼 직접 관측 가능한 특징을 담고, 은닉 벡터 $\mathbf{h}$는 성별처럼 이미지에 직접 드러나지 않는 잠재 속성을 표현합니다. 은닉 노드를 함께 학습하면 가시 특징들의 동시 발생 패턴을 포착해 데이터 분포 $p(\mathbf{v})$의 추정 정확도를 높일 수 있습니다. 그러나 일반 BM은 같은 층 노드끼리도 완전 연결($v\text{--}v$, $h\text{--}h$)되어 있어 정규화된 결합분포(*joint distribution*) $p(\mathbf{v},\mathbf{h})$를 계산하는 일이 수학적으로 매우 어렵습니다.

![Figure 01 · 볼츠만 머신(완전 연결) vs. 제한 볼츠만 머신(이분 그래프)](/images/rbm/fig1-bm-vs-rbm.png)

제한 볼츠만 머신(RBM)은 같은 층 내 연결($v\text{--}v$, $h\text{--}h$)을 제거하고 가시–은닉 간 연결($v \leftrightarrow h$)만 남긴 무방향 이분 그래프입니다. 이 제약이 가져오는 결정적 이점은 두 가지입니다.

1. <strong>조건부 독립성(<em>independent</em>).</strong> $\mathbf{v}$가 주어지면 은닉 유닛들은 서로 조건부 독립이며, 반대로 $\mathbf{h}$가 주어지면 가시 유닛들도 서로 조건부 독립입니다(예: 눈 형태 $\perp$ 코 형태).
2. <strong>계산 가능한 조건부 확률(<em>conditional probability</em>).</strong> 각 층의 조건부 분포가 유닛별 확률의 곱으로 깔끔하게 분해되므로, $p(\mathbf{h}\mid\mathbf{v})$와 $p(\mathbf{v}\mid\mathbf{h})$를 정확하고 효율적으로 계산할 수 있습니다.

$$
p(\mathbf{h}\mid\mathbf{v}) = \prod_{i=1}^{n} p(h_i\mid\mathbf{v}),
\qquad
p(\mathbf{v}\mid\mathbf{h}) = \prod_{j=1}^{d} p(v_j\mid\mathbf{h})
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>02 · RBM vs. 표준 순전파 신경망 비교</summary>
<div class="note-toggle-body">

| 구분 | 일반 신경망 (Feedforward NN) | 제한 볼츠만 머신 (RBM) |
| --- | --- | --- |
| 유사점 1 · 구조 | 같은 층 내 연결 없음, 층간 완전 연결 | 동일 — 가시층과 은닉층 간($\mathbf{W}$)만 연결 |
| 유사점 2 · 순방향 연산 | 선형 결합 후 Sigmoid/ReLU 활성화 | 동일 — $p(h_i=1\mid\mathbf{v})=\sigma(c_i+\mathbf{W}_i\mathbf{v})$ |
| 차이점 1 · 목적함수 | Score → Softmax → 교차엔트로피 **Loss** 최소화 | 물리학 **Energy** $E(\mathbf{v},\mathbf{h})$ 기반 **PDF** $p(\mathbf{v})$ 학습 |
| 차이점 2 · 역방향 경로 | Backward = 학습용 <strong>Gradient(역전파)</strong> 전달 전용 | $\mathbf{h}\to\mathbf{v}$ = 새로운 가시 데이터를 샘플링하는 <strong>Generative Path</strong> |
| 차이점 3 · 입력층 Bias | 입력 $\mathbf{x}$가 고정되어 입력층 편향 없음 | $\mathbf{h}\to\mathbf{v}$ 생성을 위해 **Visible Bias $\mathbf{b}$ 필수 존재** |

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>03 · RBM 4대 구성 요소 · 텐서 차원 · 학습 파라미터 수</summary>
<div class="note-toggle-body">

가시 유닛 $d$개, 은닉 유닛 $n$개일 때 두 상태 벡터는 열벡터로 표기합니다. 핵심 구성 요소는 가시 상태, 은닉 상태, 연결 가중치, 편향(가시/은닉)으로 이루어집니다.

| 기호 | 역할 | 정확한 차원 | 학습 파라미터 수 |
| --- | --- | --- | --- |
| $\mathbf{v}$ | Visible Layer (관측·생성되는 입력 벡터) | $\mathbb{R}^{d\times 1}$ | $0$ (데이터) |
| $\mathbf{h}$ | Hidden Layer (추론되는 은닉 잠재 상태) | $\mathbb{R}^{n\times 1}$ | $0$ (잠재 상태) |
| $\mathbf{W}$ | Visible–Hidden 연결 가중치 행렬 | $\mathbb{R}^{n\times d}$ | $nd$ |
| $\mathbf{b}$ | Visible Layer Bias (생성 경로용 필수 편향) | $\mathbb{R}^{d\times 1}$ | $d$ |
| $\mathbf{c}$ | Hidden Layer Bias (추론 경로용 편향) | $\mathbb{R}^{n\times 1}$ | $n$ |

![Figure 03 · RBM 텐서 차원 구조와 학습 파라미터 총합 (nd + d + n)](/images/rbm/fig3-parameters-dims.png)

$\mathbf{W}\mathbf{v}\in\mathbb{R}^{n\times 1}$, $\mathbf{W}^\top\mathbf{h}\in\mathbb{R}^{d\times 1}$이며 양방향이 동일한 가중치 행렬 $\mathbf{W}$를 공유하므로, 전체 학습 파라미터 수는 다음과 같습니다.

$$
N_{\mathrm{param}} = nd + d + n
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>04 · Energy · Boltzmann 분포 · Free Energy</summary>
<div class="note-toggle-body">

볼츠만 분포(Boltzmann Distribution)는 상태 $x$의 에너지 $E(x)$로부터 확률을 정의합니다. 분모의 $Z$는 모든 가능 상태의 볼츠만 가중치를 합해 $\sum_x p(x)=1$을 보장하는 <strong>분배 함수(<em>partition function</em>)</strong>입니다.

$$
p(x) = \frac{\exp(-E(x))}{Z},
\qquad
Z = \sum_{x} \exp(-E(x))
$$

핵심 직관은 **에너지 $E \downarrow \;\Longleftrightarrow\;$ 내적 정렬(Alignment) 최대·안정 상태 $\;\Longleftrightarrow\;$ 발생 확률 $p(x) \uparrow$** 입니다. RBM의 에너지 함수는 세 항 모두 마이너스 부호를 갖습니다.

$$
E(\mathbf{v},\mathbf{h}) = -\mathbf{b}^\top \mathbf{v} - \mathbf{c}^\top \mathbf{h} - \mathbf{h}^\top \mathbf{W}\mathbf{v}
$$

강의 슬라이드의 프라임($'$) 기호는 <strong>전치(<em>transpose</em>)</strong>를 뜻하며($\mathbf{b}'\mathbf{v}=\mathbf{b}^\top\mathbf{v}$), 각 항은 내적(inner product)입니다. 자주 활성화($1$)되는 유닛일수록 편향이 커져 $-\mathbf{b}^\top\mathbf{v}$, $-\mathbf{c}^\top\mathbf{h}$ 항이 더 음수로 내려가고, 결과적으로 에너지가 낮아져 해당 상태의 확률이 높아집니다.

![Figure 02 · 에너지 지형과 볼츠만 확률 분포, 그리고 Free Energy 압축 과정](/images/rbm/fig2-energy-landscape.png)

관측 데이터 $\mathbf{v}$의 주변 확률분포(marginal distribution) $p(\mathbf{v})$를 얻기 위해 알 수 없는 은닉 상태 $\mathbf{h}$를 모두 합산하면, 이를 <strong>자유 에너지(<em>free energy</em>)</strong> $F(\mathbf{v})$로 압축해 표현할 수 있습니다.

$$
\begin{aligned}
p(\mathbf{v}) &= \sum_{\mathbf{h}} p(\mathbf{v},\mathbf{h}) = \frac{1}{Z}\sum_{\mathbf{h}}\exp(-E(\mathbf{v},\mathbf{h})) = \frac{\exp(-F(\mathbf{v}))}{\tilde{Z}}, \\
F(\mathbf{v}) &= -\log \sum_{\mathbf{h}} \exp(-E(\mathbf{v},\mathbf{h})), \qquad \tilde{Z} = \sum_{\mathbf{v}} \exp(-F(\mathbf{v})) = Z
\end{aligned}
$$

**Free Energy를 도입하는 결정적 이유**: 관측되지 않는 $\mathbf{h}$를 주변화(marginalization)하여 $\mathbf{v}$만의 유효 에너지로 압축하면, 경사하강법(Gradient Descent) 학습에 쓰이는 음의 로그우도 손실(Negative Log-Likelihood)을 $F(\mathbf{v})$에 대한 미분 가능한 식으로 바로 표현할 수 있기 때문입니다.

$$
-\log p(\mathbf{v}) = F(\mathbf{v}) + \log \tilde{Z}
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>05 · 조건부 확률 4단계 유도 & 양방향 경로</summary>
<div class="note-toggle-body">

**1단계 · Bayes Rule 적용 및 $1/Z$ 약분** — 분자·분모의 결합확률에 공통으로 들어 있는 $1/Z$가 그대로 소거됩니다.

$$
p(\mathbf{h}\mid\mathbf{v}) = \frac{p(\mathbf{v},\mathbf{h})}{p(\mathbf{v})} = \frac{\frac{1}{Z}\exp(-E(\mathbf{v},\mathbf{h}))}{\frac{1}{Z}\sum_{\mathbf{u}}\exp(-E(\mathbf{v},\mathbf{u}))} = \frac{\exp(-E(\mathbf{v},\mathbf{h}))}{\sum_{\mathbf{u}}\exp(-E(\mathbf{v},\mathbf{u}))}
$$

**2단계 · $E(\mathbf{v},\mathbf{h})$ 대입 및 $\exp(\mathbf{b}^\top\mathbf{v})$ 약분** — $\mathbf{v}$가 고정되어 있으므로 은닉 상태 $\mathbf{h}$와 무관한 $\exp(\mathbf{b}^\top\mathbf{v})$가 분자·분모에서 소거됩니다.

$$
p(\mathbf{h}\mid\mathbf{v}) = \frac{\exp(\mathbf{b}^\top\mathbf{v})\exp(\mathbf{c}^\top\mathbf{h}+\mathbf{h}^\top\mathbf{W}\mathbf{v})}{\exp(\mathbf{b}^\top\mathbf{v})\sum_{\mathbf{u}}\exp(\mathbf{c}^\top\mathbf{u}+\mathbf{u}^\top\mathbf{W}\mathbf{v})} = \frac{\exp(\mathbf{c}^\top\mathbf{h}+\mathbf{h}^\top\mathbf{W}\mathbf{v})}{\sum_{\mathbf{u}}\exp(\mathbf{c}^\top\mathbf{u}+\mathbf{u}^\top\mathbf{W}\mathbf{v})}
$$

<strong>3단계 · 조건부 독립 분해 및 이진 상태($h_i\in\{0,1\}$) 대입</strong> — $\mathbf{W}$의 $i$번째 행을 $\mathbf{W}_i$, $a_i = c_i + \mathbf{W}_i\mathbf{v}$라 두면 각 유닛으로 인수분해되며, $h_i\in\{0,1\}$에 대해 분모가 $\exp(0)+\exp(a_i)=1+\exp(a_i)$ 두 항으로 정리됩니다.

$$
p(\mathbf{h}\mid\mathbf{v}) = \prod_{i=1}^{n} \frac{\exp(h_i a_i)}{1 + \exp(a_i)}
\;\Longrightarrow\;
p(h_i=1\mid\mathbf{v}) = \frac{\exp(a_i)}{1 + \exp(a_i)}
$$

**4단계 · 분자·분모를 $\exp(a_i)$로 나누기 → Sigmoid 탄생** — 양변을 $\exp(c_i+\mathbf{W}_i\mathbf{v})$로 나누면 정확히 시그모이드 함수 $\sigma(\cdot)$가 도출됩니다.

$$
p(h_i=1\mid\mathbf{v}) = \frac{1}{\exp(-a_i) + 1} = \sigma(c_i + \mathbf{W}_i\mathbf{v})
$$

![Figure 04 · 양방향 Discriminative/Generative 경로 및 Sigmoid 유도 게이트](/images/rbm/fig4-bidirectional-paths.png)

대칭 구조에 의해 역방향도 동일한 방식으로 유도되며, 행($\mathbf{W}_i$)과 열의 전치($\mathbf{W}_j^\top$), 그리고 편향 기호($c_i$ vs. $b_j$)의 차이에 주의해야 합니다.

$$
\begin{aligned}
\text{Discriminative Path }(\mathbf{v}\to\mathbf{h}): \quad & p(h_i=1\mid\mathbf{v}) = \sigma(c_i + \mathbf{W}_i\mathbf{v}) \\
\text{Generative Path }(\mathbf{h}\to\mathbf{v}): \quad & p(v_j=1\mid\mathbf{h}) = \sigma(b_j + \mathbf{W}_j^\top\mathbf{h})
\end{aligned}
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>06 · 백지 복습 실수 포인트 체크리스트</summary>
<div class="note-toggle-body">

| 점검 항목 | 기존 실수 / 누락 | 정확한 교정 정답 |
| --- | --- | --- |
| 총 파라미터 수 | $\mathbf{b}^\top\mathbf{v}+\mathbf{c}^\top\mathbf{h}+\mathbf{h}^\top\mathbf{W}\mathbf{v}$ (에너지 식과 혼동) | **$nd + d + n$** ($\mathbf{W}: n\times d$, $\mathbf{b}: d$, $\mathbf{c}: n$) |
| Sigmoid 내부 첨자 | $\mathbf{c}' + \mathbf{W}_i\mathbf{v}$ (전치 기호 혼동) | **$c_i + \mathbf{W}_i\mathbf{v}$** ($i$번째 스칼라 편향 첨자) |
| Sigmoid의 출처 | 에너지 함수가 시그모이드와 닮았다 | 에너지 자체가 아니라 **조건부 확률 $p(h_i=1\mid\mathbf{v})$ 유도 결과**가 시그모이드 |
| 딥러닝의 시초 이유 | 누락 | 은닉층 1개여도 층간 <strong>Abstraction(추상화)</strong>이 잘 이루어짐 |
| 영문 철자 주의 | `Boltzman` / `join distribution` | **Boltzmann** (`n` 2개) / **joint distribution** (`t` 포함) |
| 필수 암기 키워드 | 누락 | `independent` · `conditional probability` · `partition function` · `transpose` · `Discriminative path` · `Generative path` · `free energy` |

</div>
</details>
