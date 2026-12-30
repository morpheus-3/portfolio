const base=new URL("./videos/",import.meta.url);
const resource=(clip,extension)=>new URL(clip+extension,base).href;
const CLIPS=["garage-entry","ignition-race","driver-reveal","track-acceleration","checkpoint-racing"];
const FRAME_RATE=8;
const SHEET_COLUMNS=8;
const FRAME_WIDTH=320;
const FRAME_HEIGHT=180;
const MAX_FRAMES=32;
const now=()=>performance.now();

class Shot {
  constructor(name,host,schedule) {
    this.name=name;
    this.schedule=schedule;
    this.layer=document.createElement("div");
    this.layer.className="cinema-shot";
    this.layer.dataset.clip=name;
    this.layer.style.backgroundImage=`url("${resource(name,".webp")}")`;
    this.video=document.createElement("video");
    this.video.muted=true;
    this.video.defaultMuted=true;
    this.video.playsInline=true;
    this.video.disablePictureInPicture=true;
    this.video.disableRemotePlayback=true;
    this.video.preload="none";
    this.video.poster=resource(name,".webp");
    this.canvas=document.createElement("canvas");
    this.canvas.width=FRAME_WIDTH;
    this.canvas.height=FRAME_HEIGHT;
    this.layer.append(this.video,this.canvas);
    host.append(this.layer);
    this.context=this.canvas.getContext("2d",{alpha:false});
    this.preview=null;
    this.lastFrame=-1;
    this.sentAt=0;
    this.slow=0;
    this.pending=false;
    this.loaded=false;
    this.fallback=null;
    this.sheet=null;
    this.sheetState=null;
    this.wakeTimer=0;
    this.video.addEventListener("loadedmetadata",schedule);
    this.video.addEventListener("loadeddata",schedule);
    this.video.addEventListener("playing",()=>{
      if (this.preview&&this.loaded) this.layer.classList.add("has-video");
      this.schedule();
    });
    this.video.addEventListener("ended",schedule);
    this.video.addEventListener("timeupdate",()=>{
      if(this.preview&&!this.preview.finished) this.schedule();
    });
    this.video.addEventListener("seeked",()=>{
      if (!this.loaded) return;
      if (this.pending&&now()-this.sentAt>230) this.slow++;
      else this.slow=Math.max(0,this.slow-1);
      this.pending=false;
      clearTimeout(this.wakeTimer);
      this.wakeTimer=0;
      if(!this.fastScrub) this.layer.classList.remove("has-frames");
      this.layer.classList.add("has-video");
      if (this.slow>=3) this.useFrames();
      this.schedule();
    });
    this.video.addEventListener("error",()=>{if(this.loaded)this.useFrames();});
  }
  wake(delay) {
    clearTimeout(this.wakeTimer);
    this.wakeTimer=setTimeout(()=>{
      this.wakeTimer=0;
      this.schedule();
    },delay);
  }
  load() {
    if (this.loaded||this.fallback) return;
    this.video.preload="auto";
    this.video.src=resource(this.name,".mp4");
    this.loaded=true;
  }
  unload() {
    this.stopPreview();
    if (!this.loaded) return;
    clearTimeout(this.wakeTimer);
    this.wakeTimer=0;
    this.loaded=false;
    this.pending=false;
    this.slow=0;
    this.layer.classList.remove("has-video");
    this.video.pause();
    this.video.removeAttribute("src");
    this.video.preload="none";
    this.video.load();
  }
  loadFrames() {
    if(this.sheetState) return;
    this.sheetState="loading";
    const sheet=new Image();
    this.sheet=sheet;
    sheet.decoding="async";
    sheet.onload=()=>{
      this.sheetState="frames";
      if(this.fallback) this.fallback="frames";
      this.schedule();
    };
    sheet.onerror=()=>{
      this.sheetState="poster";
      if(this.fallback) this.fallback="poster";
      this.schedule();
    };
    sheet.src=resource(this.name,"-frames.webp");
  }
  useFrames() {
    if (this.fallback) return;
    const preview=this.preview;
    this.unload();
    this.preview=preview;
    this.loadFrames();
    this.fallback=this.sheetState;
  }
  drawFrame(seconds) {
    if(this.sheetState!=="frames") return;
    const index=Math.min(MAX_FRAMES-1,Math.max(0,Math.round(seconds*FRAME_RATE)));
    if (index!==this.lastFrame&&this.context) {
      this.context.drawImage(this.sheet,(index%SHEET_COLUMNS)*FRAME_WIDTH,Math.floor(index/SHEET_COLUMNS)*FRAME_HEIGHT,
        FRAME_WIDTH,FRAME_HEIGHT,0,0,FRAME_WIDTH,FRAME_HEIGHT);
      this.lastFrame=index;
    }
    this.layer.classList.add("has-frames");
  }
  stopPreview() {
    if (!this.preview) return;
    this.preview=null;
    this.video.pause();
  }
  playPreview(range) {
    if (this.preview?.range!==range) {
      this.stopPreview();
      this.preview={range,requested:false,startTime:null,finished:false};
    }
    const state=this.preview;
    if (state.finished) return false;
    const {start,end}=range;
    if (this.fallback) {
      if (this.fallback!=="frames") return false;
      state.startTime??=now();
      const frameTime=Math.min(end,start+(now()-state.startTime)/1000);
      this.advance(frameTime,false);
      state.finished=frameTime>=end;
      return !state.finished;
    }
    if (this.video.readyState<1) return false;
    if (!state.requested) {
      if (this.advance(start,false)) return false;
      state.requested=true;
      this.video.play().then(()=>{
        if(this.preview===state&&this.loaded) this.wake(Math.max(25,(end-this.video.currentTime)*1000));
      }).catch(()=>{
        if (this.preview===state && this.loaded) this.useFrames();
      });
    }
    if (this.video.currentTime>=end||this.video.ended) {
      state.finished=true;
      this.video.pause();
      return false;
    }
    return false;
  }
  advance(seconds,postersOnly) {
    if (postersOnly) {
      this.layer.classList.remove("has-video","has-frames");
      return false;
    }
    if (this.fallback==="frames") {
      this.drawFrame(seconds);
      return false;
    }
    if (this.fallback||this.video.readyState<1) return false;
    const stamp=now();
    if (this.pending) {
      if(stamp-this.sentAt>550) {
        this.useFrames();
        return false;
      }
      return true;
    }
    const target=Math.max(0,Math.min(this.video.duration-.05,seconds));
    if (Math.abs(this.video.currentTime-target)<.036) {
      if(this.video.readyState>=2) this.layer.classList.remove("has-frames");
      if (this.video.readyState>=2&&!this.layer.classList.contains("has-video")) this.layer.classList.add("has-video");
      return false;
    }
    if (stamp-this.sentAt<43) {
      if(!this.wakeTimer) this.wake(43-(stamp-this.sentAt));
      return true;
    }
    this.sentAt=stamp;
    this.pending=true;
    this.video.currentTime=target;
    this.wake(560);
    return true;
  }
}

