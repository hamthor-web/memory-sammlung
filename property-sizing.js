/* Each view scales its own visible content while its controls stay in the page flow. */
(function(){
 'use strict';
 const template=document.getElementById('propertySizeControls');
 const panels=Array.from(document.querySelectorAll('.property-size'));
 const readingDialogs=['cardPreview','successReading'].map(id=>document.getElementById(id));
 for(const panel of panels){
  const view=panel.closest('section');
  panel.append(template.content.cloneNode(true));
  for(const row of panel.querySelectorAll('[data-size-control]')){
   const textSize=row.dataset.sizeControl==='font';
   const label=textSize?'Schriftgröße':panel.dataset.sizeLabel;
   const property=textSize?'--button-zoom':view.id==='start'?'--menu-size':'--field-zoom';
   const [smaller,reset,larger]=row.querySelectorAll('button');
   let size=10;
   row.querySelector('strong').textContent=label;
   row.setAttribute('aria-label',label);
   smaller.setAttribute('aria-label',label+' verkleinern');
   larger.setAttribute('aria-label',label+' vergrößern');
   function apply(){
    view.style.setProperty(property,size/10);
    if(textSize&&view.id==='start')document.getElementById('puzzleImageDialog').style.setProperty(property,size/10);
    if(textSize&&view.id==='game'){
     for(const dialog of readingDialogs)dialog.style.setProperty(property,size/10);
    }
    reset.textContent=size*10+' %';
    reset.setAttribute('aria-label',label+': '+reset.textContent+'. Auf 100 Prozent zurücksetzen');
    smaller.disabled=size===8;
    larger.disabled=size===20;
   }
   row.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const step=Number(button.dataset.sizeStep);
    size=step?size+step:10;
    apply();
   });
   apply();
  }
 }
 window.CollectionGameNavigation.openSizing=()=>{
  const panel=panels.find(entry=>!entry.closest('section').hidden);
  if(!panel)return;
  panel.open=true;
  const summary=panel.querySelector('summary');
  summary.focus({preventScroll:true});
  summary.scrollIntoView({block:'nearest'});
 };
})();
