/* The parent owns earned progress. The embedded garden only displays and replays it. */
(function(){'use strict';
const section=document.getElementById('syn-garden'),frame=document.getElementById('syn-garden-frame');let finish=()=>{},active=false;
function stop(){active=false;section.hidden=true;frame.contentWindow.location.replace('about:blank');}
document.getElementById('syn-garden-close').onclick=()=>{if(!active)return;stop();finish();};
window.SynonymGarden={open(state,{fresh=false,ownerName='',onClose=()=>{}}={}){finish=onClose;active=true;section.hidden=false;document.getElementById('syn-garden-owner').textContent='Garten von '+ownerName;const q=new URLSearchParams({count:state.count,integrated:'1',font:String(parseFloat(getComputedStyle(section).getPropertyValue('--fontzoom'))||1)});if(fresh)q.set('new','1');frame.contentWindow.location.replace('verrueckter-garten/index.html?'+q);document.getElementById('syn-garden-close').focus({preventScroll:true});scrollTo(0,0);},stop};
})();
