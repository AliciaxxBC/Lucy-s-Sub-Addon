/* Lucy Blindness control: persistent overlay settings for the selected listener. */
(() => {
  "use strict";
  const ROOT=window;
  if(!ROOT.LucyControlPanel){console.error("[Lucy Blindness] Control panel unavailable.");return;}
  ROOT.LucyControlPanel.registerControl({
    id:"blindness",title:"Blindness",
    description:"Apply persistent blur and blackout overlays to the listener's room and/or chat.",
    keywords:["blindness","blur","blackout","overlay","opacity","obscure","screen"],
    mount(context,workspace){
      const state={blurEnabled:false,blackoutEnabled:false,blurCoverage:"room",blackoutCoverage:"room",blurStrength:50,blackoutOpacity:100,blurColor:"#000000"};
      let selectedId=null,lastOnline=false;
      const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
      const root=el("div","lucy-blindness"),target=el("div","lucy-control-target","No listener selected."),status=el("p","lucy-control-state","Choose a listener.");
      const controls={};
      const style=el("style");
      style.textContent=`
        .lucy-blindness{display:grid;gap:12px;color:#f8eaf2}
        .lb-card{background:#171019;border:1px solid #63334f;border-radius:10px;padding:13px;display:grid;gap:10px}
        .lb-heading{font-size:14px;font-weight:800;color:#ff9bcc}
        .lb-toggle-row,.lb-value-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
        .lb-toggle{accent-color:#e879b1;width:18px;height:18px}
        .lb-coverage{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
        .lb-choice{border:1px solid #68415a;border-radius:7px;padding:8px 4px;background:#100c11;color:#eacddd;cursor:pointer;font-size:11px}
        .lb-choice[aria-pressed=true]{background:#512541;border-color:#ff9bcc;color:#fff}
        .lb-range{width:100%;accent-color:#e879b1}
        .lb-number{width:76px;box-sizing:border-box;background:#100c11;color:#ffe4f1;border:1px solid #68415a;border-radius:7px;padding:7px}
        .lb-color{width:48px;height:32px;background:transparent;border:0}
        .lb-caption{font-size:11px;color:#ad98a7;line-height:1.45}
      `;
      function field(label,control){const wrap=el("div","");const l=el("div","lb-value-row");l.append(el("span","lb-heading",label),control);wrap.append(l);return wrap;}
      function makeToggle(key,label,desc){
        const row=el("label","lb-toggle-row"),copy=el("div","");copy.append(el("div","lb-heading",label),el("div","lb-caption",desc));
        const input=el("input","lb-toggle");input.type="checkbox";input.checked=state[key];input.addEventListener("change",()=>{state[key]=input.checked;send(true);});controls[key]=input;row.append(copy,input);return row;
      }
      function makeCoverage(key){
        const wrap=el("div","lb-coverage");
        for(const [value,label] of [["room","Room"],["chat","Chat"],["both","Both"]]){
          const b=el("button","lb-choice",label);b.type="button";b.setAttribute("aria-pressed",String(state[key]===value));
          b.addEventListener("click",()=>{state[key]=value;for(const x of wrap.children)x.setAttribute("aria-pressed",String(x===b));send(true);});wrap.append(b);
        }return wrap;
      }
      function makePercent(key,label,max=100){
        const wrap=el("div","");const head=el("div","lb-value-row");head.append(el("span","lb-heading",label));
        const number=el("input","lb-number");number.type="number";number.min="0";number.max=String(max);number.step="1";number.value=String(state[key]);number.setAttribute("aria-label",label+" percentage");head.append(number);
        const range=el("input","lb-range");range.type="range";range.min="0";range.max=String(max);range.step="1";range.value=String(state[key]);
        const set=v=>{const n=Math.max(0,Math.min(max,Math.round(Number(v)||0)));state[key]=n;range.value=String(n);number.value=String(n);};
        range.addEventListener("input",()=>{set(range.value);send(false);});range.addEventListener("change",()=>send(true));
        number.addEventListener("input",()=>{if(number.value!=="")set(number.value);});
        number.addEventListener("change",()=>{set(number.value);send(true);});
        wrap.append(head,range);return wrap;
      }
      const blur=el("section","lb-card");blur.append(el("div","lb-heading","Blur"),makeToggle("blurEnabled","Enable blur","Applies a backdrop blur to the selected area."),field("Coverage",makeCoverage("blurCoverage")),makePercent("blurStrength","Blur strength"));
      const blackout=el("section","lb-card");blackout.append(el("div","lb-heading","Blackout"),makeToggle("blackoutEnabled","Enable blackout","Adds a black overlay; percentage controls its opacity."),field("Coverage",makeCoverage("blackoutCoverage")),makePercent("blackoutOpacity","Blackout opacity"));
      const color=el("input","lb-color");color.type="color";color.value=state.blurColor;color.addEventListener("input",()=>{state.blurColor=color.value;send(false);});color.addEventListener("change",()=>send(true));
      blur.append(field("Blur tint colour",color));
      root.append(target,blur,blackout,status,el("p","lb-caption","Effects remain active on the listener until changed or disabled by the controller. Overlays are click-through. Room/chat bounds are detected from the game layout where possible."));
      workspace.append(style,root);
      function payload(){return {...state};}
      function update(){
        const p=context.getSelectedParticipant();target.textContent=p?"Controlling: "+(p.label||p.id)+" · ID "+p.id:"No listener selected.";
        const disabled=!p||!p.online;for(const c of Object.values(controls))c.disabled=disabled;
      }
      function send(save){
        const p=context.getSelectedParticipant();if(!p||!p.online){status.textContent="Select an online listener first.";return;}
        if(save)context.setSetting("state",payload(),p.id);
        status.textContent="Sending Blindness settings…";
        try{context.sendCommand("blindness.set",payload(),p.id);}catch(e){status.textContent="Could not send settings: "+(e.message||e);}
      }
      function load(p){
        selectedId=p?.id||null;lastOnline=!!p?.online;
        const saved=p?context.getSetting("state",null,p.id):null;
        if(saved){Object.assign(state,{blurEnabled:saved.blurEnabled===true,blackoutEnabled:saved.blackoutEnabled===true,blurCoverage:["room","chat","both"].includes(saved.blurCoverage)?saved.blurCoverage:"room",blackoutCoverage:["room","chat","both"].includes(saved.blackoutCoverage)?saved.blackoutCoverage:"room",blurStrength:Math.max(0,Math.min(100,Number(saved.blurStrength)||0)),blackoutOpacity:Math.max(0,Math.min(100,Number(saved.blackoutOpacity)||0)),blurColor:/^#[0-9a-f]{6}$/i.test(saved.blurColor||"")?saved.blurColor:"#000000"});}
        for(const k of Object.keys(controls))controls[k].checked=state[k];
        const ranges=root.querySelectorAll(".lb-range");const nums=root.querySelectorAll(".lb-number");
        ranges[0].value=String(state.blurStrength);nums[0].value=String(state.blurStrength);ranges[1].value=String(state.blackoutOpacity);nums[1].value=String(state.blackoutOpacity);color.value=state.blurColor;
        for(const group of root.querySelectorAll(".lb-coverage")){const key=group===blur.querySelector(".lb-coverage")?"blurCoverage":"blackoutCoverage";for(const b of group.children)b.setAttribute("aria-pressed",String(b.textContent.toLowerCase()===state[key]));}
        update();
        if(p?.online){send(false);status.textContent=saved?"Restoring saved Blindness settings…":"Applying current Blindness settings…";}
        else status.textContent=p?"Listener offline. Settings will apply when connected.":"Choose a listener.";
      }
      const off=context.onSelectionChange(load),offResponse=context.onResponse(m=>{if(m.command==="blindness.set"&&String(m.from)===String(selectedId))status.textContent=m.status==="ok"?"Blindness settings applied on listener.":"Could not apply Blindness: "+(m.error?.message||m.status);});
      load(context.getSelectedParticipant());
      const timer=setInterval(()=>{const p=context.getSelectedParticipant();if((p?.id||null)!==selectedId||!!p?.online!==lastOnline)load(p);},1000);
      return()=>{clearInterval(timer);off?.();offResponse?.();style.remove();};
    }
  });
  console.info("[Lucy Blindness] DOM control registered.");
})();