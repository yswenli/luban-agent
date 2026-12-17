import { Show } from 'solid-js';
import { t } from '../i18n';
import { formatBytes, isImageMediaType } from '../lib/format';
import { fileReadUrl, MAX_PREVIEW_IMAGE_BYTES } from '../lib/filePreview';
import type { StoredAttachment } from '../lib/types';
import { Icon } from './Icons';

/**
 * 图片附件在页内的直链：只有图片、宿主给出了工作区内相对路径、且未超过 `/file/read`
 * 的图片上限才给，否则为 null——直链只会回 413 / 提示页，`<img>` 会显示成破图。
 */
export function attachmentImageUrl(attachment: StoredAttachment, workspaceId?: string): string | null {
  const value = attachment.WebPath?.trim();
  if (!value || !isImageMediaType(attachment.MediaType)) return null;
  if ((attachment.FileSize ?? 0) > MAX_PREVIEW_IMAGE_BYTES) return null;
  return fileReadUrl({ path: value, workspaceId });
}

/** 消息里的只读附件胶囊；图片可点开全屏查看器，其余为静态展示。 */
export function AttachmentChip(props: {
  attachment: StoredAttachment;
  workspaceId?: string;
  onOpenImage: () => void;
}) {
  const name = () => props.attachment.FileName || t('chat.attachment');
  const size = () => formatBytes(props.attachment.FileSize ?? 0);
  const isImage = () => isImageMediaType(props.attachment.MediaType);

  const thumbUrl = () => attachmentImageUrl(props.attachment, props.workspaceId);

  const content = () => (
    <>
      <Show
        when={thumbUrl()}
        fallback={
          <span class="fileicon">
            <Icon name={isImage() ? 'image' : 'file'} size={16} />
          </span>
        }
      >
        {(url) => <img class="thumb" src={url()} alt={name()} title={t('imageViewer.openHint')} />}
      </Show>
      <span class="meta">
        <span class="name" title={name()}>
          {name()}
        </span>
        <span class="size">{size()}</span>
      </span>
    </>
  );

  return (
    <Show
      when={thumbUrl()}
      fallback={
        <div class="attachment-chip" title={props.attachment.SourcePath || name()}>
          {content()}
        </div>
      }
    >
      <button
        type="button"
        class="attachment-chip"
        title={
          props.attachment.SourcePath
            ? t('chat.viewAttachmentPath', { name: name(), path: props.attachment.SourcePath })
            : t('chat.viewAttachment', { name: name() })
        }
        onClick={() => props.onOpenImage()}
      >
        {content()}
      </button>
    </Show>
  );
}
