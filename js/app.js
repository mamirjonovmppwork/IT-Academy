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

  // ---------- Bepul dars: ariza formasi ----------
  (function(){
    var form = document.getElementById('trialForm');
    if(!form) return;

    var successBox = document.getElementById('trialSuccess');
    var msgBox = document.getElementById('trialFormMsg');
    var submitBtn = document.getElementById('trialSubmitBtn');
    var btnLabel = submitBtn.querySelector('.btn-label');
    var defaultLabel = btnLabel.textContent;

    // Loose but sane phone check: digits, spaces, +, -, () — 9 to 17 chars
    var PHONE_RE = /^\+?[0-9\s\-()]{9,17}$/;

    function setMsg(text, isError){
      msgBox.textContent = text || '';
      msgBox.classList.toggle('is-error', !!isError);
    }

    function setLoading(isLoading){
      submitBtn.disabled = isLoading;
      btnLabel.textContent = isLoading ? 'Yuborilmoqda...' : defaultLabel;
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();

      // Honeypot: if the hidden field got filled, it's a bot — drop silently.
      var hp = form.querySelector('#trialWebsite');
      if(hp && hp.value){ return; }

      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var course = form.course.value;

      if(name.length < 2){
        setMsg("Iltimos, ismingizni to'liq kiriting.", true);
        form.name.focus();
        return;
      }
      if(!PHONE_RE.test(phone)){
        setMsg("Telefon raqamni to'g'ri formatda kiriting.", true);
        form.phone.focus();
        return;
      }
      if(!course){
        setMsg('Iltimos, kursni tanlang.', true);
        form.course.focus();
        return;
      }

      setMsg('');
      setLoading(true);

      fetch('/api/send-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, phone: phone, course: course, website: hp ? hp.value : '' })
      })
      .then(function(res){
        if(!res.ok) throw new Error('bad_status');
        return res.json();
      })
      .then(function(data){
        if(!data || !data.ok) throw new Error('bad_response');
        form.hidden = true;
        successBox.hidden = false;
      })
      .catch(function(){
        setMsg("Xatolik yuz berdi. Iltimos qayta urinib ko'ring yoki qo'ng'iroq qiling: +998 94 045 07 60", true);
        setLoading(false);
      });
    });
  })();