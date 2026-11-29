import { useState, useRef, useEffect } from 'react';
import config from '../config';

const AudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = config.music.volume || 0.5;
    }
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Playback blocked:', err));
    }
  };

  if (!config.music.enabled) return null;

  return (
    <div className="audio-player-container">
      <audio
        ref={audioRef}
        src={config.music.url}
        loop={config.music.loop}
      />
      <button
        type="button"
        className={`audio-pill-btn ${isPlaying ? 'playing' : ''}`}
        onClick={togglePlay}
        title={isPlaying ? 'Pause Music' : 'Play Music'}
        aria-label={isPlaying ? 'Pause Music' : 'Play Music'}
      >
        <span className="audio-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="audio-label">{isPlaying ? 'Playing' : 'Music'}</span>
      </button>
    </div>
  );
};

export default AudioPlayer;
