// Operation levels, modeled after tuxmath.org (Additions, Subtractions, Multiplications,
// Divisions, Relative numbers). Shared by the menu (index.html) and the game (game.html).
// A level = { id, label, gen() } where gen() returns { text, answer }.

var LV_MINUS = '\u2212', LV_TIMES = '\u00d7', LV_DIV = '\u00f7';

function lvR(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function lvPick(arr) { return arr[lvR(0, arr.length - 1)]; }

// number as text; negatives get parentheses unless first term
function lvFmt(n, first) {
	var s = Math.abs(n).toString();
	if (n < 0) { return first ? LV_MINUS + s : '(' + LV_MINUS + s + ')'; }
	return s;
}

// nums = [a,b,c...], ops = ['+','-','*','/'] evaluated left to right
function lvExpr(nums, ops) {
	var sym = { '+': '+', '-': LV_MINUS, '*': LV_TIMES, '/': LV_DIV };
	var text = lvFmt(nums[0], true), val = nums[0];
	for (var i = 0; i < ops.length; i++) {
		var n = nums[i + 1];
		text += ' ' + sym[ops[i]] + ' ' + lvFmt(n, false);
		if (ops[i] === '+') { val += n; }
		else if (ops[i] === '-') { val -= n; }
		else if (ops[i] === '*') { val *= n; }
		else { val /= n; }
	}
	return { text: text + ' = ?', answer: val === 0 ? 0 : val, nums: nums.slice(), ops: ops.slice() };
}

// "a op ? = c" (answer b)  or  "? op b = c" (answer a)
function lvMiss(a, sym, b, c) {
	if (lvR(0, 1)) { return { text: a + ' ' + sym + ' ? = ' + c, answer: b, miss: { a: a, b: b, c: c, sym: sym, unk: 'b' } }; }
	return { text: '? ' + sym + ' ' + b + ' = ' + c, answer: a, miss: { a: a, b: b, c: c, sym: sym, unk: 'a' } };
}

/* ---------- generators ---------- */
function genAddRange(lo, hi) { return function () { return lvExpr([lvR(lo, hi), lvR(lo, hi)], ['+']); }; }
function genSumTo(max) { return function () { var a = lvR(0, max); return lvExpr([a, lvR(0, max - a)], ['+']); }; }
function genAddTerms(k, lo, hi) {
	return function () {
		var n = (typeof k === 'function') ? k() : k, nums = [], ops = [];
		for (var i = 0; i < n; i++) { nums.push(lvR(lo, hi)); if (i) { ops.push('+'); } }
		return lvExpr(nums, ops);
	};
}
function genSubTo(maxA, maxB) { return function () { var a = lvR(0, maxA); return lvExpr([a, lvR(0, Math.min(maxB, a))], ['-']); }; }

// additions and subtractions that never leave 0..max
function genMixAddSub(max, k) {
	return function () {
		var n = (typeof k === 'function') ? k() : k, cur = lvR(0, max), nums = [cur], ops = [];
		for (var i = 1; i < n; i++) {
			var b;
			if (lvR(0, 1) && cur < max) { b = lvR(0, max - cur); ops.push('+'); cur += b; }
			else { b = lvR(0, cur); ops.push('-'); cur -= b; }
			nums.push(b);
		}
		return lvExpr(nums, ops);
	};
}

function genMulTable(ns, missing) {
	return function () {
		var n = lvPick(ns);
		if (missing) {
			var b = lvR(1, 10), m = lvPick(ns.filter(function (x) { return x > 0; }));
			return lvMiss(m, LV_TIMES, b, m * b);
		}
		var q = lvR(0, 10);
		return lvR(0, 1) ? lvExpr([n, q], ['*']) : lvExpr([q, n], ['*']);
	};
}
function genDivBy(ds) { return function () { var d = lvPick(ds), q = lvR(0, 10); return lvExpr([d * q, d], ['/']); }; }

function range(a, b) { var r = []; for (var i = a; i <= b; i++) { r.push(i); } return r; }

var LEVEL_CATEGORIES = [];
(function () {
	function cat(id, title, levels) { LEVEL_CATEGORIES.push({ id: id, title: title, levels: levels }); }
	function L(id, label, gen) { return { id: id, label: label, gen: gen }; }

	cat('add', 'Adições', [
		L('add_1_to_3', 'Somas de 1 a 3', genAddRange(1, 3)),
		L('add_0_to_5', 'Somas de 0 a 5', genAddRange(0, 5)),
		L('add_sum_to_10', 'Somas até 10', genSumTo(10)),
		L('add_sum_to_15', 'Somas até 15', genSumTo(15)),
		L('add_sum_to_20', 'Somas até 20', genSumTo(20)),
		L('add_3_terms_0_10', 'Somar 3 números, de 0 a 10', genAddTerms(3, 0, 10)),
		L('add_3_terms_0_20', 'Somar 3 números, de 0 a 20', genAddTerms(3, 0, 20)),
		L('add_2_digits', 'Números de 2 algarismos', genAddRange(10, 99)),
		L('add_miss_num', 'Somas com número faltando', function () { var a = lvR(0, 10), b = lvR(0, 10); return lvMiss(a, '+', b, a + b); }),
		L('add_up_to_5_terms', 'Somar até 5 números', genAddTerms(function () { return lvR(2, 5); }, 0, 10)),
		L('add_3_digits', 'Somas até 1000', function () { var a = lvR(10, 990); return lvExpr([a, lvR(1, 1000 - a)], ['+']); }),
		L('add_harder', 'Somas difíceis', genAddRange(100, 999))
	]);

	cat('sub', 'Subtrações', [
		L('sub_0_to_5', 'Subtrações de 0 a 5', genSubTo(5, 5)),
		L('sub_0_to_10', 'Subtrações de 0 a 10', genSubTo(10, 10)),
		L('sub_0_to_20_10', 'Subtrações de 0 a 20 (fácil)', genSubTo(20, 10)),
		L('sub_0_to_20_20', 'Subtrações de 0 a 20', genSubTo(20, 20)),
		L('mix_add_sum_0_20', 'Somas e subtrações de 0 a 20', genMixAddSub(20, 2)),
		L('sub_miss_num', 'Subtrações com número faltando', function () { var a = lvR(0, 20), b = lvR(0, a); return lvMiss(a, LV_MINUS, b, a - b); }),
		L('sub_3_terms_0_10', 'Subtrair 3 números', function () {
			var a = lvR(0, 10), b = lvR(0, a), c = lvR(0, a - b); return lvExpr([a, b, c], ['-', '-']);
		}),
		L('mix_add_sum_0_15_3_terms', 'Somas e subtrações, 3 números', genMixAddSub(15, 3)),
		L('mix_add_sum_0_15_up_to_5_terms', 'Somas e subtrações, até 5 números', genMixAddSub(15, function () { return lvR(2, 5); })),
		L('sub_2_digits', 'Subtrações de 0 a 100', genSubTo(100, 100)),
		L('sub_3_digits', 'Subtrações de 0 a 1000', genSubTo(1000, 1000)),
		L('sub_harder', 'Subtrações difíceis', function () { var a = lvR(200, 999); return lvExpr([a, lvR(100, a)], ['-']); })
	]);

	var mul = [];
	function tbl(n) { mul.push(L('mul_table_' + n, 'Tabuada do ' + n, genMulTable([n]))); }
	tbl(2); tbl(3); tbl(4); tbl(5);
	mul.push(L('mul_table_1_to_5', 'Tabuadas de 1 a 5', genMulTable(range(1, 5))));
	tbl(6); tbl(7);
	mul.push(L('mul_table_0_to_7', 'Tabuadas de 0 a 7', genMulTable(range(0, 7))));
	tbl(8); tbl(9); tbl(10);
	mul.push(L('mul_table_0_to_10', 'Tabuadas de 0 a 10', genMulTable(range(0, 10))));
	mul.push(L('mul_table_2_3_miss_num', 'Tabuadas do 2 e do 3 (número faltando)', genMulTable([2, 3], true)));
	mul.push(L('mul_table_4_5_miss_num', 'Tabuadas do 4 e do 5 (número faltando)', genMulTable([4, 5], true)));
	mul.push(L('mul_table_6_7_miss_num', 'Tabuadas do 6 e do 7 (número faltando)', genMulTable([6, 7], true)));
	mul.push(L('mul_table_8_9_miss_num', 'Tabuadas do 8 e do 9 (número faltando)', genMulTable([8, 9], true)));
	mul.push(L('mul_table_0_to_10_miss_num', 'Tabuadas de 1 a 10 (número faltando)', genMulTable(range(1, 10), true)));
	mul.push(L('mul_table_11_to_12', 'Tabuadas do 11 e do 12', genMulTable([11, 12])));
	mul.push(L('mul_table_13_to_15', 'Tabuadas do 13 ao 15', genMulTable([13, 14, 15])));
	cat('mul', 'Multiplicações', mul);

	var div = [];
	function dv(n) { div.push(L('div_by_' + n, 'Divisão por ' + n, genDivBy([n]))); }
	dv(2); dv(3); dv(4); dv(5);
	div.push(L('div_by_1_to_5', 'Divisão por 1 a 5', genDivBy(range(1, 5))));
	dv(6); dv(7); dv(8); dv(9); dv(10);
	div.push(L('div_by_1_to_10', 'Divisão por 1 a 10', genDivBy(range(1, 10))));
	div.push(L('mix_div_mul', 'Multiplicação e divisão, de 1 a 10', function () {
		var a = lvR(1, 10), b = lvR(1, 10);
		return lvR(0, 1) ? lvExpr([a, b], ['*']) : lvExpr([a * b, b], ['/']);
	}));
	div.push(L('div_by_1_to_10_missnum', 'Divisão por 1 a 10, número faltando', function () {
		var d = lvR(1, 10), q = lvR(1, 10); return lvMiss(d * q, LV_DIV, d, q);
	}));
	div.push(L('div_by_11_to_12', 'Divisão por 11 e 12', genDivBy([11, 12])));
	div.push(L('div_by_13_to_15', 'Divisão por 13 a 15', genDivBy([13, 14, 15])));
	cat('div', 'Divisões', div);

	function nz() { return lvPick(range(-10, 10).filter(function (x) { return x !== 0; })); }
	function relMulDiv(maxTerms) {
		return function () {
			for (;;) {
				var k = lvR(2, maxTerms), nums = [lvR(-10, 10)], ops = [], cur = nums[0];
				for (var i = 1; i < k; i++) {
					var op = lvR(0, 1) ? '*' : '/', b;
					if (op === '/') {
						var c = []; for (var d = -10; d <= 10; d++) { if (d !== 0 && cur % d === 0) { c.push(d); } }
						b = lvPick(c); cur /= b;
					} else { b = lvR(-10, 10); cur *= b; }
					nums.push(b); ops.push(op);
				}
				if (Math.abs(cur) <= 999) { return lvExpr(nums, ops); }
			}
		};
	}
	function relAddSub(max, k) {
		return function () {
			var n = (typeof k === 'function') ? k() : k, nums = [lvR(-max, max)], ops = [];
			for (var i = 1; i < n; i++) { nums.push(lvR(-max, max)); ops.push(lvR(0, 1) ? '+' : '-'); }
			return lvExpr(nums, ops);
		};
	}
	cat('rel', 'Inteiros (com negativos)', [
		L('sub_0_to_20_negresults', 'Subtrações com resultado negativo', function () { return lvExpr([lvR(0, 20), lvR(0, 20)], ['-']); }),
		L('add_0_to_10_relatives', 'Somar inteiros de -10 a 10', function () { return lvExpr([lvR(-10, 10), lvR(-10, 10)], ['+']); }),
		L('add_0_to_20_relatives', 'Somar inteiros de -20 a 20', function () { return lvExpr([lvR(-20, 20), lvR(-20, 20)], ['+']); }),
		L('sub_0_to_10_relatives', 'Subtrair inteiros de -10 a 10', function () { return lvExpr([lvR(-10, 10), lvR(-10, 10)], ['-']); }),
		L('sub_0_to_20_relatives', 'Subtrair inteiros de -20 a 20', function () { return lvExpr([lvR(-20, 20), lvR(-20, 20)], ['-']); }),
		L('mix_add_sub_relatives_3_terms', 'Somar e subtrair inteiros de -10 a 10, 3 termos', relAddSub(10, 3)),
		L('mix_add_sub_relatives_up_to_5_terms', 'Somar e subtrair inteiros, até 5 termos', relAddSub(10, function () { return lvR(2, 5); })),
		L('mul_table_0_to_10_relatives', 'Multiplicar inteiros de -10 a 10', function () { return lvExpr([lvR(-10, 10), lvR(-10, 10)], ['*']); }),
		L('div_by_1_to_10_relatives', 'Dividir inteiros de -10 a 10', function () { var d = nz(), q = lvR(-10, 10); return lvExpr([d * q, d], ['/']); }),
		L('mix_mul_div_relatives_up_to_4_terms', 'Multiplicar e dividir até 4 inteiros', relMulDiv(4))
	]);
	/* ---------- 1st degree equations: find x (always an integer solution) ---------- */
	function lx(a) { return a === 1 ? 'x' : a === -1 ? LV_MINUS + 'x' : (a < 0 ? LV_MINUS : '') + Math.abs(a) + 'x'; }
	// "ax + b" written naturally (x, x + 3, 2x − 5, −x + 4 ...)
	function lin(a, b) {
		var t = lx(a);
		if (b > 0) { t += ' + ' + b; } else if (b < 0) { t += ' ' + LV_MINUS + ' ' + Math.abs(b); }
		return t;
	}
	function num(n) { return n < 0 ? LV_MINUS + Math.abs(n) : String(n); }
	function sgn(b) { return b < 0 ? LV_MINUS + ' ' + Math.abs(b) : '+ ' + b; }
	// "a(x + b)"
	function par(a, b) { return a + '(x ' + sgn(b) + ')'; }
	function eq(text, x) { return { text: text, answer: x }; }
	function nonZero(lo, hi) { return lvPick(range(lo, hi).filter(function (v) { return v !== 0; })); }

	cat('eq', 'Equações do 1º grau (ache x)', [
		L('eq_x_plus_easy', 'Muito fácil: x + a = b (até 10)', function () {
			var x = lvR(1, 5), a = lvR(1, 5);
			return eq('x + ' + a + ' = ' + (x + a), x);
		}),
		L('eq_x_minus_easy', 'Muito fácil: x \u2212 a = b (até 10)', function () {
			var x = lvR(2, 10), a = lvR(1, x - 1);
			return eq('x ' + LV_MINUS + ' ' + a + ' = ' + (x - a), x);
		}),
		L('eq_x_plus', 'Soma: x + a = b', function () {
			var x = lvR(1, 12), a = lvR(1, 12);
			return eq(lvR(0, 1) ? 'x + ' + a + ' = ' + (x + a) : a + ' + x = ' + (x + a), x);
		}),
		L('eq_x_minus', 'Subtração: x \u2212 a = b', function () {
			var x = lvR(1, 20), a = lvR(1, 10);
			return eq('x ' + LV_MINUS + ' ' + a + ' = ' + (x - a), x);
		}),
		L('eq_ax_easy', 'Fácil: 2x, 3x, 4x ou 5x = b', function () {
			var a = lvR(2, 5), x = lvR(1, 5);
			return eq(a + 'x = ' + (a * x), x);
		}),
		L('eq_ax', 'Multiplicação: ax = b', function () {
			var a = lvR(2, 9), x = lvR(1, 10);
			return eq(a + 'x = ' + (a * x), x);
		}),
		L('eq_x_div', 'Divisão: x \u00f7 a = b', function () {
			var a = lvR(2, 9), q = lvR(1, 10);
			return eq('x ' + LV_DIV + ' ' + a + ' = ' + q, a * q);
		}),
		L('eq_two_easy', 'Fácil: ax + b = c (números pequenos)', function () {
			var a = lvR(2, 3), x = lvR(1, 5), b = lvR(1, 5);
			return eq(lin(a, b) + ' = ' + (a * x + b), x);
		}),
		L('eq_ax_plus_b', 'ax + b = c', function () {
			var a = lvR(2, 9), x = lvR(1, 10), b = lvR(1, 20);
			return eq(lin(a, b) + ' = ' + (a * x + b), x);
		}),
		L('eq_ax_minus_b', 'ax \u2212 b = c', function () {
			var a = lvR(2, 9), x = lvR(1, 10), b = lvR(1, 20);
			return eq(lin(a, -b) + ' = ' + (a * x - b), x);
		}),
		L('eq_neg_simple', 'Resposta negativa: x + a = b ou x \u2212 a = b', function () {
			var x = lvR(-10, -1), a = lvR(1, 10);
			return eq(lvR(0, 1) ? 'x + ' + a + ' = ' + num(x + a) : 'x ' + LV_MINUS + ' ' + a + ' = ' + num(x - a), x);
		}),
		L('eq_negative', 'ax + b = c, com negativos', function () {
			var a = lvPick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), x = lvR(-10, 10), b = lvR(-15, 15);
			return eq(lin(a, b) + ' = ' + num(a * x + b), x);
		}),
		L('eq_both_easy', 'x dos dois lados (fácil): 2x + 1 = x + 4', function () {
			var c = lvR(1, 3), a = c + lvR(1, 3), x = lvR(1, 8), b = lvR(0, 6), d = (a - c) * x + b;
			return eq(lin(a, b) + ' = ' + lin(c, d), x);
		}),
		L('eq_both_sides', 'x dos dois lados: ax + b = cx + d', function () {
			var a = lvR(2, 9), c = lvR(1, 9); if (c === a) { c = a === 9 ? 1 : a + 1; }
			var x = lvR(-10, 10), b = lvR(-10, 10), d = a * x + b - c * x;
			return eq(lin(a, b) + ' = ' + lin(c, d), x);
		}),
		L('eq_parens_easy', 'Parênteses (fácil): 2(x + 1) = 8', function () {
			var a = lvR(2, 3), x = lvR(1, 6), b = lvR(1, 4);
			return eq(par(a, b) + ' = ' + (a * (x + b)), x);
		}),
		L('eq_parens', 'Parênteses: a(x + b) = c', function () {
			var a = lvR(2, 6), x = lvR(-10, 10), b = nonZero(-9, 9);
			return eq(par(a, b) + ' = ' + num(a * (x + b)), x);
		}),
		L('eq_parens_plus', 'Parênteses: a(x + b) + c = d', function () {
			var a = lvR(2, 6), x = lvR(-10, 10), b = nonZero(-9, 9), c = nonZero(-12, 12);
			return eq(par(a, b) + ' ' + sgn(c) + ' = ' + num(a * (x + b) + c), x);
		}),
		L('eq_harder', 'Difícil: a(x + b) = cx + d', function () {
			var a = lvR(2, 6), c = lvR(1, 8); if (c === a) { c = a + 1; }
			var x = lvR(-10, 10), b = nonZero(-9, 9), d = a * (x + b) - c * x;
			return eq(par(a, b) + ' = ' + lin(c, d), x);
		})
	]);

})();

function lvFind(id) {
	for (var i = 0; i < LEVEL_CATEGORIES.length; i++) {
		for (var j = 0; j < LEVEL_CATEGORIES[i].levels.length; j++) {
			if (LEVEL_CATEGORIES[i].levels[j].id === id) { return LEVEL_CATEGORIES[i].levels[j]; }
		}
	}
	return null;
}

// Level chosen in the menu (game.html?lvlId=...). null = original "classic" progression.
var currentLevel = (function () {
	try { var id = new URLSearchParams(location.search).get('lvlId'); return id ? lvFind(id) : null; }
	catch (e) { return null; }
})();

// High score is kept per level
var HS_KEY = 'HighScore' + (currentLevel ? ':' + currentLevel.id : '');

// A level always starts a fresh run
if (currentLevel) {
	try { localStorage.removeItem('Lives'); localStorage.setItem('Score', 0); } catch (e) {}
}
