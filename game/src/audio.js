export class WorkshopAudio {
 constructor(){this.context=null;this.muted=false;this.last=0}
 unlock(){if(!this.context){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio)this.context=new Audio()}this.context?.resume()}
 tone(frequency,duration,volume,type='sine',end=40){if(!this.context||this.muted)return;const t=this.context.currentTime,o=this.context.createOscillator(),g=this.context.createGain();o.type=type;o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.context.destination);o.start(t);o.stop(t+duration)}
 impact(power){if(!this.context||this.context.currentTime-this.last<.055)return;this.last=this.context.currentTime;this.tone(80+power*.18,.12,Math.min(.12,power/5000),'triangle')}
 boing(){this.tone(450,.45,.09,'sine',95)}
 pop(){this.tone(140,.3,.18,'sawtooth',25)}
}
