import { useGameStore } from '../store/gameStore';

class AudioManager {
  private music: HTMLAudioElement | null = null;
  private sfx: Record<string, HTMLAudioElement> = {};
  private currentMusicSrc: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.sfx = {
        correct: new Audio('https://www.soundjay.com/buttons/sounds/button-3.mp3'),
        levelUp: new Audio('https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3'),
        click: new Audio('https://www.soundjay.com/buttons/sounds/button-16.mp3'),
        upgrade: new Audio('https://www.soundjay.com/misc/sounds/magic-chime-01.mp3'),
        error: new Audio('https://www.soundjay.com/buttons/sounds/button-10.mp3'),
      };
    }
  }

  playMusic(track: string, startTime: number = 0) {
    if (typeof window === 'undefined') return;
    const { isMuted, musicVolume } = useGameStore.getState();
    if (isMuted) return;

    if (this.currentMusicSrc !== track) {
      if (this.music) {
        this.music.pause();
        this.music.removeEventListener('timeupdate', this.handleLoop);
      }
      this.music = new Audio(track);
      this.currentMusicSrc = track;
      this.music.currentTime = startTime;
      
      // Custom loop logic
      this.music.addEventListener('timeupdate', this.handleLoop = () => {
        if (this.music && this.music.currentTime >= this.music.duration) {
          this.music.currentTime = startTime;
          this.music.play();
        }
      });
    }

    this.music.volume = musicVolume;
    if (this.music.paused) {
      this.music.play().catch(e => console.log("Music play blocked", e));
    }
  }

  private handleLoop: () => void = () => {};

  playMenuMusic() {
    const tracks = ["/audio/giorno.mp3", "/audio/jotaro.mp3"];
    
    // If already playing one of the menu tracks, don't restart unless paused
    if (this.currentMusicSrc && tracks.includes(this.currentMusicSrc)) {
      if (this.music && !this.music.paused) return;
    }

    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
    this.playMusic(randomTrack);
  }

  stopMenuMusic() {
    if (this.music) {
      this.music.pause();
      this.music.removeEventListener('timeupdate', this.handleLoop);
      this.currentMusicSrc = null;
    }
  }

  updateMusicVolume(volume: number) {
    if (this.music) this.music.volume = volume;
  }

  playSfx(name: keyof typeof this.sfx) {
    const { isMuted, sfxVolume } = useGameStore.getState();
    if (isMuted) return;

    const sound = this.sfx[name];
    if (sound) {
      sound.volume = sfxVolume;
      sound.currentTime = 0;
      sound.play().catch(e => console.log("SFX play blocked", e));
    }
  }
}

export const audioManager = new AudioManager();
