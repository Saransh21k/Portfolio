  document.getElementById('year').textContent = new Date().getFullYear();

  const revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el=> io.observe(el));
  } else {
    revealEls.forEach(el=> el.classList.add('is-visible'));
  }

/* ---- Live GitHub repositories ---- */
(function(){
  const GITHUB_USER = 'Saransh21k';
  const grid = document.getElementById('repo-grid');
  const fallback = document.getElementById('repo-fallback');
  if(!grid) return;

  function escapeHtml(str){
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function timeAgo(dateStr){
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diffMs / 86400000);
    if(days < 1) return 'today';
    if(days === 1) return '1 day ago';
    if(days < 30) return days + ' days ago';
    const months = Math.floor(days / 30);
    if(months < 12) return months + (months === 1 ? ' month ago' : ' months ago');
    const years = Math.floor(months / 12);
    return years + (years === 1 ? ' year ago' : ' years ago');
  }

  fetch('https://api.github.com/users/' + GITHUB_USER + '/repos?sort=updated&per_page=100')
    .then(res => {
      if(!res.ok) throw new Error('GitHub API error: ' + res.status);
      return res.json();
    })
    .then(repos => {
      const top = repos
        .filter(r => !r.fork)
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .slice(0, 6);

      if(top.length === 0){
        grid.hidden = true;
        fallback.hidden = false;
        return;
      }

      grid.innerHTML = top.map(repo => `
        <div class="repo-card">
          <div class="repo-top">
            <a class="repo-name" href="${repo.html_url}" target="_blank" rel="noopener">${escapeHtml(repo.name)}</a>
          </div>
          <p class="repo-desc">${repo.description ? escapeHtml(repo.description) : 'No description provided.'}</p>
          <div class="repo-meta">
            ${repo.language ? `<span class="meta-item"><span class="repo-lang-dot"></span>${escapeHtml(repo.language)}</span>` : ''}
            <span class="meta-item">★ ${repo.stargazers_count}</span>
            <span class="meta-item">updated ${timeAgo(repo.pushed_at)}</span>
          </div>
        </div>
      `).join('');
    })
    .catch(() => {
      grid.hidden = true;
      fallback.hidden = false;
    });
})();
