/* Lucy Blindness executor: persistent, click-through screen overlays. */
(() => {
  "use strict";
  const ROOT=window;
  if(!ROOT.LucySUBFeatures){console.error("[Lucy Blindness] SUB composer unavailable.");return;}
  ROOT.LucySUBFeatures.registerModule({
    id:"blindness",
    register(listener){
      let state={blurEnabled:false,blackoutEnabled:false,blurCoverage:"room",blackoutCoverage:"room",blurStrength:50,blackoutOpacity:100,blurColor:"#000000"};
      let style=null,blurLayer=null,blackoutLayer=null,observer=null,resizeObserver=null,refreshTimer=null,closed=false,unregister=null;
      const validCoverage=v=>["room","chat","both"].includes(v)?v:"room";
      function findChatRect(){
        const selectors=["#ChatRoomChatLog","#ChatRoomChatLogContainer","#ChatRoomChat","[id*='ChatRoomChatLog']","[class*='ChatRoomChatLog']"];
        for(const selector of selectors){
          const n=document.querySelector(selector);if(!n)continue;
          const r=n.getBoundingClientRect();if(r.width>80&&r.height>80)return r;
        }
        return null;
      }
      function getRegions(){
        const w=window.innerWidth,h=window.innerHeight,chat=findChatRect();
        if(chat){
          const left=Math.max(0,Math.min(w,chat.left)),right=Math.max(0,Math.min(w,chat.right));
          const top=Math.max(0,Math.min(h,chat.top)),bottom=Math.max(0,Math.min(h,chat.bottom));
          return {chat:{left,top,width:Math.max(0,right-left),height:Math.max(0,bottom-top)},room:{left:0,top:0,width:Math.max(0,left),height:h}};
        }
        // Bondage Club may render chat inside its main canvas. In that case
        // use the standard right-hand chat pane proportion, recalculated from viewport.
        const split=Math.round(w*0.70);
        return {room:{left:0,top:0,width:split,height:h},chat:{left:split,top:0,width:w-split,height:h}};
      }
      function applyLayer(node,coverage,regions){
        const r=regions[coverage];
        node.style.display=state.blurEnabled||state.blackoutEnabled?"block":"none";
        if(!r)return;
        Object.assign(node.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
      }
      function render(){
        if(closed||!blurLayer||!blackoutLayer)return;
        const regions=getRegions();
        blurLayer.style.display=state.blurEnabled&&state.blurStrength>0?"block":"none";
        const br=state.blurCoverage==="both"?{left:0,top:0,width:innerWidth,height:innerHeight}:regions[state.blurCoverage];
        if(br)Object.assign(blurLayer.style,{left:br.left+"px",top:br.top+"px",width:br.width+"px",height:br.height+"px",backdropFilter:"blur("+((state.blurStrength/100)*36)+"px)","-webkit-backdrop-filter":"blur("+((state.blurStrength/100)*36)+"px)",backgroundColor:state.blurColor+"33"});
        blackoutLayer.style.display=state.blackoutEnabled&&state.blackoutOpacity>0?"block":"none";
        const kr=state.blackoutCoverage==="both"?{left:0,top:0,width:innerWidth,height:innerHeight}:regions[state.blackoutCoverage];
        if(kr)Object.assign(blackoutLayer.style,{left:kr.left+"px",top:kr.top+"px",width:kr.width+"px",height:kr.height+"px",backgroundColor:"rgba(0,0,0,"+(state.blackoutOpacity/100)+")"});
      }
      function mount(){
        if(blurLayer)return;
        style=document.createElement("style");style.textContent="#lucy-blindness-blur,#lucy-blindness-blackout{position:fixed;display:none;pointer-events:none!important;z-index:2147483000;box-sizing:border-box;}#lucy-blindness-blur{backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0);transition:backdrop-filter .08s;}#lucy-blindness-blackout{transition:background-color .08s;}";
        blurLayer=document.createElement("div");blurLayer.id="lucy-blindness-blur";
        blackoutLayer=document.createElement("div");blackoutLayer.id="lucy-blindness-blackout";
        document.documentElement.append(style,blurLayer,blackoutLayer);
        window.addEventListener("resize",render,true);
        observer=new MutationObserver(render);observer.observe(document.documentElement,{childList:true,subtree:true});
        if(typeof ResizeObserver==="function"){resizeObserver=new ResizeObserver(render);for(const n of document.querySelectorAll("canvas"))resizeObserver.observe(n);}
        refreshTimer=setInterval(render,1000);
      }
      function unmount(){
        if(refreshTimer!==null)clearInterval(refreshTimer);refreshTimer=null;
        observer?.disconnect();observer=null;resizeObserver?.disconnect();resizeObserver=null;
        window.removeEventListener("resize",render,true);
        blurLayer?.remove();blackoutLayer?.remove();style?.remove();
        blurLayer=blackoutLayer=style=null;
      }
      function cleanColor(v){return /^#[0-9a-f]{6}$/i.test(v)?v:"#000000";}
      unregister=listener.registerCommand("blindness.set",payload=>{
        if(!payload||typeof payload!=="object"||Array.isArray(payload))throw new TypeError("Blindness settings must be an object.");
        if(typeof payload.blurEnabled!=="boolean"||typeof payload.blackoutEnabled!=="boolean")throw new TypeError("Effect toggles must be boolean.");
        const num=(v,name)=>{const n=Number(v);if(!Number.isFinite(n))throw new TypeError(name+" must be a number.");return Math.max(0,Math.min(100,Math.round(n)));};
        state={blurEnabled:payload.blurEnabled,blackoutEnabled:payload.blackoutEnabled,blurCoverage:validCoverage(payload.blurCoverage),blackoutCoverage:validCoverage(payload.blackoutCoverage),blurStrength:num(payload.blurStrength,"Blur strength"),blackoutOpacity:num(payload.blackoutOpacity,"Blackout opacity"),blurColor:cleanColor(payload.blurColor)};
        if(state.blurEnabled||state.blackoutEnabled){mount();render();}else unmount();
        return {...state};
      });
      return()=>{closed=true;unregister?.();unmount();};
    }
  });
  console.info("[Lucy Blindness] SUB executor registered.");
})();