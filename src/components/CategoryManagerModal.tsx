import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Sparkles,
  Check,
} from 'lucide-react';
import { CalendarCategoryItem, CoupleMetadata, FilterCategoryId } from '../types/calendar';
import {
  buildOrderedFilterTabs,
  DEFAULT_CATEGORIES,
  EVENT_PATTERN_CATEGORIES,
  PASTEL_COLOR_PALETTE,
  SUPERMARKET_TEMPLATES,
} from '../utils/presets';

interface CategoryManagerModalProps {
  categories: CalendarCategoryItem[];
  metadata: CoupleMetadata;
  filterTabOrder?: FilterCategoryId[];
  includeSupermarketsInAll?: boolean;
  onClose: () => void;
  onUpdateCategories: (nextCategories: CalendarCategoryItem[]) => void;
  onUpdateFilterPrefs?: (nextOrder: FilterCategoryId[], includeSuperInAll: boolean) => void;
}

const QUICK_CATEGORY_TEMPLATES = [
  { label: 'バイト・副業', shortLabel: 'バイト', icon: '🏪', paletteIdx: 5 },
  { label: '記念日・特別日', shortLabel: '記念日', icon: '🎉', paletteIdx: 5 },
  { label: '家事・暮らし', shortLabel: '家事', icon: '🏠', paletteIdx: 6 },
  { label: '子ども・学校', shortLabel: '子ども', icon: '👶', paletteIdx: 2 },
  { label: '通院・健康', shortLabel: '通院', icon: '🏥', paletteIdx: 0 },
  { label: 'お出かけ・旅行', shortLabel: '旅行', icon: '✈️', paletteIdx: 3 },
  { label: '美容・サロン', shortLabel: '美容', icon: '💇‍♀️', paletteIdx: 1 },
  { label: '実家・家族', shortLabel: '実家', icon: '👵', paletteIdx: 7 },
  { label: 'お金・手続き', shortLabel: 'お金', icon: '💰', paletteIdx: 5 },
  { label: 'ペット', shortLabel: 'ペット', icon: '🐶', paletteIdx: 6 },
];

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  categories,
  metadata,
  filterTabOrder,
  includeSupermarketsInAll = false,
  onClose,
  onUpdateCategories,
  onUpdateFilterPrefs,
}) => {
  const sorted = [...categories].sort((a, b) => a.order - b.order);
  const orderedTabs = buildOrderedFilterTabs(sorted, filterTabOrder);

  const [newLabel, setNewLabel] = useState('');
  const [newIcon, setNewIcon] = useState('🎉');
  const [newPaletteIdx, setNewPaletteIdx] = useState(5);
  const [iconTabId, setIconTabId] = useState(EVENT_PATTERN_CATEGORIES[0].id);

  // スーパー特売カレンダー追加フォーム
  const [newSuperName, setNewSuperName] = useState('');
  const [newSuperAliases, setNewSuperAliases] = useState('');

  const handleAddSupermarket = (e: React.FormEvent) => {
    e.preventDefault();
    const storeName = newSuperName.trim();
    if (!storeName) return;
    if (sorted.some((c) => c.isSupermarket && (c.supermarketName === storeName || c.shortLabel === storeName))) {
      return;
    }
    const aliases = newSuperAliases
      .split(/[,、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const created: CalendarCategoryItem = {
      id: `cat_super_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      label: `${storeName}特売`,
      shortLabel: storeName.slice(0, 6),
      icon: '🛒',
      accentColor: '#F97316',
      bgColor: '#FFF7ED',
      textColor: '#9A3412',
      borderColor: '#FDBA74',
      order: sorted.length + 1,
      isSupermarket: true,
      supermarketName: storeName,
      supermarketAliases: aliases,
    };
    const nextCats = [...sorted, created];
    onUpdateCategories(nextCats);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs([...orderedTabs, created.id], includeSupermarketsInAll);
    }
    setNewSuperName('');
    setNewSuperAliases('');
  };

  const handleAddSuperTemplate = (tpl: (typeof SUPERMARKET_TEMPLATES)[number]) => {
    if (sorted.some((c) => c.id === tpl.id || c.supermarketName === tpl.storeName)) {
      return;
    }
    const created: CalendarCategoryItem = {
      id: tpl.id,
      label: `${tpl.storeName}特売`,
      shortLabel: tpl.storeName,
      icon: tpl.icon,
      accentColor: tpl.accentColor,
      bgColor: tpl.bgColor,
      textColor: tpl.textColor,
      borderColor: tpl.borderColor,
      order: sorted.length + 1,
      isSupermarket: true,
      supermarketName: tpl.storeName,
      supermarketAliases: tpl.aliases,
    };
    onUpdateCategories([...sorted, created]);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs([...orderedTabs, created.id], includeSupermarketsInAll);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLabel.trim();
    if (!clean) return;
    const pal = PASTEL_COLOR_PALETTE[newPaletteIdx] || PASTEL_COLOR_PALETTE[0];
    const created: CalendarCategoryItem = {
      id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label: clean,
      shortLabel: clean.slice(0, 5),
      icon: newIcon,
      accentColor: pal.hex,
      bgColor: pal.bg,
      textColor: pal.text,
      borderColor: pal.border,
      order: sorted.length + 1,
    };
    onUpdateCategories([...sorted, created]);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs([...orderedTabs, created.id], includeSupermarketsInAll);
    }
    setNewLabel('');
  };

  const handleAddTemplate = (tpl: (typeof QUICK_CATEGORY_TEMPLATES)[number]) => {
    if (sorted.some((c) => c.label.trim() === tpl.label.trim())) {
      return;
    }
    const pal = PASTEL_COLOR_PALETTE[tpl.paletteIdx] || PASTEL_COLOR_PALETTE[0];
    const created: CalendarCategoryItem = {
      id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label: tpl.label,
      shortLabel: tpl.shortLabel,
      icon: tpl.icon,
      accentColor: pal.hex,
      bgColor: pal.bg,
      textColor: pal.text,
      borderColor: pal.border,
      order: sorted.length + 1,
    };
    onUpdateCategories([...sorted, created]);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs([...orderedTabs, created.id], includeSupermarketsInAll);
    }
  };

  const handleDelete = (id: string) => {
    if (sorted.length <= 1) return;
    if (id === 'shared' || id === 'partnerA' || id === 'partnerB') {
      return;
    }
    const next = sorted
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx + 1 }));
    onUpdateCategories(next);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs(orderedTabs.filter((t) => t !== id), includeSupermarketsInAll);
    }
  };

  // 全フィルタタブ（「すべて」「ふたり予定」「スーパー特売」「じぶん限定」等すべて）の並び替え
  const handleMoveFilterTab = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderedTabs.length) return;
    const nextOrder = [...orderedTabs];
    const tmp = nextOrder[idx];
    nextOrder[idx] = nextOrder[target];
    nextOrder[target] = tmp;

    // カテゴリ側の order も新しい並びに合わせる
    const catRank = new Map<string, number>();
    let rank = 1;
    for (const id of nextOrder) {
      if (id !== 'all' && id !== 'private') {
        catRank.set(id, rank++);
      }
    }
    const reorderedCats = sorted
      .map((c) => ({ ...c, order: catRank.get(c.id) || c.order }))
      .sort((a, b) => a.order - b.order);

    onUpdateCategories(reorderedCats);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs(nextOrder, includeSupermarketsInAll);
    }
  };

  const handleResetDefaults = () => {
    const pA = metadata.partners.partnerA;
    const pB = metadata.partners.partnerB;
    const defaults: CalendarCategoryItem[] = [
      { ...DEFAULT_CATEGORIES[0] },
      {
        ...DEFAULT_CATEGORIES[1],
        icon: pA.avatar,
        label: `${pA.name}予定`,
        shortLabel: `${pA.name}予定`,
      },
      {
        ...DEFAULT_CATEGORIES[2],
        icon: pB.avatar,
        label: `${pB.name}予定`,
        shortLabel: `${pB.name}予定`,
      },
      { ...DEFAULT_CATEGORIES[3] },
    ];
    onUpdateCategories(defaults);
    if (onUpdateFilterPrefs) {
      onUpdateFilterPrefs(['all', 'shared', 'partnerA', 'partnerB', 'cat_super_halows', 'private'], false);
    }
  };

  const pA = metadata.partners.partnerA;
  const pB = metadata.partners.partnerB;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[92vh] bg-[#FFFBF7] rounded-t-3xl sm:rounded-3xl shadow-2xl border-2 border-[#FFE5EC] flex flex-col overflow-hidden animate-pop"
      >
        <div className="bg-white px-4 py-3.5 border-b border-[#FFE5EC] flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-stone-800">
              🗂️ カレンダー項目・スーパー特売・順番整理
            </h2>
            <p className="text-[11px] text-stone-400">
              スーパー特売カレンダー追加や、タブ表示順（すべて含む）を自由に変更できます
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* 0. スーパー特売カレンダー設定（自動振り分け＆名称自動除去） */}
          <form
            onSubmit={handleAddSupermarket}
            className="bg-white rounded-2xl p-3.5 border-2 border-[#FDBA74] space-y-2.5 shadow-2xs"
          >
            <div className="font-extrabold text-[#9A3412] flex items-center justify-between gap-1">
              <span>🛒 スーパー特売カレンダー（自動振り分け）</span>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">
              Googleカレンダーやアプリで「<strong>ハローズ 卵100円</strong>」のように登録すると、自動で店舗名を除いて「<strong>卵100円</strong>」として該当スーパーカレンダーへ登録します。
            </p>

            {/* 「すべて」タブ表示切替トグル */}
            {onUpdateFilterPrefs && (
              <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] cursor-pointer">
                <span className="font-extrabold text-[#9A3412] text-[11px]">
                  「🌈 すべて」タブにも特売予定を表示する
                </span>
                <input
                  type="checkbox"
                  checked={includeSupermarketsInAll}
                  onChange={(e) => onUpdateFilterPrefs(orderedTabs, e.target.checked)}
                  className="w-4 h-4 accent-[#F97316]"
                />
              </label>
            )}

            <div className="flex gap-1.5">
              <input
                type="text"
                value={newSuperName}
                onChange={(e) => setNewSuperName(e.target.value)}
                placeholder="スーパー名（例: トライアル / イオン）"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 bg-[#FFFBF7] font-extrabold text-sm"
              />
              <button
                type="submit"
                disabled={!newSuperName.trim()}
                className="px-3.5 py-2 rounded-xl bg-[#F97316] disabled:opacity-40 text-white font-extrabold shrink-0"
              >
                追加
              </button>
            </div>
            <input
              type="text"
              value={newSuperAliases}
              onChange={(e) => setNewSuperAliases(e.target.value)}
              placeholder="別名・表記ゆれ（任意・カンマ区切り 例: とらいある, TRIAL）"
              className="w-full px-3 py-1.5 rounded-xl border border-stone-200 bg-[#FFFBF7] text-[11px] font-bold"
            />

            <div className="flex flex-wrap gap-1 pt-1">
              {SUPERMARKET_TEMPLATES.map((tpl) => {
                const exists = sorted.some((c) => c.id === tpl.id || c.supermarketName === tpl.storeName);
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    disabled={exists}
                    onClick={() => handleAddSuperTemplate(tpl)}
                    className={`px-2.5 py-1 rounded-xl border text-[11px] font-extrabold ${
                      exists
                        ? 'bg-orange-50 border-orange-200 text-orange-400 cursor-default'
                        : 'bg-stone-50 hover:bg-[#FFF7ED] border-stone-200 text-stone-700'
                    }`}
                  >
                    {exists ? `✓ ${tpl.storeName}` : `＋ ${tpl.icon} ${tpl.storeName}`}
                  </button>
                );
              })}
            </div>
          </form>

          {/* 1. 全フィルタタブ表示順の並び替え（「すべて」「ふたり予定」「特売」「じぶん限定」全部） */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="font-extrabold text-stone-700">
                タブの表示順（すべて含む・{orderedTabs.length}件）
              </span>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="text-[11px] font-bold text-stone-500 hover:text-[#9E2A47] flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>初期状態に戻す</span>
              </button>
            </div>

            {orderedTabs.map((tabId, idx) => {
              const isAll = tabId === 'all';
              const isPrivate = tabId === 'private';
              const cat = !isAll && !isPrivate ? sorted.find((c) => c.id === tabId) : null;
              if (!isAll && !isPrivate && !cat) return null;

              const label = isAll
                ? 'すべて'
                : isPrivate
                ? 'じぶん限定'
                : cat!.id === 'partnerA'
                ? `${pA.name}予定`
                : cat!.id === 'partnerB'
                ? `${pB.name}予定`
                : cat!.label;
              const icon = isAll
                ? '🌈'
                : isPrivate
                ? '🔒'
                : cat!.id === 'partnerA'
                ? pA.avatar
                : cat!.id === 'partnerB'
                ? pB.avatar
                : cat!.icon;
              const canDelete = Boolean(
                cat && cat.id !== 'shared' && cat.id !== 'partnerA' && cat.id !== 'partnerB'
              );

              return (
                <div
                  key={tabId}
                  className="bg-white rounded-2xl p-2.5 border border-stone-200/90 flex items-center justify-between gap-2 shadow-2xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      style={
                        cat
                          ? {
                              backgroundColor: cat.bgColor,
                              color: cat.textColor,
                              borderColor: cat.accentColor,
                            }
                          : {
                              backgroundColor: '#F5F5F4',
                              color: '#292524',
                              borderColor: '#57534E',
                            }
                      }
                      className="px-3 py-1 rounded-xl border-l-4 font-extrabold text-xs flex items-center gap-1 truncate"
                    >
                      <span>{icon}</span>
                      <span className="truncate">{label}</span>
                      {cat?.isSupermarket && (
                        <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white/80 text-[9px] font-black">
                          特売自動
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveFilterTab(idx, -1)}
                      className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-30 text-stone-600"
                      title="上へ移動"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedTabs.length - 1}
                      onClick={() => handleMoveFilterTab(idx, 1)}
                      className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-30 text-stone-600"
                      title="下へ移動"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(tabId)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500"
                        title="この項目を削除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. 新規通常項目追加フォーム */}
          <form
            onSubmit={handleAddCategory}
            className="bg-white rounded-2xl p-3.5 border-2 border-[#FFE5EC] space-y-3 shadow-2xs"
          >
            <div className="font-extrabold text-[#9E2A47] flex items-center gap-1">
              <Plus className="w-4 h-4 text-[#FF8FAB]" />
              <span>その他の予定項目（カテゴリ）を追加</span>
            </div>

            <div className="flex gap-2">
              <div className="w-11 h-10 rounded-xl bg-[#FFFBF7] border border-stone-200 flex items-center justify-center text-lg shrink-0">
                {newIcon}
              </div>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="項目名（例: バイト / 記念日 / 子ども）"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 bg-[#FFFBF7] font-extrabold text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex gap-1 overflow-x-auto pb-0.5">
                {EVENT_PATTERN_CATEGORIES.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => setIconTabId(grp.id)}
                    className={`px-2 py-1 rounded-xl text-[10px] font-extrabold whitespace-nowrap ${
                      iconTabId === grp.id
                        ? 'bg-[#FF8FAB] text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {grp.tabLabel}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  EVENT_PATTERN_CATEGORIES.find((g) => g.id === iconTabId)?.icons ||
                  EVENT_PATTERN_CATEGORIES[0].icons
                ).map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setNewIcon(ic)}
                    className={`w-8 h-8 rounded-xl text-base shrink-0 flex items-center justify-center ${
                      newIcon === ic
                        ? 'bg-[#FFE5EC] ring-2 ring-[#FF8FAB]'
                        : 'bg-stone-50 hover:bg-stone-100 border border-stone-200/70'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PASTEL_COLOR_PALETTE.map((pal, idx) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() => setNewPaletteIdx(idx)}
                  style={{ backgroundColor: pal.bg, color: pal.text, borderColor: pal.hex }}
                  className={`px-2.5 py-1 rounded-xl font-extrabold border-2 flex items-center gap-1 ${
                    newPaletteIdx === idx ? 'scale-105 shadow-2xs' : 'opacity-80'
                  }`}
                >
                  <span>{pal.name}</span>
                  {newPaletteIdx === idx && <Check className="w-3 h-3" />}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={!newLabel.trim()}
              className="w-full py-2.5 rounded-2xl bg-[#FF8FAB] disabled:opacity-40 text-white font-extrabold shadow-xs flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>この予定項目を追加する</span>
            </button>

            <div className="pt-2 border-t border-stone-100">
              <div className="text-[10px] font-bold text-stone-400 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#FF8FAB]" />
                <span>ワンタップで項目を追加：</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {QUICK_CATEGORY_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => handleAddTemplate(tpl)}
                    className="px-2.5 py-1 rounded-xl bg-stone-50 hover:bg-[#FFE5EC] border border-stone-200 text-[11px] font-bold text-stone-700"
                  >
                    ＋ {tpl.icon} {tpl.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
