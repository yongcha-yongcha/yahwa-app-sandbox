// 인연 홈 세로 피드 — 오늘의 인연 아래 섹션들과 그 시트를 한데 묶는다(12-18 시안 · 확정 12-19)
import React, { useState } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { useHomeFeed, type TasteRow } from '../../../lib/homeFeed';
import { kstHour } from '../../../lib/deck';
import { openFeedProfile } from '../../../lib/feedProfile';
import { requireAuth } from '../../../lib/previewStore';
import { FreshSection, OnlineSection, PostsSection, RankingSection, SeenRow, SentenceSection, TasteSection, VisitorsSection } from './Sections';
import { PeopleSheet, RankInfoSheet, TasteInfoSheet, TasteSheet, VisitorStory, VisitorsSheet, sentenceLetter, type TasteSheetState } from './Sheets';

type Sheet = null | 'visitors' | 'rank' | 'tasteInfo' | 'online' | 'seen';

export function HomeFeedBody({ myChip, onPickBalance }: { myChip: string | null; onPickBalance: () => void }) {
  const q = useHomeFeed();
  const qc = useQueryClient();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [story, setStory] = useState<number | null>(null);   // 방문 하이라이트 — 열려 있는 방문자(잠기지 않은 사람) 가운데 몇 번째인지
  const [taste, setTaste] = useState<TasteSheetState>(null);
  const feed = q.data;
  if (!feed) return null;
  const close = () => setSheet(null);
  // 방문 하이라이트를 보면 그 방문은 '확인함' — 코랄 테두리가 사라진다
  const markSeen = (ids: string[]) => {
    (supabase as any).rpc('mark_visits_seen', { p_ids: ids }).then(() => qc.invalidateQueries({ queryKey: ['home-feed'] }));
  };
  // 잠긴 방문자(0208)는 하이라이트에 넣지 않는다 — 누르면 바로 리프 확인 창
  const openVisitors = feed.visitors.filter((v) => !v.locked);
  const openLocked = (userId: string) => {
    if (!requireAuth('프로필은 로그인 후 볼 수 있어요')) return;
    if (feed.visitors.find((v) => v.user_id === userId)?.fresh) markSeen([userId]);
    void openFeedProfile(userId);
  };
  return (
    <View>
      <VisitorsSection feed={feed} onOpenStory={(id) => setStory(Math.max(0, openVisitors.findIndex((v) => v.user_id === id)))} onOpenLocked={openLocked} onOpenAll={() => setSheet('visitors')} />
      <RankingSection feed={feed} onInfo={() => setSheet('rank')} />
      <SentenceSection feed={feed} hour={kstHour()} onWrite={() => feed.sentence && sentenceLetter(feed.sentence)} />
      <OnlineSection feed={feed} myChip={myChip} onPickBalance={onPickBalance} onOpenAll={() => setSheet('online')} />
      <TasteSection feed={feed} onRow={(row: TasteRow) => setTaste({ kind: 'row', row })} onPick={() => setTaste({ kind: 'pick' })} onInfo={() => setSheet('tasteInfo')} />
      <FreshSection feed={feed} />
      <PostsSection feed={feed} />
      <SeenRow feed={feed} onOpen={() => setSheet('seen')} />

      <VisitorsSheet open={sheet === 'visitors'} onClose={close} visitors={feed.visitors} />
      <RankInfoSheet open={sheet === 'rank'} onClose={close} pool={feed.ranking_pool} />
      <TasteInfoSheet open={sheet === 'tasteInfo'} onClose={close} />
      <PeopleSheet open={sheet === 'online'} onClose={close} title="오늘 접속한 인연" desc="오늘 들어온 인연이에요." people={feed.online} />
      <PeopleSheet open={sheet === 'seen'} onClose={close} title="내가 본 인연" desc="추천에서 직접 열어본 프로필이에요." people={feed.seen} />
      {feed.taste && (
        <TasteSheet state={taste} onClose={() => setTaste(null)} topic={feed.taste.topic} rows={feed.taste.rows} picks={feed.taste.picks} myTags={feed.my_tags} />
      )}
      <VisitorStory index={story} visitors={openVisitors} onClose={() => setStory(null)} onSeen={markSeen} />
    </View>
  );
}
