import { exportMarkdown, type AnalysisResult } from '@shared';

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function downloadMarkdown(result: AnalysisResult): void {
  const blob = new Blob([exportMarkdown(result)], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clarity-ai-project-brief.md';
  a.click();
  URL.revokeObjectURL(url);
}

export function questionsMessage(result: AnalysisResult): string {
  return [
    'Hi — before I put together a proposal, could you clarify a few quick points?',
    '',
    ...result.questions.map(q => `${q.order}. ${q.question}`),
    '',
    'Once I have these, I can send a precise scope and estimate. Thanks!'
  ].join('\n');
}

export function sectionMarkdown(result: AnalysisResult, section: 'confirmed' | 'missing' | 'questions' | 'assumptions'): string {
  switch (section) {
    case 'confirmed':
      return result.confirmed.map(c => `- ${c.label}: ${c.value}${c.inferred ? ' (inferred)' : ''} — "${c.quote}"`).join('\n');
    case 'missing':
      return result.missing.map(m => `- ${m.label}: ${m.question}`).join('\n');
    case 'questions':
      return result.questions.map(q => `${q.order}. ${q.question}`).join('\n');
    case 'assumptions':
      return result.lockedAssumptions.map(a => `- ${a.label}: ${a.value} (assumption)`).join('\n');
  }
}