export function makeFilmDeck(host,schedule) {
  const shots=new Map();
  let current=null,previous=null,releaseAt=0;
  let observersNear=new Set();
  const visibility=new Map();

  function get(name) {
    if (!CLIPS.includes(name)) return null;
    if (!shots.has(name)) shots.set(name,new Shot(name,host,schedule));
    return shots.get(name);
  }

  function trim(keep) {
    for (const [name,shot] of shots) if (!keep.has(name)) shot.unload();
  }

  function update({clip,time,next,postersOnly,paused,preview,fastScrub}) {
    const shot=get(clip);
    if (shot!==current) {
      previous?.layer.classList.remove("is-outgoing");
      previous=current;
      previous?.stopPreview();
      previous?.layer.classList.remove("is-current");
      previous?.layer.classList.add("is-outgoing");
      current=shot;
      current?.layer.classList.remove("is-outgoing");
      if(current) {
        host.append(current.layer);
        current.layer.classList.add("is-current");
      }
      releaseAt=now()+200;
    }
    if (!shot) {
      trim(new Set());
      return false;
    }
    if (postersOnly) {
      trim(new Set());
      shot.advance(time,true);
      return false;
    }
    shot.fastScrub=fastScrub;
    if (!preview||paused) shot.stopPreview();
    if(fastScrub&&!paused) {
      trim(new Set([clip,previous?.name]));
      shot.loadFrames();
      shot.drawFrame(time);
      return !!previous&&now()<releaseAt;
    }
    if (!paused) shot.load();
    const fading=!!previous&&now()<releaseAt;
    if (fading) trim(new Set([clip,previous.name]));
    else {
      previous?.layer.classList.remove("is-outgoing");
      previous=null;
      const warm=next&&next!==clip&&observersNear.has(next)&&!paused;
      trim(new Set(warm?[clip,next]:[clip]));
      if(warm) get(next).load();
    }
    const fallbackPlaying=!paused&&preview&&shot.playPreview(preview);
    if(!paused&&!preview) shot.advance(time,false);
    return fallbackPlaying||fading;
  }

  function observe(entries) {
    entries.forEach((entry)=>visibility.set(entry.target,entry.isIntersecting));
    observersNear=new Set([...visibility].filter(([,near])=>near).map(([node])=>node.dataset.preload));
    schedule();
  }

  function reset() {
    trim(new Set());
    for (const shot of shots.values()) shot.layer.classList.remove("is-current","is-outgoing","has-frames");
    current=previous=null;
  }

  function loading() {
    return !!current&&!current.fastScrub&&((current.loaded&&current.video.readyState<2&&!current.layer.classList.contains("has-video"))||current.fallback==="loading");
  }

  return {update,observe,reset,loading};
}
