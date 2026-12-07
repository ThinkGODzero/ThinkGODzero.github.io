---
title: "Deep Learning (11) — Restricted Boltzmann Machine (1)"
summary: "Removing within-layer connections makes both directions of inference tractable. Starting from RBM energy, this note derives the visible-state negative log-likelihood and the two sigmoid conditionals."
date: 2026-12-07
lang: en
translationKey: dl-11-rbm-1
archive: study
subject: ai
tag: "Deep Learning"
draft: false
---

> **Executive Summary** — A Restricted Boltzmann Machine (RBM) is a bipartite generative model that defines a probability density function (PDF) via physical **Energy** instead of a discriminative loss. By severing intra-layer connections (`Restricted`), both conditional probabilities $p(h_i=1\mid\mathbf{v})$ and $p(v_j=1\mid\mathbf{h})$ reduce exactly to a standard neural-network forward pass followed by a Sigmoid gate.

<details class="note-toggle note-toggle--h3" open>
<summary>01 · From Boltzmann Machine to RBM — Depth & Abstraction</summary>
<div class="note-toggle-body">

In deep learning, *deep* carries two distinct meanings: **physical depth** (the number of stacked layers) and **abstraction** (representing latent high-level attributes from combinations of observable inputs). Even with a single hidden layer, the RBM is regarded as an origin of deep learning because it achieves strong inter-layer **abstraction**.

In a general Boltzmann Machine (BM), the visible vector $\mathbf{v}$ encodes directly observable features (e.g., eyes, nose, mouth), while the hidden vector $\mathbf{h}$ captures unobserved latent attributes (e.g., gender) that improve PDF estimation of $p(\mathbf{v})$. However, allowing full intra-layer couplings ($v\text{--}v$, $h\text{--}h$) renders exact evaluation of the normalized **joint distribution** $p(\mathbf{v},\mathbf{h})$ mathematically intractable.

![Figure 01 · Boltzmann Machine (Fully Connected) vs. Restricted Boltzmann Machine (Bipartite)](/images/rbm/fig1-bm-vs-rbm.png)

A Restricted Boltzmann Machine (RBM) removes all same-layer edges ($v\text{--}v$, $h\text{--}h$), preserving only undirected bipartite connections ($v \leftrightarrow h$). This yields two decisive computational advantages:

1. **Conditional independence (*independent*).** Given $\mathbf{v}$, all hidden units are conditionally independent; symmetrically, given $\mathbf{h}$, all visible units are conditionally independent.
2. **Tractable conditional probability.** Each layer's conditional distribution factorizes cleanly into a product of single-unit probabilities, allowing exact evaluation of both $p(\mathbf{h}\mid\mathbf{v})$ and $p(\mathbf{v}\mid\mathbf{h})$.

$$
p(\mathbf{h}\mid\mathbf{v}) = \prod_{i=1}^{n} p(h_i\mid\mathbf{v}),
\qquad
p(\mathbf{v}\mid\mathbf{h}) = \prod_{j=1}^{d} p(v_j\mid\mathbf{h})
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>02 · RBM vs. Standard Feedforward Neural Network</summary>
<div class="note-toggle-body">

| Criterion | Standard Feedforward NN | Restricted Boltzmann Machine (RBM) |
| --- | --- | --- |
| Similarity 1 · Architecture | No intra-layer links; fully connected across layers | Identical — bipartite coupling ($\mathbf{W}$) between $\mathbf{v}$ and $\mathbf{h}$ only |
| Similarity 2 · Forward pass | Linear projection + Sigmoid/ReLU activation | Identical — $p(h_i=1\mid\mathbf{v})=\sigma(c_i+\mathbf{W}_i\mathbf{v})$ |
| Difference 1 · Objective | Score → Softmax → Cross-Entropy **Loss** | Physics **Energy** $E(\mathbf{v},\mathbf{h})$ to model data **PDF** $p(\mathbf{v})$ |
| Difference 2 · Reverse path | Backpropagation carries training **gradients** only | $\mathbf{h}\to\mathbf{v}$ acts as a **Generative Path** sampling new visible data |
| Difference 3 · Input bias | Input $\mathbf{x}$ is fixed; no input-layer bias | Mandatory **visible bias $\mathbf{b}$** required for $\mathbf{h}\to\mathbf{v}$ generation |

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>03 · Core Components, Tensor Dimensions & Parameter Budget</summary>
<div class="note-toggle-body">

With $d$ visible units and $n$ hidden units (represented as column vectors), the model consists of visible/hidden states, shared coupling weights, and layer-specific biases:

