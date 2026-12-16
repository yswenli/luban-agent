import { Show, type JSX } from 'solid-js';

import { copyText } from '../lib/copyText';
import { fileDownloadUrl, filePreviewName, type FilePreviewContent } from '../lib/filePreview';

import { Icon } from './Icons';
import { t } from '../i18n';

/** 有「渲染态 / 原文」两种呈现的类型：Markdown、HTML 与 SVG（矢量图）；纯文本本来即源码，不需要切换。 */
export function hasSourceView(kind: FilePreviewContent['kind'] | null): boolean {
  return kind === 'markdown' || kind === 'html' || kind === 'svg';
}

/** 可复制的正文：Markdown、纯文本、HTML 与 SVG 原文；位图、音视频没有正文。 */
export function previewPlainText(content: FilePreviewContent | null): string {
  return content &&
    (content.kind === 'markdown' ||
      content.kind === 'text' ||
      content.kind === 'html' ||
      content.kind === 'svg')
    ? content.text
    : '';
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
    await copyText(
      text || props.path,
      text ? 'fileActions.copiedContent' : 'fileActions.copiedPath',
      'fileActions.copyFailed',
    );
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