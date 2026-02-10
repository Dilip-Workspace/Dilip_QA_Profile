// Minimal scripts for the portfolio
document.addEventListener('DOMContentLoaded',function(){
  // insert current year
  const y=document.getElementById('year');if(y) y.textContent=new Date().getFullYear();

  // smooth scroll for internal links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',function(e){
      const target=document.querySelector(this.getAttribute('href'));
      if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}
    });
  });
});
