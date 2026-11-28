window.addEventListener("load", function(e) {

		document.getElementById("disc_div").innerHTML="Vamos JOGAR!";
		document.getElementById('0').setAttribute("style","background-color: #00aaee; opacity: 1px;");

	var audio=document.getElementById("audio-player");
		audio.autoplay = true;
		if (localStorage.getItem("muteSound") === null) {
			localStorage.setItem("muteSound", "false");
		}

		if(localStorage.getItem("muteSound").toLowerCase()=="true")
			audio.muted=true;
		else
			audio.muted=false;	
});



//------------------------------------------------------ sound control ------------------------------------------------------------------------//

var sound=document.getElementById("audio-player");

//------------------------------------------------------- move bigtux --------------------------------------------------------------------------//

function moveBigTuxEyes(i, interval) {
    setTimeout(function () {

            	var bigtux=document.getElementById("bigtux").src="imgs/menu/bigtux"+ i +".png";

				i++;

            	if(i==7){ // if counter exceeded images number reset it back to 0
            		i=0;
            	}

            	if (i == 1) { // if this is the first image just pause for a longer time
            		interval = 2500;
            	}else{ // otherwise make it faster
            		interval = 250;
            	}

            	moveBigTuxEyes(i, interval); // it's just invokes it self again with new parameters
        			
    }, interval);
};

//------------------------------------------------------------ Full Screen -----------------------------------------------------------------------//

var gameFrame = document.getElementById("game_frame");
var fullScreenToggleCounter = 1;
var isFullScreen = 0;

var activeLevel = null;
function startGame(lvlId){
	activeLevel = lvlId || null;
	gameFrame.src = "game.html" + (lvlId ? "?lvlId=" + encodeURIComponent(lvlId) : "");
	gameFrame.style.display = 'block';
	gameFrame.allowFullscreen = true;
	// Fullscreen is optional: iPhone Safari has no element fullscreen, so never let it break the game
	var requestFullScreen = gameFrame.requestFullscreen || gameFrame.msRequestFullscreen || gameFrame.mozRequestFullScreen || gameFrame.webkitRequestFullscreen;
	if (requestFullScreen) {
		try {
			var p = requestFullScreen.call(gameFrame);
			if (p && p.catch) { p.catch(function(){}); }
		} catch (err) {}
	}
	sound.pause();
	setTimeout(function(){
		gameFrame.focus();
	}, 1000);
}

// Closes the game and goes back to the menu (works with or without fullscreen)
function closeGame(){
	if (gameFrame.style.display === "none" || gameFrame.style.display === "") { return; }
	gameFrame.src = "";
	gameFrame.style.display = "none";
	var fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
	if (fsEl) {
		var exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
		try { var p = exitFs.call(document); if (p && p.catch) { p.catch(function(){}); } } catch (err) {}
	}
	if (localStorage.getItem("muteSound") !== "true") {
		var pl = sound.play();
		if (pl && pl.catch) { pl.catch(function(){}); }
	}
	if (!activeLevel) { // classic mode keeps its old high-score handling (levels save their own)
		var currentScore = parseInt(localStorage.getItem("Score")) || 0;
		var highScore = parseInt(localStorage.getItem("HighScore")) || 0;
		if (currentScore > highScore) {
			localStorage.setItem("HighScore", currentScore);
		}
	}
	activeLevel = null;
	if (typeof refreshLevelMenu === "function") { refreshLevelMenu(); }
}

if (document.addEventListener)
{
    document.addEventListener('webkitfullscreenchange', exitHandler, false);
    document.addEventListener('mozfullscreenchange', exitHandler, false);
    document.addEventListener('fullscreenchange', exitHandler, false);
    document.addEventListener('MSFullscreenChange', exitHandler, false);
}

function exitHandler()
{
	var fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
	if (!fsEl) { closeGame(); } // left fullscreen -> back to menu
}

// The game page (iframe) asks to go back to the menu with its X button
window.addEventListener("message", function(e){
	if (e.data === "tuxmath-exit") { closeGame(); }
});

// Mobile browsers block autoplay: start the music on the first touch
document.addEventListener("pointerdown", function(){
	if (sound.paused && gameFrame.style.display !== "block" && localStorage.getItem("muteSound") !== "true") {
		var p = sound.play();
		if (p && p.catch) { p.catch(function(){}); }
	}
}, {once: true});

// Tap outside the sound card to dismiss it
document.addEventListener("pointerdown", function(e){
	var opt = document.getElementById("options");
	if (opt.style.display !== "none" && !opt.contains(e.target) && !document.getElementById("1").contains(e.target)) {
		opt.setAttribute("style", "display:none;");
	}
});

