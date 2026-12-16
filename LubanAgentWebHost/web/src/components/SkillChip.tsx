import { t } from '../i18n';

/** 技能胶囊的展示信息：`id` 对应消息文本里的 `@id`，`label` 是显示名。 */
export interface SkillChipInfo {
  id: string;
  label: string;
}

/** 胶囊图标：分层形状，与 Icons.tsx 的线性图标同风格（24 视口、currentColor）。 */
export const SKILL_CHIP_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />' +
  '<path d="m4 12 8 4.5 8-4.5" />' +
  '<path d="m4 16.5 8 4.5 8-4.5" />' +
  '</svg>';

/** 行内技能引用的匹配源；使用 `new RegExp(..., 'g')`，避免多处共享 lastIndex。 */
export const SKILL_TOKEN_INLINE_SOURCE = '(^|\\s)@([^\\s@\\\\/:~<>]+)';

/** 消息文本片段：命中技能时带 `skill`，否则只有原文 `text`。 */
export interface SkillTextSegment {
  text: string;
  skill?: SkillChipInfo;
}

/**
 * 把纯文本按 `@id` 拆成文本与技能片段；解析不到技能的 token 保留在原文里。
 * 规则与输入区胶囊序列化（`@id`，前导空白或行首）一致。
 */
export function splitSkillMentions(
  text: string,
  resolve: (id: string) => SkillChipInfo | null,
): SkillTextSegment[] {
  const pattern = new RegExp(SKILL_TOKEN_INLINE_SOURCE, 'g');
  const segments: SkillTextSegment[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    const tokenStart = match.index + match[1].length;
    const id = match[2];
    const skill = resolve(id);
    if (!skill) continue;
    if (tokenStart > cursor) segments.push({ text: text.slice(cursor, tokenStart) });
    segments.push({ text: '', skill });
    cursor = tokenStart + id.length + 1;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

/** 只读技能胶囊：与输入区共用 `.mention-chip` 外观，无删除按钮。 */
export function SkillChip(props: { skill: SkillChipInfo }) {
  return (
    <span class="mention-chip" title={t('composer.skillPill', { name: props.skill.id })}>
      <span class="chip-icon" innerHTML={SKILL_CHIP_ICON} />
      <span class="chip-name">{props.skill.label}</span>
    </span>
  );
}
