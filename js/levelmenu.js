// Operations menu (categories -> levels), like tuxmath.org
(function () {
	var root = document.createElement('div');
	root.id = 'levelmenu';
	root.innerHTML = '<div class="lm-head"><button type="button" class="lm-back">\u2039 Voltar</button><h2 class="lm-title"></h2></div><div class="lm-modes"></div><div class="lm-list"></div>';
	document.body.appendChild(root);

	var title = root.querySelector('.lm-title');
	var list = root.querySelector('.lm-list');
	var view = null; // null = categories, otherwise category id

	// game speed / frequency modes (stored in localStorage 'tuxMode', read by game.html)
	var MODE_BTNS = [
		{ id: '1', t: '1 \u00b7 Lento', s: 'mais quest\u00f5es' },
		{ id: '2', t: '2 \u00b7 Normal', s: 'menos quest\u00f5es' },
		{ id: '3', t: '3 \u00b7 Atual', s: 'padr\u00e3o do jogo' }
	];
	var modesBox = root.querySelector('.lm-modes');
	function curMode() { try { return localStorage.getItem('tuxMode') || '3'; } catch (e) { return '3'; } }
	function renderModes() {
		modesBox.innerHTML = '';
		MODE_BTNS.forEach(function (m) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'lm-mode' + (curMode() === m.id ? ' on' : '');
			b.innerHTML = m.t + '<small>' + m.s + '</small>';
			b.addEventListener('click', function () {
				try { localStorage.setItem('tuxMode', m.id); } catch (e) {}
				renderModes();
			});
			modesBox.appendChild(b);
		});
	}
	renderModes();

	function btn(text, cls, onClick, extra) {
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'lm-btn ' + cls;
		b.textContent = text;
		if (extra) { var s = document.createElement('span'); s.className = 'lm-hs'; s.textContent = extra; b.appendChild(s); }
		b.addEventListener('click', onClick);
		return b;
	}

	function render() {
		list.innerHTML = '';
		list.scrollTop = 0;
		if (view === null) {
			title.textContent = 'Escolha uma operação';
			list.appendChild(btn('Modo clássico', 'lm-cat lm-classic', function () { startGame(); }));
			LEVEL_CATEGORIES.forEach(function (c) {
				list.appendChild(btn(c.title, 'lm-cat', function () { view = c.id; render(); }));
			});
		} else {
			var cat = LEVEL_CATEGORIES.filter(function (c) { return c.id === view; })[0];
			title.textContent = cat.title;
			cat.levels.forEach(function (l) {
				var hs = parseInt(localStorage.getItem('HighScore:' + l.id)) || 0;
				list.appendChild(btn(l.label, '', function () { startGame(l.id); }, hs ? '\u2605 ' + hs : ''));
			});
		}
	}

	window.openLevels = function () { view = null; render(); root.classList.add('open'); };
	window.levelMenuOpen = function () { return root.classList.contains('open'); };
	window.levelMenuBack = function () {
		if (view === null) { root.classList.remove('open'); } else { view = null; render(); }
	};
	window.refreshLevelMenu = function () { if (view !== null) { render(); } }; // update stars after a game

	root.querySelector('.lm-back').addEventListener('click', levelMenuBack);
})();
