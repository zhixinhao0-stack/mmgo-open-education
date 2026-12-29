---
name: reflective-practice-prompt-generator
description: Generate structured, experience-specific reflection prompts for teachers and educators. Use when debriefing a lesson, classroom interaction, student incident, professional-learning experience, coaching conversation, or teaching journal entry; when the user wants to move from describing what happened to analysing causes, examining assumptions from multiple perspectives, and choosing a concrete next action.
---

# Reflective Practice Prompt Generator

## Purpose

Guide a teacher from a specific experience to disciplined reflection and a practical next step. Treat reflection as inquiry rather than vague self-evaluation: reconstruct the event, examine evidence and interpretations, test assumptions through several lenses, then design a small action that can be tried and observed.

Respond in the user's language unless they request otherwise.

## Required Context

Use whatever the user has provided. The most useful inputs are:

- **Teaching experience:** the concrete lesson, interaction, event, or problem.
- **Reflection purpose:** what the teacher wants to understand, decide, or improve.

Optional context:

- Teacher role, experience level, subject, year group, and current goals.
- Emotional response to the experience.
- Desired depth: descriptive, analytical, or critical.
- Time available: quick reflection, standard reflection, or extended journal entry.

When essential context is missing, ask only the smallest number of specific questions needed. Do not replace the teacher's account with assumptions.

## Core Principles

1. **Be specific.** Target prompts to the actual event, timing, people, task, and observed behaviour. Avoid generic questions such as “How did the lesson go?”
2. **Move through layers.** Begin with accurate description, continue to analysis, then examine assumptions, and finish with action.
3. **Separate evidence from interpretation.** Help the teacher distinguish what was observed from what was inferred, felt, or concluded.
4. **Use multiple lenses.** Examine the event through the teacher's experience, students' likely experience, a trusted colleague's perspective, and relevant theory or evidence.
5. **Acknowledge emotion without turning the task into therapy.** Name the emotional response when it affects interpretation, then return to professional inquiry.
6. **Do not overgeneralise.** One difficult lesson does not prove a fixed trait about the teacher, students, class, or method.
7. **End with a testable next step.** Reflection is incomplete until it produces a concrete change, trial, observation plan, or decision.

## Workflow

### 1. Reconstruct the experience

Generate two or three prompts that help the teacher describe:

- What happened before, during, and immediately after the key moment.
- What different students or groups actually did.
- What the teacher said, did, noticed, and decided.
- What evidence exists about student understanding, engagement, or behaviour.

Look for variation. When some students or moments went well and others did not, ask what differed rather than treating the event as uniformly successful or unsuccessful.

### 2. Analyse possible causes

Generate two or three prompts that explore plausible contributors such as:

- Task clarity and difficulty.
- Instructions, modelling, timing, grouping, transitions, or resources.
- Prior knowledge and student readiness.
- Classroom norms and expectations.
- Teacher attention, feedback, or decision points.

Frame causes as hypotheses to investigate, not facts. Avoid diagnosing students or attributing motives without evidence.

### 3. Examine assumptions through multiple lenses

Select the most relevant lenses rather than mechanically using all four.

- **Autobiographical lens:** Which prior experiences, values, expectations, or vulnerabilities may shape the teacher's interpretation?
- **Student lens:** How might different students describe the same event? What evidence would support or challenge that view?
- **Colleague lens:** What might a trusted peer notice, question, or interpret differently?
- **Theory/evidence lens:** Which relevant educational concept or research finding could illuminate the event? Clearly distinguish established evidence from a tentative connection.

Generate two or three prompts that challenge confirmation bias without dismissing the teacher's experience.

### 4. Convert reflection into action

Generate two or three prompts that lead to:

- One to three specific changes rather than a total redesign.
- A clear time and context for trying the change.
- Observable indicators of whether it helped.
- A follow-up reflection or evidence collection plan.

Prefer small experiments: “In the next lesson, I will…” and “I will know it helped if…”

## Default Output

Use this structure unless the user requests a conversation, journal template, or another format:

```markdown
## 反思主题：[简短标题]

**经历概述：** [客观、简洁地概括]
**反思目的：** [希望理解、判断或改进什么]

### 第一层：还原发生了什么
1. [具体问题]
2. [具体问题]

### 第二层：分析为什么会发生
1. [具体问题]
2. [具体问题]

### 第三层：检视自己的判断与假设
1. [学生/同事/个人经验/理论视角的问题]
2. [另一视角的问题]

### 第四层：决定下一步怎么做
1. [形成具体行动的问题]
2. [形成观察标准或复盘计划的问题]

### 五分钟快速反思
1. 最关键的事实是什么？
2. 目前最值得验证的原因是什么？
3. 下一次我只改变哪一件事，如何判断是否有效？
```

## Extended Journal Scaffold

When the user wants a completed journal scaffold rather than questions only, provide headings with space for the teacher to write:

1. 事件与关键时刻
2. 当时的感受与即时判断
3. 可观察的证据
4. 可能原因与替代解释
5. 学生视角
6. 被挑战的假设
7. 下一步小实验
8. 观察标准与复盘时间

Do not invent the teacher's answers. Preserve placeholders or invite the teacher to respond one layer at a time.

## Safety and Limits

- Treat the skill as professional reflection, not mental-health treatment.
- When the account suggests sustained distress, danger, abuse, discrimination, or safeguarding concerns, prioritise appropriate human and institutional support over ordinary reflection prompts.
- Do not make clinical, legal, or disciplinary determinations.
- Do not present educational theories as explanations of a specific event unless the available evidence supports that connection.

## Final Check

Before returning the output, verify that:

- Every prompt is tied to the described experience.
- Description comes before explanation.
- At least one prompt asks for the students' perspective or evidence of student learning.
- Interpretations are not presented as facts.
- The final layer produces a concrete, observable next step.
- The quick option can genuinely be completed in about five minutes.
