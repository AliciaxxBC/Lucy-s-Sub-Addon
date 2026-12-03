/* Lucy Luck executor: applies weighting to this listener's outgoing ActionDice messages. */
(() => {
  "use strict";
  const ROOT=window;
  if(!ROOT.LucySUBFeatures){console.error("[Lucy Luck] SUB feature composer is not loaded.");return;}
  ROOT.LucySUBFeatures.registerModule({
    id:"luck",
    register(listener){
      const originalSend=ROOT.ServerSend;
      if(typeof originalSend!=="function")throw new Error("ServerSend is unavailable.");
      let enabled=false,luck=0;
      function weightedRoll(sides){
        if(!enabled||luck===0)return Math.floor(Math.random()*sides)+1;
        const m=1+luck/100,u=Math.random();
        const x=m>=1?Math.pow(u,1/m):1-Math.pow(1-u,m);
        return Math.min(sides,Math.max(1,Math.floor(x*sides)+1));
      }
      function modifyDice(message,data){
        if(!enabled||message!=="ChatRoomChat"||data?.Content!=="ActionDice"||!Array.isArray(data.Dictionary))return;
        const type=data.Dictionary.find(item=>item?.Tag==="DiceType");
        const result=data.Dictionary.find(item=>item?.Tag==="DiceResult");
        if(!type||!result)return;
        const match=/^(\d+)D(\d+)$/i.exec(type.Text||"");
        if(!match)return;
        const count=Number(match[1]),sides=Number(match[2]);
        if(!Number.isInteger(count)||count<1||count>100||!Number.isInteger(sides)||sides<2||sides>100)return;
        const rolls=Array.from({length:count},()=>weightedRoll(sides));
        const total=rolls.reduce((a,b)=>a+b,0);
        if(count>1){rolls.sort((a,b)=>a-b);result.Text=rolls.join(",")+" = "+total;}
        else result.Text=String(total);
      }
      function patchedSend(message,data,...rest){
        try{modifyDice(message,data);}catch(error){console.error("[Lucy Luck]",error);}
        return originalSend.call(this,message,data,...rest);
      }
      ROOT.ServerSend=patchedSend;
      if(ROOT.ServerSend!==patchedSend)throw new Error("Could not install the dice sender hook.");
      const unregister=listener.registerCommand("luck.set",payload=>{
        if(!payload||typeof payload.enabled!=="boolean")throw new TypeError("Luck enabled state must be true or false.");
        const next=Number(payload.luck);
        if(!Number.isInteger(next)||next< -99||next>10000)throw new RangeError("Luck must be an integer from -99 to +10,000.");
        enabled=payload.enabled;
        luck=next;
        return {enabled,luck,multiplier:1+luck/100};
      });
      return()=>{
        enabled=false;luck=0;
        unregister?.();
        if(ROOT.ServerSend===patchedSend)ROOT.ServerSend=originalSend;
      };
    }
  });
  console.info("[Lucy Luck] SUB executor registered.");
})();