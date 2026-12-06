const gallery = document.querySelector('.walkthrough-grid');
const videos = Array.from(gallery.querySelectorAll('article'));
const choices = document.createElement('nav');
choices.className = 'walkthrough-choices';
choices.setAttribute('aria-label', 'Choose a walkthrough');

const links = new Map();
for (const article of videos) {
    const video = article.querySelector('video');
    const title = article.querySelector('h2').textContent;
    const link = document.createElement('a');
    link.className = 'walkthrough-choice';
    link.href = `#${article.id}`;

    const poster = document.createElement('img');
    poster.src = video.poster;
    poster.alt = '';
    poster.width = 1280;
    poster.height = 720;
    const label = document.createElement('span');
    label.textContent = title;
    link.append(poster, label);
    choices.append(link);
    links.set(article.id, link);

    link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (window.location.hash !== link.hash) {
            window.history.pushState(null, '', link.hash);
        }
        const selected = selectVideo(article);
        const bounds = selected.getBoundingClientRect();
        if (bounds.top < 0 || bounds.top > window.innerHeight / 2) {
            selected.scrollIntoView({ block: 'start' });
        }
    });
}

let current;
function selectVideo(next) {
    if (current === next) return next;
    for (const article of videos) {
        const selected = article === next;
        const link = links.get(article.id);
        article.hidden = !selected;
        if (selected) {
            link.setAttribute('aria-current', 'true');
        } else {
            link.removeAttribute('aria-current');
            article.querySelector('video').pause();
        }
    }
    current = next;
    const selectedLink = links.get(next.id);
    const linkBounds = selectedLink.getBoundingClientRect();
    const rowBounds = choices.getBoundingClientRect();
    if (linkBounds.left < rowBounds.left || linkBounds.right > rowBounds.right) {
        choices.scrollLeft += linkBounds.left - rowBounds.left;
    }
    return next;
}

function selectFromURL() {
    const id = window.location.hash.slice(1);
    selectVideo(videos.find(article => article.id === id) ?? videos[0]);
}

gallery.after(choices);
gallery.classList.add('walkthrough-selected');
selectFromURL();
window.addEventListener('popstate', selectFromURL);
window.addEventListener('hashchange', selectFromURL);
