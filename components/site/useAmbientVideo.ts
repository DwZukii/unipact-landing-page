import { useEffect, useRef, useState } from "react";

// Every ambient video on the page, so turning the sound on for one can mute the rest.
const videos = new Set<HTMLVideoElement>();

// The behaviour shared by the site's looping videos (CreatorClip on /sme, DemoVideo on
// the homepage). A video plays muted while at least half of it is on screen and pauses when
// scrolled away; with preload="none" nothing is downloaded until then. With reduced motion
// or data saver on, it waits for a tap instead of playing by itself.
export function useAmbientVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  // Set when the viewer pauses the video, so scrolling back doesn't restart it.
  const pausedByViewer = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    videos.add(video);
    video.muted = true;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduceMotion || saveData) return () => void videos.delete(video);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedByViewer.current) {
          // Rejected when the browser blocks autoplay (e.g. iPhone low power mode); the
          // play button stays on the poster.
          video.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      videos.delete(video);
    };
  }, []);

  function togglePlay() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      pausedByViewer.current = false;
      void video.play();
    } else {
      pausedByViewer.current = true;
      video.pause();
    }
  }

  function toggleSound() {
    const video = ref.current;
    if (!video) return;
    const soundOn = video.muted;
    if (soundOn) {
      videos.forEach((other) => {
        if (other !== video) other.muted = true;
      });
      pausedByViewer.current = false;
      if (video.paused) void video.play();
    }
    video.muted = !soundOn;
  }

  return { ref, playing, setPlaying, muted, setMuted, togglePlay, toggleSound };
}
