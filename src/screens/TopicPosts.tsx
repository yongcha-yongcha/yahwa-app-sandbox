// 이번 주 도파민 · 이 주제로 쓴 글(시안 design-mockups/weekly-vote-flow-1202 3단계)
// 카드의 '이 주제로 쓴 글 N ›'에서 연다. 머리 줄 "이번 주 도파민" → 마감 · 질문 · 결과(두 답 + 막대) → 8px 회색 띠
// → 답별로 거르는 칩[전체 N · (A) 답 N · (B) 답 N] → 글 목록(익명 이야기 카드 그대로, 고른 답 칩) → 오른쪽 아래 [＋ 이 주제로 글쓰기].
// 글쓰기는 이 화면 안에서 연다(창 위에 창 — 앱 Modal은 겹쳐 띄울 수 없어 안에 둔다). 내가 쓴 글은 맨 위에 '나'.
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, palette } from '../tokens';
import { BreathingDots, T, TopBar } from '../ui';
import { PageModal } from '../components/community/PageModal';
import { DopamineResult, dopaDueText } from '../components/community/DopamineCard';
import { DOPA, DopaChar, KEEP_ALL } from '../components/community/dopamine';
import { useTopicPosts, type TopicSide, type WeeklyTopic } from '../lib/weeklyTopic';
import type { LoungePost } from '../data/mock';
import { LoungeCard, postBody } from './Lounge';
import { CommunityMoreSheet, type CommunityMoreTarget } from '../components/CommunityMoreSheet';
import { useDeleteLoungePostMutation } from '../lib/hooks';
import { previewActions } from '../lib/previewStore';
import { LoungeWrite } from './LoungeWrite';

type Filter = 'all' | TopicSide;

