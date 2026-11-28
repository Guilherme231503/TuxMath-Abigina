// Responsive layout helpers: playfield size, meteor scale, touch keypad, exit/restart buttons.

// Is the on-screen keypad visible? (touch devices / small screens)
function controlsVisible(){
	var pad = document.getElementById('pad');
	return !!pad && getComputedStyle(pad).display !== 'none';
}

// Area where meteors live. Portrait: above the keypad. Landscape: left of the side panel.
function fieldSize(){
	var w = window.innerWidth, h = window.innerHeight;
	if (!controlsVisible()) { return { w: w, h: h }; }
	var r = document.getElementById('controls').getBoundingClientRect();
	if (r.width < w * 0.9) { return { w: Math.floor(r.left), h: h }; } // landscape side panel
	return { w: w, h: Math.floor(r.top) };                              // portrait bottom panel
}

// Meteor size relative to the original 85px
function uiScale(){
	var px = parseFloat(document.documentElement.style.getPropertyValue('--meteor'));
	return (isNaN(px) ? 85 : px) / 85;
}

var lastField = null;
function applyLayout(){
	var f = fieldSize();
	var px = Math.max(46, Math.min(85, Math.round(Math.min(f.w, f.h) * 0.16)));
	document.documentElement.style.setProperty('--meteor', px + 'px');

	// rotated / resized while playing: keep falling meteors in the same relative spot
	if (lastField && lastField.w > 0 && lastField.h > 0 && (lastField.w !== f.w || lastField.h !== f.h)) {
		var rx = f.w / lastField.w, ry = f.h / lastField.h;
		meteors.forEach(function(m){
			var top = parseInt(m.style.top), left = parseInt(m.style.left);
			if (!isNaN(top) && top >= 0) { m.style.top = Math.round(top * ry) + 'px'; }
			if (!isNaN(left)) {
				m.style.left = Math.round(Math.max(0, Math.min(left * rx, f.w - m.offsetWidth - 10))) + 'px';
			}
		});
	}
	lastField = f;
}

applyLayout();
window.addEventListener('load', applyLayout);
window.addEventListener('resize', applyLayout);
window.addEventListener('orientationchange', function(){ setTimeout(applyLayout, 200); });

// ---- on-screen keypad: feeds the same handler the physical keyboard uses ----
Array.prototype.forEach.call(document.querySelectorAll('#pad button'), function(btn){
	btn.addEventListener('pointerdown', function(e){
		e.preventDefault(); // no focus, no double-tap zoom, no ghost click
		counterValue({ keyCode: parseInt(btn.getAttribute('data-k'), 10) });
	});
});

// ---- back to menu ----
document.getElementById('exitBtn').addEventListener('click', function(){
	if (window.parent !== window) { window.parent.postMessage('tuxmath-exit', '*'); }
	else { location.href = 'index.html'; }
});

// ---- play again after game over ----
document.getElementById('restart').addEventListener('click', function(){ location.reload(); });
