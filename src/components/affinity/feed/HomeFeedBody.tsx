// 인연 홈 세로 피드 — 오늘의 인연 아래 섹션들과 그 시트를 한데 묶는다(12-18 시안 · 확정 12-19)
import React, { useState } from 'react';
import { View } from 'react-native';
import { useHomeFeed, type TasteRow } from '../../../lib/homeFeed';
import { FreshSection, OnlineSection, PostsSection, RankingSection, TasteSection } from './Sections';
import { PeopleSheet, RankInfoSheet, TasteInfoSheet, TasteSheet, type TasteSheetState } from './Sheets';

type Sheet = null | 'rank' | 'tasteInfo' | 'online';

export function HomeFeedBody({ myChip, onPickBalance }: { myChip: string | null; onPickBalance: () => void }) {
  const q = useHomeFeed();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [taste, setTaste] = useState<TasteSheetState>(null);
  const feed = q.data;
  if (!feed) return null;
  const close = () => setSheet(null);
  return (
    <View>
      <OnlineSection feed={feed} myChip={myChip} onPickBalance={onPickBalance} onOpenAll={() => setSheet('online')} />
      <TasteSection feed={feed} onRow={(row: TasteRow) => setTaste({ kind: 'row', row })} onPick={() => setTaste({ kind: 'pick' })} onInfo={() => setSheet('tasteInfo')} />
      <FreshSection feed={feed} />
      <RankingSection feed={feed} onInfo={() => setSheet('rank')} />
      <PostsSection feed={feed} />

      <RankInfoSheet open={sheet === 'rank'} onClose={close} pool={feed.ranking_pool} />
      <TasteInfoSheet open={sheet === 'tasteInfo'} onClose={close} />
      <PeopleSheet open={sheet === 'online'} onClose={close} title="오늘 접속한 인연" desc="오늘 들어온 인연이에요." people={feed.online} />
      {feed.taste && (
        <TasteSheet state={taste} onClose={() => setTaste(null)} topic={feed.taste.topic} rows={feed.taste.rows} picks={feed.taste.picks} myTags={feed.my_tags} />
      )}
    </View>
  );
}
