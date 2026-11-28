var smooth = 400; // increase this to get high smooth animations
var soundEnabled; // set this to false to mute the game
var mainAudio = new Audio("audio/tuxi.ogg"); // play music in the background

var answersArr  = [];
var questionsArr = []; // full question data per meteor (used by the bot)

// Speed / frequency modes (chosen in the menu): speed = fall-time multiplier (bigger = slower),
// stagger = ms between the first meteors, count = meteors at once, delay = ms before a meteor comes back
var MODES = {
	'1': { name: 'Lento e frequente', speed: 1.7, stagger: 1800, count: 7, delay: 0 },
	'2': { name: 'Normal e calmo',     speed: 1,   stagger: 6000, count: 3, delay: 3000 },
	'3': { name: 'Atual',              speed: 1,   stagger: 3000, count: 5, delay: 0 }
};
var MODE = (function () {
	var m = '3';
	try { m = localStorage.getItem('tuxMode') || '3'; } catch (e) {}
	return MODES[m] || MODES['3'];
})();
var oprations   = [];
var liveValue   = 5;
var scoreValue  = 0;
var maxNumRange = 10;


