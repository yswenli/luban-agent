import { Show, createSignal, onCleanup, onMount } from 'solid-js';

import { t, type MessageKey } from '../../i18n';
import { ApiError, get, post } from '../../lib/api';
import { showToast } from '../../stores/app';
import {
  IDLE_MAX,
  IDLE_MIN,
  IDLE_STEP,
  hydrateDeskPetSettingsFromServer,
  loadSettings,
  normalizeDogBreed,
  normalizeIdleMinutes,
  saveSettings,
  SCALE_MAX,
  SCALE_MIN,
  SCALE_STEP,
  type BehaviorRate,
  type CatBreed,
  type DeskPetSettings,
  type DogBreed,
  type IdleMinutes,
  type PetSpecies,
  type Temperament,
} from '../../pet/storage';
import { DOG_BREEDS } from '../../pet/engine/core/catSkins';

import { FormActions } from './Shared';

/** 猫品种选项；文案键与 `CAT_BREEDS` 一一对应。 */
const BREEDS: Array<{ id: CatBreed; key: MessageKey }> = [
  { id: 'black', key: 'settings.deskPet.breed.black' },
  { id: 'white', key: 'settings.deskPet.breed.white' },
  { id: 'tabby', key: 'settings.deskPet.breed.tabby' },
  { id: 'golden', key: 'settings.deskPet.breed.golden' },
  { id: 'calico', key: 'settings.deskPet.breed.calico' },
];

/** 狗花色选项；顺序与产品定义一致，默认奶油黄。 */
const DOG_BREEDS_UI: Array<{ id: DogBreed; key: MessageKey }> = [
  { id: 'cream', key: 'settings.deskPet.dogBreed.cream' },
  { id: 'white', key: 'settings.deskPet.dogBreed.white' },
  { id: 'black', key: 'settings.deskPet.dogBreed.black' },
  { id: 'black_white', key: 'settings.deskPet.dogBreed.black_white' },
  { id: 'cream_white', key: 'settings.deskPet.dogBreed.cream_white' },
  { id: 'brown_white', key: 'settings.deskPet.dogBreed.brown_white' },
  { id: 'calico', key: 'settings.deskPet.dogBreed.calico' },
  { id: 'silver', key: 'settings.deskPet.dogBreed.silver' },
];

/** 轮播频率三档。 */
const RATES: Array<{ id: BehaviorRate; key: MessageKey }> = [
  { id: 'low', key: 'settings.deskPet.rate.low' },
  { id: 'normal', key: 'settings.deskPet.rate.normal' },
  { id: 'high', key: 'settings.deskPet.rate.high' },
];

/** 帧率上限两档。 */
const FPS: Array<{ id: 30 | 60; key: MessageKey }> = [
  { id: 30, key: 'settings.deskPet.fps30' },
  { id: 60, key: 'settings.deskPet.fps60' },
];

/** 反应强度三档：控制单击/双击的随机权重与动作时长。 */
const TEMPERAMENTS: Array<{ id: Temperament; key: MessageKey }> = [
  { id: 'gentle', key: 'settings.deskPet.temperament.gentle' },
  { id: 'normal', key: 'settings.deskPet.temperament.normal' },
  { id: 'lively', key: 'settings.deskPet.temperament.lively' },
];

/**
 * 待机时间轴四段，顺序即展示顺序（活跃 → 走动 → 无聊 → 发呆 → 睡觉）。
 *
 * `field` 是偏好里的字段名；改动后统一走 `normalizeIdleMinutes` 兜底，
 * 保证四段严格递增——否则后面的阶段永远到不了。
 */
const IDLE_STAGES: Array<{
  id: keyof IdleMinutes;
  field: 'idleDazeMinutes' | 'idleBoredMinutes' | 'idleWanderMinutes' | 'idleSleepMinutes';
  key: MessageKey;
}> = [
  { id: 'wander', field: 'idleWanderMinutes', key: 'settings.deskPet.idleWander' },
  { id: 'bored', field: 'idleBoredMinutes', key: 'settings.deskPet.idleBored' },
  { id: 'daze', field: 'idleDazeMinutes', key: 'settings.deskPet.idleDaze' },
  { id: 'sleep', field: 'idleSleepMinutes', key: 'settings.deskPet.idleSleep' },
];