export function TopicPosts({ open, hidden, onClose, topic, now, uid, likedIds, onOpenPost, onLike }: {
  open: boolean;
  hidden?: boolean;   // 여기서 글을 열어 잠깐 가린 동안(돌아오면 다시 보인다)
  onClose: () => void;
  topic: WeeklyTopic;
  now: number;
  uid: string | null;
  likedIds: string[];
  onOpenPost: (id: string) => void;
  onLike: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [writeOpen, setWriteOpen] = useState(false);
  const qc = useQueryClient();
  const postsQ = useTopicPosts(topic.week, open);
  const all = postsQ.data ?? [];
  const list = useMemo(() => (filter === 'all' ? all : all.filter((p) => p.topicChoice === filter)), [all, filter]);
  const fabBottom = Math.max(24, useSafeAreaInsets().bottom + 12);
  const n = topic.posts;
  const close = () => { setFilter('all'); setMore(null); onClose(); };
  // ⋯ 시트 — 이 화면 안에 둔다(앱 Modal은 겹쳐 띄울 수 없다). 남의 글: 차단 · 신고 / 내 글: 글 지우기
  const [more, setMore] = useState<CommunityMoreTarget | null>(null);
  const onMore = (p: LoungePost) => setMore({ kind: 'post', id: p.id, authorId: p.authorId, nick: p.nick, body: postBody(p), mine: !!p.authorId && p.authorId === uid });
  const deleteMut = useDeleteLoungePostMutation();
  const deletePost = async (t: CommunityMoreTarget) => {
    try {
      await deleteMut.mutateAsync(t.id);
      void qc.invalidateQueries({ queryKey: ['weekly-topic'] });
      previewActions.showToast('글을 삭제했어요.');
    } catch (e: any) {
      previewActions.showToast(e?.message ?? '삭제하지 못했어요', 2200);
    }
  };

  const head = (
    <View>
      <View style={{ paddingTop: 8, paddingHorizontal: layout.gutter, paddingBottom: 20, borderBottomWidth: 8, borderBottomColor: colors.bgSoft }}>
        <Text style={{ fontSize: 12, lineHeight: 16, color: colors.mute }}>{dopaDueText(topic.ends_at)}</Text>
        <Text style={[{ marginTop: 6, fontSize: 19, lineHeight: 28, fontWeight: '600', color: colors.text }, KEEP_ALL]}>{topic.text}</Text>
        {topic.choice ? <View style={{ marginTop: -2 }}><DopamineResult t={topic} /></View> : null}
      </View>
      <View style={{ paddingTop: 16, paddingBottom: 4, paddingHorizontal: layout.gutter, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <FilterChip on={filter === 'all'} onPress={() => setFilter('all')} label="전체" count={n.a + n.b} />
        <FilterChip side="a" on={filter === 'a'} onPress={() => setFilter('a')} label={topic.a} count={n.a} />
        <FilterChip side="b" on={filter === 'b'} onPress={() => setFilter('b')} label={topic.b} count={n.b} />
      </View>
    </View>
  );

  return (
    <PageModal open={open} hidden={hidden} onRequestClose={close}>
      <TopBar title="이번 주 도파민" onBack={close} />
      <FlatList
        data={postsQ.isLoading ? [] : list}
        keyExtractor={(p) => p.id}
        extraData={likedIds}
        ListHeaderComponent={head}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item: p, index }) => (
          <View style={{ paddingHorizontal: layout.gutter }}>
            <LoungeCard p={p} first={index === 0} now={now} mine={!!p.authorId && p.authorId === uid} liked={likedIds.includes(p.id)} onOpen={onOpenPost} onLike={onLike} onMore={onMore} />
          </View>
        )}
        ListEmptyComponent={postsQ.isLoading ? (
          <View style={{ paddingTop: 56 }}><BreathingDots /></View>
        ) : (
          <T v="body2" color={colors.mute} center style={{ marginTop: 48 }}>{filter === 'all' ? '아직 이 주제로 쓴 글이 없어요.\n첫 이야기를 남겨 주세요.' : '아직 이쪽 이야기가 없어요.'}</T>
        )}
      />
      {!!topic.choice && (
        <Pressable onPress={() => setWriteOpen(true)} accessibilityRole="button" style={{ position: 'absolute', right: layout.gutter, bottom: fabBottom }}>
          <View style={{ height: 44, paddingHorizontal: 18, borderRadius: 24, backgroundColor: colors.btnPrimaryBg, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 4px 14px rgba(57,68,77,0.125)' }}>
            <Text style={{ fontSize: 14, lineHeight: 20.3, fontWeight: '600', color: colors.btnPrimaryFg }}>＋ 이 주제로 글쓰기</Text>
          </View>
        </Pressable>
      )}
      <CommunityMoreSheet target={more} onClose={() => setMore(null)} onDelete={deletePost} />
      <LoungeWrite
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        topic={topic.choice ? { week: topic.week, text: topic.text, choice: topic.choice, answer: topic[topic.choice] } : null}
        onPosted={() => { setFilter('all'); void qc.invalidateQueries({ queryKey: ['weekly-topic'] }); }}
      />
    </PageModal>
  );
}

// 답별 거르기 칩 — 높이 34 · 모서리 17. 전체는 켜지면 진한 회색, 답 칩은 켜지면 그 편 색(연한 바탕 + 1.5px 테두리)
function FilterChip({ side, on, onPress, label, count }: { side?: TopicSide; on: boolean; onPress: () => void; label: string; count: number }) {
  const bg = on ? (side ? DOPA[side].soft : palette.neutral[800]) : colors.bgSoft;
  const fg = on ? (side ? DOPA[side].ink : '#FFFFFF') : colors.textSecondary;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={{ height: 34, paddingLeft: side ? 8 : 13, paddingRight: 13, borderRadius: 17, backgroundColor: bg, borderWidth: on && side ? 1.5 : 0, borderColor: side ? DOPA[side].fill : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      {side && <DopaChar side={side} size={18} />}
      <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: fg }}>{label}</Text>
      <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: '500', color: fg, opacity: on ? 0.75 : 0.6, fontVariant: ['tabular-nums'] }}>{count}</Text>
    </Pressable>
  );
}

