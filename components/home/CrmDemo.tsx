"use client";

import { useEffect, useState } from "react";
import { useAmbientVideo } from "@/components/site/useAmbientVideo";
import VideoControls from "@/components/site/VideoControls";
import styles from "./crm-demo.module.css";

// Phones get the tall version, because the wide one's captions would be too small to read.
// The same width is in crm-demo.module.css.
const PHONE = "(max-width: 699px)";

// A 40-second animated demo of the CRM a UniPact team delivered: the real app, recorded on
// made-up names and numbers. The manager's side is on a laptop, the agent's on a phone.
// The still on top fades out once the video is really playing.
export default function CrmDemo() {
  const { ref, playing, setPlaying, muted, setMuted, togglePlay, toggleSound } = useAmbientVideo();
  const [started, setStarted] = useState(false);

  // Turning a phone on its side can cross over to the other version. A video only looks at
  // its sources when it loads, so load it again and carry on.
  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    function change() {
      const video = ref.current;
      if (!video || video.networkState === HTMLMediaElement.NETWORK_EMPTY) return;
      const wasPlaying = !video.paused;
      setStarted(false);
      video.load();
      if (wasPlaying) video.play().catch(() => setPlaying(false));
    }
    phone.addEventListener("change", change);
    return () => phone.removeEventListener("change", change);
  }, [ref, setPlaying]);

  return (
    <div className={styles.frame}>
      <video
        ref={ref}
        className={styles.video}
        width={1440}
        height={810}
        preload="none"
        muted
        loop
        playsInline
        disablePictureInPicture
        aria-label="Animated demo of the CRM. A manager adds a messy spreadsheet on a laptop, and the CRM finds 1,284 valid phone numbers. The manager shares 50 with one agent. On a phone, the agent calls with one tap, writes a note and sends a WhatsApp follow-up. The manager’s totals update as the agent works."
        onPlay={() => setPlaying(true)}
        onPlaying={() => setStarted(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      >
        <source src="/videos/crm-demo-tall.mp4" type="video/mp4" media={PHONE} />
        <source src="/videos/crm-demo.mp4" type="video/mp4" />
      </video>
      <picture className={styles.still} data-started={started ? "true" : "false"}>
        <source media={PHONE} srcSet="/videos/crm-demo-tall.webp" width={720} height={1280} />
        <img
          src="/videos/crm-demo.webp"
          alt="The CRM on a manager’s laptop and an agent’s phone, with each call and message the agent saves flying to the manager’s totals."
          width={1440}
          height={810}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <VideoControls
        videoRef={ref}
        title="CRM demo"
        seconds={40}
        started={started}
        playing={playing}
        muted={muted}
        onTogglePlay={togglePlay}
        onToggleSound={toggleSound}
      />
    </div>
  );
}
