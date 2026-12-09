// 프로필 보완(11-30 운영 요청) — 프로필을 완성한 예전 회원 중 사진 2장 · 이야기 2장(기본 소개 + 고른 질문 1개)이
// 안 되는 사람은 앱에 들어오면 이 화면부터. RegionRecheck와 같은 틀. [프로필 채우기] → 프로필 수정에서 채워 저장하면 바로 앱으로.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { colors, layout } from '../../tokens';
import { Button, Icon, T } from '../../ui';
import { REQUIRED_PHOTOS } from '../../lib/profileFill';
import { StatusChip } from './ProfileGate';

function Row({ label, have, need }: { label: string; have: number; need: number }) {
  const ok = have >= need;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? colors.accent : colors.muted }}>
        {ok && <Icon name="check" size={12} color="#FFFFFF" />}
      </View>
      <Text style={{ flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '600', color: colors.text }}>{label}</Text>
      <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: ok ? colors.sub : colors.danger, fontVariant: ['tabular-nums'] }}>{Math.min(have, need)} / {need}</Text>
    </View>
  );
}

export function ProfileFillRecheck({ photos, stories, onFill }: { photos: number; stories: number; onFill: () => void }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: 40, paddingHorizontal: layout.gutter, paddingBottom: 30 }}>
      <StatusChip label="프로필 보완" tone="sky" />
      <T accessibilityRole="header" style={{ marginTop: 14, fontWeight: '600', fontSize: 21, lineHeight: 31.5, letterSpacing: -0.6, color: colors.text }}>프로필을 조금만 더 채워 주세요.</T>
      <T style={{ marginTop: 8, fontSize: 13, lineHeight: 23.4, color: colors.sub }}>{`이제 사진 ${REQUIRED_PHOTOS}장, 이야기 2장(기본 소개 + 질문 1개) 이상이\n있어야 야화를 이용할 수 있어요.`}</T>
      <View style={{ marginTop: 24, paddingVertical: 6, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.bgSoft }}>
        <Row label="사진" have={photos} need={REQUIRED_PHOTOS} />
        <Row label="이야기" have={stories} need={2} />
      </View>
      <Button label="프로필 채우기" block onPress={onFill} style={{ marginTop: 24 }} />
      <Text style={{ marginTop: 16, fontSize: 12, lineHeight: 18, color: colors.mute }}>저장하면 바로 이어서 쓸 수 있어요.</Text>
    </ScrollView>
  );
}
