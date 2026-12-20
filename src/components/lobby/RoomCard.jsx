import React from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { roomCode } from '../../services/roomCode';

/**
 * RoomCard component - displays a game room card in the lobby
 * Shows room information and join button
 */
const STATUS_TEXT = { waiting: '等待中', playing: '遊戲中', finished: '已結束' };

const RoomCard = ({ room, onJoin }) => {
  const { id, name, players, maxPlayers, status, hostName, host } = room;

  const getStatusColor = () => {
    return status === 'waiting' ? 'text-green-400' : 'text-yellow-400';
  };

  const getStatusText = () => {
    return STATUS_TEXT[status] ?? '遊戲中';
  };

  const isFull = players >= maxPlayers;
  const canJoin = status === 'waiting' && !isFull;

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 20px 25px -5px rgba(107, 70, 193, 0.2)" }}
      className="bg-white/60 backdrop-blur rounded-2xl p-4 sm:p-6 border border-royal-gold/30 shadow-card transition-all duration-300"
    >
      {/* Room Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-display text-2xl sm:text-3xl text-ink mb-1">{name}</h3>
          {id && <p className="font-body text-sm sm:text-lg text-ink/60 mb-1">房號 {roomCode(id)}</p>}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <svg className="w-5 h-5 text-royal-purple" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
              </svg>
              <span className="font-body text-base sm:text-lg text-ink/70">
                {players}/{maxPlayers} 人
              </span>
            </div>
            <span className="text-ink/30">•</span>
            <span className={`font-body text-base sm:text-lg ${getStatusColor()}`}>
              {getStatusText()}
            </span>
          </div>
        </div>

        {/* Room Status Badge */}
        <div className={`
          px-3 py-1 rounded-full text-sm font-body
          ${status === 'waiting'
            ? 'bg-green-100 text-green-700'
            : 'bg-yellow-100 text-yellow-700'
          }
        `}>
          {status === 'waiting' ? '可加入' : STATUS_TEXT[status] ?? '進行中'}
        </div>
      </div>

      {/* Room Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center space-x-2">
          <svg className="w-5 h-5 text-royal-gold" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
          </svg>
          <span className="font-body text-base sm:text-lg text-ink/70">
            房主: <span className="text-ink font-semibold">{hostName || host}</span>
          </span>
        </div>

        {/* Player Slots Visualization */}
        <div className="flex gap-2 sm:gap-2.5" data-testid="room-slots">
          {[...Array(maxPlayers)].map((_, idx) => (
            <div
              key={idx}
              className={`
                w-11 h-11 sm:w-[52px] sm:h-[52px] rounded-lg flex items-center justify-center
                ${idx < players
                  ? 'bg-gradient-to-br from-primary-400 to-primary-600 text-white'
                  : 'bg-royal-cream/50 text-ink/30 border border-dashed border-royal-gold/30'
                }
              `}
            >
              {idx < players ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2">
        <motion.button
          whileHover={canJoin ? { scale: 1.02 } : {}}
          whileTap={canJoin ? { scale: 0.98 } : {}}
          disabled={!canJoin}
          onClick={onJoin}
          className={`
            flex-1 min-h-[48px] sm:min-h-[50px] px-4 rounded-lg font-display text-lg transition-all duration-300
            ${canJoin
              ? 'bg-gradient-to-r from-primary-500 to-royal-purple text-white shadow-lg hover:shadow-xl'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }
          `}
        >
          {status !== 'waiting' ? STATUS_TEXT[status] ?? '遊戲中' : isFull ? '房間已滿' : '加入遊戲'}
        </motion.button>

        {status === 'playing' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-3 bg-royal-cream hover:bg-royal-gold/20 rounded-lg transition-colors"
            title="觀看遊戲"
          >
            <svg className="w-5 h-5 text-royal-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

RoomCard.propTypes = {
  room: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    players: PropTypes.number.isRequired,
    maxPlayers: PropTypes.number.isRequired,
    status: PropTypes.oneOf(['waiting', 'playing', 'finished']).isRequired,
    host: PropTypes.string,
    hostName: PropTypes.string,
  }).isRequired,
  onJoin: PropTypes.func,
};

RoomCard.defaultProps = {
  onJoin: undefined,
};

export default RoomCard;
