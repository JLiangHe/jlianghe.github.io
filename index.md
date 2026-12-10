---
layout: home
profile_picture:
  src: /assets/img/Jianliang_He.JPG
  alt: website picture
---
<p style="margin-top: 20px;">
<b>About Me:</b> 

Hi! I'm a third-year Ph.D. student at <a href="https://statistics.yale.edu/">Department of Statistics and Data Science, Yale University</a>, 
	advised by <a href="https://zhuoranyang.github.io/">Prof. Zhuoran Yang</a>.
	I was also affiliated with <a href="https://cadmy.yale.edu/">Center for Algorithms, Data, and Market Design at Yale (CADMY)</a>.
Prior to that, I obtained my Bachelor of Science in Statistics from <a href="https://www.fdsm.fudan.edu.cn/">School of Management</a> at <a href="https://www.fudan.edu.cn/">Fudan University</a>. 
</p>

<p>
<b>Research Interests:</b> 

My research interests lie in statistics, optimization, machine learning and their intersection. If you share similar interests, feel free to reach out. I'm always open to conversations and excited about exploring new things. :-)
</p>

<p>
<b>Email:</b> jianliang.he [at] yale.edu. 
</p>

<p>
<span class="profile-links">
<a href="assets/files/Jianliang-He.pdf"><svg class="link-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V9h5.5L13 3.5zM8 13v1.5h8V13H8zm0 3.5V18h6v-1.5H8z"/></svg>CV</a> | <a href="https://scholar.google.com/citations?hl=en&user=tL3r-3cAAAAJ"><svg class="link-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>Google Scholar</a> | <a href="https://github.com/JLiangHe"><svg class="link-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>GitHub</a>
</span>
</p>


<div class="compact-section">
<h5> Educations </h5>
<ul>
<li>Ph.D. in Statistics, Yale University, 2024.9 - Present.</li>
<li>B.S. in Statistics, Fudan University, 2020.9 - 2024.6.</li>
</ul>
</div>

<div class="compact-section">
<h5> Selected Work</h5>
<p class="section-note">* denotes equal contribution.</p>
<div class="work-card">
<div class="work-viz">
<canvas id="viz-group" role="img" aria-label="Illustration: the group S4 drawn as its Cayley graph feeds a two-layer neural network. An arrow from the group to the representation space marks that the features are the group's own irreducible representations. During training each hidden neuron takes the colour of a single irreducible representation. For three neurons, the learned representation's coefficient blocks in the first and second layers become low-rank and aligned."></canvas>
</div>
<div class="work-text">
<b>Neural Networks Provably Learn Spectral Representations for Group Composition.</b><br>
<u>Jianliang He</u>*, Leda Wang*, Fengzhuo Zhang, Siyu Chen, and Zhuoran Yang.<br>
Submitted, arXiv.2606.02993, 2026. <a class="paper-link" href="https://arxiv.org/abs/2606.02993">[arXiv]</a><a class="paper-link" href="https://arxiv.org/pdf/2606.02993">[pdf]</a><a class="paper-link" href="https://github.com/Y-Agent/nn-group-representation-learning">[code]</a><a class="paper-link" href="assets/files/group_slides.pdf">[slides]</a>
<div class="paper-tldr"><b>TL;DR:</b> Trained on group composition, each neuron of a two-layer network provably learns a single irreducible representation, with weights that are low-rank and aligned across layers in the representation space. We further characterize the network output in the mean-field limit.</div>
</div>
</div>
<div class="work-card">
<div class="work-viz">
<canvas id="viz-modadd" role="img" aria-label="Illustration for the task (a+b) mod p: a two-layer neural network whose hidden neurons turn blue during training. For three neurons, three tiles show the weights changing from noise into a clean cosine wave, the Fourier magnitudes changing from equal bars to a single bar, and two phase lines moving together until they meet."></canvas>
</div>
<div class="work-text">
<b>On the Mechanism and Dynamics of Modular Addition: Fourier Features, Lottery Ticket, and Grokking.</b><br>
<u>Jianliang He</u>, Leda Wang, Siyu Chen, and Zhuoran Yang.<br>
Submitted, arXiv.2602.16849, 2026. <a class="paper-link" href="https://arxiv.org/abs/2602.16849">[arXiv]</a><a class="paper-link" href="https://arxiv.org/pdf/2602.16849">[pdf]</a><a class="paper-link" href="https://github.com/Y-Agent/modular-addition-feature-learning">[code]</a><a class="paper-link" href="https://y-agent.github.io/posts/modular_addition_feature_learning/">[blog]</a>
<div class="paper-tldr"><b>TL;DR:</b> Two-layer networks solve modular addition with single-frequency Fourier features, predicting correctly by a symmetric majority vote. A lottery-ticket competition at initialization picks each neuron's frequency, and grokking is induced by perturbed feature learning.</div>
</div>
</div>
<div class="work-card">
<div class="work-viz">
<canvas id="viz-recipe" role="img" aria-label="Illustration: a stack of pages of source text is turned into three kinds of data: verifiable questions, rubric-graded problems, and agentic coding tasks. The data passes through a distill step for the supervised stages and a filter step for the reinforcement learning stages, and is allocated to four training stages, Mixed SFT, Agentic SFT, Reasoning RL and Agentic RL, which fill in one after another as training passes through them."></canvas>
</div>
<div class="work-text">
<b>An Open-Source Recipe for LLM Data Synthesis and Post-Training in Scientific Reasoning and Agentic Coding.</b><br>
<u>Jianliang He</u>, Siyu Chen, Leda Wang, Fengzhuo Zhang, Amin Karbasi, and Zhuoran Yang.<br>
<i>Technical Report</i>, 2026. <a class="paper-link" href="assets/files/sci_llm_recipe.pdf">[pdf]</a>
<div class="paper-tldr"><b>TL;DR:</b> An open recipe for frontier science that co-designs data synthesis and the post-training pipeline for both scientific reasoning and agentic coding, starting from unstructured golden source text. The resulting 9B model outperforms open 30B-scale models on the target benchmarks.</div>
</div>
</div>
</div>

<div class="compact-section">
<h5> Services </h5>
<ul>
<li><b>Conference & Journal Reviewer:</b> NeurIPS, ICLR, ICML, COLM, Management Science.</li>
<li><b>Teaching Assistant:</b> S&DS 2410 Probability Theory, S&DS 265 Introductory Machine Learning, MANA130083.01 Nonparametric Statistics.</li>
</ul>
</div>

<script src="{{ "/assets/js/viz.js" | absolute_url }}?v={{ site.time | date: "%s" }}" defer></script>
