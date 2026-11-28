// To Mute and Unmute the game sound
function playIfNotMute(){

	if (localStorage.getItem("muteSound") === null) {
		localStorage.setItem("muteSound", "false");
	}

	if (localStorage.getItem("muteSound") == "false") {
		soundEnabled = true;
	}else{
		soundEnabled = false;
	}

	if (soundEnabled) {
		mainAudio.play();
	}
}

// To play a sound file in audio folder by the filename
function playAudio(filename){
	if (soundEnabled) {
		var audio = new Audio("audio/" + filename) ;
		audio.play();
	}
}
//  Khloud functions
function resetLives()
{
	if(liveValue > 4 )
	{
		live.innerHTML = " Vidas <img src='imgs/meteor.gif'>" + liveValue + "<img src='imgs/meteor.gif'>";
	}else
	{
		live.innerHTML = "Vidas ";
		for(var i = 0; i < liveValue; i++)
		{
			live.innerHTML +="<img src='imgs/meteor.gif'>";
		}
	}
	setUserData();
}
function resetScore() 
{
	score.innerHTML = " Pontos +" +scoreValue;
	setUserData();
	var HighScoreLabel = document.getElementById("high-score");
	if (scoreValue > (parseInt(localStorage.getItem(HS_KEY)) || 0)) { localStorage.setItem(HS_KEY, scoreValue); }
	HighScoreLabel.innerHTML = "Recorde : " + (localStorage.getItem(HS_KEY) || 0);  
}
function recursion(self)
	// self.animateY(function(){ return fieldSize().h - self.offsetHeight; }, 50000 - (scoreValue * 10), function(){
{
	var endRandomVal = 25000 - (scoreValue * 5);
	self.animateY(function(){ return fieldSize().h - self.offsetHeight; }, (50000 - ReturnRandInt (0, endRandomVal)) * MODE.speed , function(){
		 answersArr[self.id] = null; // already on the ground: can't be shot anymore
		 liveValue--;
		 resetLives();

		if(liveValue === 0 )
		{
			gameOver();
		}
			self.burn(function(){
			// lifes -1
			// check if game is over
			setTimeout(function(){
				if (liveValue) {
					self.setText(randomOperation(),0,maxNumRange);// create new question.//replace the old answer from Answers Array with the new one.
					self.setPosition();
					self.loop();
				}
			}, MODE.delay);
		});
		// here you can decrease life by 1 and check if the game is over.
		// create new question.
		// replace the old answer from Answers Array with the new one.
	});

}
function ReturnRandInt(min, max){
  var result= Math.floor(Math.random() * (max - min+1)) + min; 
  return result;
}
function generateQuestions (self,opration,min,max)
{
	if (currentLevel)
	{
		var q = currentLevel.gen();
		self.children[1].innerHTML = q.text;
		self.children[1].style.fontSize = (q.text.length > 18) ? 'calc(var(--meteor, 85px) * 0.26)' : '';
		answersArr[self.id] = q.answer;
		questionsArr[self.id] = q;
		return;
	}
	var cq = null;
	if(opration == "-")
	{
		num1 							= ReturnRandInt(min,max);
		num2 							= ReturnRandInt(min,max);
		self.children[1].innerHTML 		= num1 +" - "+ num2 + "  ?";	
		answersArr[self.id]		        = num1 - num2;
		cq = { text: num1 + " " + LV_MINUS + " " + num2 + " = ?", answer: num1 - num2, nums: [num1, num2], ops: ["-"] };
	
	}else if(opration == "+")
	{
		num1 							= ReturnRandInt(min,max);
		num2 							= ReturnRandInt(min,max);
		self.children[1].innerHTML  	= num1 +" + "+ num2 + "  ?";
		answersArr[self.id]		        = num1 + num2;
		cq = { text: num1 + " + " + num2 + " = ?", answer: num1 + num2, nums: [num1, num2], ops: ["+"] };
	}else if(opration == "*")
	{
		num1 							= ReturnRandInt(min,max);
		num2 							= ReturnRandInt(min,max);
		self.children[1].innerHTML 		= num1 +" X "+ num2 + "  ?";
		answersArr[self.id]		        = num1 * num2;
		cq = { text: num1 + " " + LV_TIMES + " " + num2 + " = ?", answer: num1 * num2, nums: [num1, num2], ops: ["*"] };
	}
	if (cq) { questionsArr[self.id] = cq; }
}
function setOprationsArr()
{
	if(scoreValue < 1000)
	{
		oprations = ["+"];
	}else if (scoreValue < 2000)
	{
		oprations = ["+","-"];
	}else if (scoreValue < 3000)
	{
		oprations = ["+","-","*"];
	}
}
function randomOperation ()
{
	setOprationsArr();
	var index = ReturnRandInt(0,oprations.length-1);
	return oprations[index];
}
function isFound(arr,val)
{
	for(var i=0; i<arr.length ;i++)
	{
		if(arr[i]==val)
		{
			return 1;
		}
	}
	return 0;
}
function repeatedAns(arr,val)
{
	var k=0;
	for(var i=0; i<arr.length;i++)
	{
		if(val==arr[i])
		{
			answerChecking(i);
			k++;	
		}
	}
	if(k > 1)
	{
		playAudio("cheer.wav");
	}
}
function answerChecking (index)
{

	var el = document.getElementById(index);
	answersArr[index] = null; // can't be shot twice while exploding / waiting to come back
	el.explode(function()
	{
		setTimeout(function(){
			el.setText(randomOperation(),0,maxNumRange);
			el.loop();
		}, MODE.delay);
	});
	scoreValue += 10 ;
	resetScore();
	if (currentLevel)
	{
		// level mode: no automatic level-up, just a bonus life every 500 points
		if (scoreValue % 500 === 0) { liveValue++; resetLives(); }
		return;
	}
	if(scoreValue === 500  || scoreValue === 1500 || scoreValue === 2500)
	{
		maxNumRange += 10;
	}else if(scoreValue === 1000 || scoreValue === 2000 || scoreValue === 3000)
	{
		displayLevels(scoreValue);
		maxNumRange = 20;
		liveValue++;
		resetLives();

	}	
}
function playAll (){
		resetLives();
		resetScore();
		meteors.forEach(function(m){ m.setPosition(); });
		// only MODE.count meteors are used; they start MODE.stagger ms apart
		meteors.slice(0, MODE.count).forEach(function(m, i){
			setTimeout(function(){
				m.setText(randomOperation(), 0, maxNumRange);
				m.setPosition(); // re-position now that the question text (width) exists
				m.loop(); // start an infinity loop to aninmate the meteor
			}, i === 0 ? 100 : i * MODE.stagger);
		});

		playIfNotMute(); // play music in the background
		screenValue(); // initiate Lina's screen.
		
}
function stopAll ()
{
	meteors.forEach(function(m){ m.stop(); });
}
function animateAll()
{
	meteors.forEach(function(m){ m.animation = true; });
}
function displayLevels (scoreValue)
{
	levelNum = (scoreValue / 1000)+1;
	var i = 3 ;
	var levelTimer = setInterval(function () 
	{
		if(i > -1 )
		{
			stopAll();
			levels.innerHTML = (currentLevel ? "PREPARE-SE" : "NÍVEL "+ levelNum) + "<br> " + i;
			i--; 
		}else if (i==-1) 
		{
			levels.innerHTML = "";
			animateAll();
			playAll();
			clearInterval(levelTimer);
		}
	},1000)
	
}
function getUserData()
{
	if (localStorage.getItem(HS_KEY) === null) {
		localStorage.setItem(HS_KEY,0);
	}

	for(var i=0;i<Object.keys(localStorage).length;i++)
	{
        if(Object.keys(localStorage)[i]=="Lives")
        {
        	liveValue = parseInt(localStorage[Object.keys(localStorage)[i]]);
        	
        }else if (Object.keys(localStorage)[i]=="Score")
        {
        	scoreValue = parseInt(localStorage[Object.keys(localStorage)[i]]);
        }
    }
}
function setUserData()
{
	localStorage.setItem("Lives",liveValue);
	localStorage.setItem("Score",scoreValue);
}
function gameOver()
{
 	stopAll();
	levels.innerHTML = "FIM DE JOGO";
	var rb = document.getElementById("restart");
	if (rb) { rb.style.display = "block"; }

	localStorage.removeItem("Lives");
	 if (localStorage.getItem(HS_KEY) === null) {
	 	localStorage.setItem(HS_KEY,scoreValue);
	 }else{
	 	if (scoreValue > localStorage.getItem(HS_KEY)) {
	 		localStorage.setItem(HS_KEY,scoreValue);
	 	}
	 }

	 //TODO
	 // if start from scratch is enabled
		localStorage.setItem("Score",0);
	 // else
	    // localStorage.setItem("Score",scoreValue);
}