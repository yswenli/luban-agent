import { createSignal } from 'solid-js';

import { t } from '../../i18n';
import {
  loadSettings,
  saveSettings,
  SCALE_MAX,
  SCALE_MIN,
  SCALE_STEP,
  type DeskPetSettings,
  type PetSpecies,
} from '../../pet/storage';

/**
 * 桌宠设置页。
 *
 * 所有改动即时写 localStorage 并广播 `deskpetchange` 事件，
 * 让页面上的桌宠浮层无需刷新即可跟上（两者不在同一组件树里）。
 */
export function DeskPetTab() {
  const [settings, setSettings] = createSignal<DeskPetSettings>(loadSettings());

  function update(next: Partial<DeskPetSettings>): void {
    const merged = { ...settings(), ...next };
    setSettings(merged);
    saveSettings(merged);
    window.dispatchEvent(new CustomEvent<DeskPetSettings>('deskpetchange', { detail: merged }));
  }

  return (
    <div class="settings-form">
      <div class="settings-form-head">
        <span class="field-label">{t('settings.deskPet.title')}</span>
      </div>

      <div class="form-stack">
        <label class="check-row">
          <input
            type="checkbox"
            checked={settings().visible}
            onChange={(event) => update({ visible: event.currentTarget.checked })}
          />
          <span>{t('settings.deskPet.enable')}</span>
        </label>

        <div class="field">
          <span class="field-label">{t('settings.deskPet.species')}</span>
          <div class="segmented">
            {(['cat', 'dog'] as PetSpecies[]).map((species) => (
              <button
                type="button"
                class="btn ghost sm"
                classList={{ active: settings().species === species }}
                onClick={() => update({ species })}
              >
                {t(species === 'cat' ? 'settings.deskPet.cat' : 'settings.deskPet.dog')}
              </button>
            ))}
          </div>
        </div>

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
    </div>
  );
}