| Symbol | Role | Exact Dimension | Trainable Parameters |
| --- | --- | --- | --- |
| $\mathbf{v}$ | Visible Layer (observed / generated input vector) | $\mathbb{R}^{d\times 1}$ | $0$ (data) |
| $\mathbf{h}$ | Hidden Layer (inferred latent state vector) | $\mathbb{R}^{n\times 1}$ | $0$ (latent state) |
| $\mathbf{W}$ | Visible–Hidden coupling weight matrix | $\mathbb{R}^{n\times d}$ | $nd$ |
| $\mathbf{b}$ | Visible Layer Bias (mandatory for generation) | $\mathbb{R}^{d\times 1}$ | $d$ |
| $\mathbf{c}$ | Hidden Layer Bias (for inference) | $\mathbb{R}^{n\times 1}$ | $n$ |

![Figure 03 · RBM Tensor Dimensions & Trainable Parameter Budget (nd + d + n)](/images/rbm/fig3-parameters-dims.png)

Since both directions share the same matrix $\mathbf{W}$ ($\mathbf{W}\mathbf{v}\in\mathbb{R}^{n\times 1}$ and $\mathbf{W}^\top\mathbf{h}\in\mathbb{R}^{d\times 1}$), the total trainable parameter budget is:

$$
N_{\mathrm{param}} = nd + d + n
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>04 · Energy, Boltzmann Distribution & Free Energy</summary>
<div class="note-toggle-body">

The Boltzmann distribution assigns higher probability to lower-energy states, normalized by the **partition function** $Z$ so that $\sum_x p(x)=1$:

$$
p(x) = \frac{\exp(-E(x))}{Z},
\qquad
Z = \sum_{x} \exp(-E(x))
$$

The governing physical principle is **Energy $E \downarrow \;\Longleftrightarrow\;$ Maximum Alignment & Stability $\;\Longleftrightarrow\;$ Probability $p(x) \uparrow$**. The RBM joint energy contains three negative inner-product terms:

$$
E(\mathbf{v},\mathbf{h}) = -\mathbf{b}^\top \mathbf{v} - \mathbf{c}^\top \mathbf{h} - \mathbf{h}^\top \mathbf{W}\mathbf{v}
$$

Note that the prime ($'$) in lecture slides denotes the matrix/vector **transpose** ($\mathbf{b}'\mathbf{v}=\mathbf{b}^\top\mathbf{v}$). Units that are frequently active ($1$) acquire positive biases, making $-\mathbf{b}^\top\mathbf{v}$ or $-\mathbf{c}^\top\mathbf{h}$ more negative, lowering the energy and raising state probability.

![Figure 02 · Energy Landscape, Boltzmann Distribution & Free Energy Compression](/images/rbm/fig2-energy-landscape.png)

Marginalizing out all unobserved hidden configurations $\mathbf{h}$ yields the visible distribution $p(\mathbf{v})$, compactly expressed through the **free energy** $F(\mathbf{v})$:

$$
\begin{aligned}
p(\mathbf{v}) &= \sum_{\mathbf{h}} p(\mathbf{v},\mathbf{h}) = \frac{1}{Z}\sum_{\mathbf{h}}\exp(-E(\mathbf{v},\mathbf{h})) = \frac{\exp(-F(\mathbf{v}))}{\tilde{Z}}, \\
F(\mathbf{v}) &= -\log \sum_{\mathbf{h}} \exp(-E(\mathbf{v},\mathbf{h})), \qquad \tilde{Z} = \sum_{\mathbf{v}} \exp(-F(\mathbf{v})) = Z
\end{aligned}
$$

**Why Free Energy matters**: Compressing all hidden states into a visible-only effective energy $F(\mathbf{v})$ directly expresses the negative log-likelihood training objective for gradient descent:

$$
-\log p(\mathbf{v}) = F(\mathbf{v}) + \log \tilde{Z}
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>05 · 4-Step Conditional Probability Derivation & Bidirectional Paths</summary>
<div class="note-toggle-body">

**Step 1 · Apply Bayes' rule and cancel $1/Z$** — The common partition factor $1/Z$ cancels directly between numerator and denominator.

$$
p(\mathbf{h}\mid\mathbf{v}) = \frac{p(\mathbf{v},\mathbf{h})}{p(\mathbf{v})} = \frac{\frac{1}{Z}\exp(-E(\mathbf{v},\mathbf{h}))}{\frac{1}{Z}\sum_{\mathbf{u}}\exp(-E(\mathbf{v},\mathbf{u}))} = \frac{\exp(-E(\mathbf{v},\mathbf{h}))}{\sum_{\mathbf{u}}\exp(-E(\mathbf{v},\mathbf{u}))}
$$

