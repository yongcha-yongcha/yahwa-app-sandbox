// 야화 — 신고/차단 시트. 전역 마운트(app/_layout.tsx)되어 openReport 인텐트로 열림.
// 실제 백엔드(reports/blocks 테이블)에 기록한다. Apple 1.2(UGC) 대응.
import React, { useEffect, useState } from 'react';
import { View, Alert, Platform, Pressable, Text, TextInput } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { BottomSheet, SheetButtons, SheetDivider, SheetHeader, SheetRow } from '../ui';
import { colors } from '../tokens';
import { CIcon } from './community/cIcons';
import { usePreview, previewSelectors, previewActions } from '../lib/previewStore';
import { reportContent, blockUser } from '../lib/api';
import { REPORT_REASONS, reportDetailRequired } from '../lib/reportReasons';

// RN-web은 Alert.alert가 no-op — 웹에선 window.alert로 폴백
function notify(title: string, body?: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.alert(body ? `${title}\n${body}` : title);
  else Alert.alert(title, body);
}


export function ReportSheet() {
  const target = usePreview(previewSelectors.reportTarget);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  // 사유를 누르면 바로 접수하던 것을 고르기 → 메모 → [신고하기]로 바꿨다(1220)
  const [reason, setReason] = useState('');
  const [detail, setDetail] = useState('');
  useEffect(() => { if (target) { setReason(''); setDetail(''); } }, [target]);
  // 닫히는 움직임 동안에도 내용이 남아 있게 마지막 대상을 들고 있는다
  const [last, setLast] = useState(target);
  if (target && target !== last) setLast(target);
  const t = target ?? last;
  if (!t) return null;

  const close = () => previewActions.openReport(null);

  const canSend = !!reason && !(reportDetailRequired(reason) && !detail.trim());
  async function report() {
    if (busy || !target || !canSend) return;
    setBusy(true);
    try {
      const d = detail.trim();
      await reportContent({
        targetKind: target.kind, targetId: target.id, reason,
        ...(d ? { detail: d } : null),
        ...(target.contextKind && target.contextId ? { contextKind: target.contextKind, contextId: target.contextId } : null),
      });
      close();
      previewActions.showToast('신고가 접수되었어요. 24시간 내 검토합니다.', 2200);
    } catch (e: any) {
      notify('신고 실패', e?.message || '잠시 후 다시 시도해 주세요');
    } finally {
      setBusy(false);
    }
  }

  async function block() {
    if (busy || !target?.userId) return;
    setBusy(true);
    try {
      await blockUser(target.userId);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['blocked-ids'] }),
        qc.invalidateQueries({ queryKey: ['lounge'] }),
        qc.invalidateQueries({ queryKey: ['lounge-comments'] }),
        qc.invalidateQueries({ queryKey: ['social-posts'] }),
      ]);
      close();
      previewActions.showToast('차단했어요. 이 사용자의 글이 더 이상 보이지 않아요.', 2200);
    } catch (e: any) {
      notify('차단 실패', e?.message || '잠시 후 다시 시도해 주세요');
    } finally {
      setBusy(false);
    }
  }

  return (
    // 리뉴얼 1120 — 공용 바텀 시트 틀(손잡이 · 줄 52 · 위험 줄은 빨강). 사유를 고르고 메모(기타는 필수)를 적은 뒤 [신고하기]로 접수한다(1220)
    <BottomSheet open={!!target} onClose={close} dismissable={!busy}>
      <SheetHeader title="어떤 점이 불편했나요?" />
      <View style={{ opacity: busy ? 0.45 : 1 }} pointerEvents={busy ? 'none' : 'auto'}>
        <View accessibilityRole="radiogroup" style={{ marginHorizontal: -8, marginBottom: 16 }}>
          {REPORT_REASONS.map((r) => {
            const on = reason === r;
            return (
              <Pressable key={r} onPress={() => setReason(r)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={({ pressed }) => ({ height: 48, paddingHorizontal: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: pressed ? colors.bgSoft : 'transparent' })}>
                <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 1.5, borderColor: on ? colors.accent : colors.lineControl, backgroundColor: colors.surface }} />
                <Text style={{ fontSize: 15, lineHeight: 21, fontWeight: '500', color: colors.text }}>{r}</Text>
              </Pressable>
            );
          })}
        </View>
        {!!reason && (
          <TextInput
            value={detail} onChangeText={setDetail} multiline maxLength={300}
            placeholder={reportDetailRequired(reason) ? '어떤 점이 불편했는지 적어 주세요 (필수)' : '조금 더 알려 주세요 (선택)'} placeholderTextColor={colors.chevron}
            accessibilityLabel="신고 상세 내용"
            style={[{ height: 76, marginBottom: 16, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, fontSize: 14, lineHeight: 21, color: colors.text, textAlignVertical: 'top' }, Platform.OS === 'web' ? ({ outlineWidth: 0 } as object) : null]}
          />
        )}
        <SheetButtons onCancel={close} confirmLabel="신고하기" confirmVariant="danger" disabled={!canSend} loading={busy} onConfirm={report} />
        {!!t.userId && (
          <>
            <SheetDivider />
            <SheetRow danger label="이 사용자 차단하기" icon={(c) => <CIcon name="slash" color={c} />} onPress={block} />
          </>
        )}
      </View>
    </BottomSheet>
  );
}