//------------------------------------------------------------ mouse move -----------------------------------------------------------------------//
function mouseMove()
{
	var menuChilds=document.getElementsByClassName("child");

	menuChilds[0].addEventListener("click",function() {
		openLevels();
	});

menuChilds[0].addEventListener("mouseover",function() {
			document.getElementById("disc_div").innerHTML="Vamos JOGAR!";
			document.getElementById('options').setAttribute("style","display:none;");

});

menuChilds[1].addEventListener("mouseover",function() {
			document.getElementById("disc_div").innerHTML="Opções: volume e som";
			document.getElementById("arrow").setAttribute("style","top: 210px;")
			document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('1').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
});	
menuChilds[1].addEventListener("mouseleave",function() {
			document.getElementById("disc_div").innerHTML="Vamos JOGAR!";
			document.getElementById("arrow").setAttribute("style","top: 150px;")
			document.getElementById('1').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('2').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('0').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
});	
menuChilds[1].addEventListener("mousedown",function() {
		document.getElementById("disc_div").innerHTML="Controle de som";
						//document.getElementsByClassName("parentDiv")[0].setAttribute("style","display:none");
						document.getElementById('options').setAttribute("style","");
						//document.getElementById("arrow").setAttribute("style","display:none;");
											document.getElementById("mute").addEventListener("click",function()
							{
    							sound.muted = true;
    							localStorage.setItem("muteSound", "true");
    							document.getElementById('options').setAttribute("style","display:none;");
							});
						document.getElementById("play").addEventListener("click",function()
							{
    							sound.muted = false;
    							 localStorage.setItem("muteSound", "false");
    							document.getElementById('options').setAttribute("style","display:none;");

							});});	
	
menuChilds[2].addEventListener("mouseover",function() {
			document.getElementById("disc_div").innerHTML="Sair do jogo";
			document.getElementById("arrow").setAttribute("style","top: 277px;");
			document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('1').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('2').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
			 document.getElementById('options').setAttribute("style","display:none;");

});	

menuChilds[2].addEventListener("mouseleave",function() {
			document.getElementById("disc_div").innerHTML="Vamos JOGAR!";
			document.getElementById("arrow").setAttribute("style","top: 150px;");
			document.getElementById('1').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('2').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('0').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
});
	menuChilds[2].addEventListener("mousedown",function() {
	if(confirm("Tem certeza que deseja sair?"))
	{
		window.close();
	}
});

document.getElementById("cls").addEventListener("click",function(){
		window.close();
	});

document.getElementById("options").addEventListener("mouseover",function()
	{
			document.getElementById("arrow").setAttribute("style","top: 210px;")
			document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
			document.getElementById('1').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
	});
}

//------------------------------------------------- move up/down function -------------------------------------------------//
	var down=0;
	var go=0;
function move(e)
{
if (typeof levelMenuOpen === "function" && levelMenuOpen()) { // operations menu has its own keys
	if (e.keyCode == 27) { levelMenuBack(); }
	return;
}
if (e.keyCode == 27) {
	gameFrame.src = "";
}
if( e.keyCode =='40' || e.which== '40') //down
{ 
	down++;
	if(down==1)
	{	
		go=1;
		document.getElementById(down-1).setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById("disc_div").innerHTML="Opções: volume e som";
		document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById(down).setAttribute("style","background-color: #00aaee; opacity: 1px; ");
		document.getElementById("arrow").setAttribute("style","top: 210px;");
	}
	else if(down==2)
	{
		go=2;
		document.getElementById(down-1).setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById("disc_div").innerHTML="Sair do jogo";
		document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById(down).setAttribute("style","background-color: #00aaee; opacity: 1px; ");
		document.getElementById("arrow").setAttribute("style","top: 277px;");
		document.getElementById('options').setAttribute("style","display:none;");

	}
	else if(down>2)
	{
		go=0;
		document.getElementById(down-1).setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById("disc_div").innerHTML="Vamos JOGAR!";
		document.getElementById('0').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
		document.getElementById("arrow").setAttribute("style","top: 150px;");
		 document.getElementById('options').setAttribute("style","display:none;");

		down=0;
	}
}
if( e.keyCode =='38' || e.which== '38') //up
{	
	down--;
	if(down==1)
	{	
		go=1;
		document.getElementById(down+1).setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById("disc_div").innerHTML="Opções: volume e som";
		document.getElementById(down).setAttribute("style","background-color: #00aaee; opacity: 1px; ");
		document.getElementById("arrow").setAttribute("style","top: 210px;");
	}
	else if(down==0)
	{
		go=0;
		document.getElementById(down+1).setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById("disc_div").innerHTML="Vamos JOGAR!";
		document.getElementById('0').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
		document.getElementById("arrow").setAttribute("style","top: 150px;");
		document.getElementById('options').setAttribute("style","display:none;");

	}
	else if(down<0)
	{	
		go=2;
		document.getElementById('0').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById('1').setAttribute("style","background-color: #0000ab; opacity: 1px; ");
		document.getElementById("disc_div").innerHTML="Sair do jogo";
		document.getElementById('2').setAttribute("style","background-color: #00aaee; opacity: 1px; ");
		document.getElementById("arrow").setAttribute("style","top: 277px;");
	  document.getElementById('options').setAttribute("style","display:none;");
		down=2;
	}
}

//------------------------------------------------- Enter btn functionality -------------------------------------------------//
		if( e.keyCode=='13' || e.which =='13')
			{
				if(go==0)
					{
						openLevels();
					}
				if(go==1)
					{	
						//alert(document.getElementById('1').children[0].children[0].textContent);	 
						var sound=document.getElementById("audio-player");
						document.getElementById("disc_div").innerHTML="Controle de som";
						//document.getElementsByClassName("parentDiv")[0].setAttribute("style","display:none");
						document.getElementById('options').setAttribute("style","");
						//document.getElementById("arrow").setAttribute("style","display:none;");
						document.getElementById("mute").addEventListener("click",function()
							{
    							sound.muted = true;
    							localStorage.setItem("muteSound", "true");
    							document.getElementById('options').setAttribute("style","display:none;");
							});
						document.getElementById("play").addEventListener("click",function()
							{
    							sound.muted = false;
    							 localStorage.setItem("muteSound", "false");
    							document.getElementById('options').setAttribute("style","display:none;");

							});
					}					
				if(go==2)
					{		if(confirm("Tem certeza que deseja sair?"))
								{
									window.close();
								}}
				}
}

//--------------------------------------------------------------------------------------------------------------------------//
document.addEventListener("keydown",move);
moveBigTuxEyes(0, 0); // i = 0, time = 0
mouseMove();


