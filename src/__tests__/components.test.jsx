// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import CreateRoomModal from '../components/lobby/CreateRoomModal';
import RoomCard from '../components/lobby/RoomCard';
import GameOver from '../components/game/GameOver';
import PlayControls from '../components/game/PlayControls';

afterEach(cleanup);

const seat = (id, rest = {}) => ({ id, name: id.toUpperCase(), isAlive: true, isProtected: false, score: 0, hand: [], ...rest });
const table = (players) => ({
  players: Object.fromEntries(players.map((p) => [p.id, p])),
  currentPlayerIds: players.map((p) => p.id),
});

describe('CreateRoomModal', () => {
  it('房名空白時無法送出', () => {
    render(<CreateRoomModal onClose={vi.fn()} onCreate={vi.fn()} />);
    expect(screen.getByRole('button', { name: '創建房間' }).disabled).toBe(true);
  });

  it('送出時帶入去除空白的房名與人數', async () => {
    const onCreate = vi.fn().mockResolvedValue();
    render(<CreateRoomModal onClose={vi.fn()} onCreate={onCreate} />);
    fireEvent.change(screen.getByPlaceholderText('輸入房間名稱'), { target: { value: '  晚場  ' } });
    fireEvent.click(screen.getByRole('button', { name: '創建房間' }));
    await waitFor(() => expect(onCreate).toHaveBeenCalledWith({ name: '晚場', maxPlayers: 4, isPrivate: false }));
  });

  it('按取消呼叫 onClose', () => {
    const onClose = vi.fn();
    render(<CreateRoomModal onClose={onClose} onCreate={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: '取消' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('RoomCard', () => {
  const room = { id: 'r1', name: '房', players: 1, maxPlayers: 4, status: 'waiting', hostName: 'X' };

  it('等待中的房間可以加入', () => {
    const onJoin = vi.fn();
    render(<RoomCard room={room} onJoin={onJoin} />);
    fireEvent.click(screen.getByRole('button', { name: '加入遊戲' }));
    expect(onJoin).toHaveBeenCalled();
  });

  it('滿房時不能加入', () => {
    render(<RoomCard room={{ ...room, players: 4 }} onJoin={vi.fn()} />);
    expect(screen.getByRole('button', { name: '房間已滿' }).disabled).toBe(true);
  });
});

describe('GameOver', () => {
  it('顯示勝者與依代幣排序的名次，並可返回大廳', () => {
    const onExit = vi.fn();
    const state = { winner: 'b', ...table([seat('a', { score: 3 }), seat('b', { score: 7 })]) };
    render(<GameOver state={state} uid="b" onExit={onExit} />);
    expect(screen.getByText('🎉 你贏得遊戲！')).toBeTruthy();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['B7 枚代幣', 'A3 枚代幣']);
    fireEvent.click(screen.getByRole('button', { name: '返回大廳' }));
    expect(onExit).toHaveBeenCalled();
  });

  it('落敗的玩家看到勝者名字，不顯示慶祝符號', () => {
    const state = { winner: 'b', ...table([seat('a', { score: 3 }), seat('b', { score: 7 })]) };
    render(<GameOver state={state} uid="a" onExit={vi.fn()} />);
    expect(screen.getByText('B 贏得遊戲')).toBeTruthy();
    expect(screen.queryByText(/🎉/)).toBeNull();
  });

  it('只有勝者那列有皇冠與強調底色', () => {
    const state = { winner: 'b', ...table([seat('a', { score: 3 }), seat('b', { score: 7 })]) };
    render(<GameOver state={state} uid="a" onExit={vi.fn()} />);
    const [first, second] = screen.getAllByRole('listitem');
    expect(first.dataset.winner).toBe('true');
    expect(first.querySelector('[data-testid="winner-crown"]')).toBeTruthy();
    expect(second.dataset.winner).toBeUndefined();
    expect(screen.getAllByTestId('winner-crown')).toHaveLength(1);
  });

  it('沒有勝者時顯示沒有勝者，也沒有皇冠', () => {
    render(<GameOver state={{ winner: null, players: {} }} onExit={vi.fn()} />);
    expect(screen.getByText('沒有勝者')).toBeTruthy();
    expect(screen.queryByTestId('winner-crown')).toBeNull();
  });
});

describe('PlayControls', () => {
  it('衛兵要選目標與 2~8 的猜測才能打出', async () => {
    const onPlay = vi.fn().mockResolvedValue(true);
    render(<PlayControls state={table([seat('a'), seat('b')])} uid="a" card={{ value: 1 }} onPlay={onPlay} />);
    const play = screen.getByRole('button', { name: '打出衛兵' });
    expect(play.disabled).toBe(true);
    expect(screen.queryByRole('button', { name: /^1 / })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    fireEvent.click(screen.getByRole('button', { name: '5 王子' }));
    fireEvent.click(play);
    await waitFor(() => expect(onPlay).toHaveBeenCalledWith('b', 5));
  });

  it('所有對手受保護時提示效果不發生並可直接打出', async () => {
    const onPlay = vi.fn().mockResolvedValue(true);
    const state = table([seat('a'), seat('b', { isProtected: true })]);
    render(<PlayControls state={state} uid="a" card={{ value: 3 }} onPlay={onPlay} />);
    expect(screen.getByText('沒有可指定的玩家，效果不發生')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '打出男爵' }));
    await waitFor(() => expect(onPlay).toHaveBeenCalledWith(null, null));
  });

  it('王子可以選自己', () => {
    render(<PlayControls state={table([seat('a'), seat('b')])} uid="a" card={{ value: 5 }} onPlay={vi.fn()} />);
    expect(screen.getByRole('button', { name: '自己' })).toBeTruthy();
  });
});
