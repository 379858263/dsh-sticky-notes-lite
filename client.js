window.__ModuleLoader__.load({
  id: 'dsh-sticky-notes-lite',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PANEL_ID = 'sticky-notes';
    const NS = 'sticky-notes';
    const STORAGE_KEY = 'dsh.sticky-notes:v1';
    const DRAFT_KEY = 'dsh.sticky-notes:draft:v1';
    const EDIT_DRAFT_KEY = 'dsh.sticky-notes:edit-draft:v1';
    const RECOVERY_KEY = 'dsh.sticky-notes:recovery:v1';

    const ZH = {
      panel: '便签墙',
      'wall.title': '灵感便签墙',
      'wall.subtitle': '把一闪而过的念头留在这里，随时回来看看。',
      'wall.editTip': '双击便签也可以编辑',
      'wall.heading': '墙上的便签',
      'count.one': '1 张便签',
      'count.other': '{count} 张便签',
      'privacy.local': '仅保存在本机',
      'composer.label': '记下此刻的想法',
      'composer.placeholder': '写下此刻的灵感…',
      'composer.sendHint': '贴上',
      'composer.newlineHint': '换行',
      'composer.submit': '贴到墙上',
      'empty.title': '把第一个念头贴上来',
      'empty.body': '一张便签，一句话就够。写完按 Enter，它就会出现在这里。',
      'empty.action': '写下第一张便签',
      'note.edit': '编辑便签',
      'note.copy': '复制便签',
      'note.delete': '删除便签',
      'note.editHint': 'Ctrl/⌘ + Enter 保存 · Esc 取消',
      'note.save': '保存',
      'note.cancel': '取消',
      'toast.deleted': '便签已删除',
      'toast.updated': '便签已更新',
      'toast.undo': '撤销',
      'toast.copied': '已复制便签内容',
      'toast.copyFailed': '复制失败，请手动选中文本复制。',
      'toast.addFailed': '保存失败，内容仍留在输入框。请检查浏览器存储空间或权限后重试。',
      'toast.writeFailed': '保存失败，更改未写入本机。请检查浏览器存储权限或空间后重试。',
      'storage.writeFailed': '无法保存到浏览器本地存储，请检查存储权限或空间。尚未保存的内容会留在输入区，恢复存储后可重试。',
      'storage.readFailed': '无法读取之前保存的便签，当前便签墙为空。新便签仍会保存在本机。',
      'storage.readFailedBackedUp': '无法读取之前保存的便签，当前便签墙为空。原始内容已另存一份以便恢复，新便签仍会保存在本机。',
      'storage.unavailable': '浏览器本地存储不可用，便签可能无法保留。',
      'time.today': '今天',
      'time.yesterday': '昨天',
    };

    const EN = {
      panel: 'Sticky notes',
      'wall.title': 'Sticky-note wall',
      'wall.subtitle': 'Keep fleeting thoughts close at hand.',
      'wall.editTip': 'Double-click a note to edit it too',
      'wall.heading': 'On the wall',
      'count.one': '1 note',
      'count.other': '{count} notes',
      'privacy.local': 'Stored on this device',
      'composer.label': 'Capture a thought',
      'composer.placeholder': 'What’s on your mind?',
      'composer.sendHint': 'to add',
      'composer.newlineHint': 'for a new line',
      'composer.submit': 'Add note',
      'empty.title': 'Pin your first thought',
      'empty.body': 'A note can be one sentence. Press Enter and it will appear here.',
      'empty.action': 'Write the first note',
      'note.edit': 'Edit note',
      'note.copy': 'Copy note',
      'note.delete': 'Delete note',
      'note.editHint': 'Ctrl/⌘ + Enter to save · Esc to cancel',
      'note.save': 'Save',
      'note.cancel': 'Cancel',
      'toast.deleted': 'Note deleted',
      'toast.updated': 'Note updated',
      'toast.undo': 'Undo',
      'toast.copied': 'Note copied',
      'toast.copyFailed': 'Could not copy. Select the text and copy it manually.',
      'toast.addFailed': 'Could not save. Your text is still in the composer. Check browser storage permissions or space and try again.',
      'toast.writeFailed': 'Could not save. The change was not written to this device. Check browser storage permissions or space and try again.',
      'storage.writeFailed': 'Could not save to this browser’s local storage. Check its permissions or available space. Unsaved text stays in its input so you can retry.',
      'storage.readFailed': 'Saved notes could not be read, so the wall is empty. New notes will still be stored on this device.',
      'storage.readFailedBackedUp': 'Saved notes could not be read, so the wall is empty. The original content was backed up for recovery; new notes will still be stored on this device.',
      'storage.unavailable': 'Local storage is unavailable. Notes may not be kept.',
      'time.today': 'Today',
      'time.yesterday': 'Yesterday',
    };

    const CSS = `
.dsh-notes-page {
  --dsh-notes-page-pad: clamp(20px, 4vw, 48px);
  position: relative;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-bg-base);
  background-image:
    radial-gradient(560px 280px at 8% -4%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent), transparent 72%),
    radial-gradient(560px 310px at 98% -2%, color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent), transparent 72%);
  background-repeat: no-repeat;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.dsh-notes-page,
.dsh-notes-page * {
  box-sizing: border-box;
}
.dsh-notes-shell {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px var(--dsh-notes-page-pad) 72px;
}
html[data-platform='darwin'] .dsh-notes-page .dsh-notes-shell {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.dsh-notes-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px 24px;
  margin-bottom: 26px;
}
.dsh-notes-title-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.dsh-notes-title-mark {
  flex: none;
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 36%, var(--dsw-alias-border-l1));
  border-radius: 15px 15px 19px 15px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 30%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-state-warn-primary) 11%, var(--dsw-alias-bg-layer-1)));
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 5px 14px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.dsh-notes-title-copy {
  min-width: 0;
}
.dsh-notes-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: clamp(24px, 2.8vw, 30px);
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.dsh-notes-subtitle {
  max-width: 580px;
  margin: 6px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 14px;
  line-height: 1.65;
}
.dsh-notes-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 5px;
}
.dsh-notes-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 76%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 78%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-notes-chip--count {
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
}
.dsh-notes-alert {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin: 0 0 18px;
  padding: 10px 13px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1));
  border-radius: 12px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.65;
}
.dsh-notes-alert svg {
  flex: none;
  margin-top: 2px;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-notes-composer {
  position: relative;
  padding: 16px 18px 14px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 26%, var(--dsw-alias-border-l2));
  border-radius: 20px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, transparent);
  box-shadow:
    0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent),
    0 14px 34px -22px color-mix(in srgb, var(--dsw-alias-label-primary) 42%, transparent);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}
.dsh-notes-composer:focus-within {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow:
    0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent),
    0 18px 38px -24px color-mix(in srgb, var(--dsw-alias-label-primary) 46%, transparent);
}
.dsh-notes-compose-label {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 4px 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}
.dsh-notes-textarea {
  display: block;
  width: 100%;
  min-height: 94px;
  margin: 0;
  padding: 8px 2px 6px;
  border: 0;
  border-radius: 8px;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 16px;
  line-height: 1.7;
  caret-color: var(--dsw-alias-state-warn-primary);
}
.dsh-notes-textarea::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.72;
}
.dsh-notes-composer-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 2px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 72%, transparent);
}
.dsh-notes-hint {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 20px;
}
.dsh-notes-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 90%, transparent);
  border-radius: 5px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 60%, transparent);
  box-shadow: 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.dsh-notes-hint-dot {
  padding: 0 1px;
  opacity: 0.6;
}
.dsh-notes-primary,
.dsh-notes-secondary {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 0;
  border: 1px solid transparent;
  font: inherit;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease, opacity 140ms ease, transform 120ms ease;
}
.dsh-notes-primary {
  min-height: 36px;
  padding: 0 15px;
  border-radius: 10px;
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
  font-size: 13px;
  line-height: 20px;
}
.dsh-notes-secondary {
  min-height: 30px;
  padding: 0 11px;
  border-color: color-mix(in srgb, var(--dsw-alias-border-l2) 92%, transparent);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 18px;
}
.dsh-notes-primary:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}
.dsh-notes-primary:focus-visible,
.dsh-notes-secondary:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-notes-btn-small {
  min-height: 30px;
  padding: 0 11px;
  border-radius: 8px;
  font-size: 12.5px;
  line-height: 18px;
}
.dsh-notes-wall-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 2px 12px;
}
.dsh-notes-wall-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
}
.dsh-notes-wall-tip {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  align-items: start;
  gap: 19px 16px;
}
.dsh-notes-tone-0 { --dsh-notes-tone: var(--dsw-alias-state-warn-primary); }
.dsh-notes-tone-1 { --dsh-notes-tone: var(--dsw-alias-state-success-primary); }
.dsh-notes-tone-2 { --dsh-notes-tone: var(--dsw-alias-state-error-primary); }
.dsh-notes-tone-3 { --dsh-notes-tone: var(--dsw-alias-brand-primary); }
.dsh-notes-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 164px;
  padding: 18px 16px 12px;
  border: 1px solid color-mix(in srgb, var(--dsh-notes-tone) 28%, var(--dsw-alias-border-l1));
  border-radius: 14px 14px 22px 14px;
  background: linear-gradient(145deg, color-mix(in srgb, var(--dsh-notes-tone) 16%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsh-notes-tone) 7%, var(--dsw-alias-bg-layer-2)));
  box-shadow: 0 10px 24px -20px color-mix(in srgb, var(--dsw-alias-label-primary) 42%, transparent);
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
  animation: dsh-notes-card-in 190ms ease-out backwards;
}
.dsh-notes-card::before {
  content: '';
  position: absolute;
  top: -7px;
  left: 24px;
  width: 42px;
  height: 13px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--dsh-notes-tone) 38%, transparent);
  opacity: 0.88;
  transform: rotate(-2.5deg);
  pointer-events: none;
}
.dsh-notes-card[data-editing] {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l2));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.dsh-notes-copy {
  width: 100%;
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.68;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.dsh-notes-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: auto;
  padding-top: 16px;
}
.dsh-notes-time {
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 18px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dsh-notes-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 1px;
}
.dsh-notes-iconbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-notes-iconbtn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.dsh-notes-iconbtn[data-danger] {
  color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 72%, var(--dsw-alias-label-secondary));
}
.dsh-notes-iconbtn:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-notes-editinput {
  display: block;
  width: 100%;
  min-height: 124px;
  margin: 0;
  padding: 10px 11px;
  border: 1px solid color-mix(in srgb, var(--dsh-notes-tone) 40%, var(--dsw-alias-border-l2));
  border-radius: 10px;
  outline: none;
  resize: vertical;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 76%, transparent);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 15px;
  line-height: 1.65;
}
.dsh-notes-editinput:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.dsh-notes-editfoot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 10px;
  margin-top: 12px;
}
.dsh-notes-edit-hint {
  flex: 1 1 130px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.dsh-notes-edit-actions {
  display: flex;
  gap: 6px;
  margin-left: auto;
}
.dsh-notes-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 560px;
  margin: 12px auto 0;
  padding: 30px 24px 36px;
  border: 1px dashed color-mix(in srgb, var(--dsw-alias-border-l2) 82%, transparent);
  border-radius: 26px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 58%, transparent);
  text-align: center;
}
.dsh-notes-empty-art {
  display: block;
  width: min(100%, 232px);
  height: auto;
  margin-bottom: 12px;
  overflow: visible;
}
.dsh-notes-empty-art .dsh-notes-art-note {
  fill: color-mix(in srgb, var(--dsh-notes-tone) 21%, var(--dsw-alias-bg-layer-1));
  stroke: color-mix(in srgb, var(--dsh-notes-tone) 46%, var(--dsw-alias-border-l2));
  stroke-width: 1;
}
.dsh-notes-empty-art .dsh-notes-art-line {
  fill: none;
  stroke: color-mix(in srgb, var(--dsw-alias-label-secondary) 46%, transparent);
  stroke-width: 4;
  stroke-linecap: round;
}
.dsh-notes-empty-art .dsh-notes-art-spark path {
  fill: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 82%, var(--dsw-alias-label-primary));
  opacity: 0.86;
}
.dsh-notes-empty-title {
  margin: 0 0 7px;
  color: var(--dsw-alias-label-primary);
  font-size: 17px;
  font-weight: 600;
  line-height: 24px;
}
.dsh-notes-empty-body {
  max-width: 370px;
  margin: 0 0 18px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13.5px;
  line-height: 1.7;
}
.dsh-notes-toast {
  position: fixed;
  left: 50%;
  bottom: 26px;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: min(440px, calc(100vw - 32px));
  padding: 10px 12px 10px 14px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 12px 34px -12px color-mix(in srgb, var(--dsw-alias-label-primary) 42%, transparent);
  font-size: 13px;
  line-height: 20px;
  transform: translateX(-50%);
  animation: dsh-notes-toast-in 170ms ease-out backwards;
}
.dsh-notes-toast-icon {
  flex: none;
  display: inline-flex;
  color: var(--dsw-alias-state-success-primary);
}
.dsh-notes-toast[data-kind='error'] .dsh-notes-toast-icon {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-notes-toast-msg {
  min-width: 0;
  overflow-wrap: anywhere;
}
.dsh-notes-toast-action {
  flex: none;
  padding: 4px 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  font: inherit;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-notes-toast-action:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
@media (hover: hover) {
  .dsh-notes-primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-bg-base));
  }
  .dsh-notes-primary:active:not(:disabled) {
    transform: translateY(1px);
  }
  .dsh-notes-secondary:hover {
    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  }
  .dsh-notes-iconbtn:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
    color: var(--dsw-alias-label-primary);
  }
  .dsh-notes-iconbtn[data-danger]:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
    color: var(--dsw-alias-state-error-primary);
  }
  .dsh-notes-toast-action:hover {
    background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);
  }
  .dsh-notes-card:not([data-editing]):hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 28px -20px color-mix(in srgb, var(--dsw-alias-label-primary) 44%, transparent);
  }
}
@keyframes dsh-notes-card-in {
  from { opacity: 0; transform: translateY(7px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes dsh-notes-toast-in {
  from { opacity: 0; transform: translate(-50%, 8px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}
@media (max-width: 640px) {
  .dsh-notes-shell {
    padding-left: 16px;
    padding-right: 16px;
    padding-bottom: 82px;
  }
  .dsh-notes-header {
    margin-bottom: 20px;
  }
  .dsh-notes-title-mark {
    width: 42px;
    height: 42px;
    border-radius: 14px 14px 17px 14px;
  }
  .dsh-notes-meta {
    justify-content: flex-start;
    padding-top: 0;
  }
  .dsh-notes-composer {
    padding: 14px 14px 12px;
    border-radius: 18px;
  }
  .dsh-notes-composer-foot {
    align-items: flex-start;
  }
  .dsh-notes-hint {
    flex: 1 1 100%;
  }
  .dsh-notes-composer-submit {
    margin-left: auto;
  }
  .dsh-notes-wall-head {
    align-items: flex-start;
  }
  .dsh-notes-grid {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
    gap: 18px 12px;
  }
  .dsh-notes-toast {
    bottom: 16px;
  }
}
@media (pointer: coarse) {
  .dsh-notes-textarea,
  .dsh-notes-editinput {
    font-size: 16px;
  }
  .dsh-notes-primary,
  .dsh-notes-secondary {
    min-height: 44px;
  }
  .dsh-notes-iconbtn {
    width: 44px;
    height: 44px;
    border-radius: 11px;
  }
  .dsh-notes-actions {
    gap: 4px;
  }
  .dsh-notes-toast-action {
    min-height: 44px;
    padding: 0 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-notes-card,
  .dsh-notes-toast {
    animation: none;
  }
  .dsh-notes-card,
  .dsh-notes-primary,
  .dsh-notes-secondary,
  .dsh-notes-iconbtn,
  .dsh-notes-composer {
    transition: none;
  }
  .dsh-notes-card:not([data-editing]):hover {
    transform: none;
  }
}
`;

    function fallbackTranslate(key, params) {
      const template = ZH[key] ?? EN[key] ?? key;
      if (!params) return template;
      return template.replace(/\{(\w+)\}/g, (match, name) => (
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
      ));
    }

    function makeId() {
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return window.crypto.randomUUID();
        }
      } catch (error) {
        // Older or locked-down webviews might deny crypto; the timestamp fallback below is enough for local ids.
      }
      return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    }

    function toneFor(id) {
      let hash = 0;
      for (let index = 0; index < id.length; index += 1) {
        hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
      }
      return hash % 4;
    }

    function parseStored(raw) {
      if (raw === null || raw === undefined || raw === '') {
        return { notes: [], issue: null };
      }
      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === 'object' && parsed.version === 1 && Array.isArray(parsed.notes)
            ? parsed.notes
            : null;
        if (list === null) return { notes: [], issue: 'storage.readFailed' };

        const seen = new Set();
        const notes = [];
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;
          if (typeof item.id !== 'string' || item.id.length === 0 || seen.has(item.id)) continue;
          if (typeof item.text !== 'string' || item.text.trim() === '') continue;

          const createdAt = Number(item.createdAt);
          const createdDate = new Date(createdAt);
          if (!Number.isFinite(createdAt) || Number.isNaN(createdDate.getTime())) continue;

          const rawUpdatedAt = Number(item.updatedAt);
          const updatedAt = Number.isFinite(rawUpdatedAt) && !Number.isNaN(new Date(rawUpdatedAt).getTime())
            ? rawUpdatedAt
            : createdAt;
          const tone = Number.isInteger(item.tone) && item.tone >= 0 && item.tone <= 3
            ? item.tone
            : toneFor(item.id);

          seen.add(item.id);
          notes.push({
            id: item.id,
            text: item.text,
            createdAt,
            updatedAt,
            tone,
          });
        }
        notes.sort((left, right) => right.createdAt - left.createdAt);
        return { notes, issue: null };
      } catch (error) {
        return { notes: [], issue: 'storage.readFailed' };
      }
    }

    function backupCorruptNotes(raw) {
      try {
        if (window.localStorage.getItem(RECOVERY_KEY) === null) {
          window.localStorage.setItem(RECOVERY_KEY, raw);
        }
        return true;
      } catch (error) {
        return false;
      }
    }

    function readNotes() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = parseStored(raw);
        if (parsed.issue === 'storage.readFailed' && raw) {
          return {
            notes: parsed.notes,
            issue: backupCorruptNotes(raw) ? 'storage.readFailedBackedUp' : 'storage.readFailed',
          };
        }
        return parsed;
      } catch (error) {
        return { notes: [], issue: 'storage.unavailable' };
      }
    }

    function readDraft() {
      try {
        return window.localStorage.getItem(DRAFT_KEY) ?? '';
      } catch (error) {
        return '';
      }
    }

    function writeNotes(next) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, notes: next }));
        return true;
      } catch (error) {
        return false;
      }
    }

    function readEditDraft() {
      try {
        const raw = window.localStorage.getItem(EDIT_DRAFT_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        if (typeof parsed.id !== 'string' || parsed.id.length === 0) return null;
        if (typeof parsed.text !== 'string') return null;
        return { id: parsed.id, text: parsed.text };
      } catch (error) {
        return null;
      }
    }

    function writeEditDraft(value) {
      try {
        if (value === null) window.localStorage.removeItem(EDIT_DRAFT_KEY);
        else window.localStorage.setItem(EDIT_DRAFT_KEY, JSON.stringify({ version: 1, id: value.id, text: value.text }));
        return true;
      } catch (error) {
        return false;
      }
    }

    function localeFormatter(options) {
      const locale = typeof document !== 'undefined' && document.documentElement.lang
        ? document.documentElement.lang
        : undefined;
      try {
        return new Intl.DateTimeFormat(locale, options);
      } catch (error) {
        return new Intl.DateTimeFormat(undefined, options);
      }
    }

    function formatNoteTime(timestamp, t) {
      const date = new Date(timestamp);
      if (Number.isNaN(date.getTime())) return '';
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const noteDayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
      const dayDifference = Math.round((todayStart - noteDayStart) / 86400000);
      const time = localeFormatter({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
      if (dayDifference === 0) return `${t('time.today')} ${time}`;
      if (dayDifference === 1) return `${t('time.yesterday')} ${time}`;
      const options = date.getFullYear() === now.getFullYear()
        ? { month: 'short', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' };
      return `${localeFormatter(options).format(date)} ${time}`;
    }

    function previewText(text) {
      const compact = text.replace(/\s+/g, ' ').trim();
      return compact.length > 34 ? `${compact.slice(0, 34)}…` : compact;
    }

    function iconProps(size) {
      return {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      };
    }

    function SidebarGlyph({ size = 18 }) {
      return h('svg', iconProps(size),
        h('path', { d: 'M6.5 4.75h11a1.75 1.75 0 0 1 1.75 1.75v7.9L13.2 20.5H6.5a1.75 1.75 0 0 1-1.75-1.75V6.5A1.75 1.75 0 0 1 6.5 4.75Z' }),
        h('path', { d: 'M19.25 14.4h-3.8a1.25 1.25 0 0 0-1.25 1.25v4.85' }),
        h('path', { d: 'M8.25 9.25h6.5M8.25 12.75h4.3' }),
      );
    }

    function IconNote({ size = 24 }) {
      return h('svg', iconProps(size),
        h('path', { d: 'M6.5 4.75h11a1.75 1.75 0 0 1 1.75 1.75v7.9L13.2 20.5H6.5a1.75 1.75 0 0 1-1.75-1.75V6.5A1.75 1.75 0 0 1 6.5 4.75Z' }),
        h('path', { d: 'M19.25 14.4h-3.8a1.25 1.25 0 0 0-1.25 1.25v4.85' }),
        h('path', { d: 'M8.25 9.25h6.5M8.25 12.75h4.3' }),
      );
    }

    function IconLock({ size = 12 }) {
      return h('svg', iconProps(size),
        h('rect', { x: 5, y: 10.5, width: 14, height: 10, rx: 2.2 }),
        h('path', { d: 'M8.25 10.5V8a3.75 3.75 0 0 1 7.5 0v2.5' }),
        h('path', { d: 'M12 14.5v2.25' }),
      );
    }

    function IconPen({ size = 15 }) {
      return h('svg', iconProps(size),
        h('path', { d: 'm4.5 19.5 4-1 10.3-10.3a1.8 1.8 0 0 0 0-2.55l-.45-.45a1.8 1.8 0 0 0-2.55 0L5.5 15.5l-1 4Z' }),
        h('path', { d: 'm14 6.9 3.1 3.1' }),
      );
    }

    function IconPlus({ size = 16 }) {
      return h('svg', iconProps(size),
        h('path', { d: 'M12 5.25v13.5M5.25 12h13.5' }),
      );
    }

    function IconCopy({ size = 15 }) {
      return h('svg', iconProps(size),
        h('rect', { x: 8.5, y: 8.5, width: 11, height: 11, rx: 2 }),
        h('path', { d: 'M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2' }),
      );
    }

    function IconTrash({ size = 15 }) {
      return h('svg', iconProps(size),
        h('path', { d: 'M4.5 7h15M9.5 7V4.8c0-.45.35-.8.8-.8h3.4c.45 0 .8.35.8.8V7' }),
        h('path', { d: 'm6.5 7 .75 12.2c.08 1 .9 1.8 1.9 1.8h5.7c1 0 1.82-.8 1.9-1.8L17.5 7' }),
        h('path', { d: 'M10 11v5.5M14 11v5.5' }),
      );
    }

    function IconCheckCircle({ size = 16 }) {
      return h('svg', iconProps(size),
        h('circle', { cx: 12, cy: 12, r: 8.75 }),
        h('path', { d: 'm8.25 12.25 2.6 2.6 4.9-5.15' }),
      );
    }

    function IconAlert({ size = 16 }) {
      return h('svg', iconProps(size),
        h('circle', { cx: 12, cy: 12, r: 8.75 }),
        h('path', { d: 'M12 7.75v4.8' }),
        h('path', { d: 'M12 16.3h.01' }),
      );
    }

    function EmptyArt() {
      return h('svg', {
        className: 'dsh-notes-empty-art',
        viewBox: '0 0 240 148',
        role: 'img',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('g', { transform: 'rotate(-8 77 78)', className: 'dsh-notes-art-note dsh-notes-tone-0' },
          h('rect', { x: 34, y: 30, width: 86, height: 94, rx: 12 }),
          h('path', { d: 'M52 59h50M52 74h38M52 89h28', className: 'dsh-notes-art-line' }),
        ),
        h('g', { transform: 'rotate(5 155 68)', className: 'dsh-notes-art-note dsh-notes-tone-1' },
          h('rect', { x: 112, y: 19, width: 86, height: 94, rx: 12 }),
          h('path', { d: 'M130 48h48M130 63h40M130 78h24', className: 'dsh-notes-art-line' }),
        ),
        h('g', { transform: 'rotate(11 119 112)', className: 'dsh-notes-art-note dsh-notes-tone-2' },
          h('rect', { x: 80, y: 68, width: 78, height: 68, rx: 11 }),
          h('path', { d: 'M96 89h46M96 103h32', className: 'dsh-notes-art-line' }),
        ),
        h('g', { className: 'dsh-notes-art-spark' },
          h('path', { d: 'M211 29l4.8 11.2L227 45l-11.2 4.8L211 61l-4.8-11.2L195 45l11.2-4.8z' }),
          h('path', { d: 'M28 117l2.6 6.4 6.4 2.6-6.4 2.6L28 135l-2.6-6.4-6.4-2.6 6.4-2.6z' }),
        ),
      );
    }

    function NotesWall(props) {
      const t = typeof props.t === 'function' ? props.t : fallbackTranslate;
      const rootRef = React.useRef(null);
      const draftRef = React.useRef(null);
      const editInputRef = React.useRef(null);
      const undoRef = React.useRef(null);
      const draftComposingRef = React.useRef(false);
      const editComposingRef = React.useRef(false);
      const focusAfterEditRef = React.useRef(null);
      const noticeSequenceRef = React.useRef(0);

      const [initial] = React.useState(readNotes);
      const [notes, setNotes] = React.useState(initial.notes);
      const [draft, setDraft] = React.useState(readDraft);
      const [readIssue, setReadIssue] = React.useState(initial.issue);
      const [noteWriteFailed, setNoteWriteFailed] = React.useState(false);
      const [draftWriteFailed, setDraftWriteFailed] = React.useState(false);
      const [editing, setEditing] = React.useState(() => {
        const saved = readEditDraft();
        if (!saved) return null;
        const original = initial.notes.find(note => note.id === saved.id);
        if (!original || original.text === saved.text) return null;
        return saved;
      });
      const [notice, setNotice] = React.useState(null);
      const [noticeHovered, setNoticeHovered] = React.useState(false);
      const [noticeFocused, setNoticeFocused] = React.useState(false);
      const editingId = editing ? editing.id : null;
      const storageIssue = noteWriteFailed || draftWriteFailed ? 'storage.writeFailed' : readIssue;

      function applyNotes(next) {
        const saved = writeNotes(next);
        if (saved) {
          setNotes(next);
          setNoteWriteFailed(false);
          setReadIssue(null);
        } else {
          setNoteWriteFailed(true);
        }
        return saved;
      }

      function showNotice(next) {
        noticeSequenceRef.current += 1;
        setNoticeHovered(false);
        setNoticeFocused(false);
        setNotice(next);
      }

      function dismissNotice() {
        noticeSequenceRef.current += 1;
        setNoticeHovered(false);
        setNoticeFocused(false);
        setNotice(null);
      }

      function updateEditDraft(next) {
        setEditing(next);
        setDraftWriteFailed(!writeEditDraft(next));
      }

      function clearEditDraft() {
        const cleared = writeEditDraft(null);
        setDraftWriteFailed(!cleared);
        return cleared;
      }

      function addNote() {
        const text = draft.trim();
        if (text.length === 0) return;
        const now = Date.now();
        const id = makeId();
        const note = {
          id,
          text,
          createdAt: now,
          updatedAt: now,
          tone: toneFor(id),
        };
        if (!applyNotes([note, ...notes])) {
          showNotice({ kind: 'error', messageKey: 'toast.addFailed' });
          if (draftRef.current) draftRef.current.focus();
          return;
        }
        setDraft('');
        if (draftRef.current) draftRef.current.focus();
      }

      function startEdit(note) {
        if (editing && editing.id !== note.id) return;
        setEditing({ id: note.id, text: note.text });
      }

      function finishEdit() {
        if (!editing) return;
        const text = editing.text.trim();
        if (text.length === 0) return;
        const focusId = editing.id;
        const original = notes.find(note => note.id === editing.id);
        if (!original) {
          clearEditDraft();
          setEditing(null);
          return;
        }
        if (original.text === text) {
          clearEditDraft();
          focusAfterEditRef.current = focusId;
          setEditing(null);
          return;
        }
        const next = notes.map(note => (
          note.id === original.id ? { ...note, text, updatedAt: Date.now() } : note
        ));
        if (!applyNotes(next)) {
          showNotice({ kind: 'error', messageKey: 'toast.writeFailed' });
          return;
        }
        clearEditDraft();
        focusAfterEditRef.current = focusId;
        setEditing(null);
        showNotice({ kind: 'success', messageKey: 'toast.updated' });
      }

      function cancelEdit() {
        if (!editing) return;
        clearEditDraft();
        focusAfterEditRef.current = editing.id;
        setEditing(null);
      }

      function deleteNote(note) {
        if (!notes.some(current => current.id === note.id)) return;
        if (!applyNotes(notes.filter(current => current.id !== note.id))) {
          showNotice({ kind: 'error', messageKey: 'toast.writeFailed' });
          return;
        }
        if (editingId === note.id) {
          clearEditDraft();
          setEditing(null);
        }
        showNotice({ kind: 'deleted', messageKey: 'toast.deleted', note });
      }

      function undoDelete() {
        if (!notice || notice.kind !== 'deleted') return;
        const removed = notice.note;
        const next = notes.some(note => note.id === removed.id)
          ? notes
          : [...notes, removed].sort((left, right) => right.createdAt - left.createdAt);
        if (!applyNotes(next)) {
          showNotice({ kind: 'error', messageKey: 'toast.writeFailed' });
          if (draftRef.current) draftRef.current.focus();
          return;
        }
        dismissNotice();
        if (draftRef.current) draftRef.current.focus();
      }

      async function copyNote(note) {
        const sequence = noticeSequenceRef.current;
        try {
          if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            throw new Error('clipboard unavailable');
          }
          await navigator.clipboard.writeText(note.text);
          if (noticeSequenceRef.current !== sequence) return;
          showNotice({ kind: 'success', messageKey: 'toast.copied' });
        } catch (error) {
          if (noticeSequenceRef.current !== sequence) return;
          showNotice({ kind: 'error', messageKey: 'toast.copyFailed' });
        }
      }

      function handleDraftKeyDown(event) {
        if (event.key !== 'Enter') return;
        if (event.shiftKey || event.altKey) return;
        if ((event.nativeEvent && event.nativeEvent.isComposing) || draftComposingRef.current || event.keyCode === 229) return;
        event.preventDefault();
        addNote();
      }

      function handleEditKeyDown(event) {
        if ((event.nativeEvent && event.nativeEvent.isComposing) || editComposingRef.current || event.keyCode === 229) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          cancelEdit();
          return;
        }
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          finishEdit();
        }
      }

      React.useEffect(() => {
        const element = draftRef.current;
        if (!element) return undefined;
        const fit = () => {
          element.style.height = 'auto';
          const fullHeight = Number.isFinite(element.scrollHeight) ? element.scrollHeight : 94;
          const nextHeight = Math.min(Math.max(fullHeight, 94), 244);
          element.style.height = `${nextHeight}px`;
          element.style.overflowY = fullHeight > 244 ? 'auto' : 'hidden';
        };
        fit();
        let lastWidth = element.clientWidth;
        const handleWidthChange = () => {
          const width = element.clientWidth;
          if (width === lastWidth) return;
          lastWidth = width;
          fit();
        };
        let observer = null;
        if (typeof window.ResizeObserver === 'function') {
          observer = new window.ResizeObserver(handleWidthChange);
          observer.observe(element);
        } else if (typeof window.addEventListener === 'function') {
          window.addEventListener('resize', handleWidthChange);
        }
        return () => {
          if (observer) observer.disconnect();
          else if (typeof window.removeEventListener === 'function') {
            window.removeEventListener('resize', handleWidthChange);
          }
        };
      }, [draft]);

      React.useEffect(() => {
        const element = draftRef.current;
        if (!element || typeof element.value !== 'string' || element.value.length === 0) return;
        const end = element.value.length;
        element.setSelectionRange(end, end);
      }, []);

      React.useEffect(() => {
        try {
          if (draft.length > 0) window.localStorage.setItem(DRAFT_KEY, draft);
          else window.localStorage.removeItem(DRAFT_KEY);
          setDraftWriteFailed(false);
        } catch (error) {
          setDraftWriteFailed(true);
        }
      }, [draft]);

      React.useEffect(() => {
        if (!editingId || !editInputRef.current) return;
        const element = editInputRef.current;
        element.focus();
        const end = element.value.length;
        element.setSelectionRange(end, end);
      }, [editingId]);

      React.useEffect(() => {
        if (editing !== null || focusAfterEditRef.current === null) return;
        const targetId = focusAfterEditRef.current;
        focusAfterEditRef.current = null;
        const root = rootRef.current;
        if (!root) return;
        const button = root.querySelector(`button[data-edit-id="${targetId}"]`);
        if (button) button.focus();
      }, [editing, notes]);

      React.useEffect(() => {
        if (editingId && !notes.some(note => note.id === editingId)) {
          focusAfterEditRef.current = null;
          const cleared = writeEditDraft(null);
          setDraftWriteFailed(!cleared);
          setEditing(null);
        }
      }, [notes, editingId]);

      React.useEffect(() => {
        if (notice && notice.kind === 'deleted' && undoRef.current) {
          undoRef.current.focus();
          setNoticeFocused(true);
        }
      }, [notice]);

      React.useEffect(() => {
        if (!notice) return undefined;
        if (notice.kind === 'deleted' && (noticeHovered || noticeFocused)) return undefined;
        const duration = notice.kind === 'deleted' ? 8000 : notice.kind === 'error' ? 4000 : 2600;
        const timer = window.setTimeout(() => {
          noticeSequenceRef.current += 1;
          setNoticeHovered(false);
          setNoticeFocused(false);
          setNotice(current => (current === notice ? null : current));
        }, duration);
        return () => window.clearTimeout(timer);
      }, [notice, noticeHovered, noticeFocused]);

      React.useEffect(() => {
        function handleStorage(event) {
          if (event.key !== STORAGE_KEY) return;
          const incoming = parseStored(event.newValue);
          let issue = incoming.issue;
          if (issue === 'storage.readFailed' && event.newValue) {
            issue = backupCorruptNotes(event.newValue) ? 'storage.readFailedBackedUp' : 'storage.readFailed';
          }
          setNotes(incoming.notes);
          setReadIssue(issue);
          if (issue === null) {
            setNoteWriteFailed(false);
            setDraftWriteFailed(false);
          }
        }
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
      }, []);

      function focusComposer() {
        if (draftRef.current) draftRef.current.focus();
      }

      const countLabel = notes.length === 1
        ? t('count.one', { count: 1 })
        : t('count.other', { count: notes.length });

      const composer = h('form', {
        className: 'dsh-notes-composer',
        onSubmit: event => {
          event.preventDefault();
          addNote();
        },
      },
        h('label', { className: 'dsh-notes-compose-label', htmlFor: 'dsh-notes-draft' },
          h(IconPen, { size: 15 }),
          t('composer.label'),
        ),
        h('textarea', {
          id: 'dsh-notes-draft',
          ref: draftRef,
          className: 'dsh-notes-textarea',
          value: draft,
          placeholder: t('composer.placeholder'),
          rows: 2,
          autoFocus: editingId === null,
          autoComplete: 'off',
          'aria-describedby': 'dsh-notes-composer-hint',
          onChange: event => setDraft(event.target.value),
          onKeyDown: handleDraftKeyDown,
          onCompositionStart: () => { draftComposingRef.current = true; },
          onCompositionEnd: () => { draftComposingRef.current = false; },
        }),
        h('div', { className: 'dsh-notes-composer-foot' },
          h('div', { id: 'dsh-notes-composer-hint', className: 'dsh-notes-hint' },
            h('kbd', { className: 'dsh-notes-kbd' }, 'Enter'),
            h('span', null, t('composer.sendHint')),
            h('span', { className: 'dsh-notes-hint-dot', 'aria-hidden': 'true' }, '·'),
            h('kbd', { className: 'dsh-notes-kbd' }, 'Shift + Enter'),
            h('span', null, t('composer.newlineHint')),
          ),
          h('button', {
            type: 'submit',
            className: 'dsh-notes-primary dsh-notes-composer-submit',
            disabled: draft.trim().length === 0,
          },
            h(IconPlus, { size: 16 }),
            t('composer.submit'),
          ),
        ),
      );

      const emptyState = h('div', { className: 'dsh-notes-empty' },
        h(EmptyArt),
        h('h2', { className: 'dsh-notes-empty-title' }, t('empty.title')),
        h('p', { className: 'dsh-notes-empty-body' }, t('empty.body')),
        h('button', {
          type: 'button',
          className: 'dsh-notes-primary',
          onClick: focusComposer,
        },
          h(IconPen, { size: 15 }),
          t('empty.action'),
        ),
      );

      const wall = notes.length === 0 ? emptyState : h(React.Fragment, null,
        h('div', { className: 'dsh-notes-wall-head' },
          h('h2', { className: 'dsh-notes-wall-title' }, t('wall.heading')),
          h('span', { className: 'dsh-notes-wall-tip' }, t('wall.editTip')),
        ),
        h('div', { className: 'dsh-notes-grid' },
          notes.map(note => {
            const isEditing = editingId === note.id;
            const toneClass = `dsh-notes-tone-${note.tone}`;
            const preview = previewText(note.text);
            const actions = h('div', { className: 'dsh-notes-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-notes-iconbtn',
                'data-edit-id': note.id,
                title: t('note.edit'),
                'aria-label': `${t('note.edit')}: ${preview}`,
                disabled: editingId !== null && editingId !== note.id,
                onClick: () => startEdit(note),
              }, h(IconPen, { size: 15 })),
              h('button', {
                type: 'button',
                className: 'dsh-notes-iconbtn',
                title: t('note.copy'),
                'aria-label': `${t('note.copy')}: ${preview}`,
                onClick: () => { void copyNote(note); },
              }, h(IconCopy, { size: 15 })),
              h('button', {
                type: 'button',
                className: 'dsh-notes-iconbtn',
                'data-danger': 'true',
                title: t('note.delete'),
                'aria-label': `${t('note.delete')}: ${preview}`,
                onClick: () => deleteNote(note),
              }, h(IconTrash, { size: 15 })),
            );

            if (isEditing) {
              return h('article', {
                key: note.id,
                className: `dsh-notes-card ${toneClass}`,
                'data-editing': 'true',
              },
                h('textarea', {
                  ref: editInputRef,
                  className: 'dsh-notes-editinput',
                  value: editing.text,
                  'aria-label': t('note.edit'),
                  autoComplete: 'off',
                  onChange: event => updateEditDraft({ id: note.id, text: event.target.value }),
                  onKeyDown: handleEditKeyDown,
                  onCompositionStart: () => { editComposingRef.current = true; },
                  onCompositionEnd: () => { editComposingRef.current = false; },
                }),
                h('div', { className: 'dsh-notes-editfoot' },
                  h('span', { className: 'dsh-notes-edit-hint' }, t('note.editHint')),
                  h('div', { className: 'dsh-notes-edit-actions' },
                    h('button', {
                      type: 'button',
                      className: 'dsh-notes-secondary',
                      onClick: cancelEdit,
                    }, t('note.cancel')),
                    h('button', {
                      type: 'button',
                      className: 'dsh-notes-primary dsh-notes-btn-small',
                      disabled: editing.text.trim().length === 0,
                      onClick: finishEdit,
                    }, t('note.save')),
                  ),
                ),
              );
            }

            return h('article', {
              key: note.id,
              className: `dsh-notes-card ${toneClass}`,
            },
              h('p', {
                className: 'dsh-notes-copy',
                onDoubleClick: () => startEdit(note),
              }, note.text),
              h('div', { className: 'dsh-notes-card-foot' },
                h('time', {
                  className: 'dsh-notes-time',
                  dateTime: new Date(note.createdAt).toISOString(),
                  title: new Date(note.createdAt).toLocaleString(),
                }, formatNoteTime(note.createdAt, t)),
                actions,
              ),
            );
          }),
        ),
      );

      const toast = notice ? h('div', {
        className: 'dsh-notes-toast',
        'data-kind': notice.kind === 'error' ? 'error' : 'success',
        role: notice.kind === 'error' ? 'alert' : 'status',
        'aria-live': notice.kind === 'error' ? 'assertive' : 'polite',
        onMouseEnter: () => setNoticeHovered(true),
        onMouseLeave: () => setNoticeHovered(false),
        onFocus: () => setNoticeFocused(true),
        onBlur: event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setNoticeFocused(false);
        },
      },
        h('span', { className: 'dsh-notes-toast-icon', 'aria-hidden': 'true' },
          notice.kind === 'error' ? h(IconAlert, { size: 17 }) : h(IconCheckCircle, { size: 17 }),
        ),
        h('span', { className: 'dsh-notes-toast-msg' }, t(notice.messageKey)),
        notice.kind === 'deleted' ? h('button', {
          type: 'button',
          ref: undoRef,
          className: 'dsh-notes-toast-action',
          onClick: undoDelete,
        }, t('toast.undo')) : null,
      ) : null;

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('section', {
          ref: rootRef,
          className: 'dsh-notes-page',
          'aria-labelledby': 'dsh-notes-title',
        },
          h('div', { className: 'dsh-notes-shell' },
            h('header', { className: 'dsh-notes-header' },
              h('div', { className: 'dsh-notes-title-wrap' },
                h('span', { className: 'dsh-notes-title-mark', 'aria-hidden': 'true' }, h(IconNote, { size: 24 })),
                h('div', { className: 'dsh-notes-title-copy' },
                  h('h1', { id: 'dsh-notes-title', className: 'dsh-notes-title' }, t('wall.title')),
                  h('p', { className: 'dsh-notes-subtitle' }, t('wall.subtitle')),
                ),
              ),
              h('div', { className: 'dsh-notes-meta' },
                h('span', { className: 'dsh-notes-chip dsh-notes-chip--count', 'aria-live': 'polite' }, countLabel),
                h('span', { className: 'dsh-notes-chip' },
                  h(IconLock, { size: 12 }),
                  t('privacy.local'),
                ),
              ),
            ),
            storageIssue ? h('div', { className: 'dsh-notes-alert', role: 'alert' },
              h(IconAlert, { size: 18 }),
              h('span', null, t(storageIssue)),
            ) : null,
            composer,
            wall,
          ),
          toast,
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh: ZH, en: EN }),
          'dsh-sticky-notes: dictionaries',
        );
        const t = ctx.locale.bind(NS);

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 5,
          label: () => t('panel'),
          locale: NS,
        }, SidebarGlyph));

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, NotesWall));
      },
    };
  },
});
