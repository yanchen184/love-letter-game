import React from 'react';
import PropTypes from 'prop-types';

/** 大廳頂部導航：標題、玩家名稱、帳號類型與登出 */
const LobbyHeader = ({ playerName, onLogout }) => (
  <header className="lobby-header bg-white/80 backdrop-blur-lg shadow-lg sticky top-0 z-40">
    <div className="container mx-auto px-4 sm:px-6 py-2 sm:py-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4 shrink-0 leading-none sm:leading-normal">
          <h1 className="font-display text-2xl sm:text-3xl text-royal-purple whitespace-nowrap">情書</h1>
          <span className="text-xs sm:text-base text-ink/60 font-japanese whitespace-nowrap">Love Letter</span>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3 min-w-0 sm:pl-6 sm:border-l border-royal-gold/30">
          <div className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-primary-400 to-royal-purple flex items-center justify-center text-white font-display text-lg">
            {(playerName || 'G')[0].toUpperCase()}
          </div>
          <div className="flex min-w-0 flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="max-w-full truncate whitespace-nowrap font-body text-sm sm:text-base text-ink" data-testid="header-player-name">{playerName}</span>
            <span
              data-testid="account-badge"
              className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full text-xs font-body bg-royal-purple text-white"
            >
              大廳帳號
            </span>
          </div>
          <button
            type="button"
            data-testid="logout-button"
            onClick={onLogout}
            className="shrink-0 min-h-[44px] min-w-[44px] sm:ml-2 px-3 sm:px-4 whitespace-nowrap text-sm font-body text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
          >
            登出
          </button>
        </nav>
      </div>
    </div>
  </header>
);

LobbyHeader.propTypes = {
  playerName: PropTypes.string,
  onLogout: PropTypes.func.isRequired,
};

LobbyHeader.defaultProps = {
  playerName: '',
};

export default LobbyHeader;
