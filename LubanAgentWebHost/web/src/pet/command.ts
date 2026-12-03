import { post } from '../lib/api';
import { isPetIntent, type PetIntent } from './petIntent';

/**
 * 「宠物名，动作」本地指令解析。
 *
 * 名字前缀是强门禁：只要消息以宠物名开头（名字后可有分隔符，也可直接接内容），
 * 剩余部分先按精确词表匹配；未命中再交给本机 WebHost 的嵌入模型做语义匹配。
 * 命中后由聊天页交给桌宠本地执行，不发送给模型。
 */

/** 本地模型解析的最长等待；超时按「模型不可用」回退普通聊天，避免卡住发送。 */
const REMOTE_PARSE_TIMEOUT_MS = 1_500;

/** 名字之后的文本；名字与紧随的分隔符已剥离。 */
export interface PetCommandSplit {
  rest: string;
}

/** 本地解析接口的返回。 */
export interface PetIntentRemoteResult {
  /** 本地模型是否可用；false 表示调用失败/超时，调用方应按普通消息继续发送。 */
  available: boolean;
  intent: PetIntent | null;
}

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
  乖乖坐好: 'sit',
  过来: 'come',
  来: 'come',
  睡觉: 'sleep',
  睡吧: 'sleep',
  晚安: 'sleep',
  睡: 'sleep',
  去睡: 'sleep',
  该睡了: 'sleep',
  吃饭: 'feed',
  吃东西: 'feed',
  喂食: 'feed',
  吃: 'feed',
  饿了: 'feed',
  吃点东西: 'feed',
  喂我: 'feed',
  洗澡: 'bath',
  洗洗: 'bath',
  洗: 'bath',
  洗一下: 'bath',
  去洗澡: 'bath',
  洗个澡: 'bath',
  摸摸: 'pet',
  摸头: 'pet',
  抱抱: 'pet',
  摸: 'pet',
  摸一下: 'pet',
  摸摸头: 'pet',
  抚摸: 'pet',
  玩: 'play',
  玩球: 'play',
  踢球: 'play',
  球: 'play',
  一起玩: 'play',
  陪我玩: 'play',
  打招呼: 'hello',
  你好: 'hello',
  哈喽: 'hello',
  早安: 'hello',
  早上好: 'hello',
  醒醒: 'wake',
  起床: 'wake',
  醒来: 'wake',
  别睡了: 'wake',
  起床啦: 'wake',
  表扬: 'praise',
  好棒: 'praise',
  乖: 'praise',
  真棒: 'praise',
  好孩子: 'praise',
  做得好: 'praise',
  道歉: 'apologize',
  对不起: 'apologize',
  抱歉: 'apologize',
  我错了: 'apologize',
  安慰: 'comfort',
  别哭: 'comfort',
  没事: 'comfort',
  别难过: 'comfort',
  不哭: 'comfort',
  我在呢: 'comfort',
  来一首: 'sing',
  跳: 'dance',
  溜达: 'walk',
  // 退出 / 躲藏 / 解除躲藏 / 停止 / 静音
  退下: 'exit',
  滚: 'exit',
  滚开: 'exit',
  退出: 'exit',
  关闭: 'exit',
  消失: 'exit',
  走开: 'exit',
  一边去: 'exit',
  回去: 'exit',
  回家: 'exit',
  躲起来: 'hide',
  藏起来: 'hide',
  别烦我: 'hide',
  别烦: 'hide',
  烦: 'hide',
  别搞来搞去: 'hide',
  别出来: 'hide',
  不要出来: 'hide',
  别现身: 'hide',
  躲一下: 'hide',
  藏一下: 'hide',
  出来: 'show',
  回来: 'show',
  别躲了: 'show',
  现身: 'show',
  停下: 'stop',
  停下来: 'stop',
  别跑了: 'stop',
  不要跑: 'stop',
  别走了: 'stop',
  不要走: 'stop',
  站住: 'stop',
  别动了: 'stop',
  别唱了: 'stop',
  别跳了: 'stop',
  停: 'stop',
  安静: 'mute',
  别叫了: 'mute',
  闭嘴: 'mute',
  别吵: 'mute',
  小声点: 'mute',
  // 英文别名（名字仍必须在前）
  exit: 'exit',
  quit: 'exit',
  leave: 'exit',
  'get out': 'exit',
  'go away': 'exit',
  hide: 'hide',
  'go hide': 'hide',
  'stay hidden': 'hide',
  "don't come out": 'hide',
  show: 'show',
  'come out': 'show',
  'come back': 'show',
  stop: 'stop',
  'stop running': 'stop',
  'don\'t go': 'stop',
  stay: 'stop',
  quiet: 'mute',
  'be quiet': 'mute',
  'shut up': 'mute',
  mute: 'mute',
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

/**
 * 拆出宠物名之后的文本。
 *
 * 名字必须位于开头，英文名不区分大小写；名字后允许无分隔符（「旺财唱歌」），
 * 也兼容逗号/顿号/冒号/空白（「旺财，唱歌」）。名字后没有内容返回 null，
 * 交给普通聊天处理。
 */
export function splitPetCommand(text: string, petName: string): PetCommandSplit | null {
  const name = petName.trim();
  const raw = text.trim();
  if (!name || !raw || raw.length <= name.length) return null;
  if (raw.slice(0, name.length).toLowerCase() !== name.toLowerCase()) return null;

  // 英文名后紧跟字母/数字时视为更长单词的一部分（如 Tom / Tomorrow），不做宠物指令
  const next = raw.charAt(name.length);
  if (/[A-Za-z0-9]/.test(name.slice(-1)) && /[A-Za-z0-9]/.test(next)) return null;

  const rest = raw
    .slice(name.length)
    .replace(/^[\s,，、:：。.!！?？;；]+/, '')
    .replace(/[\s,，、:：。.!！?？;；]+$/, '')
    .trim();
  return rest ? { rest } : null;
}

/**
 * 解析「宠物名，动作」的精确词表。
 *
 * @param text 输入框原文。
 * @param petName 当前用户的宠物名；为空时不解析。
 * @returns 命中的意图；词表未命中时返回 null（由本地模型继续兜底）。
 */
export function parsePetCommand(text: string, petName: string): PetIntent | null {
  const split = splitPetCommand(text, petName);
  if (!split) return null;

  let verb = split.rest;
  // 去掉首尾标点与尾缀语气词后再整词匹配
  verb = verb.replace(/^[\s，,。.!！?？、；;：:"'“”‘’]+/, '');
  verb = verb.replace(/[\s，,。.!！?？、；;：:"'“”‘’]+$/, '');
  verb = verb.replace(/[吧呀啊哦嘛呢]+$/, '').trim();
  if (!verb) return null;
  return VERBS[verb] ?? VERBS[verb.toLowerCase()] ?? null;
}

/**
 * 把名字后的文本交给本机 WebHost 的嵌入模型解析。
 *
 * 任何失败（模型未就绪、接口异常、超时）都返回 available=false，
 * 由调用方保持原有「发送给模型」的行为，避免把消息吞掉。
 */
export async function parsePetIntentRemote(text: string): Promise<PetIntentRemoteResult> {
  let timer: number | undefined;
  try {
    const result = await Promise.race([
      post<{ available?: boolean; intent?: string | null }>('/Pet/Parse', { text }),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error('pet parse timeout')),
          REMOTE_PARSE_TIMEOUT_MS,
        );
      }),
    ]);
    if (!result || result.available === false) {
      return { available: false, intent: null };
    }
    return { available: true, intent: isPetIntent(result.intent) ? result.intent : null };
  } catch {
    return { available: false, intent: null };
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}
