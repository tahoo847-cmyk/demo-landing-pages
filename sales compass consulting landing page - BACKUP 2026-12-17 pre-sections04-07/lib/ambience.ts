export function createAmbience() {
  const audio = new AudioContext();
  const buffer = audio.createBuffer(2, audio.sampleRate*9, audio.sampleRate);
  for (let i=0; i<2; i++) {
    const samples = buffer.getChannelData(i);
    let last = 0;
    for(let j=0; j<samples.length; j++) {
      last = .982*last + .043*(Math.random()-.5);
      samples[j] = last;
    }
  }
  const gain = audio.createGain();
  gain.gain.value = 0;
  gain.connect(audio.destination);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const tide = audio.createGain();
  tide.gain.value = .55;
  const cycle = audio.createOscillator();
  const amplitude = audio.createGain();
  amplitude.gain.value = .36;
  cycle.frequency.value = .128;
  cycle.connect(amplitude).connect(tide.gain);
  source.connect(tide).connect(gain);
  source.start();
  cycle.start();
  return { audio, gain, timer: undefined as number | undefined };
}