**Step 2 · Substitute $E(\mathbf{v},\mathbf{h})$ and cancel $\exp(\mathbf{b}^\top\mathbf{v})$** — With $\mathbf{v}$ fixed, $\exp(\mathbf{b}^\top\mathbf{v})$ does not depend on $\mathbf{h}$ and cancels out.

$$
p(\mathbf{h}\mid\mathbf{v}) = \frac{\exp(\mathbf{b}^\top\mathbf{v})\exp(\mathbf{c}^\top\mathbf{h}+\mathbf{h}^\top\mathbf{W}\mathbf{v})}{\exp(\mathbf{b}^\top\mathbf{v})\sum_{\mathbf{u}}\exp(\mathbf{c}^\top\mathbf{u}+\mathbf{u}^\top\mathbf{W}\mathbf{v})} = \frac{\exp(\mathbf{c}^\top\mathbf{h}+\mathbf{h}^\top\mathbf{W}\mathbf{v})}{\sum_{\mathbf{u}}\exp(\mathbf{c}^\top\mathbf{u}+\mathbf{u}^\top\mathbf{W}\mathbf{v})}
$$

**Step 3 · Factorize via conditional independence and binary $h_i\in\{0,1\}$** — Writing row $i$ as $\mathbf{W}_i$ and $a_i = c_i + \mathbf{W}_i\mathbf{v}$, the conditional factorizes per unit, with binary denominator $\exp(0)+\exp(a_i)=1+\exp(a_i)$.

$$
p(\mathbf{h}\mid\mathbf{v}) = \prod_{i=1}^{n} \frac{\exp(h_i a_i)}{1 + \exp(a_i)}
\;\Longrightarrow\;
p(h_i=1\mid\mathbf{v}) = \frac{\exp(a_i)}{1 + \exp(a_i)}
$$

**Step 4 · Divide numerator and denominator by $\exp(a_i)$ → Sigmoid** — Dividing through by $\exp(c_i+\mathbf{W}_i\mathbf{v})$ yields the exact logistic sigmoid $\sigma(\cdot)$.

$$
p(h_i=1\mid\mathbf{v}) = \frac{1}{\exp(-a_i) + 1} = \sigma(c_i + \mathbf{W}_i\mathbf{v})
$$

![Figure 04 · Bidirectional Discriminative/Generative Paths & Sigmoid Gate](/images/rbm/fig4-bidirectional-paths.png)

By bipartite symmetry, both inference and generation follow matching sigmoid gates — paying close attention to row $\mathbf{W}_i$ vs. transposed column $\mathbf{W}_j^\top$ and hidden bias $c_i$ vs. visible bias $b_j$:

$$
\begin{aligned}
\text{Discriminative Path }(\mathbf{v}\to\mathbf{h}): \quad & p(h_i=1\mid\mathbf{v}) = \sigma(c_i + \mathbf{W}_i\mathbf{v}) \\
\text{Generative Path }(\mathbf{h}\to\mathbf{v}): \quad & p(v_j=1\mid\mathbf{h}) = \sigma(b_j + \mathbf{W}_j^\top\mathbf{h})
\end{aligned}
$$

</div>
</details>

<details class="note-toggle note-toggle--h3" open>
<summary>06 · Self-Review Checklist</summary>
<div class="note-toggle-body">

| Check | Common Pitfall | Verified Correction |
| --- | --- | --- |
| Total trainable parameters | $\mathbf{b}^\top\mathbf{v}+\mathbf{c}^\top\mathbf{h}+\mathbf{h}^\top\mathbf{W}\mathbf{v}$ (confused with energy) | **$nd + d + n$** ($\mathbf{W}: n\times d$, $\mathbf{b}: d$, $\mathbf{c}: n$) |
| Sigmoid bias subscript | $\mathbf{c}' + \mathbf{W}_i\mathbf{v}$ (transpose symbol mistake) | **$c_i + \mathbf{W}_i\mathbf{v}$** (scalar bias entry $c_i$) |
| Origin of Sigmoid | "Energy function looks like a sigmoid" | Sigmoid emerges from deriving the **conditional probability** $p(h_i=1\mid\mathbf{v})$ |
| Origin of deep learning | Omitted | Strong inter-layer **Abstraction** even with 1 hidden layer |
| Exact spelling | `Boltzman` / `join distribution` | **Boltzmann** (double `n`) / **joint distribution** (with `t`) |
| Key English terminology | Omitted | `independent` · `conditional probability` · `partition function` · `transpose` · `Discriminative path` · `Generative path` · `free energy` |

</div>
</details>
