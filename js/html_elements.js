var m1 = document.getElementById('0'); // Meteor 1
var m2 = document.getElementById('1'); // Meteor 1
var m3 = document.getElementById('2'); // Meteor 1
var m4 = document.getElementById('3'); // Meteor 1
var m5 = document.getElementById('4'); // Meteor 1

var levels = document.getElementById("gameOver");

// all meteors (extra ones are cloned when the mode needs more than 5)
var meteors = [m1, m2, m3, m4, m5];
for (var mk = 5; mk < MODE.count; mk++) {
	var mc = m1.cloneNode(true);
	mc.id = String(mk);
	document.body.appendChild(mc);
	meteors.push(mc);
}