/**
 * 桌宠设置页。
 *
 * 所有改动即时写 localStorage 并广播 `deskpetchange` 事件，
 * 让页面上的桌宠浮层无需刷新即可跟上（两者不在同一组件树里）。
 */
export function DeskPetTab() {
  const [settings, setSettings] = createSignal<DeskPetSettings>(loadSettings());

  // 服务端偏好优先：打开页签后再拉一次，覆盖本机缓存（跨设备同步）
  onMount(() => {
    void hydrateDeskPetSettingsFromServer().then(() => setSettings(loadSettings()));
  });

  // 名字只存服务端（档案按登录用户归属），这里只做本地草稿与提交状态
  const [petName, setPetName] = createSignal('');
  const [nameBusy, setNameBusy] = createSignal(false);
  const [nameErr, setNameErr] = createSignal<'' | 'taken' | 'invalid' | 'fail'>('');
  /**
   * 是否已有宠物档案：`null` 读取中、`false` 未申请、`true` 已申请。
   *
   * 未申请时只展示「名字 + 种类 + 品种 + 申请」，其余设置全部隐藏；
   * 申请成功后这些本地偏好才会写盘，避免未领养就先把外观/行为配好。
   */
  const [claimed, setClaimed] = createSignal<boolean | null>(null);
  const [profileError, setProfileError] = createSignal(false);

  // 申请表单的种类/品种草稿：只有申请成功才写进 settings，取消申请不污染当前外观
  const [draftSpecies, setDraftSpecies] = createSignal<PetSpecies>(settings().species);
  const [draftCatBreed, setDraftCatBreed] = createSignal<CatBreed>(settings().catBreed);
  const [draftDogBreed, setDraftDogBreed] = createSignal<DogBreed>(settings().dogBreed);

  function update(next: Partial<DeskPetSettings>): void {
    const merged = { ...settings(), ...next };
    setSettings(merged);
    saveSettings(merged);
    window.dispatchEvent(new CustomEvent<DeskPetSettings>('deskpetchange', { detail: merged }));
  }

  /** 改单段时长：归一化后一次性写回四段，避免出现非递增的中途状态。 */
  function updateIdle(stage: keyof IdleMinutes, minutes: number): void {
    const current = settings();
    const next = normalizeIdleMinutes({
      daze: current.idleDazeMinutes,
      bored: current.idleBoredMinutes,
      wander: current.idleWanderMinutes,
      sleep: current.idleSleepMinutes,
      [stage]: minutes,
    });
    update({
      idleDazeMinutes: next.daze,
      idleBoredMinutes: next.bored,
      idleWanderMinutes: next.wander,
      idleSleepMinutes: next.sleep,
    });
  }

  /**
   * 校验并提交档案（名字 + 种类 + 品种）。申请、改名与改外貌共用一条链路。
   *
   * @returns 服务端确认成功返回 `true`；校验失败/撞名/网络失败返回 `false`。
   */
  async function claimProfile(name: string, species: PetSpecies, breed: string): Promise<boolean> {
    if (nameBusy()) return false;
    const v = name.trim();
    if (v.length < 2 || v.length > 10) {
      setNameErr('invalid');
      return false;
    }
    setNameBusy(true);
    setNameErr('');
    try {
      const saved = await post<{ name: string; species: string; breed: string }>(
        '/pet/claim',
        { name: v, species, breed },
        { blockOnAuth: false },
      );
      setPetName(saved.name);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.code === 409) setNameErr('taken');
      else if (error instanceof ApiError && error.code === 400) setNameErr('invalid');
      else setNameErr('fail');
      return false;
    } finally {
      setNameBusy(false);
    }
  }

  /** 当前品种：种类决定取 catBreed 还是 dogBreed。 */
  function currentBreed(species: PetSpecies = settings().species): string {
    return species === 'dog' ? settings().dogBreed : settings().catBreed;
  }

  /** 申请/保存后的统一反馈：成功与失败都通过全局 toast 告知。 */
  function notifyClaimResult(ok: boolean, mode: 'apply' | 'save'): void {
    if (ok) {
      showToast(
        t(mode === 'apply' ? 'settings.deskPet.applySuccess' : 'settings.deskPet.saveSuccess'),
        'success',
      );
      return;
    }

    const error = nameErr();
    showToast(
      error === 'taken'
        ? t('settings.deskPet.petNameTaken')
        : error === 'invalid'
          ? t('settings.deskPet.petNameInvalid')
          : t('api.requestFailed'),
      'error',
    );
  }

  /** 申请领养：名字 + 种类 + 品种一起提交并落库，成功后解锁其余设置。 */
  function applyPet(): void {
    const species = draftSpecies();
    const breed = species === 'dog' ? draftDogBreed() : draftCatBreed();
    void (async () => {
      const ok = await claimProfile(petName(), species, breed);
      notifyClaimResult(ok, 'apply');
      if (!ok) return;
      update(
        species === 'dog'
          ? { species, dogBreed: breed as DogBreed }
          : { species, catBreed: breed as CatBreed },
      );
      setClaimed(true);
      // 通知挂载点：档案已存在，可以显示桌宠了
      window.dispatchEvent(new Event('deskpet:profile-changed'));
    })();
  }

  /** 已领养后的改名：种类/品种沿用当前值。 */
  function saveName(): void {
    void (async () => {
      const ok = await claimProfile(petName(), settings().species, currentBreed());
      notifyClaimResult(ok, 'save');
      if (!ok) return;
      // 通知桌宠重拉档案：头顶名牌要跟上新名字
      window.dispatchEvent(new Event('deskpet:profile-changed'));
    })();
  }

  /** 已领养后改种类/品种：先本地生效，再回写服务端（失败时下次加载以服务端为准）。 */
  async function persistProfile(species: PetSpecies, breed: string, silent = false): Promise<void> {
    try {
      await post('/pet/claim', { name: petName(), species, breed }, { blockOnAuth: false });
      if (!silent) showToast(t('settings.deskPet.saveSuccess'), 'success');
    } catch {
      if (!silent) showToast(t('settings.deskPet.saveFailed'), 'error');
    }
  }

  function changeSpecies(species: PetSpecies): void {
    update({ species });
    void persistProfile(species, currentBreed(species));
  }

  function changeCatBreed(breed: CatBreed): void {
    update({ catBreed: breed });
    void persistProfile('cat', breed);
  }

  function changeDogBreed(breed: DogBreed): void {
    update({ dogBreed: breed });
    void persistProfile('dog', breed);
  }

  /**
   * 读取自己的宠物档案。
   *
   * 未申请（返回 null）与读取失败要区分：失败时给重试，不能把已领养用户误降级成申请表单。
   * 旧档案没有种类/品种时，用本地当前外观补写一次，保持与升级前一致。
   */
  async function loadProfile(): Promise<void> {
    setProfileError(false);
    setClaimed(null);
    try {
      const mine = await get<{ name: string; species?: string; breed?: string } | null>(
        '/pet/mine',
        undefined,
        { blockOnAuth: false },
      );
      if (!mine?.name) {
        setPetName('');
        setClaimed(false);
        return;
      }

      setPetName(mine.name);
      const species: PetSpecies = mine.species === 'dog' ? 'dog' : 'cat';
      const localBreed = species === 'dog' ? settings().dogBreed : settings().catBreed;
      const rawBreed = mine.breed || localBreed;
      const breed = species === 'dog' ? normalizeDogBreed(rawBreed) : rawBreed;
      update(
        species === 'dog'
          ? { species, dogBreed: breed as DogBreed }
          : { species, catBreed: breed as CatBreed },
      );
      const needsProfileBackfill =
        !mine.species ||
        !mine.breed ||
        (species === 'dog' && mine.breed !== breed);
      if (needsProfileBackfill) {
        // 旧档案缺种类/品种，或狗旧品种 ID 需要迁移到奶油黄：静默回写，不弹保存提示。
        void persistProfile(species, breed, true);
      }
      setClaimed(true);
    } catch {
      setProfileError(true);
    }
  }

  // 桌宠自身落盘的改动（拖动坐标、贴边方向）也要同步回来，
  // 否则这里下一次合并设置会带着旧坐标写回去
  onMount(() => {
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<DeskPetSettings>).detail;
      if (detail) setSettings(detail);
    };
    window.addEventListener('deskpetchange', onChange);
    onCleanup(() => window.removeEventListener('deskpetchange', onChange));
  });

  // 已有档案就把名字填进来；未申请与读取失败由 `loadProfile` 区分
  onMount(() => {
    void loadProfile();
  });

  return (
    <div class="settings-form">
      <div class="settings-form-head">
        <span class="field-label">{t('settings.deskPet.title')}</span>
      </div>

      {/* 读取中：先确认是否已领养，避免把已领养用户误显示成申请表单 */}
      <Show when={claimed() === null}>
        <div class="form-stack">
          <Show
            when={profileError()}
            fallback={<span class="field-hint">{t('settings.deskPet.profileLoading')}</span>}
          >
            <div class="field">
              <button type="button" class="btn" onClick={() => void loadProfile()}>
                {t('settings.deskPet.profileRetry')}
              </button>
            </div>
          </Show>
        </div>
      </Show>

      {/* 未领养：只给名字 + 种类 + 品种 + 申请，其余设置不出现 */}
      <Show when={claimed() === false}>
        <div class="form-stack">
          <div class="field">
            <span class="field-label">{t('settings.deskPet.applyTitle')}</span>
            <span class="field-hint">{t('settings.deskPet.applyHint')}</span>
          </div>

          <div class="field">
            <span class="field-label">{t('settings.deskPet.petName')}</span>
            <input
              class="text-input pet-name-input"
              type="text"
              value={petName()}
              maxLength={10}
              disabled={nameBusy()}
              placeholder={t('settings.deskPet.petName')}
              onInput={(event) => {
                setPetName(event.currentTarget.value);
                // 输入即清掉上一次的撞名/失败提示，别把旧错误挂到下一次提交
                setNameErr('');
              }}
            />
            <Show when={nameErr() === 'taken'}>
              <span class="auth-error">{t('settings.deskPet.petNameTaken')}</span>
            </Show>
            <Show when={nameErr() === 'invalid'}>
              <span class="auth-error">{t('settings.deskPet.petNameInvalid')}</span>
            </Show>
            <Show when={nameErr() === 'fail'}>
              <span class="auth-error">{t('api.requestFailed')}</span>
            </Show>
          </div>

          <div class="field">
            <span class="field-label">{t('settings.deskPet.species')}</span>
            <div class="segmented">
              {(['cat', 'dog'] as PetSpecies[]).map((species) => (
                <button
                  type="button"
                  class="btn ghost sm"
                  classList={{ active: draftSpecies() === species }}
                  aria-pressed={draftSpecies() === species}
                  onClick={() => setDraftSpecies(species)}
                >
                  {t(species === 'cat' ? 'settings.deskPet.cat' : 'settings.deskPet.dog')}
                </button>
              ))}
            </div>
          </div>

          <Show when={draftSpecies() === 'cat'}>
            <div class="field">
              <span class="field-label">{t('settings.deskPet.breed')}</span>
              <div class="segmented">
                {BREEDS.map((breed) => (
                  <button
                    type="button"
                    class="btn ghost sm"
                    classList={{ active: draftCatBreed() === breed.id }}
                    aria-pressed={draftCatBreed() === breed.id}
                    onClick={() => setDraftCatBreed(breed.id)}
                  >
                    {t(breed.key)}
                  </button>
                ))}
              </div>
            </div>
          </Show>

          <Show when={draftSpecies() === 'dog'}>
            <div class="field">
              <span class="field-label">{t('settings.deskPet.dogBreed')}</span>
              <span class="field-hint">{t('settings.deskPet.dogCoatHint')}</span>
              <div class="segmented">
                {DOG_BREEDS_UI.map((breed) => (
                  <button
                    type="button"
                    class="btn ghost sm"
                    classList={{ active: draftDogBreed() === breed.id }}
                    aria-pressed={draftDogBreed() === breed.id}
                    onClick={() => setDraftDogBreed(breed.id)}
                  >
                    <span
                      class="dog-coat-dot"
                      style={{ 'background-color': DOG_BREEDS[breed.id].furColor }}
                      aria-hidden="true"
                    />
                    {t(breed.key)}
                  </button>
                ))}
              </div>
            </div>
          </Show>

          <FormActions>
            <button type="button" class="btn primary" disabled={nameBusy()} onClick={applyPet}>
              {t('settings.deskPet.apply')}
            </button>
          </FormActions>
        </div>
      </Show>

      {/* 已领养：改名 + 全部设置 */}
      <Show when={claimed() === true}>
        <div class="form-stack">
        <div class="field">
          <span class="field-label">{t('settings.deskPet.profileSection')}</span>
        </div>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.petName')}</span>
          <input
            class="text-input pet-name-input"
            type="text"
            value={petName()}
            maxLength={10}
            disabled={nameBusy()}
            placeholder={t('settings.deskPet.petName')}
            onInput={(event) => {
              setPetName(event.currentTarget.value);
              // 输入即清掉上一次的撞名/失败提示，别把旧错误挂到下一次提交
              setNameErr('');
            }}
          />
          <Show when={nameErr() === 'taken'}>
            <span class="auth-error">{t('settings.deskPet.petNameTaken')}</span>
          </Show>
          <Show when={nameErr() === 'invalid'}>
            <span class="auth-error">{t('settings.deskPet.petNameInvalid')}</span>
          </Show>
          <Show when={nameErr() === 'fail'}>
            <span class="auth-error">{t('api.requestFailed')}</span>
          </Show>
        </div>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.species')}</span>
          <div class="segmented">
            {(['cat', 'dog'] as PetSpecies[]).map((species) => (
              <button
                type="button"
                class="btn ghost sm"
                classList={{ active: settings().species === species }}
                aria-pressed={settings().species === species}
                onClick={() => changeSpecies(species)}
              >
                {t(species === 'cat' ? 'settings.deskPet.cat' : 'settings.deskPet.dog')}
              </button>
            ))}
          </div>
        </div>

        <Show when={settings().species === 'cat'}>
          <div class="field">
            <span class="field-label">{t('settings.deskPet.breed')}</span>
            <div class="segmented">
              {BREEDS.map((breed) => (
                <button
                  type="button"
                  class="btn ghost sm"
                  classList={{ active: settings().catBreed === breed.id }}
                  aria-pressed={settings().catBreed === breed.id}
                  onClick={() => changeCatBreed(breed.id)}
                >
                  {t(breed.key)}
                </button>
              ))}
            </div>
          </div>
        </Show>

        <Show when={settings().species === 'dog'}>
          <div class="field">
            <span class="field-label">{t('settings.deskPet.dogBreed')}</span>
            <span class="field-hint">{t('settings.deskPet.dogCoatHint')}</span>
            <div class="segmented">
              {DOG_BREEDS_UI.map((breed) => (
                <button
                  type="button"
                  class="btn ghost sm"
                  classList={{ active: settings().dogBreed === breed.id }}
                  aria-pressed={settings().dogBreed === breed.id}
                  onClick={() => changeDogBreed(breed.id)}
                >
                  <span
                    class="dog-coat-dot"
                    style={{ 'background-color': DOG_BREEDS[breed.id].furColor }}
                    aria-hidden="true"
                  />
                  {t(breed.key)}
                </button>
              ))}
            </div>
          </div>
        </Show>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.displaySection')}</span>
        </div>

        <div class="inline-actions">
          <button type="button" class="btn primary" disabled={nameBusy()} onClick={saveName}>
            {t('settings.deskPet.petNameRename')}
          </button>
          {/* pointerInteract 关闭时右键菜单打不开，只能从这里唤起在线宠物列表 */}
          <button
            type="button"
            class="btn"
            disabled={!settings().visible}
            onClick={() => window.dispatchEvent(new Event('deskpet:open-online'))}
          >
            {t('settings.deskPet.onlineList')}
          </button>
        </div>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().visible}
            onChange={(event) => update({ visible: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.enable')}</span>
        </label>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.size')}</span>
          <div class="slider-row">
            <input
              type="range"
              min={SCALE_MIN}
              max={SCALE_MAX}
              step={SCALE_STEP}
              value={settings().scale}
              onInput={(event) => update({ scale: Number(event.currentTarget.value) })}
            />
            <span class="slider-value">{settings().scale.toFixed(1)}×</span>
          </div>
        </div>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().sound}
            onChange={(event) => update({ sound: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.sound')}</span>
        </label>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.volume')}</span>
          <div class="slider-row">
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings().volume}
              onInput={(event) => update({ volume: Number(event.currentTarget.value) })}
            />
            <span class="slider-value">{Math.round(settings().volume * 100)}%</span>
          </div>
        </div>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().autoBehavior}
            onChange={(event) => update({ autoBehavior: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.autoBehavior')}</span>
        </label>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.behaviorRate')}</span>
          <div class="segmented">
            {RATES.map((rate) => (
              <button
                type="button"
                class="btn ghost sm"
                classList={{ active: settings().behaviorRate === rate.id }}
                aria-pressed={settings().behaviorRate === rate.id}
                onClick={() => update({ behaviorRate: rate.id })}
              >
                {t(rate.key)}
              </button>
            ))}
          </div>
        </div>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.idleTimeline')}</span>
          <span class="field-hint">{t('settings.deskPet.idleHint')}</span>
        </div>

        {IDLE_STAGES.map((stage) => (
          <div class="field">
            <span class="field-label">{t(stage.key)}</span>
            <div class="slider-row">
              <input
                type="range"
                min={IDLE_MIN}
                max={IDLE_MAX}
                step={IDLE_STEP}
                value={settings()[stage.field]}
                aria-label={t(stage.key)}
                onInput={(event) => updateIdle(stage.id, Number(event.currentTarget.value))}
              />
              <span class="slider-value">
                {t('settings.deskPet.minutes', { count: settings()[stage.field] })}
              </span>
            </div>
          </div>
        ))}

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().pointerInteract}
            onChange={(event) => update({ pointerInteract: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.pointerInteract')}</span>
        </label>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().eyeTrack}
            onChange={(event) => update({ eyeTrack: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.eyeTrack')}</span>
        </label>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().showFriends}
            onChange={(event) => update({ showFriends: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.showFriends')}</span>
        </label>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().lockPosition}
            onChange={(event) => update({ lockPosition: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.lockPosition')}</span>
        </label>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().edgeDock}
            onChange={(event) => update({ edgeDock: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.edgeDock')}</span>
        </label>

        <label class="check-row" classList={{ 'is-disabled': !settings().pointerInteract }}>
          <input
            type="checkbox"
            disabled={!settings().pointerInteract}
            checked={settings().touchPet}
            onChange={(event) => update({ touchPet: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.touchPet')}</span>
        </label>

        <label class="check-row" classList={{ 'is-disabled': !settings().pointerInteract }}>
          <input
            type="checkbox"
            disabled={!settings().pointerInteract}
            checked={settings().tailPrank}
            onChange={(event) => update({ tailPrank: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.tailPrank')}</span>
        </label>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().dragPhysics}
            onChange={(event) => update({ dragPhysics: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.dragPhysics')}</span>
        </label>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.temperament')}</span>
          <div class="segmented">
            {TEMPERAMENTS.map((item) => (
              <button
                type="button"
                class="btn ghost sm"
                classList={{ active: settings().temperament === item.id }}
                aria-pressed={settings().temperament === item.id}
                onClick={() => update({ temperament: item.id })}
              >
                {t(item.key)}
              </button>
            ))}
          </div>
        </div>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().showShadow}
            onChange={(event) => update({ showShadow: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.showShadow')}</span>
        </label>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.fps')}</span>
          <div class="segmented">
            {FPS.map((fps) => (
              <button
                type="button"
                class="btn ghost sm"
                classList={{ active: settings().fpsCap === fps.id }}
                aria-pressed={settings().fpsCap === fps.id}
                onClick={() => update({ fpsCap: fps.id })}
              >
                {t(fps.key)}
              </button>
            ))}
          </div>
        </div>

        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().powerSave}
            onChange={(event) => update({ powerSave: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.powerSave')}</span>
        </label>
        </div>

        <div class="field-hint" style={{ 'margin-top': '18px' }}>
          {t('settings.deskPet.hint')}
        </div>
      </Show>
    </div>
  );
}