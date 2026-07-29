/**
 * Math Input Widget Registry
 *
 * 入力方式ごとの差分を、キーボード本体から分離するための小さな基盤。
 * Widget は値の編集規則と表示規則だけを担当し、DOM描画は共通キーボードが担当する。
 */
const widgets = new Map();

export function registerInputWidget(widget) {
  if (!widget?.id) throw new Error('Input widget id is required');
  widgets.set(widget.id, widget);
  return widget;
}

export function getInputWidget(id) {
  return widgets.get(id) || widgets.get('keyboard');
}

export function listInputWidgets() {
  return [...widgets.values()].map(({ id, label, profiles = [] }) => ({ id, label, profiles }));
}
