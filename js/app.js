
// Accordion for course cards
  document.querySelectorAll('.course-tab').forEach(function(tab){
    tab.addEventListener('click', function(){
      var card = tab.closest('.course-card');
      var body = card.querySelector('.course-body');
      var isOpen = card.classList.contains('open');

      document.querySelectorAll('.course-card.open').forEach(function(openCard){
        if(openCard !== card){
          openCard.classList.remove('open');
          openCard.querySelector('.course-body').style.maxHeight = null;
        }
      });

      if(isOpen){
        card.classList.remove('open');
        body.style.maxHeight = null;
      } else {
        card.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  // Open first course by default on larger screens
  if(window.innerWidth > 768){
    var firstTab = document.querySelector('.course-tab');
    if(firstTab) firstTab.click();
  }

  // Scroll reveal
  var revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  // Recalculate open accordion height on resize (in case content reflows)
  window.addEventListener('resize', function(){
    document.querySelectorAll('.course-card.open .course-body').forEach(function(body){
      body.style.maxHeight = body.scrollHeight + 'px';
    });
  });