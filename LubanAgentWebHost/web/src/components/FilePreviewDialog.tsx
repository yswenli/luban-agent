import { createEffect, createSignal, onCleanup, Show } from 'solid-js';

import { ApiError } from '../lib/api';
import { filePreviewName, loadFilePreview, parseSvgViewBox, type FilePreviewContent } from '../lib/filePreview';
import { closeFilePreview, filePreview } from '../stores/filePreview';
import { openImageViewer } from '../stores/imageViewer';
import { Modal } from './Dialog';
import { FilePreviewActions, previewPlainText } from './FilePreviewActions';
import { ErrorBlock } from './LoadingMask';
import { Markdown } from './Markdown';
import { t } from '../i18n';

/**
 * 会话内文件链接的页内预览弹层。
 *
 * 内容只从宿主文件接口取：文本原样展示、Markdown 排版、图片点击进全屏查看器
 * （缩放/拖动/翻转），HTML 放进无脚本无同源权限的沙箱 iframe，避免工作区里
 * 被注入的页面读到本页凭据。
 */
export function FilePreviewDialog() {
  const [content, setContent] = createSignal<FilePreviewContent | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [reloadToken, setReloadToken] = createSignal(0);
  // Markdown / HTML 的「渲染态 ↔ 源码」切换；换文件时回到渲染态
  const [showingSource, setShowingSource] = createSignal(false);

  let objectUrl: string | null = null;
  let sequence = 0;

  const releaseObjectUrl = () => {
    // 音视频的 url 是接口地址而不是 blob：只回收自己创建的 blob
    if (objectUrl?.startsWith('blob:')) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  };

  const kind = () => content()?.kind ?? null;
  const text = () => previewPlainText(content());
  const url = () => {
    const value = content();
    return value && 'url' in value ? value.url : '';
  };

  createEffect(() => {
    const target = filePreview();
    reloadToken();
    sequence += 1;
    const requestId = sequence;
    releaseObjectUrl();
    setContent(null);
    setError(null);
    setShowingSource(false);
    if (!target) {
      setLoading(false);
      return;
    }

    setLoading(true);
    void loadFilePreview(target)
      .then((value) => {
        // 连点多个链接时只认最后一次请求，先到的图片 blob 立即释放
        if (requestId !== sequence) {
          if ('url' in value && value.url.startsWith('blob:')) URL.revokeObjectURL(value.url);
          return;
        }
        if ('url' in value) objectUrl = value.url;
        setContent(value);
      })
      .catch((cause: unknown) => {
        if (requestId !== sequence) return;
        setError(cause instanceof ApiError ? cause.message : t('filePreview.failed'));
      })
      .finally(() => {
        if (requestId === sequence) setLoading(false);
      });
  });

  onCleanup(releaseObjectUrl);

  return (
    <Show when={filePreview()}>
      {(target) => (
        <Modal
          title={filePreviewName(target().path)}
          subtitle={target().path}
          wide
          onClose={closeFilePreview}
          footer={
            <FilePreviewActions
              path={target().path}
              workspaceId={target().workspaceId}
              content={content()}
              showingSource={showingSource()}
              onToggleSource={() => setShowingSource((value) => !value)}
            />
          }
        >
          <Show when={loading()}>
            <div class="file-preview-state">{t('filePreview.reading')}</div>
          </Show>

          <ErrorBlock
            when={!!error()}
            message={error() ?? undefined}
            onRetry={() => setReloadToken((value) => value + 1)}
          />

          <Show when={kind() === 'markdown'}>
            <Show
              when={showingSource()}
              fallback={
                <div class="file-preview-md">
                  <Markdown text={text()} workspaceId={target().workspaceId} />
                </div>
              }
            >
              <pre class="file-preview-text">{text()}</pre>
            </Show>
          </Show>

          <Show when={kind() === 'text'}>
            <pre class="file-preview-text">{text()}</pre>
          </Show>

          <Show when={kind() === 'image' || kind() === 'svg'}>
            <Show
              when={kind() === 'svg' && showingSource()}
              fallback={
                <img
                  class="file-preview-image"
                  src={url()}
                  alt={filePreviewName(target().path)}
                  title={t('imageViewer.openHint')}
                  onClick={() => {
                    const value = content();
                    if (!value || (value.kind !== 'image' && value.kind !== 'svg')) return;
                    openImageViewer([
                      {
                        name: filePreviewName(target().path),
                        path: target().path,
                        url: value.url,
                        workspaceId: target().workspaceId,
                        bytes: value.bytes,
                        vector: value.kind === 'svg' ? true : undefined,
                        viewBox: value.kind === 'svg' ? parseSvgViewBox(value.text) ?? undefined : undefined,
                      },
                    ]);
                  }}
                />
              }
            >
              <pre class="file-preview-text">{text()}</pre>
            </Show>
          </Show>

          <Show when={kind() === 'video'}>
            <video
              class="file-preview-media"
              src={url()}
              controls
              autoplay={false}
              onError={() => {
                setContent(null);
                setError(t('filePreview.videoUnsupported'));
              }}
            />
          </Show>

          <Show when={kind() === 'audio'}>
            <audio
              class="file-preview-audio"
              src={url()}
              controls
              onError={() => {
                setContent(null);
                setError(t('filePreview.audioUnsupported'));
              }}
            />
          </Show>

          <Show when={kind() === 'html'}>
            <Show
              when={showingSource()}
              fallback={
                <iframe
                  class="file-preview-html"
                  sandbox=""
                  src={url()}
                  title={filePreviewName(target().path)}
                />
              }
            >
              <pre class="file-preview-text">{text()}</pre>
            </Show>
          </Show>
        </Modal>
      )}
    </Show>
  );
}