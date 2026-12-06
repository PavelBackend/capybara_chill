// Route local synth output through a shared mute gain. Suspended notes are not
// accumulated, so enabling sound cannot replay an old burst of queued effects.
(()=>{let enabled=true;const masters=new WeakMap(),gains=[];const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(...args){if(args[0]===this.context.destination){let master=masters.get(this.context);if(!master){master=this.context.createGain();master.gain.value=enabled?.55:0;connect.call(master,this.context.destination);masters.set(this.context,master);gains.push(master);}args[0]=master;}return connect.apply(this,args);};
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==new URL(document.baseURI).origin||e.data?.type!=='capy-sound')return;enabled=Boolean(e.data.enabled);for(const gain of gains)gain.gain.setValueAtTime(enabled?.55:0,gain.context.currentTime);});})();
