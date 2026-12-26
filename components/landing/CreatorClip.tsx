"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useAmbientVideo } from "@/components/site/useAmbientVideo";
import styles from "./clip.module.css";

// A short looping clip in a phone frame (or a screen frame when wide). It plays muted while
// it is on screen (see useAmbientVideo). Tapping the video pauses it, and the speaker button
// turns the sound on.
export default function CreatorClip({
  src,
  poster,
  title,
  description,
  wide = false,
}: {
  src: string;
  poster: string;
  /** Short name used in the button labels, e.g. "Interview with captions". */
  title: string;
  /** What the clip shows, for screen readers. */
  description: string;
  /** A landscape 16:9 clip in a screen frame, instead of a phone. */
  wide?: boolean;
}) {
  const { ref, playing, setPlaying, muted, setMuted, togglePlay, toggleSound } = useAmbientVideo();

  return (
    <div className={`${styles.frame} ${wide ? styles.frameWide : ""}`}>
      <video
        ref={ref}
        className={styles.video}
        src={src}
        poster={poster}
        width={wide ? 800 : 450}
        height={wide ? 450 : 800}
        preload="none"
        muted
        loop
        playsInline
        disablePictureInPicture
        aria-label={description}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      <button
        type="button"
        className={styles.toggle}
        onClick={togglePlay}
        aria-label={playing ? `Pause: ${title}` : `Play: ${title}`}
        data-playing={playing ? "true" : "false"}
      >
        <span className={styles.icon} />
      </button>
      <button
        type="button"
        className={styles.sound}
        onClick={toggleSound}
        aria-label={muted ? `Turn on sound: ${title}` : `Turn off sound: ${title}`}
      >
        {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
