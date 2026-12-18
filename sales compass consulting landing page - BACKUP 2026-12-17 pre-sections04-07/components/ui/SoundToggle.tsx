"use client";

import { useState, useEffect, useRef } from "react";
import { createAmbience } from "../../lib/ambience";

export default function SoundToggle() {
  const player = useRef<ReturnType<typeof createAmbience> | null>(null);
  const [playing,setPlaying] = useState(false);
  useEffect(() => () => {
    if (!player.current) return;
    clearTimeout(player.current.timer);
    player.current.audio.close();
    player.current = null;
  }, []);
  function toggle() {
    player.current ??= createAmbience();
    const {audio, gain, timer} = player.current;
    clearTimeout(timer);
    if (playing) player.current.timer = window.setTimeout(() => audio.suspend(), 950);
    else audio.resume();
    gain.gain.setTargetAtTime(playing ? 0 : .45, audio.currentTime, .16);
    setPlaying(!playing);
  }
  return <button id="sound" aria-label="Ocean sound" aria-pressed={playing} onClick={toggle}>
    <span className="bars" aria-hidden="true">{Array.from({length:7},(_,i)=><i key={i}/>)}</span>
    <span>Sound {playing ? "on" : "off"}</span>
  </button>;
}
