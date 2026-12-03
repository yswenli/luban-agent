import type { PetIntent } from './petIntent';

/**
 * 「宠物名，动作」本地指令解析。
 *
 * 只有消息以宠物名开头（名字后跟逗号/顿号/冒号/空白）且剩余部分是已知动作词时才命中；
 * 其余内容返回 null，保持普通聊天不受影响。命中后由聊天页交给桌宠本地执行，不发送给模型。
 */

/** 动作词 → 意图。尾缀「吧/呀/啊/哦/嘛/呢」会先被剥掉。 */
const VERBS: Record<string, PetIntent> = {
  唱歌: 'sing',
  唱首歌: 'sing',
  唱一个: 'sing',
  唱: 'sing',
  跳舞: 'dance',
  跳个舞: 'dance',
  跳支舞: 'dance',
  跳一下: 'dance',
  跑起来: 'run',
  跑一圈: 'run',
  跑跑: 'run',
  快跑: 'run',
  跑: 'run',
  走起来: 'walk',
  走走: 'walk',
  散步: 'walk',
  走: 'walk',
  叫一声: 'bark',
  叫一下: 'bark',
  叫叫: 'bark',
  汪汪: 'bark',
  喵喵: 'bark',
  叫: 'bark',
  坐下: 'sit',
  坐好: 'sit',
  坐: 'sit',
  过来: 'come',
  来: 'come',
  睡觉: 'sleep',
  睡吧: 'sleep',
  晚安: 'sleep',
  睡: 'sleep',
  吃饭: 'feed',
  吃东西: 'feed',
  喂食: 'feed',
  吃: 'feed',
  饿了: 'feed',
  洗澡: 'bath',
  洗洗: 'bath',
  洗: 'bath',
  摸摸: 'pet',
  摸头: 'pet',
  抱抱: 'pet',
  摸: 'pet',
  玩: 'play',
  玩球: 'play',
  踢球: 'play',
  球: 'play',
  打招呼: 'hello',
  你好: 'hello',
  哈喽: 'hello',
  早安: 'hello',
  醒醒: 'wake',
  起床: 'wake',
  醒来: 'wake',
  表扬: 'praise',
  好棒: 'praise',
  乖: 'praise',
  道歉: 'apologize',
  对不起: 'apologize',
  抱歉: 'apologize',
  安慰: 'comfort',
  别哭: 'comfort',
  没事: 'comfort',
  // 英文别名（名字仍必须在前）
  sing: 'sing',
  dance: 'dance',
  run: 'run',
  walk: 'walk',
  bark: 'bark',
  sit: 'sit',
  come: 'come',
  sleep: 'sleep',
  feed: 'feed',
  bath: 'bath',
  pet: 'pet',
  play: 'play',
  hello: 'hello',
  wake: 'wake',
  praise: 'praise',
  apologize: 'apologize',
  comfort: 'comfort',
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 解析「宠物名，动作」。
 *
 * @param text 输入框原文。
 * @param petName 当前用户的宠物名；为空时不解析。
 * @returns 命中的意图；不是宠物指令时返回 null。
 */
export function parsePetCommand(text: string, petName: string): PetIntent | null {
  const name = petName.trim();
  const raw = text.trim();
  if (!name || !raw) return null;
  // 名字后必须有分隔符，避免「旺财跑起来」这类普通文本被误判
  const match = raw.match(new RegExp(`^${escapeRegExp(name)}[\\s,，、:：]+(.+)$`, 'i'));
  if (!match) return null;
  let verb = (match[1] ?? '').trim();
  // 去掉首尾标点与尾缀语气词后再整词匹配
  verb = verb.replace(/^[\s，,。.!！?？、；;：:"'“”‘’]+/, '');
  verb = verb.replace(/[\s，,。.!！?？、；;：:"'“”‘’]+$/, '');
  verb = verb.replace(/[吧呀啊哦嘛呢]+$/, '').trim();
  if (!verb) return null;
  return VERBS[verb] ?? VERBS[verb.toLowerCase()] ?? null;
}
