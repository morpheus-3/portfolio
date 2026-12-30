export function createSound(volume) {
  let context, bank;
  async function enable() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
      const master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const engine = context.createOscillator(), engineGain = context.createGain();
      const engineFilter = context.createBiquadFilter();
      engine.type = "sawtooth";
      engineFilter.type = "lowpass";
      engine.connect(engineFilter).connect(engineGain).connect(master);
      engine.start();
      const samples = context.createBuffer(1,context.sampleRate*2,context.sampleRate);
      const data = samples.getChannelData(0);
      let low = 0;
      for (let i=0;i<data.length;i++) {
        low = (low+Math.random()*.05-.025)/1.035;
        data[i] = low*3;
      }
      const noise = context.createBufferSource(), air = context.createBiquadFilter(), airGain = context.createGain();
      noise.buffer = samples; noise.loop = true;
      air.type = "bandpass"; air.Q.value = .65;
      noise.connect(air).connect(airGain).connect(master);
      noise.start();
      bank = {master,engine,engineGain,engineFilter,air,airGain};
    }
    await context.resume();
    return true;
  }
  function update(enabled, rpm, drift, speed, nitro, cover, indoor) {
    if (!bank) return;
    const now = context.currentTime;
    bank.master.gain.setTargetAtTime(enabled ? Number(volume.value)*.58 : 0,now,.08);
    bank.engine.frequency.setTargetAtTime(24+rpm*.019,now,.085);
    bank.engineFilter.frequency.setTargetAtTime(150+rpm*.118+(nitro?330:0),now,.09);
    bank.engineGain.gain.setTargetAtTime(rpm ? .105 + speed*.00024 : 0,now,.085);
    bank.air.frequency.setTargetAtTime((indoor?390:670)+drift*1400+speed*3,now,.13);
    bank.airGain.gain.setTargetAtTime(.041+drift*.26+speed*.00065+cover*.16,now,.13);
  }
  function cue(frequency, length=.13) {
    if (!bank) return;
    const now = context.currentTime;
    const tone=context.createOscillator(), gain=context.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(frequency,now);
    tone.frequency.exponentialRampToValueAtTime(frequency*.56,now+length);
    gain.gain.setValueAtTime(.17,now);
    gain.gain.exponentialRampToValueAtTime(.001,now+length);
    tone.connect(gain).connect(bank.master);
    tone.addEventListener("ended",()=>{tone.disconnect();gain.disconnect();},{once:true});
    tone.start(); tone.stop(now+length);
  }
  return {enable,update,cue};
}
