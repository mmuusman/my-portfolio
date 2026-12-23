const myForm = document.querySelector('.actual-form');

myForm.addEventListener('submit', function(event) {
    event.preventDefault(); 
    const userName = document.getElementById('name').value;
    let note = myForm.querySelector('.preview-status');
    if (!note) {
        note = document.createElement('p');
        note.className = 'preview-status';
        note.style.cssText = 'margin-top:10px;font-size:14px;color:#0f766e;font-weight:600;';
        myForm.appendChild(note);
    }
    note.textContent = "Thank you " + userName + "! Your message has been sent.";
    myForm.reset();
});

const myHeader = document.querySelector('.header');

window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
        myHeader.classList.add('nav-scrolled');
    } else {
        myHeader.classList.remove('nav-scrolled');
    }
});

const allSections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', function() {
    let currentActiveId = "";

    allSections.forEach(function(section) {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= (sectionTop - 150)) {
            currentActiveId = section.getAttribute('id');
        }
    });

    allNavLinks.forEach(function(link) {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(currentActiveId)) {
            link.classList.add('active');
        }
    });
});
