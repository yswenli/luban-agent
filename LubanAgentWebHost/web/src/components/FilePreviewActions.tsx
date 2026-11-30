import { Show, type JSX } from 'solid-js';

import { fileDownloadUrl, filePreviewName, type FilePreviewContent } from '../lib/filePreview';
import { showToast } from '../stores/app';

import { Icon } from './Icons';
import { t } from '../i18n';

/** 有「渲染态 / 原文」两种呈现的文本类型；纯文本本来即源码，不需要切换。 */
export function hasSourceView(kind: FilePreviewContent['kind'] | null): boolean {
  return kind === 'markdown' || kind === 'html';
}

/** 可复制的正文：Markdown、纯文本与 HTML 原文；图片、音视频没有正文。 */
export function previewPlainText(content: FilePreviewContent | null): string {
  return content && (content.kind === 'markdown' || content.kind === 'text' || content.kind === 'html')
    ? content.text
    : '';
}

/**
 * 写入剪贴板。
 *
 * 宿主常以 `http://<内网地址>` 访问，属于非安全上下文，`navigator.clipboard` 在多数浏览器里直接是
 * `undefined`；因此必须有 `execCommand('copy')` 兜底，否则按钮点了毫无反应。
 */
async function writeClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 权限被拒或非安全上下文：继续走下方兜底
  }

  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  } catch {
    return false;
  }
}

/**
 * 文件预览的通用操作区：查看源码 / 复制 / 下载。
 *
 * 工作区面板与会话文件弹层共用，避免两处行为（尤其复制与下载地址）分叉。
 */
export function FilePreviewActions(props: {
  path: string;
  workspaceId?: string;
  content: FilePreviewContent | null;
  showingSource: boolean;
  onToggleSource: () => void;
  /** 就地编辑中：预览正文已不是当前内容，「查看源码」与复制一并隐藏。 */
  editing?: boolean;
  /** 调用方额外插入的按钮（如工作区面板的「编辑」），排在通用操作之前。 */
  children?: JSX.Element;
}) {
  const plainText = () => previewPlainText(props.content);

  const copy = async () => {
    const text = plainText();
    if (!(await writeClipboard(text || props.path))) {
      showToast(t('fileActions.copyFailed'), 'error');
      return;
    }
    showToast(text ? t('fileActions.copiedContent') : t('fileActions.copiedPath'), 'success');
  };

  return (
    <div class="file-preview-actions">
      {props.children}
      <Show when={!props.editing}>
        <Show when={hasSourceView(props.content?.kind ?? null)}>
          <button
            class="icon-btn"
            classList={{ active: props.showingSource }}
            title={props.showingSource ? t('fileActions.backToPreview') : t('fileActions.viewSource')}
            aria-pressed={props.showingSource}
            onClick={() => props.onToggleSource()}
          >
            <Icon name="code" size={16} />
          </button>
        </Show>

        <button class="icon-btn" title={plainText() ? t('fileActions.copyContent') : t('fileActions.copyPath')} onClick={() => void copy()}>
          <Icon name="copy" size={16} />
        </button>
      </Show>

      <a
        class="icon-btn"
        href={fileDownloadUrl({ path: props.path, workspaceId: props.workspaceId })}
        download={filePreviewName(props.path)}
        title={t('common.download')}
      >
        <Icon name="download" size={16} />
      </a>
    </div>
  );
}