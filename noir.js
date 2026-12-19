(() => {
  'use strict';
  const root = document.querySelector('.live');
  const view = document.querySelector('#noir-live');
  const pointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const tabs=Array.from(document.querySelectorAll('.view-tab'));
  const detailsTitle=document.querySelector('#details-title');
  const status=document.querySelector('#inspect-state');
  const detailsPanel=document.querySelector('#panel-details');
  const overviewPanel=document.querySelector('#panel-overview');
  const partLabels = Object.freeze({
    body:'Кузов',hood:'Капот',doors:'Двери Gullwing',lights:'Фары',engine:'Двигатель',chassis:'Шасси',
    exhaust:'Выпуск',wheels:'Колёса',brakes:'Тормоза',cabin:'Салон',reset:'Исходный вид'
  });
  const partButtons=Array.from(detailsPanel.querySelectorAll('[data-part]'));
  function chooseTab(name,{scroll=true,focus=false}={}) {
    const details=name==='details';
    overviewPanel.hidden=details;
    detailsPanel.hidden=!details;
    for(const tab of tabs) {
      const selected=tab.id===(details?'tab-details':'tab-overview');
      tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
      if(focus && selected)tab.focus({preventScroll:true});
    }
    if(scroll) (details ? detailsPanel : root).scrollIntoView({block:'start'});
  }
  for(const [index,tab] of tabs.entries()) {
    tab.addEventListener('click',() => chooseTab(tab.id.slice(4)));
    tab.addEventListener('keydown',event => {
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+1)%tabs.length;
      chooseTab(tabs[next].id.slice(4),{focus:true});
    });
  }
  document.querySelector('#jump-details').addEventListener('click',() => {
    chooseTab('details');
    detailsTitle.focus({preventScroll:true});
  });
  let ready=false,pending=null,timeout=0;
  function showState(value) { status.textContent=value; }
  function relay(part) {
    if(location.origin==='null' || !view.contentWindow)return;
    view.contentWindow.postMessage({type:'noir:inspect',part},location.origin);
  }
  for(const button of partButtons) {
    if(button.dataset.part!=='reset') button.setAttribute('aria-pressed','false');
    button.addEventListener('click',() => {
      const part=button.dataset.part;
      if(!Object.hasOwn(partLabels,part))return;
      clearTimeout(timeout);
      pending=part;
      for(const row of partButtons) {
        if(row.dataset.part!=='reset')row.setAttribute('aria-pressed',String(row===button));
      }
      showState((ready?'Показываем: ':'Открываем: ')+partLabels[part]);
      root.focus({preventScroll:true});root.scrollIntoView({block:'start'});
      relay(part);
      timeout=setTimeout(() => {
        if(pending!==part)return;
        showState('Выберите деталь ещё раз, когда 3D-модель загрузится.');
      },3800);
    });
  }
  window.addEventListener('message',event => {
    if(event.origin!==location.origin || event.source!==view.contentWindow || !event.data || typeof event.data!=='object')return;
    const {type,part}=event.data;
    if(type==='noir:ready') {
      ready=true;
      if(pending)relay(pending);
      return;
    }
    if(part!==pending || !Object.hasOwn(partLabels,part))return;
    if(type==='noir:inspected' || type==='noir:inspect-error') {
      clearTimeout(timeout);pending=null;
      showState(type==='noir:inspected' ? partLabels[part] : 'Не удалось показать эту деталь. Попробуйте ещё раз.');
    }
  });

  let lastDoc, raf=0, xy=null;
  function place(event) {
    if (!pointer.matches || event.pointerType === 'touch') return;
    xy=[event.clientX,event.clientY];
    if (raf) return;
    raf=requestAnimationFrame(() => {
      raf=0;
      if (!xy) return;
      root.classList.add('has-pointer');
      root.style.setProperty('--spot-x',xy[0].toFixed(1)+'px');
      root.style.setProperty('--spot-y',xy[1].toFixed(1)+'px');
    });
  }
  function hide() { xy=null; root.classList.remove('has-pointer'); }
  function bind() {
    try {
      const current=view.contentDocument;
      if(!current || current===lastDoc || current.URL==='about:blank')return;
      lastDoc=current;
      current.addEventListener('pointermove',place,{passive:true});
      current.documentElement.addEventListener('pointerleave',hide,{passive:true});
    } catch { /* Full 3D controls remain available if interaction cannot be relayed. */ }
  }
  view.addEventListener('load',() => {bind();if(pending)relay(pending);});
  bind();
  view.addEventListener('pointerleave',hide,{passive:true});
  if (pointer.addEventListener) pointer.addEventListener('change',() => {if(!pointer.matches)hide();});
})();
