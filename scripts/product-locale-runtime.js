const item = JSON.parse(document.querySelector('#product-data').textContent);
const words = {
 zh:{docs:'文档',skip:'跳转到正文',setup:'安装',instructions:'使用说明',copy:'复制',copied:'✓ 已复制',license:'许可',profile:'作者',sourceAria:'源码'},
 en:{docs:'Docs',skip:'Skip to content',setup:'Setup',instructions:'Instructions',copy:'Copy',copied:'✓ Copied',license:'License',profile:'Profile',sourceAria:'Source'}
};
let language = localStorage.getItem('product-language:'+item.repo) === 'en' ? 'en' : 'zh';
const setLanguage = value => {
 language=value;const locale=item.locales[value],labels=words[value];
 document.documentElement.lang=value==='zh'?'zh-CN':'en';
 document.title=item.name+' — '+locale.summary+' | fzf';
 for(const field of document.querySelectorAll('[data-field]'))field.textContent=locale[field.dataset.field];
 for(const fact of document.querySelectorAll('[data-feature]'))fact.textContent=locale.features[Number(fact.dataset.feature)];
 for(const node of document.querySelectorAll('[data-label]')){
  const key=node.dataset.label;
  if(key==='sourceAria')node.setAttribute('aria-label',labels[key]);
  else node.textContent=labels[key==='setup'&&!item.command?'instructions':key];
 }
 for(const meta of document.querySelectorAll('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'))meta.content=locale.description;
 for(const meta of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]'))meta.content=document.title;
 document.querySelector('[aria-label="Install method"]')?.setAttribute('aria-label',value==='zh'?'安装方式':'Setup method');
 const control=document.querySelector('[data-copy]');
 control?.setAttribute('aria-label',item.command?(value==='zh'?'复制安装命令':'Copy setup command'):(value==='zh'?'打开使用说明':'Open setup instructions'));
 document.querySelector('.skip-link')?.setAttribute('aria-label',labels.skip);
 const home=document.querySelector('header a');home?.setAttribute('aria-label',item.name+(value==='zh'?' 首页':' home'));
 document.querySelector('[role=tablist]')?.setAttribute('aria-label',value==='zh'?'安装方式':'Setup method');
 const toggle=document.querySelector('#language-toggle');toggle.textContent=value==='zh'?'EN':'中文';toggle.setAttribute('aria-label',value==='zh'?'Switch to English':'切换到中文');
 localStorage.setItem('product-language:'+item.repo,value);
};
document.querySelector('#language-toggle').addEventListener('click',()=>setLanguage(language==='zh'?'en':'zh'));
document.querySelector('[data-copy]')?.addEventListener('click',async()=>{
 if(!item.command){window.open(item.docs,'_blank','noopener,noreferrer');return;}
 try{await navigator.clipboard.writeText(item.command);document.querySelector('[data-label=copy]').textContent=words[language].copied;}
 catch{document.querySelector('code').focus();}
});
setLanguage(language);
