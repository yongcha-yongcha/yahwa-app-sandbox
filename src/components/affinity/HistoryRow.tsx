// 야화 — 마음함 카드 사이 한 줄(12-30): 받은 호감 = 나를 본 사람 / 보낸 호감 = 내가 본 사람. 인연 홈에서 옮겨 왔다.
// 높이 62 · 모서리 16 · 회색 바탕 — 얼굴 30 최대 셋(9씩 겹침) + 이름 15 600 + "N명" + 꺾쇠. 누르면 전체 목록 시트.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { colors, radius } from '../../tokens';
import { supabase } from '../../lib/supabase';
import { useHomeFeed } from '../../lib/homeFeed';
import { Icon } from '../../ui';
import { useOnScreenInactive } from '../KeepAlive';
import { ProfilePhoto } from './ProfilePhoto';
import { PeopleSheet, VisitorsSheet } from './feed/Sheets';

export function HistoryRow({ kind }: { kind: 'visitors' | 'seen' }) {
  const { data: feed } = useHomeFeed();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  useOnScreenInactive(() => setOpen(false));
  if (!feed) return null;
  const people = feed[kind];
  const title = kind === 'visitors' ? '나를 본 사람' : '내가 본 사람';
  // 목록을 닫으면 그 방문들은 '확인함' — 코랄 테두리가 사라진다
  const closeVisitors = () => {
    setOpen(false);
    const fresh = feed.visitors.filter((v) => v.fresh).map((v) => v.user_id);
    if (fresh.length) (supabase as any).rpc('mark_visits_seen', { p_ids: fresh }).then(() => qc.invalidateQueries({ queryKey: ['home-feed'] }));
  };
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        disabled={!people.length}
        accessibilityRole="button"
        accessibilityLabel={`${title} ${people.length}명`}
        style={({ pressed }) => ({ height: 62, paddingHorizontal: 16, borderRadius: radius.card, backgroundColor: pressed ? colors.muted : colors.bgSoft, flexDirection: 'row', alignItems: 'center', gap: 7 })}
      >
        {people.length > 0 && (
          <View style={{ flexDirection: 'row', paddingLeft: 9, marginRight: 3 }}>
            {people.slice(0, 3).map((p) => (
              <View key={p.user_id} style={{ marginLeft: -9, borderRadius: 17, borderWidth: 2, borderColor: colors.bgSoft, overflow: 'hidden' }}>
                <ProfilePhoto src={p.photo} width={30} height={30} radius={15} blur={p.locked ? 6 : 0} thumbWidth={96} />
              </View>
            ))}
          </View>
        )}
        <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.text }}>{title}</Text>
        <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.textSecondary }}>{people.length}명</Text>
        {people.length > 0 && <Icon name="chevron-right" size={14} color={colors.textSecondary} />}
      </Pressable>
      {kind === 'visitors'
        ? <VisitorsSheet open={open} onClose={closeVisitors} visitors={feed.visitors} />
        : <PeopleSheet open={open} onClose={() => setOpen(false)} title={title} desc="추천에서 직접 열어본 프로필이에요." people={feed.seen} />}
    </>
  );
}
