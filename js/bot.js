// Robô secreto: digite 6767 no jogo para ligar / desligar.
// Ele resolve as contas (armando a conta / método da chave) num painelzinho e digita a resposta.
(function () {
	var OPS = { '+': '+', '-': LV_MINUS, '*': LV_TIMES, '/': LV_DIV };
	var FROM_SYM = {}; FROM_SYM['+'] = '+'; FROM_SYM[LV_MINUS] = '-'; FROM_SYM[LV_TIMES] = '*'; FROM_SYM[LV_DIV] = '/';

	function sg(n) { return n < 0 ? LV_MINUS + Math.abs(n) : String(n); }
	function sp(n) { return n < 0 ? '(' + sg(n) + ')' : String(n); }
	function rep(c, n) { return new Array(Math.max(0, n) + 1).join(c); }
	function lp(s, w) { return rep(' ', w - s.length) + s; }
	function rp(s, w) { return s + rep(' ', w - s.length); }

	// conta armada: soma, subtração e multiplicação
	function vertical(a, op, b) {
		var r = op === '+' ? a + b : op === '-' ? a - b : a * b;
		var sa = sg(a), sb = sp(b), sr = sg(r), parts = [];
		if (op === '*' && a >= 0 && b >= 10) {
			String(b).split('').reverse().forEach(function (d, i) { parts.push(String(a * d) + rep(' ', i)); });
		}
		var w = Math.max(sa.length, sb.length + 1, sr.length);
		parts.forEach(function (p) { w = Math.max(w, p.length); });
		var o = [lp(sa, w), OPS[op] + lp(sb, w - 1), rep('-', w)];
		if (parts.length) { parts.forEach(function (p) { o.push(lp(p, w)); }); o.push(rep('-', w)); }
		o.push(lp(sr, w));
		return o;
	}

	// divisão pelo método da chave
	function division(a, b) {
		var D = String(Math.abs(a)), d = Math.abs(b), W = D.length + 1;
		var i = 0, cur = parseInt(D.charAt(0), 10), q = '', rows = [];
		while (cur < d && i < D.length - 1) { i++; cur = cur * 10 + parseInt(D.charAt(i), 10); }
		rows.push([lp(D, W), String(d)]);
		for (;;) {
			var qd = Math.floor(cur / d), prod = qd * d, rest = cur - prod;
			q += qd;
			rows.push([rp(lp('-' + prod, i + 2), W), '']);
			if (i >= D.length - 1) { rows.push([rp(lp(String(rest), i + 2), W), '']); break; }
			i++;
			cur = rest * 10 + parseInt(D.charAt(i), 10);
			rows.push([rp(lp((rest ? String(rest) : '') + D.charAt(i), i + 2), W), '']);
		}
		rows[1][1] = q;
		var out = rows.map(function (r) { return r[0] + '|' + r[1]; });
		if (a < 0 || b < 0) {
			out.push('sinais: ' + (a < 0 ? '(\u2212)' : '(+)') + ' \u00f7 ' + (b < 0 ? '(\u2212)' : '(+)') + ' = ' + (a / b < 0 ? '(\u2212)' : '(+)'));
		}
		return out;
	}

	function block(a, op, b) { return op === '/' ? division(a, b) : vertical(a, op, b); }

	// ---------- equações: x ----------
	function lin(a, b) { return { a: a, b: b }; }
	function parseLin(s) {
		var t = s.replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\u00f7/g, '/').replace(/\u00d7/g, '*'), p = 0;
		function peek() { return t.charAt(p); }
		function mul(v, w) { return v.a === 0 ? lin(w.a * v.b, w.b * v.b) : lin(v.a * w.b, v.b * w.b); }
		function expr() {
			var v = term();
			while (peek() === '+' || peek() === '-') {
				var o = t.charAt(p++), w = term();
				v = o === '+' ? lin(v.a + w.a, v.b + w.b) : lin(v.a - w.a, v.b - w.b);
			}
			return v;
		}
		function term() {
			var v = factor();
			for (;;) {
				var c = peek();
				if (c === '*') { p++; v = mul(v, factor()); }
				else if (c === '/') { p++; var w = factor(); v = lin(v.a / w.b, v.b / w.b); }
				else if (c === 'x' || c === '(') { v = mul(v, factor()); }
				else { return v; }
			}
		}
		function factor() {
			var c = peek();
			if (c === '-') { p++; var f = factor(); return lin(-f.a, -f.b); }
			if (c === '(') { p++; var e = expr(); p++; return e; }
			if (c === 'x') { p++; return lin(1, 0); }
			var m = /^\d+/.exec(t.slice(p)); p += m[0].length; return lin(0, parseInt(m[0], 10));
		}
		return expr();
	}
	function ax(a) { return a === 1 ? 'x' : a === -1 ? LV_MINUS + 'x' : sg(a) + 'x'; }
	function linStr(l) {
		var s = l.a !== 0 ? ax(l.a) : '';
		if (l.b !== 0 || !s) { s = s ? s + ' ' + (l.b < 0 ? LV_MINUS : '+') + ' ' + Math.abs(l.b) : sg(l.b); }
		return s;
	}
	function equation(text) {
		var L = [], sd = text.split('='), l = parseLin(sd[0]), r = parseLin(sd[1]);
		if (/\(/.test(text)) { L.push('Distribuir:', '  ' + linStr(l) + ' = ' + linStr(r)); }
		var A = l.a - r.a, B = r.b - l.b;
		if (r.a !== 0) {
			L.push('Juntar os x de um lado:', '  ' + ax(A) + ' = ' + sg(B));
		} else if (l.b !== 0) {
			L.push('Passar ' + sg(l.b) + ' para o outro lado:', '  ' + ax(A) + ' = ' + sg(r.b) + ' ' + (l.b > 0 ? LV_MINUS : '+') + ' ' + Math.abs(l.b), '  ' + ax(A) + ' = ' + sg(B));
		}
		if (A === 1) { return L; }
		L.push('');
		if (Math.abs(A) < 1) { var k = Math.round(1 / A); L.push('x = ' + sg(B) + ' ' + LV_TIMES + ' ' + sp(k)); return L.concat(vertical(B, '*', k)); }
		L.push('x = ' + sg(B) + ' ' + LV_DIV + ' ' + sp(A));
		return L.concat(division(B, A));
	}

	// ---------- monta a explicação ----------
	function explain(q) {
		var L = [q.text, ''];
		if (q.nums) {
			var cur = q.nums[0];
			for (var k = 0; k < q.ops.length; k++) {
				var nx = q.nums[k + 1];
				if (q.ops.length > 1) { L.push('Passo ' + (k + 1) + ': ' + sp(cur) + ' ' + OPS[q.ops[k]] + ' ' + sp(nx)); }
				L = L.concat(block(cur, q.ops[k], nx));
				cur = q.ops[k] === '+' ? cur + nx : q.ops[k] === '-' ? cur - nx : q.ops[k] === '*' ? cur * nx : cur / nx;
				if (k < q.ops.length - 1) { L.push(''); }
			}
		} else if (q.miss) {
			var m = q.miss, op = FROM_SYM[m.sym], known = m.unk === 'b' ? m.a : m.b, x, o2, y;
			if (op === '+') { x = m.c; o2 = '-'; y = known; }
			else if (op === '-') { if (m.unk === 'b') { x = m.a; o2 = '-'; y = m.c; } else { x = m.c; o2 = '+'; y = m.b; } }
			else if (op === '*') { x = m.c; o2 = '/'; y = known; }
			else { if (m.unk === 'b') { x = m.a; o2 = '/'; y = m.c; } else { x = m.c; o2 = '*'; y = m.b; } }
			L.push('Operação inversa:', '  ? = ' + sg(x) + ' ' + OPS[o2] + ' ' + sp(y));
			L = L.concat(block(x, o2, y));
		} else if (/x/.test(q.text)) {
			L = L.concat(equation(q.text));
		}
		L.push('', 'Resposta: ' + sg(q.answer));
		return L;
	}

	// ---------- painel + robô ----------
	var on = false, busy = false, token = 0, timer = null, box = null, pre = null, head = null;

	function ensurePanel() {
		if (box) { return; }
		box = document.createElement('div');
		box.id = 'botPanel';
		box.innerHTML = '<div class="bp-head"><span>\uD83E\uDD16 BOT</span><button type="button" aria-label="Desligar bot">\u2715</button></div><pre></pre>';
		document.body.appendChild(box);
		pre = box.querySelector('pre');
		box.querySelector('button').addEventListener('pointerdown', function (e) { e.preventDefault(); toggle(); });
	}
	function show(lines, upTo) { pre.textContent = lines.slice(0, upTo === undefined ? lines.length : upTo).join('\n'); }

	function pick() {
		var best = null, bestY = -1e9;
		meteors.forEach(function (el) {
			var q = questionsArr[el.id], a = answersArr[el.id];
			if (!q || a === null || a === undefined || !el.animation) { return; }
			var y = el.getY();
			if (y < 0 || y <= bestY) { return; }
			best = el; bestY = y;
		});
		return best;
	}

	function press(code) { counterValue({ keyCode: code }); }

	function run(el) {
		busy = true;
		var my = token, id = el.id, q = questionsArr[id], ans = q.answer, lines = explain(q);
		var step = lines.length > 12 ? 230 : 380, n = 0;
		(function reveal() {
			if (my !== token) { return; }
			n++; show(lines, n);
			if (n < lines.length) { setTimeout(reveal, step); } else { setTimeout(type, 500); }
		})();
		function type() {
			if (my !== token) { return; }
			if (answersArr[id] === null || answersArr[id] != ans) { busy = false; return; } // meteor gone meanwhile
			var keys = [46];
			if (ans < 0) { keys.push(189); }
			String(Math.abs(ans)).split('').forEach(function (c) { keys.push(48 + parseInt(c, 10)); });
			keys.push(13);
			var i = 0;
			(function next() {
				if (my !== token) { return; }
				press(keys[i++]);
				if (i < keys.length) { setTimeout(next, 170); } else { setTimeout(function () { if (my === token) { busy = false; } }, 600); }
			})();
		}
	}

	function tick() {
		if (!on || busy || liveValue <= 0) { return; }
		var el = pick();
		if (el) { run(el); }
	}

	function toggle() {
		ensurePanel();
		on = !on; token++; busy = false;
		if (on) {
			box.style.display = 'block';
			show(['Bot ligado!', 'Vou resolver tudo.', '(digite 6767 de novo', ' para desligar)']);
			clearInterval(timer);
			timer = setInterval(tick, 400);
		} else {
			clearInterval(timer);
			box.style.display = 'none';
		}
	}

	window.tuxBot = { toggle: toggle, explain: explain };
})();
