import React from 'react';
import PropTypes from 'prop-types';

const CrownIcon = () => (
  <svg data-testid="winner-crown" aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-royal-gold sm:h-7 sm:w-7" fill="currentColor">
    <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm2 13h14v2H5v-2z" />
  </svg>
);

const TokenIcon = () => (
  <span aria-hidden="true" className="inline-block h-5 w-5 shrink-0 rounded-full border border-amber-500 bg-gradient-to-br from-yellow-300 to-amber-400 sm:h-6 sm:w-6" />
);

const PRIMARY = 'bg-gradient-to-r from-primary-500 to-royal-purple text-white';
const SECONDARY = 'bg-royal-cream text-royal-purple';
const BUTTON = 'min-h-[44px] sm:min-h-[62px] w-full font-display text-lg sm:text-2xl rounded-xl active:scale-95 transition';

/** 整場結束：顯示勝者與各玩家代幣；房主可再來一局（同房間回到等待） */
const GameOver = ({
  state, uid, isHost, onExit, onRematch,
}) => {
  const winner = state.players[state.winner];
  // Reason: 落敗的玩家不該看到慶祝符號，只告知勝者是誰
  let headline = '沒有勝者';
  if (winner) headline = state.winner === uid ? '🎉 你贏得遊戲！' : `${winner.name} 贏得遊戲`;
  const ranking = Object.values(state.players).sort((a, b) => b.score - a.score);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 p-[18px]">
      <div role="dialog" aria-label="遊戲結束" className="w-full max-w-[534px] rounded-3xl bg-white/95 p-5 text-center shadow-2xl sm:p-7 sm:pb-8">
        <h2 className="mb-2 sm:mb-3 font-display text-3xl leading-[1.2] text-royal-purple sm:text-5xl">遊戲結束</h2>
        <p className="mb-4 font-display text-lg text-ink sm:mb-10 sm:text-2xl">{headline}</p>
        <ul className="mb-5 space-y-2.5 sm:mb-8">
          {ranking.map((p) => {
            const isWinner = p.id === state.winner;
            return (
              <li
                key={p.id}
                data-winner={isWinner || undefined}
                className={`flex min-h-[40px] items-center justify-between gap-3 rounded-xl px-4 text-base text-ink sm:min-h-[64px] sm:px-6 sm:text-xl ${
                  isWinner ? 'border border-royal-purple/50 bg-royal-purple/10' : 'border border-transparent bg-royal-cream'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3 font-semibold">
                  {isWinner && <CrownIcon />}
                  <span className="truncate">{p.name}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <TokenIcon />
                  <span>
                    <span className="text-xl font-bold text-royal-purple sm:text-3xl">{p.score}</span>
                    {' '}
                    枚代幣
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-2.5 sm:gap-3.5">
          {isHost ? (
            <button type="button" onClick={onRematch} className={`${BUTTON} ${PRIMARY}`}>
              再來一局
            </button>
          ) : (
            <p className="text-sm text-ink/60 sm:text-base">等待房主決定是否再來一局</p>
          )}
          <button type="button" onClick={onExit} className={`${BUTTON} ${isHost ? SECONDARY : PRIMARY}`}>
            返回大廳
          </button>
        </div>
      </div>
    </div>
  );
};

GameOver.propTypes = {
  state: PropTypes.shape({
    winner: PropTypes.string,
    players: PropTypes.object.isRequired,
  }).isRequired,
  uid: PropTypes.string,
  isHost: PropTypes.bool,
  onExit: PropTypes.func.isRequired,
  onRematch: PropTypes.func,
};

GameOver.defaultProps = {
  uid: undefined,
  isHost: false,
  onRematch: undefined,
};

export default GameOver;
