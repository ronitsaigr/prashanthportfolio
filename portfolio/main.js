const root=document.documentElement
const toggle=document.querySelector('.theme')
function setTheme(dark) {
  root.dataset.theme=dark ? 'dark' : 'light'
  toggle.setAttribute('aria-pressed',String(dark))
  document.querySelector('meta[name=theme-color]').content=dark ? '#141414' : '#f9f9f6'
}
setTheme(root.dataset.theme==='dark')
toggle.addEventListener('click',()=>{
  setTheme(root.dataset.theme!=='dark')
  try { localStorage.setItem('pr-theme',root.dataset.theme) } catch {}
})

const menu=document.querySelector('.menu')
const nav=document.querySelector('#nav')
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.addEventListener('click',()=>{
  setMenu(!nav.classList.contains('open'))
  if(nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll:true})
})
document.addEventListener('click',event=>{if(!menu.contains(event.target)) setMenu(false)})
document.addEventListener('focusin',event=>{if(!event.target.closest('.bar')) setMenu(false)})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){
    setMenu(false)
    menu.focus()
  }
})

// Use ordinary fragment links for shareable projects, including browser Back.
const stories=document.querySelector('#stories')
const dialog=document.querySelector('#case')
const content=document.querySelector('#case-content')
const legacy={'#capacity':'#founders','#attribution':'#projects','#faq':'#services','#/work/orgmanager':'#orgmanager','#/work/personal-ai-os':'#projects','#work':'#projects'}
if(dialog.showModal){
  root.classList.add('has-dialog')
  for(const card of document.querySelectorAll('.card')){
    card.addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
      event.preventDefault()
      history.pushState({project:card.hash},'',card.hash)
      syncProject()
    })
  }
}
function syncProject(){
  const hash=legacy[location.hash] || location.hash
  if(dialog.open && content.firstElementChild.dataset.slug===hash.slice(1)) return
  const article=document.getElementById(hash.slice(1))
  const wasOpen=dialog.open
  if(dialog.open) {
    dialog.close()
    const old=content.firstElementChild
    old.id=old.dataset.slug
    old.querySelector('h2').removeAttribute('id')
    stories.append(old)
  }
  if(article && article.parentElement===stories && dialog.showModal){
    // A native hash scroll must not skip the beginning of a directly linked dialog.
    article.dataset.slug=article.id
    article.removeAttribute('id')
    content.append(article)
    article.querySelector('h2').id='case-title'
    dialog.showModal()
    dialog.scrollTop=0
  } else if (article && (legacy[location.hash] || !article.closest('#stories'))) {
    if (article.matches('details')) article.open=true
    if(location.hash==='#contact') document.querySelector('#contact').focus({preventScroll:true})
    if(!wasOpen || hash!=='#projects') article.scrollIntoView()
  }
}
function closeProject(){
  const trigger=document.querySelector('#projects a[href="#'+content.firstElementChild.dataset.slug+'"]')
  if(history.state?.project===location.hash) {
    history.back()
    return
  }
  history.replaceState(null,'','#projects')
  syncProject()
  trigger?.focus({preventScroll:true})
  trigger?.scrollIntoView({block:'center'})
}
dialog.querySelector('.case-head button').addEventListener('click',closeProject)
dialog.addEventListener('cancel',e=>{e.preventDefault();closeProject()})
dialog.addEventListener('click',e=>{
  if(e.target!==dialog) return
  const {left,right,top,bottom}=dialog.getBoundingClientRect()
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom) closeProject()
})
window.addEventListener('hashchange',syncProject)
for(const demo of document.querySelectorAll('.demo')){
  const controls=demo.querySelectorAll('.switches button')
  const panels=demo.querySelectorAll('.panels > *')
  controls.forEach((button,index)=>button.addEventListener('click',()=>{
    controls.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(i===index))
      panels[i].hidden=i!==index
    })
  }))
}

const questions=document.querySelectorAll('.questions button')
function showAnswer(selected){
  for(const button of questions){
    const active=button===selected
    button.setAttribute('aria-pressed',String(active))
    document.getElementById(button.getAttribute('aria-controls')).hidden=!active
  }
}
for(const question of questions) question.addEventListener('click',()=>showAnswer(question))
showAnswer(questions[0])

const form=document.querySelector('form')
let draft=''
for(const link of document.querySelectorAll('[data-topic]')){
  link.addEventListener('click',()=>{
    form.elements.interest.value=link.dataset.topic
    const project=link.closest('article')?.querySelector('h2')?.textContent.replace(/\.$/,'')
    const message=form.elements.message
    if(!message.value.trim() || message.value===draft){
      const question=link.closest('.answer')?.querySelector('.prompt')?.textContent
      draft=question ? question+'\n\nHere’s what’s happening on our team.\n' :
        project ? 'I’d like to discuss a project similar to '+project+'.\n\n' : ''
      message.value=draft
    }
  })
}
if(new URLSearchParams(location.search).get('sent')==='1'){
  document.querySelector('#success').hidden=false
  history.replaceState(null,'','#contact')
}
syncProject()

const links=Array.from(nav.querySelectorAll('a'))
const sections=links.map(a=>document.querySelector(a.hash))
function highlight(){
  let i=-1
  sections.forEach((section,index)=>{if(section.getBoundingClientRect().top<=innerHeight*.28) i=index})
  const end=document.querySelector('#contact').getBoundingClientRect().top<=innerHeight*.28
  links.forEach((link,k)=>{
    if(k===i && !end) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
let pending=false
window.addEventListener('scroll',()=>{
  if(pending) return
  pending=true
  requestAnimationFrame(()=>{highlight();pending=false})
},{passive:true})
highlight()
