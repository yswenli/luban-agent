/**
 * 行内 token 拆分：`@技能` 与 `[[img:N]]` 共存时的统一解析。
 *
 * 技能 token 规则从 SkillChip.tsx 迁来（正则字符串原样保留），
 * 使本模块无 Solid / DOM 依赖，可被 Node 内置测试直接导入。
 */

/** 行内技能引用；使用 `new RegExp(..., 'g')` 的地方自行构造，避免共享 lastIndex。 */
export const SKILL_TOKEN_INLINE_SOURCE = '(^|\\s)@([^\\s@\\\\/:~<>]+)';

/** `[[img:N]]`：N 为本条消息附件数组的 1-based 序号，限定两位。 */
const IMAGE_TOKEN_SOURCE = '\\[\\[img:(\\d{1,2})\\]\\]';

export interface SkillLike {
  id: string;
  label: string;
  kind?: 'skill' | 'mcp';
}

export interface InlineSegment {
  kind: 'text' | 'skill' | 'image';
  text: string;
  skill?: SkillLike;
  attachmentIndex?: number;
}

/** 从文本中剥离所有图片标记，保留技能引用与其余正文。 */
export function stripImageTokens(text: string): string {
  return text.replace(new RegExp(IMAGE_TOKEN_SOURCE, 'g'), '');
}

/**
 * 把纯文本按出现顺序拆成文本 / 技能 / 图片片段。
 *
 * 技能或图片解析不到时，整段 token 保留为文本，不报错、不吞字符。
 */
export function splitInlineContent(
  text: string,
  resolveSkill: (id: string) => SkillLike | null,
  hasAttachment: (index: number) => boolean,
): InlineSegment[] {
  const out: InlineSegment[] = [];
  const pattern = new RegExp(`(${SKILL_TOKEN_INLINE_SOURCE})|(${IMAGE_TOKEN_SOURCE})`, 'g');
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    const full = match[0];
    const skillId = match[3];
    const imageNum = match[5];

    let segment: InlineSegment | null = null;
    if (skillId) {
      const skill = resolveSkill(skillId);
      if (skill) segment = { kind: 'skill', text: '', skill };
    } else if (imageNum) {
      const index = Number(imageNum);
      if (index > 0 && hasAttachment(index)) {
        segment = { kind: 'image', text: '', attachmentIndex: index };
      }
    }
    if (!segment) continue;

    // 技能正则含前导空白：`(^|\s)@id`。把空白留给文本段，与 splitSkillMentions 口径一致。
    const at = skillId ? match.index + match[2].length : match.index;
    if (at > cursor) out.push({ kind: 'text', text: text.slice(cursor, at) });
    out.push(segment);
    cursor = match.index + full.length;
  }

  if (cursor < text.length) out.push({ kind: 'text', text: text.slice(cursor) });
  return out;
}
